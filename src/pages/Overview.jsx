import {
  Banknote,
  CalendarCheck,
  Users,
  Inbox,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { CATEGORIES } from '../data/catalog';
import { pkr } from '../lib/format';
import StatusBadge from '../components/StatusBadge';

export default function Overview({ onNavigate, onOpenBooking }) {
  const { state } = useAdmin();

  const totalGmv = state.bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + Number(b.price || 0), 0);

  const activeBookings = state.bookings.filter((b) =>
    ['pending', 'confirmed', 'assigned', 'in_progress'].includes(b.status)
  );
  const unassignedCount = state.bookings.filter(
    (b) => !b.proId && !['completed', 'cancelled'].includes(b.status)
  ).length;

  const availablePros = state.pros.filter((p) => p.status === 'available').length;
  const pendingApps = state.proApplications.filter((a) => a.status === 'pending').length;
  const unreadMsgs = state.contactMessages.filter((m) => m.status === 'unread').length;

  // Revenue by category
  const slugToCat = new Map(state.services.map((s) => [s.slug, s.category]));
  const catTotals = CATEGORIES.map((cat) => {
    const rev = state.bookings
      .filter((b) => b.status !== 'cancelled' && slugToCat.get(b.serviceSlug) === cat.id)
      .reduce((s, b) => s + Number(b.price || 0), 0);
    return { ...cat, rev };
  }).sort((a, b) => b.rev - a.rev);

  const maxCatRev = Math.max(1, ...catTotals.map((c) => c.rev));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Operations Overview</h1>
          <p>Live snapshot across Chill Ghar bookings, verified pros, and city rollouts.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--ghost" onClick={() => onNavigate('dispatch')}>
            Open Dispatch Board <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Gross Booking Value</div>
            <div className="kpi-card__value">{pkr(totalGmv)}</div>
            <div className="kpi-card__sub">{state.bookings.length} total orders</div>
          </div>
          <div className="glyph glyph--violet"><Banknote size={20} /></div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Active Jobs</div>
            <div className="kpi-card__value">{activeBookings.length}</div>
            <div className="kpi-card__sub">
              {unassignedCount > 0 ? `${unassignedCount} awaiting Pro` : 'All assigned'}
            </div>
          </div>
          <div className="glyph glyph--sun"><CalendarCheck size={20} /></div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Pros Ready</div>
            <div className="kpi-card__value">
              {availablePros} <span style={{ fontSize: 15, color: 'var(--text-muted)' }}>/ {state.pros.length}</span>
            </div>
            <div className="kpi-card__sub">CNIC-verified field pros</div>
          </div>
          <div className="glyph glyph--ok"><Users size={20} /></div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Pending Intake</div>
            <div className="kpi-card__value">{pendingApps + unreadMsgs}</div>
            <div className="kpi-card__sub">
              {pendingApps} pro apps · {unreadMsgs} unread msgs
            </div>
          </div>
          <div className="glyph glyph--ink"><Inbox size={20} /></div>
        </div>
      </div>

      <div className="grid-2">
        {/* Recent / Attention Bookings */}
        <div className="card">
          <div className="card__head">
            <h2>Active Bookings Queue</h2>
            <button className="btn btn--ghost btn--sm" onClick={() => onNavigate('bookings')}>
              View all
            </button>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Service</th>
                  <th>Area</th>
                  <th>Safety</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeBookings.slice(0, 6).map((b) => (
                  <tr
                    key={b.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => onOpenBooking(b.id)}
                  >
                    <td>
                      <div className="table__mono">{b.id}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.customerName}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{b.serviceName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                        {b.slotDay} · {b.slotHour}
                      </div>
                    </td>
                    <td>
                      {b.area}, {b.city}
                    </td>
                    <td>
                      <span className="badge badge--ink">
                        <ShieldCheck size={12} /> {b.safetyCode}
                      </span>
                    </td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
                {activeBookings.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 28 }}>
                      No active bookings right now.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category Revenue + City Status */}
        <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
          <div className="card">
            <div className="card__head">
              <h2>Revenue by Category</h2>
              <span className="badge">PKR</span>
            </div>
            <div className="card__body" style={{ display: 'grid', gap: 12 }}>
              {catTotals.map((cat) => (
                <div key={cat.id} className="bar-row">
                  <span style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {cat.name}
                  </span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.max(4, Math.round((cat.rev / maxCatRev) * 100))}%` }}
                    />
                  </div>
                  <span style={{ textAlign: 'right', fontWeight: 700, fontSize: 12.5 }}>
                    {pkr(cat.rev)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card__head">
              <h2>City Launch Status</h2>
              <button className="btn btn--ghost btn--sm" onClick={() => onNavigate('cities')}>
                Manage
              </button>
            </div>
            <div className="card__body" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {state.cities.map((c) => (
                <div
                  key={c.id}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 12,
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: '#fbfaff',
                  }}
                >
                  <strong style={{ fontSize: 13 }}>{c.name}</strong>
                  <span
                    className={`badge ${
                      c.status === 'Live'
                        ? 'badge--ok'
                        : c.status === 'Next'
                        ? 'badge--sun'
                        : 'badge--violet'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
