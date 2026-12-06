import { useEffect, useRef, useState } from 'react';
import { api, money, newKey, when } from '../api'; import { useAuth } from '../auth';
import { Badge, Empty, Field, Modal, Verified, toast } from '../ui';

export function Browse() {
  const [cats, setCats] = useState([]), [list, setList] = useState(null), [book, setBook] = useState(null), [f, setF] = useState({});
  const search = (p = f) => { const q = new URLSearchParams(Object.entries(p).filter(([, v]) => v)); api('GET', '/providers?' + q).then(setList).catch(e => toast(e.message)); };
  useEffect(() => { api('GET', '/categories').then(setCats); search({}); }, []);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  return <>
    <h1 className="mb-4 font-serif text-3xl font-bold">Find a service</h1>
    <form onSubmit={e => { e.preventDefault(); search(); }} className="card mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <input className="input lg:col-span-2" placeholder="Search (e.g. leak, nursing)" onChange={set('q')} />
      <select className="input" onChange={set('category')}><option value="">All categories</option>{cats.map(c => <option key={c._id} value={c._id}>{c.group} – {c.name}</option>)}</select>
      <input className="input" placeholder="Area" onChange={set('area')} /><input className="input" type="number" min="0" placeholder="Max price" onChange={set('max')} /><button className="btn">Search</button></form>
    {!list ? <p className="text-slate-500">Loading…</p> : !list.length ? <Empty>No verified providers match. Try a wider area or price.</Empty> :
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map(p => <div key={p.id} className="card flex flex-col">
        <div className="flex items-start justify-between gap-2"><h3 className="font-serif text-lg font-bold">{p.name}</h3>{p.verified && <Verified />}</div>
        <p className="text-sm text-slate-500">{p.category?.name} · {p.area} · {p.experienceYears} yrs</p><p className="my-2 flex-1 text-sm">{p.bio || 'No bio yet.'}</p>
        <div className="flex items-center justify-between"><span className="font-semibold text-pine">{money(p.price)}</span><button className="btn btn-sm" onClick={() => setBook(p)}>Book</button></div></div>)}</div>}
    {book && <BookModal p={book} onClose={() => setBook(null)} />}
  </>;
}
function BookModal({ p, onClose }) {
  const [err, setErr] = useState('');
  const submit = async e => {
    e.preventDefault(); setErr('');
    try { const d = Object.fromEntries(new FormData(e.target)); const b = await api('POST', '/bookings', { ...d, providerId: p.id, scheduledAt: new Date(d.scheduledAt).toISOString() });
      toast(`Booking ${b.trackingId} sent.`); onClose(); } catch (x) { setErr(x.message); }
  };
  return <Modal title={`Book ${p.name}`} onClose={onClose}><p className="mb-3 text-sm text-slate-600">{p.category?.name} · {money(p.price)}. You can pay from your wallet once the booking exists.</p>
    <form onSubmit={submit}><Field label="Date and time"><input name="scheduledAt" type="datetime-local" required className="input" /></Field>
      <Field label="Service address"><textarea name="address" required minLength={5} rows={2} className="input" /></Field>
      <Field label="Notes (optional)"><input name="notes" className="input" maxLength={300} /></Field>
      <p className="min-h-[1.25rem] text-sm text-brick" role="alert">{err}</p><button className="btn w-full">Send booking request</button></form></Modal>;
}

