import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [report, setReport] = useState(null);
  const [edits, setEdits] = useState({}); // userId -> limit string
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const [u, r] = await Promise.all([api('/admin/users'), api('/admin/reports')]);
    setUsers(u.users);
    setReport(r);
  }, []);

  useEffect(() => {
    load().catch((e) => setMsg({ type: 'error', text: e.message }));
  }, [load]);

  const save = async (u, resetUsed = false) => {
    setMsg(null);
    const limit = edits[u._id] ?? u.limit;
    try {
      await api(`/admin/quota/${u._id}`, { method: 'PUT', body: { limit: Number(limit), resetUsed } });
      setMsg({ type: 'success', text: `Quota updated for ${u.name}` });
      setEdits((e) => {
        const { [u._id]: _removed, ...rest } = e;
        return rest;
      });
      await load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const cancelRequest = async (r) => {
    if (!window.confirm(`Cancel the request "${r.title}"?`)) return;
    setMsg(null);
    try {
      await api(`/admin/requests/${r._id}/cancel`, { method: 'PUT' });
      setMsg({ type: 'success', text: 'Request cancelled and quota returned' });
      await load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const rejectRequest = async (r) => {
    if (!window.confirm(`Reject the request "${r.title}"? This will return one quota unit.`)) return;
    setMsg(null);
    try {
      await api(`/admin/requests/${r._id}/reject`, { method: 'PUT' });
      setMsg({ type: 'success', text: 'Request rejected and quota returned' });
      await load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <>
      {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}

      {report && (
        <div className="card">
          <h2>Usage Summary</h2>
          <div className="stats">
            <div><span className="big">{report.totals.users}</span><span className="muted">users</span></div>
            <div><span className="big">{report.totals.accepted}</span><span className="muted">accepted</span></div>
            <div><span className="big">{report.totals.rejected}</span><span className="muted">rejected</span></div>
          </div>
        </div>
      )}

      <div className="card">
        <h2>Quota Management</h2>
        {users.length === 0 ? (
          <p className="muted">No users registered yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>User</th><th>Used</th><th>Remaining</th><th>Limit</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}<br /><span className="muted small">{u.email}</span></td>
                    <td>{u.used}</td>
                    <td>{u.remaining}</td>
                    <td>
                      <input
                        className="inline"
                        type="number"
                        min="0"
                        value={edits[u._id] ?? u.limit}
                        onChange={(e) => setEdits({ ...edits, [u._id]: e.target.value })}
                      />
                    </td>
                    <td className="actions">
                      <button className="btn small" onClick={() => save(u)}>Save</button>
                      <button className="btn ghost small" onClick={() => save(u, true)}>Save + reset used</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {report && (
        <>
          <div className="card">
            <h2>Usage Report (per user)</h2>
            <div className="table-wrap">
              <table>
                <thead><tr><th>User</th><th>Accepted</th><th>Rejected</th><th>Used / Limit</th></tr></thead>
                <tbody>
                  {report.perUser.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.accepted}</td>
                      <td>{u.rejected}</td>
                      <td>{u.used} / {u.limit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>Recent Requests</h2>
            {report.recent.length === 0 ? (
              <p className="muted">No requests yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>User</th><th>Title</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
                  <tbody>
                    {report.recent.map((r) => (
                      <tr key={r._id}>
                        <td>{r.user?.name || 'deleted'}</td>
                        <td>{r.title}</td>
                        <td><span className={`badge ${r.status === 'ACCEPTED' ? 'ok' : 'bad'}`}>{r.status}</span></td>
                        <td>{new Date(r.createdAt).toLocaleString()}</td>
                        <td>
                          {r.status === 'ACCEPTED' && (
                            <>
                              <button className="btn ghost small" onClick={() => rejectRequest(r)}>Reject</button>
                              <button className="btn ghost small" onClick={() => cancelRequest(r)}>Cancel</button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

          
            
