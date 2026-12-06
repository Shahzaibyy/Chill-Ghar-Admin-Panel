import { useEffect, useState } from 'react';
import { Download, RotateCcw, Save, Cpu } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { exportReportFile, fetchSystemInfo, isTauri } from '../lib/tauriBridge';

export default function Settings() {
  const { state, updateSettings, resetDemoData, notify } = useAdmin();
  const [form, setForm] = useState(state.settings);
  const [sysInfo, setSysInfo] = useState(null);

  useEffect(() => {
    fetchSystemInfo().then(setSysInfo);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
  };

  const handleBackup = async () => {
    const res = await exportReportFile(
      'chillghar-admin-backup.json',
      JSON.stringify(state, null, 2)
    );
    notify(`Full backup exported (${res.path})`);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Settings & Desktop Runtime</h1>
          <p>Configure Chill Ghar brand details, repeat discounts, API sync, and Tauri v2 storage.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--ghost" onClick={handleBackup}>
            <Download size={15} /> Export JSON Backup
          </button>
          <button className="btn btn--danger" onClick={resetDemoData}>
            <RotateCcw size={15} /> Reset Demo Data
          </button>
        </div>
      </div>

      <div className="grid-2">
        <form className="card" onSubmit={handleSave}>
          <div className="card__head">
            <h2>Operations & Pricing Rules</h2>
            <button type="submit" className="btn btn--sm">
              <Save size={14} /> Save Settings
            </button>
          </div>
          <div className="card__body form-2">
            <div className="field">
              <label>Brand Name</label>
              <input
                className="input"
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Support Phone</label>
              <input
                className="input"
                value={form.supportPhone}
                onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Support Email</label>
              <input
                className="input"
                value={form.supportEmail}
                onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              />
            </div>
            <div className="field">
              <label>WhatsApp Number</label>
              <input
                className="input"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Weekly Repeat Discount (%)</label>
              <input
                type="number"
                className="input"
                value={form.weeklyDiscountPct}
                onChange={(e) => setForm({ ...form, weeklyDiscountPct: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label>Monthly Repeat Discount (%)</label>
              <input
                type="number"
                className="input"
                value={form.monthlyDiscountPct}
                onChange={(e) => setForm({ ...form, monthlyDiscountPct: Number(e.target.value) })}
              />
            </div>
            <div className="field full">
              <label>Go Backend API Base URL</label>
              <input
                className="input"
                value={form.apiBaseUrl}
                onChange={(e) => setForm({ ...form, apiBaseUrl: e.target.value })}
              />
            </div>
          </div>
        </form>

        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card__head">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Cpu size={17} color="var(--violet-500)" /> Tauri v2 Runtime Diagnostics
            </h2>
            <span className={`badge ${isTauri() ? 'badge--ok' : 'badge--sun'}`}>
              {isTauri() ? 'Tauri Desktop' : 'Web Preview'}
            </span>
          </div>
          <div className="card__body" style={{ display: 'grid', gap: 10, fontSize: 13.5 }}>
            <div><strong>App:</strong> {sysInfo?.appName || 'Loading...'}</div>
            <div><strong>Version:</strong> {sysInfo?.version || '1.0.0'}</div>
            <div><strong>OS / Arch:</strong> {sysInfo ? `${sysInfo.os} (${sysInfo.arch})` : '—'}</div>
            <div>
              <strong>State Store:</strong>
              <div style={{ fontSize: 12.5, color: 'var(--text-soft)', wordBreak: 'break-all', marginTop: 2 }}>
                {sysInfo?.dataDir || '—'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