const STEPS = ['Requested', 'Accepted', 'On the Way', 'In Progress', 'Completed'];
const NEXT = { Requested: ['Accepted', 'Accept'], Accepted: ['On the Way', 'I am on the way'], 'On the Way': ['In Progress', 'Start job'], 'In Progress': ['Completed', 'Mark completed'] };
// Shared by customer ("My bookings") and provider ("Jobs"); the server decides what each role may do.
export function Bookings() {
  const { user, refresh } = useAuth(); const role = user.role;
  const [list, setList] = useState(null), [pay, setPay] = useState(null), [rc, setRc] = useState(null), [open, setOpen] = useState(null);
  const load = () => api('GET', '/bookings').then(setList).catch(e => toast(e.message));
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);   // light polling keeps status current
  const setStatus = async (id, status) => { if (status === 'Cancelled' && !confirm('Cancel this booking?')) return; try { await api('PATCH', `/bookings/${id}/status`, { status }); load(); refresh(); } catch (e) { toast(e.message); } };
  const confirmPay = async () => { try { await api('POST', '/payments/pay', { bookingId: pay.b._id }, { 'Idempotency-Key': pay.key }); toast('Payment successful.'); setPay(null); load(); refresh(); } catch (e) { toast(e.message); } };
  const receipt = async id => { try { setRc(await api('GET', '/payments/receipt/' + id)); } catch (e) { toast(e.message); } };
  return <>
    <h1 className="mb-4 font-serif text-3xl font-bold">{role === 'customer' ? 'My bookings' : 'Jobs'}</h1>
    {!list ? <p className="text-slate-500">Loading…</p> : !list.length ? <Empty>{role === 'customer' ? 'No bookings yet. Find a service to get started.' : 'No job requests yet. Complete verification so customers can book you.'}</Empty> :
      <div className="grid gap-4 lg:grid-cols-2">{list.map(b => { const i = STEPS.indexOf(b.status); return <div key={b._id} className="card">
        <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-sm font-semibold">{b.trackingId}</span><Badge s={b.status} /></div>
        <p className="mt-1 font-serif text-lg font-bold">{b.category?.name}</p>
        <p className="text-sm text-slate-500">{when(b.scheduledAt)} · {money(b.price)} · <Badge s={b.payment.status} /></p>
        {i >= 0 && <ol className="my-3 flex gap-1" aria-label="Progress">{STEPS.map((s, k) => <li key={s} className="flex-1"><div className={`h-1.5 rounded ${k <= i ? 'bg-pine' : 'bg-line'}`} /><span className="hidden text-[10px] text-slate-500 sm:block">{s}</span></li>)}</ol>}
        <p className="text-sm">{role === 'customer' ? <>Provider: <b>{b.provider?.user?.name}</b></> : <>Customer: <b>{b.customer?.name}</b>{b.customer?.phone ? ` · ${b.customer.phone}` : ''}</>}<br />
          {b.address ? <>Address: {b.address}</> : <span className="text-slate-500">Address is shared once you accept the job.</span>}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {role === 'customer' && b.payment.status === 'unpaid' && b.status !== 'Cancelled' && <button className="btn btn-sm" onClick={() => setPay({ b, key: newKey() })}>Pay {money(b.price)}</button>}
          {['paid', 'refunded'].includes(b.payment.status) && <button className="btn btn-ghost btn-sm" onClick={() => receipt(b._id)}>Receipt</button>}
          {role === 'provider' && NEXT[b.status] && <button className="btn btn-sm" onClick={() => setStatus(b._id, NEXT[b.status][0])}>{NEXT[b.status][1]}</button>}
          {['Requested', 'Accepted'].includes(b.status) && <button className="btn btn-danger btn-sm" onClick={() => setStatus(b._id, 'Cancelled')}>{role === 'provider' && b.status === 'Requested' ? 'Decline' : 'Cancel'}</button>}
          <button className="btn btn-ghost btn-sm" onClick={() => setOpen(open === b._id ? null : b._id)}>History</button></div>
        {open === b._id && <ul className="mt-3 space-y-1 border-t border-line pt-2 text-xs text-slate-600">{b.history.map((h, k) => <li key={k}>{when(h.at)} – {h.status}</li>)}</ul>}</div>; })}</div>}
    {pay && <Modal title="Confirm payment" onClose={() => setPay(null)}><p className="mb-4 text-sm">Pay <b>{money(pay.b.price)}</b> from your wallet for booking <b>{pay.b.trackingId}</b>? The amount is held until the job is completed. Retrying this dialog never charges twice.</p>
      <p className="mb-4 text-sm text-slate-500">Wallet balance: {money(user.walletBalance)}</p><button className="btn w-full" onClick={confirmPay}>Pay now</button></Modal>}
    {rc && <Modal title="Payment receipt" onClose={() => setRc(null)}><dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">{[['Receipt no.', rc.receiptNo], ['Booking', rc.trackingId], ['Service', rc.service], ['Customer', rc.customer], ['Provider', rc.provider], ['Amount', money(rc.amount)], ['Payment', rc.paymentStatus], ['Paid on', rc.paidAt && when(rc.paidAt)]].map(([k, v]) => <><dt className="text-slate-500">{k}</dt><dd className="font-medium">{v}</dd></>)}</dl>
      <button className="btn btn-ghost mt-4 w-full" onClick={() => window.print()}>Print</button><p className="mt-2 text-xs text-slate-500">Simulated payment. No real money moved.</p></Modal>}
  </>;
}

export function Wallet() {
  const { user, refresh } = useAuth(); const [w, setW] = useState(null), [amt, setAmt] = useState(1000); const key = useRef(newKey());
  const load = () => api('GET', '/wallet').then(setW).catch(e => toast(e.message)); useEffect(() => { load(); }, []);
  const topup = async () => { try { await api('POST', '/wallet/topup', { amount: Number(amt) }, { 'Idempotency-Key': key.current }); key.current = newKey(); toast('Wallet topped up (simulated).'); load(); refresh(); } catch (e) { toast(e.message); } };
  return <>
    <h1 className="mb-4 font-serif text-3xl font-bold">{user.role === 'customer' ? 'Wallet' : 'Earnings'}</h1>
    <div className="mb-5 grid gap-4 sm:grid-cols-2"><div className="card bg-mist"><p className="text-sm text-slate-600">Balance</p><p className="font-serif text-4xl font-bold text-pine">{money(w?.balance)}</p></div>
      {user.role === 'customer' && <div className="card"><p className="mb-2 text-sm text-slate-600">Add simulated funds</p><div className="flex flex-wrap gap-2">{[500, 1000, 5000].map(a => <button key={a} className={`btn btn-sm ${amt == a ? '' : 'btn-ghost'}`} onClick={() => setAmt(a)}>{money(a)}</button>)}
        <input type="number" min="100" max="100000" className="input w-28" value={amt} onChange={e => setAmt(e.target.value)} aria-label="Amount" /><button className="btn" onClick={topup}>Top up</button></div></div>}</div>
    <h2 className="mb-2 font-serif text-xl font-bold">Transactions</h2>
    {!w?.transactions.length ? <Empty>No transactions yet.</Empty> : <div className="card overflow-x-auto p-0"><table className="w-full text-sm"><thead><tr className="border-b border-line text-left text-slate-500"><th className="p-3">Date</th><th>Type</th><th>Booking</th><th>Receipt</th><th className="text-right">Amount</th><th className="p-3 text-right">Balance</th></tr></thead>
      <tbody>{w.transactions.map(t => <tr key={t._id} className="border-b border-line last:border-0"><td className="p-3">{when(t.createdAt)}</td><td className="capitalize">{t.type}</td><td className="font-mono text-xs">{t.booking?.trackingId || '–'}</td><td className="font-mono text-xs">{t.receiptNo}</td>
        <td className={`text-right font-medium ${t.amount < 0 ? 'text-brick' : 'text-pine'}`}>{t.amount < 0 ? '−' : '+'}{money(Math.abs(t.amount))}</td><td className="p-3 text-right">{money(t.balanceAfter)}</td></tr>)}</tbody></table></div>}
  </>;
}
