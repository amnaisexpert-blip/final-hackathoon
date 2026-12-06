import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from './auth'; import { money } from './api';
let push = () => {}; export const toast = m => push(m);
const S = { Requested: 'bg-amber-100 text-amber-900', Accepted: 'bg-sky-100 text-sky-900', 'On the Way': 'bg-indigo-100 text-indigo-900', 'In Progress': 'bg-violet-100 text-violet-900',
  Completed: 'bg-emerald-100 text-emerald-900', Cancelled: 'bg-red-100 text-red-900', approved: 'bg-emerald-100 text-emerald-900', paid: 'bg-emerald-100 text-emerald-900', active: 'bg-emerald-100 text-emerald-900',
  pending: 'bg-amber-100 text-amber-900', processing: 'bg-amber-100 text-amber-900', rejected: 'bg-red-100 text-red-900', suspended: 'bg-red-100 text-red-900', refunded: 'bg-slate-200 text-slate-800' };
export const Badge = ({ s }) => <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${S[s] || 'bg-slate-100 text-slate-700'}`}>{s}</span>;
export const Verified = () => <span className="inline-flex items-center gap-1 rounded-full bg-pine px-2 py-0.5 text-xs font-medium text-white" title="Documents verified by Sahulat">✓ Verified</span>;
export const Field = ({ label, children }) => <label className="mb-3 block text-sm text-slate-600">{label}<div className="mt-1">{children}</div></label>;
export const Empty = ({ children }) => <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-slate-500">{children}</p>;
export function Modal({ title, onClose, children }) {
  useEffect(() => { const f = e => e.key === 'Escape' && onClose(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  return <div className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-4" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-xl bg-white p-5" onClick={e => e.stopPropagation()}>
      <div className="mb-3 flex items-center justify-between"><h3 className="font-serif text-xl font-bold">{title}</h3><button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button></div>{children}</div></div>;
}
const NAV = {
  customer: [['/browse', 'Find services'], ['/bookings', 'My bookings'], ['/wallet', 'Wallet']],
  provider: [['/jobs', 'Jobs'], ['/profile', 'Profile & verification'], ['/wallet', 'Earnings']],
  admin: [['/admin', 'Dashboard'], ['/admin/providers', 'Providers'], ['/admin/bookings', 'Bookings'], ['/admin/users', 'Users'], ['/admin/categories', 'Categories']],
};
export function Layout() {
  const { user, logout } = useAuth(); const [msg, setMsg] = useState('');
  useEffect(() => { push = m => { setMsg(m); setTimeout(() => setMsg(''), 4000); }; }, []);
  return <div className="min-h-screen">
    <header className="sticky top-0 z-30 border-b border-line bg-[#fbfcfa]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <span className="font-serif text-2xl font-bold text-pine">Sahulat</span>
        <nav className="order-last flex w-full gap-1 overflow-x-auto md:order-none md:w-auto md:flex-1">
          {NAV[user.role].map(([to, l]) => <NavLink key={to} to={to} end className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-mist text-pine' : 'text-slate-600 hover:bg-mist'}`}>{l}</NavLink>)}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {user.role !== 'admin' && <span className="rounded-full bg-mist px-3 py-1 font-semibold text-pine">{money(user.walletBalance)}</span>}
          <span className="hidden text-slate-500 sm:inline">{user.name}</span><button className="btn btn-ghost btn-sm" onClick={logout}>Sign out</button></div>
      </div></header>
    <main className="mx-auto max-w-6xl px-4 py-6"><Outlet /></main>
    {msg && <div role="status" className="fixed bottom-4 right-4 z-50 max-w-xs rounded-lg bg-pine-d px-4 py-3 text-sm text-white shadow-lg">{msg}</div>}
  </div>;
}
