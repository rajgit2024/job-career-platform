import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';

const VoxelHudContext = createContext({
  triggerAction: () => {},
  hoverLabel: () => {},
  xp: 0,
});

const ROUTE_SLOTS = {
  '/dashboard': 0.08,
  '/jobs': 0.24,
  '/resumes': 0.42,
  '/knowledge': 0.6,
  '/ask': 0.76,
  '/agent': 0.91,
};

const IDLE_TIPS = [
  'PSST! TRY ASK AI',
  'CHECK YOUR JOBS?',
  'INDEX READY?',
  'POKE ME FOR XP',
];

const XP_STORAGE_KEY = 'careerpilot_voxel_xp';
const PARTICLE_COLORS = ['#4ade80', '#60a5fa', '#facc15', '#f472b6', '#ffffff'];

function getSlotForPath(pathname) {
  const match = Object.keys(ROUTE_SLOTS).find((key) => pathname.startsWith(key));
  return match ? ROUTE_SLOTS[match] : 0.5;
}

function readStoredXp() {
  try {
    const raw = Number(localStorage.getItem(XP_STORAGE_KEY));
    return Number.isFinite(raw) && raw >= 0 ? raw : 0;
  } catch {
    return 0;
  }
}

export function VoxelHudProvider({ children }) {
  const location = useLocation();
  const [posPct, setPosPct] = useState(() => getSlotForPath(location.pathname) * 100);
  const [facing, setFacing] = useState(1);
  const [hopping, setHopping] = useState(false);
  const [walking, setWalking] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [eyeOffset, setEyeOffset] = useState(0);
  const [statusTag, setStatusTag] = useState('READY');
  const [particles, setParticles] = useState([]);
  const [xp, setXp] = useState(readStoredXp);

  const posRef = useRef(posPct);
  const hopTimer = useRef(null);
  const walkTimer = useRef(null);
  const tagTimer = useRef(null);
  const particleId = useRef(0);
  const tipIndex = useRef(0);

  useEffect(() => {
    posRef.current = posPct;
  }, [posPct]);

  useEffect(() => {
    try {
      localStorage.setItem(XP_STORAGE_KEY, String(xp));
    } catch {
      // Ignore storage quota/private mode errors
    }
  }, [xp]);

  const spawnParticles = useCallback((count = 5, palette = PARTICLE_COLORS) => {
    const batch = Array.from({ length: count }, (_, idx) => {
      const id = ++particleId.current;
      const spread = (idx - (count - 1) / 2) * 16 + (Math.random() * 10 - 5);
      const lift = -(26 + Math.random() * 24);
      const size = idx % 2 === 0 ? 8 : 6;
      const color = palette[id % palette.length];
      return { id, spread, lift, size, color };
    });

    setParticles((prev) => [...prev.slice(-16), ...batch]);
    setTimeout(() => {
      const ids = new Set(batch.map((p) => p.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 720);
  }, []);

  const pulseHop = useCallback(
    (tag, xpGain = 0, burstCount = 4) => {
      setHopping(true);
      if (tag) setStatusTag(tag.toUpperCase());
      if (xpGain > 0) setXp((prev) => prev + xpGain);
      if (burstCount > 0) spawnParticles(burstCount);

      clearTimeout(hopTimer.current);
      clearTimeout(tagTimer.current);
      hopTimer.current = setTimeout(() => setHopping(false), 380);
      tagTimer.current = setTimeout(() => setStatusTag('READY'), 1800);
    },
    [spawnParticles],
  );

  const moveToPct = useCallback((nextPct) => {
    const clamped = Math.min(92, Math.max(8, nextPct));
    const delta = Math.abs(clamped - posRef.current);
    if (delta > 1.5) {
      setFacing(clamped >= posRef.current ? 1 : -1);
      setWalking(true);
      clearTimeout(walkTimer.current);
      walkTimer.current = setTimeout(() => setWalking(false), 520);
    }
    setPosPct(clamped);
  }, []);

  useEffect(() => {
    const nextPct = getSlotForPath(location.pathname) * 100;
    moveToPct(nextPct);
    pulseHop('WARP', 2, 4);
  }, [location.pathname, moveToPct, pulseHop]);

  // Subtle cursor eye-tracking
  useEffect(() => {
    const onMove = (e) => {
      if (window.innerWidth <= 0) return;
      const cursorPct = (e.clientX / window.innerWidth) * 100;
      const diff = cursorPct - posRef.current;
      setEyeOffset(diff > 4 ? 1 : diff < -4 ? -1 : 0);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Periodic idle blink + playful nudge
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 160);
    }, 3800);

    const tipInterval = setInterval(() => {
      setStatusTag((current) => {
        if (current !== 'READY') return current;
        const tip = IDLE_TIPS[tipIndex.current % IDLE_TIPS.length];
        tipIndex.current += 1;
        clearTimeout(tagTimer.current);
        tagTimer.current = setTimeout(() => setStatusTag('READY'), 2200);
        return tip;
      });
    }, 11000);

    return () => {
      clearInterval(blinkInterval);
      clearInterval(tipInterval);
    };
  }, []);

  const triggerAction = useCallback(
    (label = 'ACTION', clientX) => {
      if (typeof clientX === 'number' && window.innerWidth > 0) {
        moveToPct((clientX / window.innerWidth) * 100);
      }
      pulseHop(label, 10, 6);
    },
    [moveToPct, pulseHop],
  );

  const hoverLabel = useCallback((label, clientX) => {
    if (typeof clientX === 'number' && window.innerWidth > 0) {
      const clamped = Math.min(92, Math.max(8, (clientX / window.innerWidth) * 100));
      setFacing(clamped >= posRef.current ? 1 : -1);
    }
    if (label) {
      setStatusTag(label.toUpperCase());
      clearTimeout(tagTimer.current);
      tagTimer.current = setTimeout(() => setStatusTag('READY'), 1100);
    }
  }, []);

  useEffect(
    () => () => {
      clearTimeout(hopTimer.current);
      clearTimeout(walkTimer.current);
      clearTimeout(tagTimer.current);
    },
    [],
  );

  const level = Math.floor(xp / 100) + 1;
  const xpInLevel = xp % 100;

  return (
    <VoxelHudContext.Provider value={{ triggerAction, hoverLabel, xp }}>
      {children}

      {/* Bottom Voxel Hotbar + Interactive Player */}
       <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 select-none">
        <div className="relative mx-auto max-w-6xl px-3 sm:px-6">
          <div
            className="pointer-events-auto absolute bottom-6 cursor-pointer transition-[left] duration-500 ease-out"
            style={{
              left:
                typeof window !== 'undefined' && window.innerWidth < 640
                  ? '12px'
                  : `clamp(16px, calc(${posPct}% - 34px), calc(100% - 84px))`,
            }}
            role="button"
            tabIndex={0}
            aria-label={`Voxel companion, level ${level}, ${xpInLevel} of 100 XP. Click to interact.`}
            onClick={() => pulseHop('+10 XP', 10, 7)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                pulseHop('+10 XP', 10, 7);
              }
            }}
          >
            <div
              className={`relative flex flex-col items-center scale-75 sm:scale-100 origin-bottom ${
                hopping ? 'animate-voxel-hop' : 'animate-voxel-bob'
              }`}
            >
              {/* Pixel Particle Burst */}
              {particles.map((p) => (
                <span
                  key={p.id}
                  className="animate-voxel-particle pointer-events-none absolute -top-2 border border-[var(--line)]"
                  style={{
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    '--px': `${p.spread}px`,
                    '--py': `${p.lift}px`,
                  }}
                />
              ))}

              {/* Status Bubble */}
              <span className="font-pixel mb-1 whitespace-nowrap rounded-xs border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[8px] text-[var(--fg)] shadow-[2px_2px_0_var(--voxel-shadow)]">
                {statusTag}
              </span>

              {/* Voxel Character */}
              <svg
                width="42"
                height="46"
                viewBox="0 0 10 11"
                shapeRendering="crispEdges"
                style={{ transform: `scaleX(${facing})` }}
                className="drop-shadow-[2px_3px_0_rgba(0,0,0,0.45)]"
              >
                {/* Hair / Cap */}
                <rect x="2" y="0" width="6" height="2" fill="#4b2e19" />
                {/* Head */}
                <rect x="2" y="2" width="6" height="4" fill="#f0c49a" />
                {/* Eyes */}
                {blinking ? (
                  <>
                    <rect x="3" y="4" width="1" height="1" fill="#182018" />
                    <rect x="6" y="4" width="1" height="1" fill="#182018" />
                  </>
                ) : (
                  <>
                    <rect x={3 + eyeOffset} y="3" width="1" height="1" fill="#182018" />
                    <rect x={6 + eyeOffset} y="3" width="1" height="1" fill="#182018" />
                  </>
                )}
                {/* Torso */}
                <rect x="2" y="6" width="6" height="3" fill="#2563eb" />
                {/* Arms */}
                <rect
                  x="1"
                  y="6"
                  width="1"
                  height="3"
                  fill="#f0c49a"
                  className={walking ? 'animate-limb-left' : ''}
                />
                <rect
                  x="8"
                  y="6"
                  width="1"
                  height="3"
                  fill="#f0c49a"
                  className={walking ? 'animate-limb-right' : ''}
                />
                {/* Legs */}
                <rect
                  x="2"
                  y="9"
                  width="2"
                  height="2"
                  fill="#1e293b"
                  className={walking ? 'animate-limb-right' : ''}
                />
                <rect
                  x="6"
                  y="9"
                  width="2"
                  height="2"
                  fill="#1e293b"
                  className={walking ? 'animate-limb-left' : ''}
                />
              </svg>

              {/* Mini Voxel XP Bar */}
              <div className="mt-0.5 flex items-center gap-1 rounded-xs border border-[var(--line)] bg-[var(--surface)] px-1 py-0.5 shadow-[1px_1px_0_var(--voxel-shadow)]">
                <span className="font-pixel text-[7px] text-emerald-500">L{level}</span>
                <div className="h-1.5 w-11 bg-[var(--surface-2)]">
                  <div
                    className="h-full bg-[#5d9c3b] transition-[width] duration-300"
                    style={{ width: `${xpInLevel}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Grass-top HUD strip */}
        <div className="h-2.5 border-t-2 border-[var(--line)] bg-[var(--voxel-grass)]" />
        <div className="h-4 bg-[var(--voxel-dirt)]" />
      </div>
    </VoxelHudContext.Provider>
  );
}

export function useVoxelHud() {
  return useContext(VoxelHudContext);
}
