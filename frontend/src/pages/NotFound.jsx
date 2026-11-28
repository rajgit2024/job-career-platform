import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/ui';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="bg-linear-to-r from-indigo-500 to-fuchsia-500 bg-clip-text text-8xl font-extrabold text-transparent">
        404
      </p>
      <h1 className="mt-4 text-2xl font-bold text-fg">This page took a wrong turn</h1>
      <p className="mt-2 text-sm text-muted">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/dashboard" className={buttonClasses('primary', 'lg', 'mt-8')}>
        Back to dashboard
      </Link>
    </div>
  );
}