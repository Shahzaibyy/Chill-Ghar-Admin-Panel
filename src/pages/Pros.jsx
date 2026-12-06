import { useState } from 'react';
import { Check, Plus, ShieldCheck, Star, X } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export default function Pros({ search, cityFilter }) {
  const { state, addPro, updatePro, reviewApplication } = useAdmin();
  const [tab, setTab] = useState('directory');
  const [showAdd, setShowAdd] = useState(false);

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

  const pendingApps = state.proApplications.filter((a) => a.status === 'pending');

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
      ) : (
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
