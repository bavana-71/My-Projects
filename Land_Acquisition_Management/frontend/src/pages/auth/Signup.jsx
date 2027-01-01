import {useState} from 'react';
import {Mail, LockKeyhole, User, ArrowLeft, CheckCircle} from 'lucide-react';
import {Link, useNavigate} from 'react-router-dom';
import {api} from '../../api/client';

export default function Signup() {
  const nav = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = e => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const submit = async e => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);

    try {
      await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });
      setSuccess(true);
      setTimeout(() => nav('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-left">
            <div className="auth-brand">
              <div className="brand-mark large">LP</div>
              <div className="brand-info">
                <h1>LAND PORTAL</h1>
                <p>Digital Land Acquisition Management System</p>
              </div>
            </div>
          </div>

          <div className="auth-right">
            <div className="login-card">
              <div className="success-state">
                <div className="success-icon"><CheckCircle size={48} /></div>
                <h2>Account Created Successfully</h2>
                <p>Your account has been created. Please contact the administrator to activate your account and assign your role.</p>
                <div className="success-details">
                  <p>Redirecting to login page...</p>
                </div>
                <Link to="/login" className="primary full">
                  Go to Login
                </Link>
              </div>
            </div>
          </div>
        </div>

        <footer className="auth-footer">Government Digital Services · Land Portal</footer>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-left">
          <div className="auth-brand">
            <div className="brand-mark large">LP</div>
            <div className="brand-info">
              <h1>LAND PORTAL</h1>
              <p>Digital Land Acquisition Management System</p>
            </div>
          </div>

          <div className="auth-benefits">
            <div className="benefit-item">
              <div className="benefit-icon">✓</div>
              <div>
                <strong>Create Account</strong>
                <span>Set up your Land Portal account easily</span>
              </div>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">✓</div>
              <div>
                <strong>Admin Approval</strong>
                <span>Administrator will verify and activate your account</span>
              </div>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">✓</div>
              <div>
                <strong>Role Assignment</strong>
                <span>Get assigned the appropriate role for your organization</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="login-card">
            <Link to="/login" className="back-button">
              <ArrowLeft size={18} />
              Back to Sign In
            </Link>

            <div className="login-header">
              <h2>Create Account</h2>
              <p>Join the Land Portal community</p>
            </div>

            <form onSubmit={submit}>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <div className="input-icon">
                  <User size={18} />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="input-icon">
                  <Mail size={18} />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="input-icon">
                  <LockKeyhole size={18} />
                  <input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="input-icon">
                  <LockKeyhole size={18} />
                  <input
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {error && <div className="form-error">{error}</div>}

              <button type="submit" className="primary full" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <div className="login-footer">
              <p>Already have an account? <Link to="/login">Sign in here</Link></p>
            </div>
          </div>
        </div>
      </div>

      <footer className="auth-footer">Government Digital Services · Land Portal</footer>
    </div>
  );
}
