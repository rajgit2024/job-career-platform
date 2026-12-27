import { Briefcase, Bot, FileText, Sparkles } from 'lucide-react';
import { APP_NAME } from '../utils/brand';

function VoxelAuthAvatar({ mood = 'idle', hint = 'READY TO GO!' }) {
  const isCovering = mood === 'password';
  const isPeeking = mood === 'peek';
  const isError = mood === 'error';
  const isTyping = mood === 'username' || mood === 'email';
  const isSubmit = mood === 'submit' || mood === 'loading';

  return (
    <div className="flex flex-col items-center">
      {/* Speech / Status Bubble */}
      <div
        className={`voxel-panel-subtle font-pixel mb-3 px-3 py-1.5 text-[10px] transition-colors ${
          isError
            ? 'border-red-500 bg-red-500/20 text-red-200'
            : isSubmit
              ? 'border-[var(--voxel-grass)] bg-[var(--voxel-grass)]/25 text-emerald-200'
              : 'text-[var(--fg)]'
        }`}
      >
        {hint}
      </div>

      {/* Voxel Character Stage */}
      <div
        className={`${
          mood === 'loading'
            ? 'animate-voxel-hop'
            : isError
              ? 'animate-pulse'
              : 'animate-voxel-bob'
        }`}
      >
        <svg
          width="112"
          height="124"
          viewBox="0 0 12 13"
          shapeRendering="crispEdges"
          className="drop-shadow-[4px_6px_0_rgba(0,0,0,0.5)]"
          aria-hidden="true"
        >
          {/* Hair / Helmet */}
          <rect x="2" y="0" width="8" height="2" fill="#4b2e19" />
          <rect x="2" y="2" width="1" height="1" fill="#4b2e19" />
          <rect x="9" y="2" width="1" height="1" fill="#4b2e19" />

          {/* Head */}
          <rect x="2" y="2" width="8" height="5" fill="#f0c49a" />

          {/* Eyes (react to mood) */}
          {!isCovering && (
            <>
              <rect
                x={isTyping ? 4 : isSubmit ? 4 : 3}
                y={isPeeking ? 4 : 4}
                width="1"
                height="1"
                fill={isError ? '#dc2626' : '#182018'}
              />
              {!isPeeking && (
                <rect
                  x={isTyping ? 8 : isSubmit ? 8 : 7}
                  y="4"
                  width="1"
                  height="1"
                  fill={isError ? '#dc2626' : '#182018'}
                />
              )}
              {isPeeking && (
                <rect x="7" y="4" width="1" height="1" fill="#182018" />
              )}
            </>
          )}

          {/* Mouth */}
          {isError ? (
            <rect x="4" y="6" width="4" height="1" fill="#991b1b" />
          ) : isSubmit ? (
            <rect x="5" y="6" width="2" height="1" fill="#166534" />
          ) : (
            <rect x="5" y="6" width="2" height="1" fill="#7c5333" />
          )}

          {/* Torso (Emerald/Blue Voxel Tunic) */}
          <rect x="2" y="7" width="8" height="4" fill="#2563eb" />
          <rect x="5" y="7" width="2" height="2" fill="#5d9c3b" />

          {/* Arms — cover eyes on password, peek on show-password, point on submit */}
          {isCovering ? (
            <>
              <rect x="1" y="4" width="2" height="3" fill="#f0c49a" />
              <rect x="2" y="3" width="3" height="2" fill="#f0c49a" />
              <rect x="9" y="4" width="2" height="3" fill="#f0c49a" />
              <rect x="7" y="3" width="3" height="2" fill="#f0c49a" />
            </>
          ) : isPeeking ? (
            <>
              <rect x="1" y="4" width="2" height="3" fill="#f0c49a" />
              <rect x="2" y="3" width="3" height="2" fill="#f0c49a" />
              <rect x="10" y="7" width="2" height="4" fill="#f0c49a" />
            </>
          ) : isSubmit ? (
            <>
              <rect x="0" y="7" width="2" height="4" fill="#f0c49a" />
              <rect x="10" y="5" width="2" height="4" fill="#f0c49a" />
            </>
          ) : (
            <>
              <rect x="0" y="7" width="2" height="4" fill="#f0c49a" />
              <rect x="10" y="7" width="2" height="4" fill="#f0c49a" />
            </>
          )}

          {/* Legs */}
          <rect x="3" y="11" width="2" height="2" fill="#1e293b" />
          <rect x="7" y="11" width="2" height="2" fill="#1e293b" />
        </svg>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: Briefcase, label: 'Track every application in one place' },
  { icon: Sparkles, label: 'AI resume analysis and job matching' },
  { icon: Bot, label: 'Ask questions about your own documents' },
];

export default function AuthShell({
  title,
  subtitle,
  footer,
  avatarMood = 'idle',
  avatarHint = 'READY TO GO!',
  children,
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Voxel Night-Sky + Grass Block Panel (replaces purple-pink gradient) */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r-2 border-[var(--line)] bg-[#0b1320] p-10 text-slate-100 lg:flex">
        {/* Subtle pixel starfield / grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #3b4d6b 1px, transparent 1px), linear-gradient(to bottom, #3b4d6b 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="pointer-events-none absolute left-10 top-20 h-2 w-2 bg-emerald-400/70" />
        <div className="pointer-events-none absolute right-24 top-16 h-2 w-2 bg-sky-300/70" />
        <div className="pointer-events-none absolute right-14 top-40 h-2 w-2 bg-amber-300/60" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="voxel-btn flex h-10 w-10 items-center justify-center bg-[var(--voxel-grass)] text-white">
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="font-pixel text-sm tracking-tight text-white">{APP_NAME}</span>
        </div>

        {/* Center Interactive Avatar + Copy */}
        <div className="relative z-10 flex flex-col items-start gap-6">
          <div className="voxel-panel self-center bg-[#141c29]/95 px-10 py-6">
            <VoxelAuthAvatar mood={avatarMood} hint={avatarHint} />
          </div>

          <h1 className="font-pixel text-xl leading-relaxed text-white">
            Land your next role with an AI copilot.
          </h1>

          <ul className="space-y-3">
            {FEATURES.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm text-slate-200">
                <span className="voxel-btn flex h-9 w-9 items-center justify-center bg-[#1d283a] text-emerald-400">
                  <Icon className="h-4 w-4" />
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Ground strip */}
        <div className="relative z-10 pt-6">
          <p className="font-mono text-xs text-slate-400">
            Built with Django, React, PostgreSQL and Gemini.
          </p>
        </div>

        {/* Bottom Grass + Dirt Block Border */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <div className="h-3 border-t-2 border-[#182018] bg-[var(--voxel-grass)]" />
          <div className="h-4 bg-[var(--voxel-dirt)]" />
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center bg-[var(--bg)] p-6 sm:p-10">
        <div className="voxel-panel w-full max-w-md p-6 sm:p-8">
          {/* Mobile avatar preview */}
          <div className="mb-5 flex justify-center lg:hidden">
            <VoxelAuthAvatar mood={avatarMood} hint={avatarHint} />
          </div>

          <h2 className="font-pixel text-base text-[var(--fg)] sm:text-lg">{title}</h2>
          {subtitle && <p className="mt-2 text-sm text-[var(--muted)]">{subtitle}</p>}

          <div className="mt-6">{children}</div>

          {footer && <p className="mt-6 text-center text-sm text-[var(--muted)]">{footer}</p>}
        </div>
      </div>
    </div>
  );
}
