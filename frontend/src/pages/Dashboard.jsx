import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  CalendarCheck,
  CircleX,
  FileText,
  Layers,
  Plus,
  Send,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { getJobs, getJobStats } from '../services/jobService';
import { Avatar, Button, Card, EmptyState, Skeleton, StatusBadge, buttonClasses } from '../components/ui';
import { STATUS_META, STATUS_ORDER } from '../utils/status';
import { timeAgo } from '../utils/time';

const STAT_CARDS = [
  { key: 'total', label: 'Total', icon: Layers, gradient: 'from-indigo-500 to-violet-600' },
  { key: 'applied', label: 'Applied', icon: Send, gradient: 'from-sky-500 to-blue-600' },
  { key: 'interview', label: 'Interviews', icon: CalendarCheck, gradient: 'from-amber-500 to-orange-500' },
  { key: 'rejected', label: 'Rejected', icon: CircleX, gradient: 'from-rose-500 to-red-600' },
  { key: 'selected', label: 'Selected', icon: Trophy, gradient: 'from-emerald-500 to-teal-600' },
];

const QUICK_ACTIONS = [
  { to: '/jobs/new', label: 'Add a job', icon: Plus },
  { to: '/resumes', label: 'Upload a resume', icon: FileText },
  { to: '/ask', label: 'Ask your documents', icon: Sparkles },
  { to: '/agent', label: 'Career agent', icon: Bot },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-44 w-full rounded-3xl" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

export default function Dashboard() {
  const { user } = useUser();
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [jobsRes, statsRes] = await Promise.all([
        getJobs({ ordering: '-created_at' }),
        getJobStats(),
      ]);
      setJobs(jobsRes.data.results);
      setStats(statsRes.data);
    } catch {
      setError('Could not load your dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <Card className="p-8 text-center">
        <p className="mb-4 text-sm text-red-500">{error}</p>
        <Button onClick={fetchData}>Try again</Button>
      </Card>
    );
  }

  const counts = stats || {};
  const total = counts.total || 0;
  const submitted =
    (counts.applied || 0) + (counts.interview || 0) + (counts.selected || 0) + (counts.rejected || 0);
  const interviewRate = submitted
    ? Math.round((((counts.interview || 0) + (counts.selected || 0)) / submitted) * 100)
    : null;
  const name = user?.username ? user.username.charAt(0).toUpperCase() + user.username.slice(1) : 'there';

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-fuchsia-300/20 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-medium text-white/80">{greeting()},</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{name} 👋</h1>
          <p className="mt-2 max-w-xl text-sm text-white/80">
            {total
              ? `You're tracking ${total} application${total > 1 ? 's' : ''}. Keep the momentum going.`
              : 'Add your first job to get started.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/jobs/new"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-white/90"
            >
              <Plus className="h-4 w-4" /> Add job
            </Link>
            <Link
              to="/ask"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25"
            >
              <Sparkles className="h-4 w-4" /> Ask AI
            </Link>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {STAT_CARDS.map(({ key, label, icon: Icon, gradient }) => (
          <Card key={key} className="p-4 transition hover:-translate-y-0.5 hover:shadow-md">
            <div
              className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br text-white ${gradient}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold text-fg">{counts[key] || 0}</p>
            <p className="text-sm text-muted">{label}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Pipeline */}
          <Card className="p-5">
            <h2 className="text-base font-semibold text-fg">Your pipeline</h2>
            {total === 0 ? (
              <p className="mt-3 text-sm text-muted">Your pipeline will show up here once you add jobs.</p>
            ) : (
              <>
                <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-surface-2">
                  {STATUS_ORDER.filter((s) => counts[s] > 0).map((s) => (
                    <div
                      key={s}
                      title={`${STATUS_META[s].label}: ${counts[s]}`}
                      style={{
                        width: `${(counts[s] / total) * 100}%`,
                        backgroundColor: STATUS_META[s].color,
                      }}
                    />
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  {STATUS_ORDER.map((s) => (
                    <span key={s} className="inline-flex items-center gap-2 text-muted">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: STATUS_META[s].color }}
                      />
                      {STATUS_META[s].label}
                      <span className="font-semibold text-fg">{counts[s] || 0}</span>
                    </span>
                  ))}
                </div>
              </>
            )}
          </Card>

          {/* Recent applications */}
          <Card>
            <div className="flex items-center justify-between px-5 pt-5">
              <h2 className="text-base font-semibold text-fg">Recent applications</h2>
              <Link to="/jobs" className="text-sm font-medium text-brand hover:underline">
                View all
              </Link>
            </div>
            {jobs.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  title="No applications yet"
                  text="Add a job you're interested in and track it from saved to selected."
                  action={
                    <Link to="/jobs/new" className={buttonClasses('primary', 'md')}>
                      <Plus className="h-4 w-4" /> Add your first job
                    </Link>
                  }
                />
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-line pb-2">
                {jobs.slice(0, 6).map((job) => (
                  <li key={job.id}>
                    <Link
                      to={`/jobs/${job.id}/edit`}
                      className="flex items-center gap-3 px-5 py-3 transition hover:bg-surface-2"
                    >
                      <Avatar name={job.company} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-fg">{job.position}</p>
                        <p className="truncate text-xs text-muted">
                          {job.company} · {timeAgo(job.created_at)}
                        </p>
                      </div>
                      <StatusBadge status={job.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          {/* Interview rate */}
          <Card className="p-5">
            <h2 className="text-base font-semibold text-fg">Interview rate</h2>
            {interviewRate === null ? (
              <p className="mt-3 text-sm text-muted">Apply to a few jobs and your rate will appear here.</p>
            ) : (
              <>
                <p className="mt-3 bg-linear-to-r from-indigo-500 to-fuchsia-500 bg-clip-text text-5xl font-extrabold text-transparent">
                  {interviewRate}%
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-indigo-500 to-fuchsia-500"
                    style={{ width: `${interviewRate}%` }}
                  />
                </div>
                <p className="mt-3 text-xs text-muted">
                  Share of your submitted applications that reached an interview or an offer.
                </p>
              </>
            )}
          </Card>

          {/* Quick actions */}
          <Card className="p-5">
            <h2 className="mb-3 text-base font-semibold text-fg">Quick actions</h2>
            <div className="grid grid-cols-2 gap-3">
              {QUICK_ACTIONS.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex flex-col items-start gap-2 rounded-xl border border-line p-3 text-sm font-medium text-fg transition hover:border-brand/40 hover:bg-brand/5"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
                    <Icon className="h-4 w-4" />
                  </span>
                  {label}
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}