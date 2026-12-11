import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneCall, Lock, Mail, ArrowRight, UserRound, Phone, Building2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RoleBadge } from '../components/common/StatusBadge';

const LoginPage = () => {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registration, setRegistration] = useState({
    name: '',
    email: '',
    phone: '',
    branchId: '',
    password: '',
    confirmPassword: '',
  });
  const [branches, setBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [demoInfo, setDemoInfo] = useState({ users: [], demoPassword: '' });

  const { login, register, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    api
      .get('/auth/demo-users')
      .then(({ data }) => setDemoInfo({ users: data.users || [], demoPassword: data.demoPassword || '' }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (mode !== 'register') return undefined;

    let cancelled = false;
    setLoadingBranches(true);
    api
      .get('/auth/registration-options')
      .then(({ data }) => {
        if (!cancelled) setBranches(data.branches || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              (err.request
                ? 'Cannot connect to the backend. Start it and check the API URL in frontend/.env.'
                : 'Unable to load branches for registration.')
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingBranches(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      addToast(`Welcome back, ${loggedInUser.name}`, 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (registration.password !== registration.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (registration.phone) {
      if (!/^\d{10}$/.test(registration.phone)) {
        setError('Enter a valid 10-digit mobile number.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const newUser = await register({
        name: registration.name,
        email: registration.email,
        phone: registration.phone,
        branchId: registration.branchId,
        password: registration.password,
      });
      addToast(`Account created. Welcome, ${newUser.name}`, 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create your account.');
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (nextMode) => {
    setError('');
    setMode(nextMode);
  };

  const fillDemoUser = (demoEmail) => {
    setEmail(demoEmail);
    setPassword(demoInfo.demoPassword);
    setError('');
  };

  return (
    <div
      className="min-h-screen w-full relative flex items-center justify-center md:justify-start bg-slate-100 bg-cover bg-center bg-no-repeat overflow-y-auto"
      style={{
        backgroundImage: "url('/login-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Responsive readability overlay: stronger on mobile/tablet, subtle on desktop left */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-blue-50/70 to-white/80 md:bg-gradient-to-r md:from-white/55 md:via-white/20 md:to-transparent pointer-events-none" />

      {/* Left-aligned glassmorphism login container */}
      <div className="relative z-10 w-full max-w-md mx-4 my-6 sm:mx-8 md:ml-10 lg:ml-16 xl:ml-24 space-y-4">
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-white/80 ring-1 ring-blue-900/5 shadow-[0_20px_50px_rgba(11,25,44,0.14)] p-6 sm:p-8 space-y-5">
          {/* Brand Header */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-navy-900 flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
              <PhoneCall className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-navy-900">
                MY CONNECT
              </h1>
              <p className="text-[11px] uppercase tracking-wider text-blue-700 font-semibold">
                Multi-Branch Telecalling ERP & CRM
              </p>
            </div>
          </div>

          <div className="border-t border-blue-100/80 pt-4">
            <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100/90 p-1" role="group" aria-label="Account options">
              <button
                type="button"
                onClick={() => switchMode('login')}
                aria-pressed={mode === 'login'}
                className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                  mode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                aria-pressed={mode === 'register'}
                className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                  mode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Register
              </button>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-navy-900">
              {mode === 'login' ? 'Sign in to workspace' : 'Create your account'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {mode === 'login'
                ? 'Enter your enterprise credentials to access your role dashboard.'
                : 'Register as an employee in MY CONNECT Enterprise.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50/95 border border-red-200 text-xs font-semibold text-red-700 shadow-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" hidden={mode !== 'login'}>
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-navy-900 mb-1.5"
              >
                Work Email
              </label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@myconnect.io"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-300/90 text-sm text-navy-900 placeholder:text-slate-400 hover:border-blue-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-navy-900 mb-1.5"
              >
                Password
              </label>
              <div className="relative group">
                <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-300/90 text-sm text-navy-900 placeholder:text-slate-400 hover:border-blue-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-navy-900 via-blue-700 to-cyan-600 hover:from-navy-800 hover:via-blue-600 hover:to-cyan-500 text-white text-sm font-semibold shadow-lg shadow-blue-700/25 hover:shadow-blue-600/35 focus:outline-none focus:ring-4 focus:ring-blue-500/30 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4 text-cyan-200" />
            </button>
          </form>

          {mode === 'register' && (
            <form onSubmit={handleRegistrationSubmit} className="space-y-3">
              <div>
                <label htmlFor="register-name" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Full Name
                </label>
                <div className="relative group">
                  <UserRound className="w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={registration.name}
                    onChange={(e) => setRegistration({ ...registration, name: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-300/90 text-sm text-navy-900 hover:border-blue-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Work Email
                </label>
                <div className="relative group">
                  <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={registration.email}
                    onChange={(e) => setRegistration({ ...registration, email: e.target.value })}
                    placeholder="name@myconnect.io"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-300/90 text-sm text-navy-900 placeholder:text-slate-400 hover:border-blue-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-phone" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Mobile Number <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <div className="relative group">
                  <Phone className="w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    title="Enter exactly 10 digits."
                    value={registration.phone}
                    onChange={(e) => setRegistration({ ...registration, phone: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-300/90 text-sm text-navy-900 hover:border-blue-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15 transition-all"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">Optional; enter exactly 10 digits.</p>
              </div>

              <div>
                <label htmlFor="register-branch" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Branch
                </label>
                <div className="relative group">
                  <Building2 className="w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    id="register-branch"
                    required
                    value={registration.branchId}
                    onChange={(e) => setRegistration({ ...registration, branchId: e.target.value })}
                    disabled={loadingBranches || branches.length === 0}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-300/90 text-sm text-navy-900 hover:border-blue-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15 transition-all disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      {loadingBranches ? 'Loading branches...' : 'Select your branch'}
                    </option>
                    {branches.map((branch) => (
                      <option key={branch._id} value={branch._id}>
                        {branch.name}{branch.city ? ` - ${branch.city}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="register-password" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Password
                </label>
                <div className="relative group">
                  <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={registration.password}
                    onChange={(e) => setRegistration({ ...registration, password: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-300/90 text-sm text-navy-900 hover:border-blue-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-confirm-password" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative group">
                  <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={registration.confirmPassword}
                    onChange={(e) => setRegistration({ ...registration, confirmPassword: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-300/90 text-sm text-navy-900 hover:border-blue-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || loadingBranches || branches.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-navy-900 via-blue-700 to-cyan-600 hover:from-navy-800 hover:via-blue-600 hover:to-cyan-500 text-white text-sm font-semibold shadow-lg shadow-blue-700/25 hover:shadow-blue-600/35 focus:outline-none focus:ring-4 focus:ring-blue-500/30 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4 text-cyan-200" />
              </button>
            </form>
          )}
        </div>

        {mode === 'login' && demoInfo.users.length > 0 && (
          <div className="bg-white/75 backdrop-blur-md rounded-2xl border border-white/80 ring-1 ring-blue-900/5 p-4 sm:p-5 shadow-[0_12px_35px_rgba(11,25,44,0.10)]">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                Demo Accounts (Click to Autofill)
              </p>
              <span className="text-[11px] font-mono font-semibold text-blue-700 bg-blue-50/90 border border-blue-200/70 px-2 py-0.5 rounded-md">
                {demoInfo.demoPassword}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {demoInfo.users.map((u) => (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => fillDemoUser(u.email)}
                  className="text-left p-2.5 rounded-xl bg-white/80 border border-slate-200/80 hover:border-blue-400 hover:bg-blue-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-navy-900 truncate">{u.name}</span>
                    <RoleBadge role={u.role} label={u.roleLabel} />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 truncate">{u.email}</p>
                  <p className="text-[10px] text-slate-500 truncate">{u.branchName}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
