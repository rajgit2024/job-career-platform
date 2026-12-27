import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bot,
  Briefcase,
  ChevronDown,
  FileText,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { logout } from '../services/authService';
import { APP_NAME } from '../utils/brand';
import { Avatar, cn } from './ui';
import { useVoxelHud } from './VoxelPlayerHud';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/jobs', label: 'Jobs', icon: Briefcase },
  { to: '/resumes', label: 'Resumes', icon: FileText },
  { to: '/knowledge', label: 'Knowledge', icon: Library },
  { to: '/ask', label: 'Ask AI', icon: Sparkles },
  { to: '/agent', label: 'Agent', icon: Bot },
];

const SHOW_THEME_TOGGLE = true;

const navClass = ({ isActive }) =>
  cn(
    'voxel-btn flex items-center gap-2 px-3 py-1.5 text-sm font-medium',
    isActive
      ? 'bg-[var(--voxel-grass)] text-white'
      : 'bg-surface-2 text-fg hover:bg-surface',
  );

export default function AppLayout() {
  const { logoutUser } = useAuth();
  const { theme, toggle } = useTheme();
  const { user } = useUser();
  const { triggerAction, hoverLabel } = useVoxelHud();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onMouseDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const handleLogout = () => {
    logout();
    logoutUser();
    navigate('/login');
  };

  const displayName = user?.username || 'Account';

  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="sticky top-0 z-40 border-b-2 border-line bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-3 sm:gap-4 sm:px-6">
          <Link
            to="/dashboard"
            onClick={(e) => triggerAction('HOME', e.clientX)}
            onMouseEnter={(e) => hoverLabel('SPAWN', e.clientX)}
            className="flex min-w-0 items-center gap-2 sm:gap-2.5"
          >
            <div className="voxel-btn flex h-9 w-9 shrink-0 items-center justify-center bg-[var(--voxel-grass)] text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="font-pixel max-w-[116px] truncate text-[11px] tracking-tight text-fg sm:max-w-none sm:text-sm">
              {APP_NAME}
            </span>
          </Link>

          <nav className="ml-6 hidden items-center gap-2 lg:flex">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={navClass}
                onMouseEnter={(e) => hoverLabel(label, e.clientX)}
                onClick={(e) => triggerAction(label, e.clientX)}
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            {SHOW_THEME_TOGGLE && (
              <button
                onClick={(e) => {
                  triggerAction(theme === 'dark' ? 'DAY' : 'NIGHT', e.clientX);
                  toggle();
                }}
                className="voxel-btn flex h-9 w-9 shrink-0 items-center justify-center bg-surface-2 text-fg sm:h-10 sm:w-10"
                aria-label="Toggle dark mode"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 sm:h-5 sm:w-5" /> : <Moon className="h-4 w-4 sm:h-5 sm:w-5" />}
              </button>
            )}

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="voxel-btn flex h-9 shrink-0 items-center gap-1.5 bg-surface-2 p-1 pr-1.5 text-fg sm:h-10 sm:gap-2 sm:pr-2"
                aria-label="Account menu"
              >
                <Avatar name={displayName} size="sm" />
                <ChevronDown className="h-4 w-4 text-muted" />
              </button>

              {menuOpen && (
                <div className="voxel-panel absolute right-0 mt-2 w-60 p-1.5">
                  <div className="border-b border-line px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-fg">{displayName}</p>
                    {user?.email && <p className="truncate text-xs text-muted">{user.email}</p>}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="mt-1.5 flex w-full items-center gap-2 px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="voxel-btn flex h-9 w-9 shrink-0 items-center justify-center bg-surface-2 text-fg sm:h-10 sm:w-10 lg:hidden"
              aria-label="Open menu"
            >
              {mobileOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="border-t-2 border-line bg-surface px-3 py-3 sm:px-4 lg:hidden">
            <div className="mx-auto grid max-w-6xl gap-2">
              {NAV.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={navClass}
                  onClick={(e) => triggerAction(label, e.clientX)}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}

export function VoxelResultCard({ title, badge, children }) {
  return (
    <div className="voxel-panel-subtle mt-3 p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        {title && <h3 className="font-pixel text-xs text-fg">{title}</h3>}
        {badge && (
          <span className="voxel-panel px-2 py-0.5 font-mono text-xs text-fg">
            {badge}
          </span>
        )}
      </div>
      <div className="space-y-2 text-sm text-fg">{children}</div>
    </div>
  );
}
