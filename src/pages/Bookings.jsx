import { useState } from 'react';
import { Download, FileSpreadsheet, Plus, ShieldCheck } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { BOOKING_STATUSES } from '../data/catalog';
import { pkr, toCsv } from '../lib/format';
import { exportExcelFile, exportReportFile } from '../lib/tauriBridge';
import { buildStyledBookingsWorkbook, workbookToUint8Array } from '../lib/excelExport';
import StatusBadge from '../components/StatusBadge';

export default function Bookings({ search, cityFilter, onOpenBooking, onNewBooking }) {
  const { state, notify } = useAdmin();
  const [statusFilter, setStatusFilter] = useState('all');

  const q = search.trim().toLowerCase();
  const filtered = state.bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (cityFilter !== 'all' && b.city !== cityFilter) return false;
    if (!q) return true;
    return (
      b.id.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.customerPhone.toLowerCase().includes(q) ||
      b.serviceName.toLowerCase().includes(q) ||
      b.area.toLowerCase().includes(q)
    );
  });

  const handleExportExcel = async () => {
    const wb = buildStyledBookingsWorkbook(filtered);
    const bytes = workbookToUint8Array(wb);
    const res = await exportExcelFile('chillghar-bookings.xlsx', bytes);
    notify(`Exported styled Excel (${filtered.length} bookings → ${res.path})`);
  };

  const handleExportCsv = async () => {
    const csv = toCsv(filtered, [
      { key: 'id', label: 'Booking ID' },
      { key: 'customerName', label: 'Customer' },
      { key: 'customerPhone', label: 'Phone' },
      { key: 'serviceName', label: 'Service' },
      { key: 'packageName', label: 'Package' },
      { key: 'price', label: 'Price (PKR)' },
      { key: 'city', label: 'City' },
      { key: 'area', label: 'Area' },
      { key: 'slotDay', label: 'Day' },
      { key: 'slotHour', label: 'Time' },
      { key: 'paymentMethod', label: 'Payment' },
      { key: 'paymentStatus', label: 'Pay Status' },
      { key: 'safetyCode', label: 'Safety Code' },
      { key: 'status', label: 'Status' },
    ]);
    const res = await exportReportFile('chillghar-bookings.csv', csv);
    notify(`Exported ${filtered.length} bookings (${res.path})`);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Bookings</h1>
          <p>Manage customer orders, verify 4-digit safety codes, and track payments.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--ghost" onClick={handleExportCsv}>
            <Download size={15} /> CSV
          </button>
          <button className="btn btn--ghost" onClick={handleExportExcel}>
            <FileSpreadsheet size={15} /> Export Excel
          </button>
          <button className="btn" onClick={onNewBooking}>
            <Plus size={15} /> New Booking
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <button
          className={`chip ${statusFilter === 'all' ? 'is-active' : ''}`}
          onClick={() => setStatusFilter('all')}
        >
          All ({state.bookings.length})
        </button>
        {BOOKING_STATUSES.map((s) => {
          const count = state.bookings.filter((b) => b.status === s.id).length;
          return (
            <button
              key={s.id}
              className={`chip ${statusFilter === s.id ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(s.id)}
            >
              {s.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Service & Package</th>
                <th>Location & Slot</th>
                <th>Pro</th>
                <th>Payment</th>
                <th>Safety</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => {
                const pro = state.pros.find((p) => p.id === b.proId);
                return (
                  <tr
                    key={b.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => onOpenBooking(b.id)}
                  >
                    <td className="table__mono">{b.id}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{b.customerName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.customerPhone}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{b.serviceName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                        {b.packageName} · <strong>{pkr(b.price)}</strong>
                      </div>
                    </td>
                    <td>
                      <div>{b.area}, {b.city}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {b.slotDay} · {b.slotHour}
                      </div>
                    </td>
                    <td>
                      {pro ? (
                        <span style={{ fontWeight: 600 }}>{pro.name}</span>
                      ) : (
                        <span className="badge badge--sun">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <div>{b.paymentMethod}</div>
                      <div style={{ fontSize: 12, color: b.paymentStatus === 'Paid' ? 'var(--ok)' : 'var(--text-muted)', fontWeight: 700 }}>
                        {b.paymentStatus}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge--ink">
                        <ShieldCheck size={12} /> {b.safetyCode}
                      </span>
                    </td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                    No bookings match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
