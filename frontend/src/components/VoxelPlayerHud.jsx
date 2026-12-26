import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const VoxelHudContext = createContext({
  triggerAction: () => {},
  hoverLabel: () => {},
});

const ROUTE_SLOTS = {
  '/dashboard': 0.08,
  '/jobs': 0.24,
  '/resumes': 0.42,
  '/knowledge': 0.6,
  '/ask': 0.76,
  '/agent': 0.91,
};

function getSlotForPath(pathname) {
  const match = Object.keys(ROUTE_SLOTS).find((key) => pathname.startsWith(key));
  return match ? ROUTE_SLOTS[match] : 0.5;
}

export function VoxelHudProvider({ children }) {
  const location = useLocation();
  const [posPct, setPosPct] = useState(() => getSlotForPath(location.pathname) * 100);
  const [facing, setFacing] = useState(1); // 1 = right, -1 = left
  const [hopping, setHopping] = useState(false);
  const [statusTag, setStatusTag] = useState('READY');
  const hopTimer = useRef(null);
  const tagTimer = useRef(null);

  const pulseHop = useCallback((tag) => {
    setHopping(true);
    if (tag) setStatusTag(tag.toUpperCase());
    clearTimeout(hopTimer.current);
    clearTimeout(tagTimer.current);
    hopTimer.current = setTimeout(() => setHopping(false), 380);
    tagTimer.current = setTimeout(() => setStatusTag('READY'), 1800);
  }, []);

  useEffect(() => {
    const nextPct = getSlotForPath(location.pathname) * 100;
    setFacing((prev) => (nextPct >= posPct ? 1 : -1));
    setPosPct(nextPct);
    pulseHop('WARP');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const triggerAction = useCallback(
    (label = 'ACTION', clientX) => {
      if (typeof clientX === 'number' && window.innerWidth > 0) {
        const clamped = Math.min(92, Math.max(8, (clientX / window.innerWidth) * 100));
        setFacing(clamped >= posPct ? 1 : -1);
        setPosPct(clamped);
      }
      pulseHop(label);
    },
    [posPct, pulseHop],
  );

  const hoverLabel = useCallback((label, clientX) => {
    if (typeof clientX === 'number' && window.innerWidth > 0) {
      const clamped = Math.min(92, Math.max(8, (clientX / window.innerWidth) * 100));
      setFacing(clamped >= posPct ? 1 : -1);
    }
    if (label) {
      setStatusTag(label.toUpperCase());
      clearTimeout(tagTimer.current);
      tagTimer.current = setTimeout(() => setStatusTag('READY'), 1100);
    }
  }, [posPct]);

  useEffect(() => () => {
    clearTimeout(hopTimer.current);
    clearTimeout(tagTimer.current);
  }, []);

  return (
    <VoxelHudContext.Provider value={{ triggerAction, hoverLabel }}>
      {children}

      {/* Bottom Voxel Hotbar + Moving Player */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 select-none"
        aria-hidden="true"
      >
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div
            className="absolute bottom-7 transition-[left] duration-500 ease-out"
            style={{ left: `calc(${posPct}% - 22px)` }}
          >
            <div className={`flex flex-col items-center ${hopping ? 'animate-voxel-hop' : 'animate-voxel-bob'}`}>
              <span className="font-pixel mb-1 rounded-xs border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[8px] text-[var(--fg)] shadow-[2px_2px_0_var(--voxel-shadow)]">
                {statusTag}
              </span>
              <svg
                width="40"
                height="44"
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
                <rect x="3" y="3" width="1" height="1" fill="#182018" />
                <rect x="6" y="3" width="1" height="1" fill="#182018" />
                {/* Torso (Diamond/Cobalt tunic) */}
                <rect x="2" y="6" width="6" height="3" fill="#2563eb" />
                {/* Arms */}
                <rect x="1" y="6" width="1" height="3" fill="#f0c49a" />
                <rect x="8" y="6" width="1" height="3" fill="#f0c49a" />
                {/* Legs */}
                <rect x="2" y="9" width="2" height="2" fill="#1e293b" />
                <rect x="6" y="9" width="2" height="2" fill="#1e293b" />
              </svg>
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
