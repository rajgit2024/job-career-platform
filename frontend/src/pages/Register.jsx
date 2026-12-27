import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { register } from '../services/authService';
import { apiError } from '../utils/apiError';
import AuthShell from '../components/AuthShell';
import { Button, Field, Input } from '../components/ui';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [avatarMood, setAvatarMood] = useState('idle');
  const [avatarHint, setAvatarHint] = useState('NEW PLAYER!');
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setAvatarMood('loading');
    setAvatarHint('SPAWNING...');
    try {
      await register(form.username, form.email, form.password);
      toast.success('Account created. Please sign in.');
      navigate('/login');
    } catch (err) {
      setAvatarMood('error');
      setAvatarHint('CHECK FIELDS!');
      setError(apiError(err, 'Registration failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start tracking applications and let AI do the heavy lifting."
      avatarMood={avatarMood}
      avatarHint={avatarHint}
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            onMouseEnter={() => {
              setAvatarMood('submit');
              setAvatarHint('GO SIGN IN!');
            }}
            onMouseLeave={() => {
              setAvatarMood('idle');
              setAvatarHint('NEW PLAYER!');
            }}
            className="font-semibold text-brand hover:underline"
          >
            Sign in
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
              setAvatarHint('PICK A GAMERTAG!');
            }}
            onBlur={() => {
              if (!loading && !error) {
                setAvatarMood('idle');
                setAvatarHint('NEW PLAYER!');
              }
            }}
            autoComplete="username"
            required
          />
        </Field>

        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            onFocus={() => {
              setAvatarMood('email');
              setAvatarHint('DROP YOUR EMAIL');
            }}
            onBlur={() => {
              if (!loading && !error) {
                setAvatarMood('idle');
                setAvatarHint('NEW PLAYER!');
              }
            }}
            autoComplete="email"
            required
          />
        </Field>

        <Field label="Password" htmlFor="password" hint="At least 8 characters.">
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
                  setAvatarHint('NEW PLAYER!');
                }
              }}
              autoComplete="new-password"
              minLength={8}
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
              setAvatarHint('CLICK CREATE!');
            }
          }}
          onMouseLeave={() => {
            if (!loading) {
              setAvatarMood('idle');
              setAvatarHint('NEW PLAYER!');
            }
          }}
          className="voxel-btn w-full bg-[var(--voxel-grass)] text-white hover:bg-[var(--voxel-grass)]"
        >
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
