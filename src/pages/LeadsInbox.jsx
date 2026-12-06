import { CheckCircle2, MapPin, MessageSquare } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { shortDate } from '../lib/format';

export default function LeadsInbox() {
  const { state, updateMessageStatus, updateLocalityStatus } = useAdmin();

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Leads & Expansion Inbox</h1>
          <p>Website contact inquiries and customer requests for new localities.</p>
        </div>
      </div>

      <div className="grid-2">
        {/* Contact Messages */}
        <div className="card">
          <div className="card__head">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquare size={17} color="var(--violet-500)" /> Contact Messages
            </h2>
            <span className="badge">{state.contactMessages.length}</span>
          </div>
          <div className="card__body" style={{ display: 'grid', gap: 12 }}>
            {state.contactMessages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--r-md)',
                  padding: 14,
                  background: msg.status === 'unread' ? 'var(--violet-50)' : '#fff',
                  display: 'grid',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{msg.name}</strong> ·{' '}
                    <span style={{ color: 'var(--text-soft)', fontSize: 13 }}>{msg.phone}</span>
                  </div>
                  <span className={`badge ${msg.status === 'resolved' ? 'badge--ok' : 'badge--sun'}`}>
                    {msg.status}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{msg.topic}</div>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-soft)' }}>{msg.message}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{shortDate(msg.at)}</span>
                  {msg.status !== 'resolved' && (
                    <button
                      className="btn btn--ghost btn--sm"
                      onClick={() => updateMessageStatus(msg.id, 'resolved')}
                    >
                      <CheckCircle2 size={14} /> Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Locality Requests */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card__head">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={17} color="var(--violet-500)" /> Locality Requests
            </h2>
            <span className="badge">{state.localityRequests.length}</span>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Area / City</th>
                  <th>Requests</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {state.localityRequests.map((loc) => (
                  <tr key={loc.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{loc.area}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {loc.city} · {loc.phone}
                      </div>
                    </td>
                    <td><strong>{loc.count}</strong> votes</td>
                    <td>
                      <select
                        className="select"
                        style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                        value={loc.status}
                        onChange={(e) => updateLocalityStatus(loc.id, e.target.value)}
                      >
                        <option value="queued">Queued</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="launched">Launched</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
