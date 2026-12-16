import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER', adminSecret: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const body = { ...form };
      if (body.role !== 'ADMIN') delete body.adminSecret;
      await register(body);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card narrow">
      <h2>Register</h2>
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={submit}>
        <label>Name</label>
        <input required value={form.name} onChange={set('name')} />
        <label>Email</label>
        <input type="email" required value={form.email} onChange={set('email')} />
        <label>Password (min 6 chars)</label>
        <input type="password" required minLength={6} value={form.password} onChange={set('password')} />
        <label>Role</label>
        <select value={form.role} onChange={set('role')}>
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        {form.role === 'ADMIN' && (
          <>
            <label>Admin secret</label>
            <input type="password" required value={form.adminSecret} onChange={set('adminSecret')} />
          </>
        )}
        <button className="btn" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}
