import { useState } from 'react'; import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth'; import { Field } from '../ui';
export default function Auth({ mode }) {
  const { user, login, register } = useAuth(); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const reg = mode === 'register';
  if (user) return <Navigate to="/" replace />;
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { const d = Object.fromEntries(new FormData(e.target)); await (reg ? register(d) : login(d)); } catch (x) { setErr(x.message); } setBusy(false);
  };
  return <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-10 md:grid-cols-[1.2fr_1fr]">
    <div><p className="font-serif text-3xl font-bold text-pine">Sahulat</p>
      <h1 className="mt-4 max-w-xl font-serif text-4xl font-bold leading-tight md:text-5xl">Trusted help for your home and your health, at your door.</h1>
      <p className="mt-4 max-w-md text-slate-600">Book plumbers, electricians, cleaners, nurses and physiotherapists. Every provider with a ✓ badge has had their documents checked by our team.</p></div>
    <form onSubmit={submit} className="card space-y-1 p-6"><h2 className="mb-2 font-serif text-2xl font-bold">{reg ? 'Create your account' : 'Sign in'}</h2>
      {reg && <><Field label="I want to"><select name="role" className="input"><option value="customer">Book services</option><option value="provider">Offer services</option></select></Field>
        <Field label="Full name"><input name="name" required minLength={2} className="input" /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Phone"><input name="phone" className="input" /></Field><Field label="Area"><input name="area" className="input" placeholder="e.g. Gulshan" /></Field></div></>}
      <Field label="Email"><input name="email" type="email" required className="input" autoComplete="email" /></Field>
      <Field label={reg ? 'Password (8+ characters, a letter and a number)' : 'Password'}><input name="password" type="password" required minLength={reg ? 8 : 1} className="input" autoComplete={reg ? 'new-password' : 'current-password'} /></Field>
      <p className="min-h-[1.25rem] text-sm text-brick" role="alert">{err}</p>
      <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : reg ? 'Create account' : 'Sign in'}</button>
      <p className="pt-2 text-center text-sm text-slate-500">{reg ? <>Already registered? <Link className="text-pine underline" to="/login">Sign in</Link></> : <>New here? <Link className="text-pine underline" to="/register">Create an account</Link></>}</p></form>
  </div>;
}
