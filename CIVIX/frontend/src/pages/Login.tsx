import React, { Suspense, lazy, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { Activity, ArrowRight, BarChart3, Lock, MapPin, Navigation, ShieldCheck, User, UserPlus, Info } from 'lucide-react';

const FloodCommandMap = lazy(() => import('../components/FloodCommandMap').then((module) => ({ default: module.FloodCommandMap })));
const MonsoonCanvas = lazy(() => import('../components/FloodCommandMap').then((module) => ({ default: module.MonsoonCanvas })));

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<'admin' | 'driver'>('admin');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault(); setError(null); setLoading(true);
    try {
      const result = mode === 'login'
        ? await authService.login(username, password)
        : await authService.register(fullName, username, password, selectedRole);
      navigate(result.user.role === 'admin' ? '/admin/live-risk-map' : '/driver/routing');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Authentication failed.');
    } finally { setLoading(false); }
  };

  const setPortal = (role: 'admin' | 'driver') => { setSelectedRole(role); setError(null); };
  const setAuthMode = (next: 'login' | 'register') => {
    setMode(next); setError(null);
    if (next === 'register') { setFullName(''); setUsername(''); setPassword(''); setSelectedRole('driver'); }
  };

  return (
    <main className="command-screen relative isolate flex min-h-svh items-center justify-center overflow-hidden px-4 py-20 text-slate-100 sm:px-6">
      <div className="absolute inset-0 z-0 bg-[#07111f]" aria-hidden="true" />
      <Suspense fallback={null}><FloodCommandMap /></Suspense>
      <div className="command-vignette absolute inset-0 z-[1]" aria-hidden="true" />
      <Suspense fallback={null}><MonsoonCanvas /></Suspense>

      <div className="telemetry-pill absolute left-1/2 top-5 z-20 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/10 bg-slate-950/75 px-4 py-2 text-[10px] font-semibold tracking-[.13em] text-slate-200 shadow-lg backdrop-blur-md sm:text-[11px]">
        <span className="live-dot" aria-hidden="true" /> LIVE MONSOON TELEMETRY: ACTIVE <span className="text-slate-500">|</span> BENGALURU
      </div>
      <aside className="radar-widget absolute right-5 top-5 z-20 hidden items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/55 p-3 backdrop-blur-md sm:flex" aria-label="Live tactical coordinates">
        <div className="radar-scope" aria-hidden="true"><span /><i /></div>
        <div><div className="mb-1 flex items-center gap-1 text-[9px] font-bold tracking-[.16em] text-cyan-300"><MapPin size={11} /> TACTICAL FIX</div><p className="font-mono text-[10px] text-slate-200">12°58&apos;17&quot;N<br />77°35&apos;40&quot;E</p></div>
      </aside>

      <section className="relative z-10 my-auto w-full max-w-[440px] animate-screen-enter">
        <div className="mb-4 flex items-center justify-center gap-2 text-[9px] font-semibold tracking-[.2em] text-slate-300/85"><Activity size={12} className="text-emerald-400" /> RESPONSE NETWORK ONLINE <span className="text-slate-500">/</span> BBMP COMMAND</div>
        <div className="rounded-2xl border border-cyan-300/20 bg-slate-950/80 p-5 shadow-[0_28px_100px_rgba(0,0,0,.62),0_0_45px_rgba(14,165,233,.08)] backdrop-blur-xl sm:p-7">
          <header className="mb-5 text-center">
            <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full border border-cyan-200/35 bg-gradient-to-br from-sky-500/30 to-blue-700/30 text-cyan-200 shadow-[0_0_30px_rgba(34,211,238,.28)]"><ShieldCheck size={24} strokeWidth={1.7} /></div>
            <div className="mb-2 inline-flex max-w-full items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-950/50 px-3 py-1 text-[10px] font-medium text-cyan-200"><span className="size-1.5 shrink-0 rounded-full bg-cyan-300" /> Bengaluru 3D Pluvial Flood &amp; Emergency Routing</div>
            <h1 className="text-balance text-[26px] font-semibold tracking-tight text-white sm:text-[29px]">Bengaluru Flood Command</h1>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-400">{mode === 'login' ? 'Sign in to Authority or Driver portal, or register a new account' : 'Register a new Driver / Customer or Authority account'}</p>
          </header>

          <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-white/[.07] bg-slate-900/90 p-1" role="tablist" aria-label="Account access mode">
            <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => setAuthMode('login')} className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${mode === 'login' ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-blue-950/50' : 'text-slate-400 hover:text-white'}`}>Sign In</button>
            <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => setAuthMode('register')} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${mode === 'register' ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-blue-950/50' : 'text-slate-400 hover:text-white'}`}><UserPlus size={14} /> Register</button>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-2.5" aria-label="Choose a portal">
            <button type="button" aria-pressed={selectedRole === 'admin'} onClick={() => setPortal('admin')} className={`rounded-xl border p-3 text-left transition-all ${selectedRole === 'admin' ? 'border-cyan-300/75 bg-cyan-950/45 shadow-[0_0_20px_rgba(34,211,238,.12)]' : 'border-slate-700/80 bg-slate-900/60 hover:border-slate-500'}`}>
              <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-white"><BarChart3 size={15} className={selectedRole === 'admin' ? 'text-cyan-300' : 'text-slate-400'} /> Authority</span><span className="block text-[11px] leading-relaxed text-slate-400">Live 3D Risk Map, Drainage &amp; Routing</span>
            </button>
            <button type="button" aria-pressed={selectedRole === 'driver'} onClick={() => setPortal('driver')} className={`rounded-xl border p-3 text-left transition-all ${selectedRole === 'driver' ? 'border-cyan-300/75 bg-cyan-950/45 shadow-[0_0_20px_rgba(34,211,238,.12)]' : 'border-slate-700/80 bg-slate-900/60 hover:border-slate-500'}`}>
              <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-white"><Navigation size={15} className={selectedRole === 'driver' ? 'text-cyan-300' : 'text-slate-400'} /> Driver / Customer</span><span className="block text-[11px] leading-relaxed text-slate-400">Live Optimal Emergency Navigation</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            {mode === 'register' && <div><label htmlFor="full-name" className="mb-1.5 block text-xs font-medium text-slate-300">Full Name</label><input id="full-name" autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Enter your full name" className="command-input w-full rounded-lg border border-slate-700/80 bg-slate-900/75 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500" /></div>}
            <div><label htmlFor="username" className="mb-1.5 block text-xs font-medium text-slate-300">Username</label><div className="relative"><User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" /><input id="username" autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} placeholder={mode === 'register' ? 'Choose a username (min 3 chars)' : 'Enter username'} className="command-input w-full rounded-lg border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500" /></div></div>
            <div><label htmlFor="password" className="mb-1.5 block text-xs font-medium text-slate-300">Password</label><div className="relative"><Lock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" /><input id="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'register' ? 'Choose a password (min 4 chars)' : 'Enter password'} className="command-input w-full rounded-lg border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500" /></div></div>
            {error && <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-400/25 bg-red-950/60 px-3 py-2.5 text-xs leading-relaxed text-red-200"><Info size={15} className="mt-0.5 shrink-0" />{error}</div>}
            <button type="submit" disabled={loading} className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/60 transition-all hover:brightness-110 focus-visible:outline-cyan-300 disabled:cursor-wait disabled:opacity-60">{loading ? (mode === 'login' ? 'Authenticating…' : 'Creating Account…') : mode === 'login' ? `Enter ${selectedRole === 'admin' ? 'Authority' : 'Driver'} Portal` : `Register as ${selectedRole === 'admin' ? 'Authority' : 'Driver'}`}<ArrowRight size={16} /></button>
          </form>
          <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-slate-500"><span className="size-1.5 rounded-full bg-emerald-400" /> Secure emergency response access</div>
        </div>
      </section>
    </main>
  );
};
