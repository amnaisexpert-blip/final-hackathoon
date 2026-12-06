import { useEffect, useState } from 'react'; import { api, money, when } from '../api';
import { Badge, Empty, Field, Modal, Verified, toast } from '../ui';
const useCats = () => { const [c, setC] = useState([]); useEffect(() => { api('GET', '/categories').then(setC); }, []); return c; };
const Bars = ({ rows }) => { const mx = Math.max(1, ...rows.map(r => r.n)); return rows.length ? <div className="space-y-2">{rows.map(r => <div key={r.name || r._id} className="text-sm"><div className="flex justify-between"><span>{r.name || r._id || 'Unknown'}</span><span className="text-slate-500">{r.n}</span></div><div className="h-2 rounded bg-mist"><div className="h-2 rounded bg-pine" style={{ width: `${r.n / mx * 100}%` }} /></div></div>)}</div> : <p className="text-sm text-slate-500">No data for these filters.</p>; };

export function Dashboard() {
  const cats = useCats(), [f, setF] = useState({}), [s, setS] = useState(null);
  const load = (p = f) => api('GET', '/admin/stats?' + new URLSearchParams(Object.entries(p).filter(([, v]) => v))).then(setS).catch(e => toast(e.message));
  useEffect(() => { load({}); }, []); const set = k => e => { const n = { ...f, [k]: e.target.value }; setF(n); load(n); };
  const T = ({ k, v, sub }) => <div className="card bg-mist"><p className="text-sm text-slate-600">{k}</p><p className="font-serif text-3xl font-bold text-pine">{v}</p>{sub && <p className="text-xs text-slate-500">{sub}</p>}</div>;
  return <><h1 className="mb-4 font-serif text-3xl font-bold">Marketplace overview</h1>
    <div className="card mb-5 grid gap-3 sm:grid-cols-4"><select className="input" onChange={set('category')}><option value="">All categories</option>{cats.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
      <select className="input" onChange={set('area')}><option value="">All areas</option>{s?.areas.map(a => <option key={a}>{a}</option>)}</select>
      <input type="date" className="input" onChange={set('from')} aria-label="From" /><input type="date" className="input" onChange={set('to')} aria-label="To" /></div>
    {!s ? <p className="text-slate-500">Loading…</p> : <>
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4"><T k="Bookings" v={s.totalBookings} /><T k="Simulated revenue" v={money(s.revenue)} sub="Platform fee on completed jobs" /><T k="Wallet volume" v={money(s.walletVolume)} sub="Paid by customers" /><T k="Customers" v={s.customers} sub={`${s.verifiedProviders} verified providers · ${s.pendingVerifications} pending`} /></div>
      <div className="grid gap-6 lg:grid-cols-3"><div className="card"><h2 className="mb-3 font-serif text-lg font-bold">By status</h2><Bars rows={Object.entries(s.byStatus).map(([name, n]) => ({ name, n }))} /></div>
        <div className="card"><h2 className="mb-3 font-serif text-lg font-bold">By category</h2><Bars rows={s.byCategory} /></div><div className="card"><h2 className="mb-3 font-serif text-lg font-bold">By area</h2><Bars rows={s.byArea} /></div></div></>}</>;
}
export function Providers() {
  const [st, setSt] = useState('pending'), [list, setList] = useState(null), [rej, setRej] = useState(null);
  const load = () => api('GET', '/admin/providers?status=' + st).then(setList); useEffect(() => { setList(null); load(); }, [st]);
  const decide = async (id, status, note) => { try { await api('PATCH', `/admin/providers/${id}/verification`, { status, note }); setRej(null); toast(`Provider ${status}.`); load(); } catch (e) { toast(e.message); } };
  return <><h1 className="mb-4 font-serif text-3xl font-bold">Provider verification</h1>
    <div className="mb-4 flex flex-wrap gap-2">{['pending', 'approved', 'rejected', 'unverified'].map(x => <button key={x} className={`btn btn-sm capitalize ${st === x ? '' : 'btn-ghost'}`} onClick={() => setSt(x)}>{x}</button>)}</div>
    {!list ? <p className="text-slate-500">Loading…</p> : !list.length ? <Empty>No providers with status “{st}”.</Empty> : <div className="grid gap-4 lg:grid-cols-2">{list.map(p => <div key={p._id} className="card">
      <div className="flex items-start justify-between"><div><h3 className="font-serif text-lg font-bold">{p.user?.name} {p.verification.status === 'approved' && <Verified />}</h3><p className="text-sm text-slate-500">{p.user?.email} · {p.user?.phone}</p></div><Badge s={p.user?.status} /></div>
      <p className="mt-2 text-sm">{p.category?.name || 'No category'} · {p.area || 'No area'} · {money(p.price)} · {p.experienceYears} yrs</p><p className="mt-1 text-sm text-slate-600">{p.bio}</p>
      <ul className="my-3 space-y-1 text-sm">{p.documents.map(d => <li key={d.filename}>{d.label}: <a className="text-pine underline" target="_blank" rel="noreferrer" href={`/api/providers/${p._id}/documents/${d.filename}`}>{d.original}</a></li>)}{!p.documents.length && <li className="text-slate-500">No documents</li>}</ul>
      {p.verification.status !== 'unverified' && <div className="flex gap-2"><button className="btn btn-sm" onClick={() => decide(p._id, 'approved')}>Approve</button><button className="btn btn-danger btn-sm" onClick={() => setRej(p)}>Reject</button></div>}</div>)}</div>}
    {rej && <Modal title={`Reject ${rej.user?.name}`} onClose={() => setRej(null)}><form onSubmit={e => { e.preventDefault(); decide(rej._id, 'rejected', new FormData(e.target).get('note')); }}>
      <Field label="Reason shown to the provider"><textarea name="note" rows={3} required maxLength={300} className="input" /></Field><button className="btn btn-danger w-full">Reject provider</button></form></Modal>}</>;
}
export function AdminBookings() {
  const cats = useCats(), [f, setF] = useState({ page: 1 }), [d, setD] = useState(null);
  const load = (p = f) => api('GET', '/admin/bookings?' + new URLSearchParams(Object.entries(p).filter(([, v]) => v))).then(setD).catch(e => toast(e.message)); useEffect(() => { load(); }, []);
  const set = k => e => { const n = { ...f, [k]: e.target.value, page: 1 }; setF(n); load(n); }; const go = page => { const n = { ...f, page }; setF(n); load(n); };
  const cancel = async id => { if (!confirm('Cancel this booking? Any payment is refunded.')) return; try { await api('PATCH', `/bookings/${id}/status`, { status: 'Cancelled' }); load(); } catch (e) { toast(e.message); } };
  return <><h1 className="mb-4 font-serif text-3xl font-bold">All bookings</h1>
    <div className="card mb-4 grid gap-3 sm:grid-cols-4"><input className="input" placeholder="Tracking ID or customer" onChange={set('search')} />
      <select className="input" onChange={set('status')}><option value="">All statuses</option>{['Requested', 'Accepted', 'On the Way', 'In Progress', 'Completed', 'Cancelled'].map(s => <option key={s}>{s}</option>)}</select>
      <select className="input" onChange={set('category')}><option value="">All categories</option>{cats.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select><input className="input" placeholder="Area" onBlur={set('area')} /></div>
    {!d ? <p className="text-slate-500">Loading…</p> : !d.items.length ? <Empty>No bookings match.</Empty> : <div className="card overflow-x-auto p-0"><table className="w-full text-sm"><thead><tr className="border-b border-line text-left text-slate-500"><th className="p-3">Tracking</th><th>Customer</th><th>Provider</th><th>Service</th><th>Area</th><th>Price</th><th>Payment</th><th>Status</th><th /></tr></thead>
      <tbody>{d.items.map(b => <tr key={b._id} className="border-b border-line last:border-0"><td className="p-3 font-mono text-xs">{b.trackingId}<br /><span className="text-slate-500">{when(b.scheduledAt)}</span></td><td>{b.customer?.name}</td><td>{b.provider?.user?.name}</td><td>{b.category?.name}</td><td>{b.area}</td><td>{money(b.price)}</td><td><Badge s={b.payment.status} /></td><td><Badge s={b.status} /></td>
        <td className="p-3">{!['Completed', 'Cancelled'].includes(b.status) && <button className="btn btn-danger btn-sm" onClick={() => cancel(b._id)}>Cancel</button>}</td></tr>)}</tbody></table></div>}
    {d?.pages > 1 && <div className="mt-4 flex items-center justify-center gap-3 text-sm"><button className="btn btn-ghost btn-sm" disabled={f.page <= 1} onClick={() => go(f.page - 1)}>Previous</button>Page {f.page} of {d.pages}<button className="btn btn-ghost btn-sm" disabled={f.page >= d.pages} onClick={() => go(f.page + 1)}>Next</button></div>}</>;
}
export function Users() {
  const [u, setU] = useState(null); const load = () => api('GET', '/admin/users').then(setU); useEffect(() => { load(); }, []);
  const toggle = async x => { try { await api('PATCH', `/admin/users/${x._id}/status`, { status: x.status === 'active' ? 'suspended' : 'active' }); load(); } catch (e) { toast(e.message); } };
  return <><h1 className="mb-4 font-serif text-3xl font-bold">Users</h1>{!u ? <p className="text-slate-500">Loading…</p> : <div className="card overflow-x-auto p-0"><table className="w-full text-sm"><thead><tr className="border-b border-line text-left text-slate-500"><th className="p-3">Name</th><th>Role</th><th>Area</th><th>Wallet</th><th>Status</th><th /></tr></thead>
    <tbody>{u.map(x => <tr key={x._id} className="border-b border-line last:border-0"><td className="p-3">{x.name}<br /><span className="text-xs text-slate-500">{x.email}</span></td><td className="capitalize">{x.role}</td><td>{x.area}</td><td>{money(x.walletBalance)}</td><td><Badge s={x.status} /></td>
      <td className="p-3"><button className="btn btn-ghost btn-sm" onClick={() => toggle(x)}>{x.status === 'active' ? 'Suspend' : 'Activate'}</button></td></tr>)}</tbody></table></div>}</>;
}
export function Categories() {
  const [c, setC] = useState([]), [err, setErr] = useState(''); const load = () => api('GET', '/categories').then(setC); useEffect(() => { load(); }, []);
  const add = async e => { e.preventDefault(); setErr(''); try { await api('POST', '/admin/categories', Object.fromEntries(new FormData(e.target))); e.target.reset(); load(); } catch (x) { setErr(x.message); } };
  const toggle = async x => { await api('PATCH', '/admin/categories/' + x._id, { active: !x.active }); load(); };
  return <><h1 className="mb-4 font-serif text-3xl font-bold">Categories</h1>
    <form onSubmit={add} className="card mb-2 grid gap-3 sm:grid-cols-[1fr_auto_auto]"><input name="name" required placeholder="New category name" className="input" /><select name="group" className="input"><option>Home</option><option>Healthcare</option></select><button className="btn">Add category</button></form>
    <p className="mb-3 min-h-[1.25rem] text-sm text-brick" role="alert">{err}</p>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{c.map(x => <div key={x._id} className="card flex items-center justify-between"><div><p className="font-medium">{x.name}</p><p className="text-xs text-slate-500">{x.group}</p></div><button className="btn btn-ghost btn-sm" onClick={() => toggle(x)}>{x.active ? 'Hide' : 'Show'}</button></div>)}</div></>;
}
