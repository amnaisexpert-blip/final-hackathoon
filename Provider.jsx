import { useEffect, useState } from 'react'; import { api } from '../api';
import { Badge, Field, Verified, toast } from '../ui';
export { Bookings as Jobs } from './Customer';
export function Profile() {
  const [p, setP] = useState(null), [cats, setCats] = useState([]), [err, setErr] = useState('');
  const load = () => api('GET', '/providers/me').then(setP); useEffect(() => { load(); api('GET', '/categories').then(setCats); }, []);
  if (!p) return <p className="text-slate-500">Loading…</p>;
  const v = p.verification;
  const save = async e => { e.preventDefault(); setErr(''); try { setP(await api('PUT', '/providers/me', Object.fromEntries(new FormData(e.target)))); toast('Profile saved.'); } catch (x) { setErr(x.message); } };
  const upload = async e => { e.preventDefault(); const f = new FormData(e.target); if (!f.get('files')?.size) return toast('Choose a file first'); try { setP(await api('POST', '/providers/me/documents', f)); e.target.reset(); toast('Document uploaded.'); } catch (x) { toast(x.message); } };
  const submit = async () => { try { setP(await api('POST', '/providers/me/submit')); toast('Submitted for review.'); } catch (x) { toast(x.message); } };
  return <div className="grid gap-6 lg:grid-cols-2">
    <div className="lg:col-span-2 card flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-slate-500">Verification status</p><div className="mt-1 flex items-center gap-2"><Badge s={v.status} />{v.status === 'approved' && <Verified />}</div>
      {v.note && <p className="mt-2 text-sm text-brick">Admin note: {v.note}</p>}
      <p className="mt-2 text-sm text-slate-600">{v.status === 'approved' ? 'Customers can find and book you.' : v.status === 'pending' ? 'Your documents are being reviewed.' : 'Complete your profile, upload documents, then submit for review.'}</p></div>
      {['unverified', 'rejected'].includes(v.status) && <button className="btn" onClick={submit}>Submit for verification</button>}</div>
    <form onSubmit={save} className="card"><h2 className="mb-3 font-serif text-xl font-bold">Professional profile</h2>
      <Field label="Service category"><select name="category" required className="input" defaultValue={p.category?._id || ''}><option value="" disabled>Choose…</option>{cats.map(c => <option key={c._id} value={c._id}>{c.group} – {c.name}</option>)}</select></Field>
      <Field label="About you"><textarea name="bio" rows={3} maxLength={600} className="input" defaultValue={p.bio} /></Field>
      <div className="grid grid-cols-3 gap-3"><Field label="Years"><input name="experienceYears" type="number" min="0" max="60" className="input" defaultValue={p.experienceYears} /></Field>
        <Field label="Price (Rs)"><input name="price" type="number" min="100" required className="input" defaultValue={p.price || ''} /></Field><Field label="Area"><input name="area" required className="input" defaultValue={p.area} /></Field></div>
      <p className="min-h-[1.25rem] text-sm text-brick" role="alert">{err}</p><button className="btn">Save profile</button></form>
    <div className="card"><h2 className="mb-3 font-serif text-xl font-bold">Verification documents</h2>
      <ul className="mb-4 space-y-2 text-sm">{p.documents.map(d => <li key={d.filename} className="flex items-center justify-between rounded-lg bg-mist px-3 py-2"><span>{d.label}: {d.original}</span><a className="text-pine underline" target="_blank" rel="noreferrer" href={`/api/providers/${p._id}/documents/${d.filename}`}>View</a></li>)}{!p.documents.length && <li className="text-slate-500">No documents yet.</li>}</ul>
      <form onSubmit={upload}><div className="grid grid-cols-2 gap-3"><Field label="Type"><select name="label" className="input"><option>CNIC</option><option>Licence</option><option>Certificate</option><option>Other</option></select></Field>
        <Field label="File (PDF, JPG, PNG · 3 MB)"><input name="files" type="file" accept=".pdf,.jpg,.jpeg,.png" className="input" /></Field></div><button className="btn btn-ghost">Upload document</button></form></div>
  </div>;
}
