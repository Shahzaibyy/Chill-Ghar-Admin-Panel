import { useState } from 'react';
import { X, ShieldCheck, MapPin, Phone, Clock, UserCheck, CreditCard } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { BOOKING_STATUSES } from '../data/catalog';
import { pkr, shortDate } from '../lib/format';
import StatusBadge from './StatusBadge';

export default function BookingDrawer({ bookingId, onClose }) {
  const { state, updateBooking, assignProToBooking, notify } = useAdmin();
  const booking = state.bookings.find((b) => b.id === bookingId);
  const [notes, setNotes] = useState(booking?.notes || '');

  if (!booking) return null;

  const assignedPro = state.pros.find((p) => p.id === booking.proId);
  const eligiblePros = state.pros.filter(
    (p) => p.city === booking.city || p.status === 'available'
  );

  const handleStatusChange = (nextStatus) => {
    updateBooking(booking.id, { status: nextStatus });
    notify(`${booking.id} marked as ${nextStatus.replace('_', ' ')}`);
  };

  const handleSaveNotes = () => {
    updateBooking(booking.id, { notes });
    notify('Ops notes saved');
  };

  return (
    <div className="overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label="Booking details">
        <div className="drawer__head">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h2 style={{ fontSize: 19 }}>{booking.id}</h2>
              <StatusBadge status={booking.status} />
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              Created {shortDate(booking.createdAt)}
            </div>
          </div>
          <button className="btn btn--ghost btn--sm" onClick={onClose} aria-label="Close drawer">
            <X size={16} />
          </button>
        </div>

        <div className="drawer__body">
          {/* Safety Code Banner */}
          <div
            style={{
              background: 'var(--ink)',
              color: '#fff',
              borderRadius: 'var(--r-md)',
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={20} color="#ffc83d" />
              <div>
                <div style={{ fontSize: 12, opacity: 0.75 }}>4-Digit Safety Code</div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>Verify with customer on arrival</div>
              </div>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '0.12em',
                color: 'var(--sun)',
              }}
            >
              {booking.safetyCode}
            </div>
          </div>

          {/* Service & Price */}
          <div className="card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{booking.serviceName}</div>
                <div style={{ fontSize: 13, color: 'var(--text-soft)' }}>
                  Package: {booking.packageName} · Repeat: {booking.repeat}
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18 }}>
                {pkr(booking.price)}
              </div>
            </div>
            <div
              style={{
                marginTop: 10,
                paddingTop: 10,
                borderTop: '1px solid var(--line)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 13,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-soft)' }}>
                <CreditCard size={15} /> {booking.paymentMethod}
              </span>
              <button
                className={`badge ${booking.paymentStatus === 'Paid' ? 'badge--ok' : 'badge--sun'}`}
                style={{ border: 0, cursor: 'pointer' }}
                onClick={() => {
                  const next = booking.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
                  updateBooking(booking.id, { paymentStatus: next });
                  notify(`Payment marked ${next}`);
                }}
              >
                {booking.paymentStatus} (click to toggle)
              </button>
            </div>
          </div>

          {/* Customer & Address */}
          <div style={{ display: 'grid', gap: 8, fontSize: 13.5 }}>
            <div style={{ fontWeight: 700, fontSize: 12, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Customer & Slot
            </div>
            <div><strong>{booking.customerName}</strong></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text-soft)' }}>
              <Phone size={14} /> {booking.customerPhone}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text-soft)' }}>
              <MapPin size={14} /> {booking.address}, {booking.area}, {booking.city}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text-soft)' }}>
              <Clock size={14} /> {booking.slotDay} at {booking.slotHour}
            </div>
          </div>

          {/* Assign Pro */}
          <div className="field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <UserCheck size={14} /> Assigned Chill Ghar Pro
            </label>
            <select
              className="select"
              value={booking.proId || ''}
              onChange={(e) => {
                if (e.target.value) assignProToBooking(booking.id, e.target.value);
              }}
            >
              <option value="">Unassigned — select a Pro</option>
              {eligiblePros.map((pro) => (
                <option key={pro.id} value={pro.id}>
                  {pro.name} ({pro.city} · ★ {pro.rating} · {pro.status})
                </option>
              ))}
            </select>
            {assignedPro && (
              <div style={{ fontSize: 12.5, color: 'var(--text-soft)' }}>
                Phone: {assignedPro.phone} · Payout: {assignedPro.payoutMethod}
              </div>
            )}
          </div>

          {/* Status Workflow */}
          <div className="field">
            <label>Booking Status</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {BOOKING_STATUSES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chip ${booking.status === s.id ? 'is-active' : ''}`}
                  onClick={() => handleStatusChange(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ops Notes */}
          <div className="field">
            <label>Operations Notes</label>
            <textarea
              className="textarea"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Gate code, special instructions, customer preferences..."
            />
          </div>
        </div>

        <div className="drawer__foot">
          <button className="btn btn--ghost" onClick={onClose}>Close</button>
          <button className="btn" onClick={handleSaveNotes}>Save Notes</button>
        </div>
      </aside>
    </div>
  );
}
