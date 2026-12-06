import { ArrowRight, MapPin, ShieldCheck, User } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { pkr } from '../lib/format';

const COLUMNS = [
  { id: 'queue', title: 'Unassigned / Confirmed', statuses: ['pending', 'confirmed'], next: 'assigned' },
  { id: 'assigned', title: 'Pro Assigned', statuses: ['assigned'], next: 'in_progress' },
  { id: 'in_progress', title: 'In Progress', statuses: ['in_progress'], next: 'completed' },
  { id: 'completed', title: 'Completed', statuses: ['completed'], next: null },
];

export default function Dispatch({ cityFilter, onOpenBooking }) {
  const { state, updateBooking, assignProToBooking, notify } = useAdmin();

  const visibleBookings = state.bookings.filter(
    (b) => cityFilter === 'all' || b.city === cityFilter
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Live Dispatch Board</h1>
          <p>Assign field pros and move active jobs through completion.</p>
        </div>
      </div>

      <div className="kanban">
        {COLUMNS.map((col) => {
          const cards = visibleBookings.filter((b) => col.statuses.includes(b.status));
          return (
            <div key={col.id} className={`kanban-col kanban-col--${col.id}`}>
              <div className="kanban-col__head">
                <span>{col.title}</span>
                <span className="badge">{cards.length}</span>
              </div>

              {cards.map((b) => {
                const pro = state.pros.find((p) => p.id === b.proId);
                return (
                  <div key={b.id} className="kanban-card" onClick={() => onOpenBooking(b.id)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="table__mono" style={{ color: 'var(--violet-600)' }}>{b.id}</span>
                      <span className="badge badge--ink">
                        <ShieldCheck size={11} /> {b.safetyCode}
                      </span>
                    </div>

                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{b.serviceName}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-soft)' }}>
                        {b.packageName} · {pkr(b.price)}
                      </div>
                    </div>

                    <div style={{ fontSize: 12.5, color: 'var(--text-soft)', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <MapPin size={13} /> {b.area}, {b.city} · {b.slotDay} {b.slotHour}
                    </div>

                    <div
                      style={{
                        paddingTop: 8,
                        borderTop: '1px solid var(--line)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {pro ? (
                        <span style={{ fontSize: 12.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <User size={13} /> {pro.name}
                        </span>
                      ) : (
                        <select
                          className="select"
                          style={{ padding: '4px 8px', fontSize: 12, height: 28 }}
                          value=""
                          onChange={(e) => {
                            if (e.target.value) assignProToBooking(b.id, e.target.value);
                          }}
                        >
                          <option value="">Assign Pro...</option>
                          {state.pros.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.city})
                            </option>
                          ))}
                        </select>
                      )}

                      {col.next && (
                        <button
                          className="btn btn--ghost btn--sm"
                          style={{ height: 28, padding: '0 9px', fontSize: 11.5 }}
                          onClick={() => {
                            updateBooking(b.id, { status: col.next });
                            notify(`${b.id} moved to ${col.next.replace('_', ' ')}`);
                          }}
                        >
                          Next <ArrowRight size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {cards.length === 0 && (
                <div style={{ textAlign: 'center', padding: 24, fontSize: 12.5, color: 'var(--text-muted)' }}>
                  No jobs in this stage
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
