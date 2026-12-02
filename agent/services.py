import logging

from django.conf import settings
from google import genai
from google.genai import types

from ai.services import AIServiceError, friendly_error, generate_content_resilient
from .prompts import AGENT_SYSTEM_PROMPT
from .tools import build_tools

logger = logging.getLogger(__name__)

MAX_STEPS = 6  # maximum number of model calls per question


def run_agent(user, question):
    """
    Run the agent loop.
    Returns (answer_text, steps), where steps lists every tool call that was made.
    """
    if not settings.GEMINI_API_KEY:
        raise AIServiceError("AI service is not configured.")

    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    tools = build_tools(user)
    tool_map = {fn.__name__: fn for fn in tools}

    config = types.GenerateContentConfig(
        system_instruction=AGENT_SYSTEM_PROMPT,
        tools=tools,
        # We run the loop ourselves, so every step is visible and capped
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
    )
    contents = [types.Content(role="user", parts=[types.Part(text=question)])]
    steps = []
    
    active_model = None  # set after the first call, so later steps never switch models mid-conversation

    for _ in range(MAX_STEPS):
        try:
            response, active_model = generate_content_resilient(
                client, contents, config, models=[active_model] if active_model else None
            )
        except Exception as exc:
            logger.error("Agent model call failed: %s: %s", type(exc).__name__, exc)
            raise AIServiceError(friendly_error(exc))

        calls = response.function_calls or []

        # No tool requested: the model is giving its final answer
        if not calls:
            text = (response.text or "").strip()
            if not text:
                raise AIServiceError("The AI returned an empty response. Please try again.")
            return text, steps

        # Keep the model's whole turn in the history (Gemini 3 needs its thought signatures back)
        contents.append(response.candidates[0].content)

        result_parts = []
        for call in calls:
            args = dict(call.args or {})
            tool = tool_map.get(call.name)

            if tool is None:
                output, ok = {"error": f"Unknown tool {call.name}."}, False
            else:
                try:
                    output, ok = tool(**args), True
                except Exception:
                    logger.warning("Tool %s failed", call.name, exc_info=True)
                    output, ok = {"error": "This tool failed. Try another approach or tell the user."}, False

            steps.append({"tool": call.name, "args": args, "ok": ok})
            result_parts.append(
                types.Part.from_function_response(name=call.name, response={"result": output})
            )

        # Send all tool results back in one message
        contents.append(types.Content(role="user", parts=result_parts))

    raise AIServiceError("The assistant took too many steps. Try a more specific question.")