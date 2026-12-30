import { useState } from 'react';
import { Check, Eye, Lock, LogIn, Plus, RefreshCw, ShieldCheck, Star, X } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import PartnerApplicationModal from '../components/PartnerApplicationModal';

export default function Pros({ search, cityFilter, onOpenLogin }) {
  const {
    state,
    addPro,
    updatePro,
    reviewApplication,
    authSession,
    partnerQueue,
    fetchPartnerApplications,
  } = useAdmin();
  const [tab, setTab] = useState('directory');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedPartnerId, setSelectedPartnerId] = useState(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Islamabad');
  const [areas, setAreas] = useState('F-6, F-7, F-8');
  const [payoutMethod, setPayoutMethod] = useState('JazzCash');

  const q = search.trim().toLowerCase();
  const pros = state.pros.filter((p) => {
    if (cityFilter !== 'all' && p.city !== cityFilter) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      p.areas.some((a) => a.toLowerCase().includes(q))
    );
  });

  const pendingApps = authSession
    ? (partnerQueue.status === 'submitted' ? partnerQueue.items.length : 0)
    : state.proApplications.filter((a) => a.status === 'pending').length;

  const handleAddPro = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    addPro({
      name: name.trim(),
      phone: phone.trim(),
      cnicVerified: true,
      city,
      areas: areas.split(',').map((s) => s.trim()).filter(Boolean),
      categories: ['cleaning'],
      payoutMethod,
    });
    setName('');
    setPhone('');
    setShowAdd(false);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Chill Ghar Pros</h1>
          <p>CNIC-verified service professionals and incoming Become-a-Pro applications.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn" onClick={() => setShowAdd(true)}>
            <Plus size={15} /> Add Verified Pro
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <button
          className={`chip ${tab === 'directory' ? 'is-active' : ''}`}
          onClick={() => setTab('directory')}
        >
          Active Directory ({pros.length})
        </button>
        <button
          className={`chip ${tab === 'applications' ? 'is-active' : ''}`}
          onClick={() => setTab('applications')}
        >
          Pro Applications ({pendingApps.length} pending)
        </button>
      </div>

      {tab === 'directory' ? (
        <div className="card">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Pro</th>
                  <th>City & Areas</th>
                  <th>Verification</th>
                  <th>Rating & Jobs</th>
                  <th>Payout</th>
                  <th>Availability</th>
                </tr>
              </thead>
              <tbody>
                {pros.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {p.id} · {p.phone}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.city}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                        {p.areas.join(', ')}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge--ok">
                        <ShieldCheck size={12} /> CNIC Verified
                      </span>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                        <Star size={14} fill="#ffc83d" color="#ffc83d" /> {p.rating}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>
                        {' '}· {p.jobsCompleted} jobs
                      </span>
                    </td>
                    <td>{p.payoutMethod}</td>
                    <td>
                      <button
                        className={`badge ${p.status === 'available' ? 'badge--ok' : 'badge--sun'}`}
                        style={{ border: 0, cursor: 'pointer' }}
                        onClick={() =>
                          updatePro(p.id, {
                            status: p.status === 'available' ? 'busy' : 'available',
                          })
                        }
                      >
                        {p.status}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : authSession ? (
        <div style={{ display: 'grid', gap: 14 }}>
          <div className="filter-bar" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['submitted', 'approved', 'rejected', 'draft'].map((st) => (
                <button
                  key={st}
                  className={`chip ${partnerQueue.status === st ? 'is-active' : ''}`}
                  style={{ textTransform: 'capitalize' }}
                  onClick={() => fetchPartnerApplications({ status: st })}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => fetchPartnerApplications({ status: partnerQueue.status })}
              disabled={partnerQueue.loading}
            >
              <RefreshCw size={14} className={partnerQueue.loading ? 'spin' : ''} />
              {partnerQueue.loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {partnerQueue.error && (
            <div className="alert-error" role="alert">
              {partnerQueue.error}
            </div>
          )}

          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>City</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {partnerQueue.loading && partnerQueue.items.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: 20 }}>
                        <div style={{ display: 'grid', gap: 10 }}>
                          <div className="skeleton" style={{ height: 36 }} />
                          <div className="skeleton" style={{ height: 36 }} />
                          <div className="skeleton" style={{ height: 36 }} />
                        </div>
                      </td>
                    </tr>
                  )}
                  {partnerQueue.items.length === 0 && !partnerQueue.loading && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 28 }}>
                        No <strong>{partnerQueue.status}</strong> partner applications found.
                      </td>
                    </tr>
                  )}
                  {partnerQueue.items.map((app) => (
                    <tr
                      key={app.id}
                      className="table-row--clickable"
                      onClick={() => setSelectedPartnerId(app.id)}
                    >
                      <td>
                        <div style={{ fontWeight: 700 }}>{app.full_name || 'Unnamed Applicant'}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{app.phone_masked}</div>
                      </td>
                      <td>{app.city || '—'}</td>
                      <td style={{ fontSize: 12.5, color: 'var(--text-soft)' }}>
                        {app.submitted_at ? new Date(app.submitted_at).toLocaleString() : '—'}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            app.status === 'approved'
                              ? 'badge--ok'
                              : app.status === 'rejected'
                              ? 'badge--coral'
                              : 'badge--sun'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <button
                          className="btn btn--ghost btn--sm"
                          onClick={() => setSelectedPartnerId(app.id)}
                        >
                          <Eye size={13} /> Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {partnerQueue.nextCursor && (
              <div style={{ padding: 14, textAlign: 'center', borderTop: '1px solid var(--line)' }}>
                <button
                  className="btn btn--ghost btn--sm"
                  disabled={partnerQueue.loading}
                  onClick={() =>
                    fetchPartnerApplications({
                      status: partnerQueue.status,
                      cursor: partnerQueue.nextCursor,
                      append: true,
                    })
                  }
                >
                  {partnerQueue.loading ? 'Loading...' : 'Load More Applications'}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          <div className="api-connect-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="icon-pill">
                <Lock size={16} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>Connect to Live Partner Queue</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-soft)' }}>
                  Sign in with your staff admin credentials to review live CNIC documents, contacts &amp; approve/reject applications.
                </div>
              </div>
            </div>
            {onOpenLogin && (
              <button className="btn btn--sm" onClick={onOpenLogin}>
                <LogIn size={14} /> Staff Sign In
              </button>
            )}
          </div>

          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>City & Area</th>
                    <th>Skill & Experience</th>
                    <th>CNIC</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {state.proApplications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{app.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{app.phone}</div>
                      </td>
                      <td>{app.area}, {app.city}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{app.skill}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>{app.experience}</div>
                      </td>
                      <td><span className="badge">{app.cnicStatus}</span></td>
                      <td>
                        <span
                          className={`badge ${
                            app.status === 'approved'
                              ? 'badge--ok'
                              : app.status === 'rejected'
                              ? 'badge--coral'
                              : 'badge--sun'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td>
                        {app.status === 'pending' && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              className="btn btn--ok btn--sm"
                              onClick={() => reviewApplication(app.id, 'approved')}
                            >
                              <Check size={13} /> Approve
                            </button>
                            <button
                              className="btn btn--danger btn--sm"
                              onClick={() => reviewApplication(app.id, 'rejected')}
                            >
                              <X size={13} /> Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedPartnerId && (
        <PartnerApplicationModal
          partnerId={selectedPartnerId}
          onClose={() => setSelectedPartnerId(null)}
        />
      )}

      {showAdd && (
        <div className="modal-wrap" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="drawer__head">
              <h2 style={{ fontSize: 18 }}>Onboard Verified Pro</h2>
              <button className="btn btn--ghost btn--sm" onClick={() => setShowAdd(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddPro} className="drawer__body">
              <div className="form-2">
                <div className="field">
                  <label>Full Name</label>
                  <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="field">
                  <label>Mobile Number</label>
                  <input className="input" required value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="field">
                  <label>City</label>
                  <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
                    {state.cities.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Payout Method</label>
                  <select className="select" value={payoutMethod} onChange={(e) => setPayoutMethod(e.target.value)}>
                    <option value="JazzCash">JazzCash</option>
                    <option value="Easypaisa">Easypaisa</option>
                    <option value="Bank / Raast">Bank / Raast</option>
                  </select>
                </div>
                <div className="field full">
                  <label>Covered Areas (comma-separated)</label>
                  <input className="input" value={areas} onChange={(e) => setAreas(e.target.value)} />
                </div>
              </div>
              <div className="drawer__foot" style={{ padding: '14px 0 0', background: 'transparent' }}>
                <button type="button" className="btn btn--ghost" onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="btn">Add Pro</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
