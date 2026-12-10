import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  FileText,
  Ghost,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthView({ onNotify }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (isRegister && trimmedName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        const user = await register({ name: trimmedName, email: trimmedEmail, password });
        onNotify?.(`Welcome to Ghost Paper, ${user.name}!`);
      } else {
        const user = await login({ email: trimmedEmail, password });
        onNotify?.(`Signed in as ${user.name}`);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-grid">
        <section className="auth-hero">
          <div className="brand-pill">
            <Ghost size={18} />
            <span>Ghost Paper</span>
          </div>

          <h1 className="hero-title">
            A calm, distraction-free desk for your <em>living topics</em>.
          </h1>
          <p className="hero-subtitle">
            Organize research threads, active drafts, and curated notes in one clean workspace backed
            by your MongoDB collections.
          </p>

          <div className="hero-features">
            <div className="hero-feature">
              <div className="feature-icon">
                <ShieldCheck size={18} />
              </div>
              <div>
                <h3>Protected Sessions</h3>
                <p>JWT-authenticated access with bcrypt password hashing in your users collection.</p>
              </div>
            </div>
            <div className="hero-feature">
              <div className="feature-icon">
                <FileText size={18} />
              </div>
              <div>
                <h3>Topic Curation</h3>
                <p>Create, search, filter, and update active, draft, and archived topics effortlessly.</p>
              </div>
            </div>
            <div className="hero-feature">
              <div className="feature-icon">
                <Sparkles size={18} />
              </div>
              <div>
                <h3>Existing Data Preserved</h3>
                <p>Connected directly to ghost_paper with full compatibility for existing records.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="auth-card-wrap">
          <div className="auth-card">
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={!isRegister}
                className={`auth-tab ${!isRegister ? 'is-active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isRegister}
                className={`auth-tab ${isRegister ? 'is-active' : ''}`}
                onClick={() => switchMode('register')}
              >
                Create Account
              </button>
            </div>

            <div className="auth-card-header">
              <h2>{isRegister ? 'Create your Ghost Paper account' : 'Welcome back'}</h2>
              <p>
                {isRegister
                  ? 'Register to start adding and organizing topics.'
                  : 'Sign in with your email and password to manage topics.'}
              </p>
            </div>

            {error && (
              <div className="alert-error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {isRegister && (
                <div className="field">
                  <label htmlFor="auth-name">Full Name</label>
                  <div className="input-wrap">
                    <User size={16} className="input-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      placeholder="Ada Lovelace"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="field">
                <label htmlFor="auth-email">Email Address</label>
                <div className="input-wrap">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="auth-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="auth-password">Password</label>
                <div className="input-wrap">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={isRegister ? 'Minimum 6 characters' : 'Enter your password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    required
                  />
                  <button
                    type="button"
                    className="icon-btn-inline"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                <span>
                  {submitting
                    ? isRegister
                      ? 'Creating account...'
                      : 'Signing in...'
                    : isRegister
                      ? 'Create Account'
                      : 'Sign In'}
                </span>
                {!submitting && <ArrowRight size={16} />}
              </button>
            </form>

            <p className="auth-switch-hint">
              {isRegister ? 'Already have an account?' : 'New to Ghost Paper?'}{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => switchMode(isRegister ? 'login' : 'register')}
              >
                {isRegister ? 'Sign in instead' : 'Register now'}
              </button>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
