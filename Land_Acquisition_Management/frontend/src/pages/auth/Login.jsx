import {useEffect,useState} from 'react';
import {Building2, Briefcase, Users, MapPin, Scale, Mail, Lock as LockIcon, ArrowLeft, Database, ChevronDown, Eye, EyeOff} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useAuth} from '../../contexts/AuthContext';
import {settingsApi} from '../../api/settingsApi';
import {api} from '../../api/client';

const ROLES = [
  {role: 'MINISTRY', name: 'Central Ministry', icon: Building2, email: 'central@example.com'},
  {role: 'STATE', name: 'State Department', icon: MapPin, email: 'state@example.com'},
  {role: 'DISTRICT', name: 'District Officer', icon: Briefcase, email: 'district@example.com'},
  {role: 'LANDOWNER', name: 'Landowner', icon: Users, email: 'landowner@example.com'},
  {role: 'LARR', name: 'LARR Authority', icon: Scale, email: 'larr@example.com'},
];

export default function Login() {
  const [background, setBackground] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDb, setShowDb] = useState(false);
  const [dbAccounts, setDbAccounts] = useState([]);
  const [showPw, setShowPw] = useState(false);
  const {login} = useAuth();

  useEffect(() => {
    settingsApi.getLoginBackground()
      .then(r => setBackground(r.data.data.value))
      .catch(() => {});
  }, []);

  const toggleDb = () => {
    if (showDb) { setShowDb(false); return; }
    if (!dbAccounts.length) {
      api.get('/auth/demo-accounts').then(r => setDbAccounts(r.data.data)).catch(() => {});
    }
    setShowDb(true);
  };

  const chooseRole = (role) => {
    setSelectedRole(role);
    setEmail(role.email);
    setPassword('');
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login({email, password});
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please check your credentials.');
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={background?{backgroundImage:`linear-gradient(rgba(20,40,65,0.88), rgba(0,60,110,0.92)), url(${background})`}:undefined}>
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
              <div><strong>Role-Based Access</strong><span>Secure access based on your organization</span></div>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">✓</div>
              <div><strong>Workflow Management</strong><span>Streamlined land acquisition processes</span></div>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">✓</div>
              <div><strong>Real-time Tracking</strong><span>Monitor project status and documentation</span></div>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="login-card">
            {!selectedRole ? (
              <>
                <div className="login-header">
                  <h2>Select Your Role</h2>
                  <p>Choose your role to continue</p>
                </div>
                <div className="role-grid">
                  {ROLES.map(({role, name, icon: IconComponent}) => (
                    <button key={role} type="button" className="role-card" onClick={() => chooseRole(role)} title={`Continue as ${name}`}>
                      <div className="role-icon"><IconComponent size={28} /></div>
                      <div className="role-info"><strong>{name}</strong></div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <button type="button" className="back-button" onClick={() => setSelectedRole(null)}><ArrowLeft size={18}/>Back to roles</button>
                <div className="login-header">
                  <h2>{selectedRole.name}</h2>
                  <p>Enter your credentials to sign in</p>
                </div>
                <form onSubmit={submit}>
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <div className="input-icon"><Mail size={18}/><input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" autoComplete="email" required disabled={loading} /></div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <div className="input-icon">
                      <LockIcon size={18}/>
                      <input id="password" type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required disabled={loading} />
                      <button type="button" className="pw-toggle" title={showPw ? 'Hide password' : 'Show password'} onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                        {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                      </button>
                    </div>
                  </div>
                  <div className="form-forgot"><Link to="/forgot-password">Forgot password?</Link></div>
                  {error && <div className="form-error">{error}</div>}
                  <button type="submit" className="primary full" disabled={loading}>{loading ? 'Signing in…' : 'Sign In'}</button>
                </form>
              </>
            )}
            {error && !selectedRole && <div className="form-error">{error}</div>}

            <button type="button" className="db-toggle" onClick={toggleDb}>
              <Database size={14}/>
              <span>{showDb ? 'Hide' : 'View'} demo accounts</span>
              <ChevronDown size={14} className={`db-chevron${showDb ? ' open' : ''}`}/>
            </button>

            {showDb && (
              <div className="db-panel">
                <div className="db-table-wrap">
                  <table className="db-table">
                    <thead>
                      <tr><th>Name</th><th>Email</th><th>Password</th><th>Phone</th><th>Role</th></tr>
                    </thead>
                    <tbody>
                      {dbAccounts.map((u, i) => (
                        <tr key={i}>
                          <td><strong>{u.name}</strong></td>
                          <td>{u.email}</td>
                          <td><code>Land@2026</code></td>
                          <td>{u.phone || '—'}</td>
                          <td><span className="db-role-badge">{u.role}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="auth-footer">Government Digital Services · Land Portal</footer>
    </div>
  );
}