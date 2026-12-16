import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

export default function UserDashboard() {
  const [quota, setQuota] = useState(null);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ title: '', description: '' });
  const [msg, setMsg] = useState(null); // {type, text}
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [q, r] = await Promise.all([api('/quota/me'), api('/requests/my')]);
    setQuota(q);
    setRequests(r.requests);
  }, []);

  useEffect(() => {
    load().catch((e) => setMsg({ type: 'error', text: e.message }));
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    try {
      const d = await api('/requests', { method: 'POST', body: form });
      setMsg({ type: 'success', text: `${d.message}. Remaining quota: ${d.quota.remaining}` });
      setForm({ title: '', description: '' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
      load().catch(() => {});
    }
  };

  const pct = quota && quota.limit > 0 ? Math.min((quota.used / quota.limit) * 100, 100) : 100;
  const exhausted = quota && quota.remaining === 0;

  return (
    <>
      <div className="card">
        <h2>My Quota</h2>
        {quota ? (
          <>
            <div className="stats">
              <div><span className="big">{quota.remaining}</span><span className="muted">remaining</span></div>
              <div><span className="big">{quota.used}</span><span className="muted">used</span></div>
              <div><span className="big">{quota.limit}</span><span className="muted">limit</span></div>
            </div>
            <div className="bar"><div className={`fill ${exhausted ? 'full' : ''}`} style={{ width: `${pct}%` }} /></div>
            {exhausted && <div className="alert error">Your quota is exhausted. New requests will be rejected.</div>}
          </>
        ) : (
          <p className="muted">Loading...</p>
        )}
      </div>

      <div className="card">
        <h2>Submit a Request</h2>
        {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}
        <form onSubmit={submit}>
          <label>Title</label>
          <input required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <label>Description</label>
          <textarea rows={3} maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button className="btn" disabled={busy}>{busy ? 'Submitting...' : 'Submit request'}</button>
        </form>
      </div>

      <div className="card">
        <h2>My Requests</h2>
        {requests.length === 0 ? (
          <p className="muted">No requests yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Title</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r._id}>
                    <td>{r.title}</td>
                    <td><span className={`badge ${r.status === 'ACCEPTED' ? 'ok' : 'bad'}`}>{r.status}</span></td>
                    <td>{new Date(r.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
