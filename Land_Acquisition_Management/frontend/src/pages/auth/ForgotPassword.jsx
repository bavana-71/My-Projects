import {useState} from 'react';
import {Smartphone, Lock as LockIcon, ArrowLeft, CheckCircle} from 'lucide-react';
import {Link} from 'react-router-dom';
import {api} from '../../api/client';

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const verifyMobile = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const {data} = await api.post('/auth/forgot-password', {phone});
      setResetToken(data.data.resetToken);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to verify mobile number. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = async e => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${resetToken}`, {password, confirmPassword});
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-left">
          <div className="auth-brand">
            <div className="brand-mark large">LP</div>
            <div className="brand-info"><h1>LAND PORTAL</h1><p>Digital Land Acquisition Management System</p></div>
          </div>
          <div className="auth-benefits">
            <div className="benefit-item"><div className="benefit-icon">✓</div><div><strong>Mobile Verification</strong><span>Verify your registered mobile number</span></div></div>
            <div className="benefit-item"><div className="benefit-icon">✓</div><div><strong>Set New Password</strong><span>Create a new password to regain access</span></div></div>
          </div>
        </div>
        <div className="auth-right"><div className="login-card">
          {success ? (
            <div className="success-state">
              <div className="success-icon"><CheckCircle size={48} /></div>
              <h2>Password Updated</h2>
              <p>Your password has been reset successfully. You can now sign in with your new password.</p>
              <Link to="/login" className="primary full">Return to Login</Link>
            </div>
          ) : step === 1 ? (
            <>
              <Link to="/login" className="back-button"><ArrowLeft size={18} />Back to Sign In</Link>
              <div className="login-header"><h2>Reset Password</h2><p>Verify your registered mobile number</p></div>
              <form onSubmit={verifyMobile}>
                <div className="form-group"><label htmlFor="phone">Mobile Number</label><div className="input-icon"><Smartphone size={18} /><input id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Enter registered mobile number" autoComplete="tel" required disabled={loading} /></div></div>
                {error && <div className="form-error">{error}</div>}
                <button type="submit" className="primary full" disabled={loading}>{loading ? 'Verifying…' : 'Verify Mobile Number'}</button>
              </form>
            </>
          ) : (
            <>
              <button type="button" className="back-button" onClick={() => {setStep(1);setError('');}}><ArrowLeft size={18} />Change mobile number</button>
              <div className="login-header"><h2>Set New Password</h2><p>Enter your new password for the verified account</p></div>
              <form onSubmit={reset}>
                <div className="form-group"><label htmlFor="password">New Password</label><div className="input-icon"><LockIcon size={18} /><input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimum 8 characters" autoComplete="new-password" required disabled={loading} /></div></div>
                <div className="form-group"><label htmlFor="confirm">Confirm New Password</label><div className="input-icon"><LockIcon size={18} /><input id="confirm" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter new password" autoComplete="new-password" required disabled={loading} /></div></div>
                {error && <div className="form-error">{error}</div>}
                <button type="submit" className="primary full" disabled={loading}>{loading ? 'Resetting…' : 'Reset Password'}</button>
              </form>
            </>
          )}
        </div></div>
      </div>
      <footer className="auth-footer">Government Digital Services · Land Portal</footer>
    </div>
  );
}