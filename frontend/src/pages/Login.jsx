import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { login } from '../services/authService';
import { apiError } from '../utils/apiError';
import AuthShell from '../components/AuthShell';
import { Button, Field, Input } from '../components/ui';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [avatarMood, setAvatarMood] = useState('idle');
  const [avatarHint, setAvatarHint] = useState('WELCOME BACK!');
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setAvatarMood('loading');
    setAvatarHint('LOGGING IN...');
    try {
      await login(form.username, form.password);
      loginSuccess();
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      setAvatarMood('error');
      setAvatarHint('WHOA! RETRY');
      setError(
        err.response?.status === 401
          ? 'Invalid username or password.'
          : apiError(err, 'Could not sign in. Please try again.'),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your job search."
      avatarMood={avatarMood}
      avatarHint={avatarHint}
      footer={
        <>
          New here?{' '}
          <Link
            to="/register"
            onMouseEnter={() => {
              setAvatarMood('submit');
              setAvatarHint('CREATE ONE?');
            }}
            onMouseLeave={() => {
              setAvatarMood('idle');
              setAvatarHint('WELCOME BACK!');
            }}
            className="font-semibold text-brand hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="voxel-panel-subtle border-red-500/60 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        <Field label="Username" htmlFor="username">
          <Input
            id="username"
            name="username"
            value={form.username}
            onChange={handleChange}
            onFocus={() => {
              setAvatarMood('username');
              setAvatarHint('WHO GOES THERE?');
            }}
            onBlur={() => {
              if (!loading && !error) {
                setAvatarMood('idle');
                setAvatarHint('READY!');
              }
            }}
            autoComplete="username"
            required
          />
        </Field>

        <Field label="Password" htmlFor="password">
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              onFocus={() => {
                setAvatarMood(showPassword ? 'peek' : 'password');
                setAvatarHint(showPassword ? 'PEEKING!' : 'SHH... SECRET!');
              }}
              onBlur={() => {
                if (!loading && !error) {
                  setAvatarMood('idle');
                  setAvatarHint('READY!');
                }
              }}
              autoComplete="current-password"
              className="pr-11"
              required
            />
            <button
              type="button"
              onClick={() => {
                setShowPassword((s) => {
                  const next = !s;
                  setAvatarMood(next ? 'peek' : 'password');
                  setAvatarHint(next ? 'PEEKING!' : 'SHH... SECRET!');
                  return next;
                });
              }}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-fg"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <Button
          type="submit"
          size="lg"
          loading={loading}
          onMouseEnter={() => {
            if (!loading) {
              setAvatarMood('submit');
              setAvatarHint('CLICK SIGN IN!');
            }
          }}
          onMouseLeave={() => {
            if (!loading) {
              setAvatarMood('idle');
              setAvatarHint('READY!');
            }
          }}
          className="voxel-btn w-full bg-[var(--voxel-grass)] text-white hover:bg-[var(--voxel-grass)]"
        >
          Sign in
        </Button>
      </form>
    </AuthShell>
  );
}
