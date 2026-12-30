import { useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, ShieldCheck, X } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export default function AdminLoginModal({ onClose }) {
  const { loginAdmin } = useAdmin();
  const [email, setEmail] = useState('ops@chillghar.pk');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setSubmitting(true);
    setError('');
    try {
      await loginAdmin(email.trim(), password);
      onClose();
    } catch (err) {
      const retryNote = err?.retryAfterSeconds
        ? ` (retry in ${err.retryAfterSeconds}s)`
        : '';
      setError(`${err?.message || 'Sign-in failed'}${retryNote}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-wrap" onClick={onClose}>
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="drawer__head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="icon-pill">
              <Lock size={16} />
            </div>
            <div>
              <h2 className="modal__title">Staff Admin Sign-In</h2>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Authenticate with Chill Ghar Operations API
              </div>
            </div>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal__form">
          <div className="drawer__body">
            <div className="api-hint-box">
              <ShieldCheck size={16} color="var(--violet-500)" style={{ flexShrink: 0 }} />
              <span>
                Signing in unlocks live <strong>Partner Applications</strong>, unmasked CNIC &amp;
                document review, and Approve / Reject actions.
              </span>
            </div>

            {error && (
              <div className="alert-error" role="alert">
                {error}
              </div>
            )}

            <div className="field">
              <label htmlFor="admin-login-email">Staff Email</label>
              <input
                id="admin-login-email"
                type="email"
                className="input"
                required
                autoFocus
                placeholder="ops@chillghar.pk"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="admin-login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingRight: 40 }}
                  required
                  placeholder="Enter staff password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-eye-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>

          <div className="drawer__foot">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn" disabled={submitting}>
              <LogIn size={15} /> {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
