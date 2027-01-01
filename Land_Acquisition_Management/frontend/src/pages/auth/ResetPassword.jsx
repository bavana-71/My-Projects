import {useState} from 'react';
import {LockKeyhole, ArrowLeft, CheckCircle} from 'lucide-react';
import {Link, useParams, useNavigate} from 'react-router-dom';
import {api} from '../../api/client';

export default function ResetPassword() {
  const nav = useNavigate();
  const {token} = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) return setError('Passwords do not match');
    if (password.length < 8) return setError('Password must be at least 8 characters long');
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, {password});
      setSuccess(true);
      setTimeout(() => nav('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reset password. The 10-minute link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-left"><div className="auth-brand"><div className="brand-mark large">LP</div><div className="brand-info"><h1>LAND PORTAL</h1><p>Digital Land Acquisition Management System</p></div></div></div>
        <div className="auth-right"><div className="login-card">
          {success ? (
            <div className="success-state"><div className="success-icon"><CheckCircle size={48} /></div><h2>Password Reset Successful</h2><p>Your password has been changed successfully.</p><div className="success-details"><p>You can now sign in with your new password.</p></div><Link to="/login" className="primary full">Go to Login</Link></div>
          ) : (
            <>
              <Link to="/login" className="back-button"><ArrowLeft size={18} />Back to Sign In</Link>
              <div className="login-header"><h2>Set New Password</h2><p>Create a new password for your account</p></div>
              <form onSubmit={submit}>
                <div className="form-group"><label htmlFor="password">New Password</label><div className="input-icon"><LockKeyhole size={18} /><input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete="new-password" required disabled={loading} /></div></div>
                <div className="form-group"><label htmlFor="confirmPassword">Confirm Password</label><div className="input-icon"><LockKeyhole size={18} /><input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" autoComplete="new-password" required disabled={loading} /></div></div>
                {error && <div className="form-error">{error}</div>}
                <button type="submit" className="primary full" disabled={loading}>{loading ? 'Resetting...' : 'Set New Password'}</button>
              </form>
              <div className="login-footer"><p>Remember your password? <Link to="/login">Sign in here</Link></p></div>
            </>
          )}
        </div></div>
      </div>
      <footer className="auth-footer">Government Digital Services · Land Portal</footer>
    </div>
  );
}
