import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { pkr } from '../lib/format';

export default function ServicesCatalog({ search }) {
  const {
    state,
    categories,
    catalogStatus,
    catalogError,
    lang,
    setLang,
    syncCatalog,
    toggleServiceActive,
    updatePackagePrice,
  } = useAdmin();
  const [catFilter, setCatFilter] = useState('all');
  const [editing, setEditing] = useState(null); // { slug, pkgId, value }

  const q = search.trim().toLowerCase();
  const filtered = state.services.filter((s) => {
    if (catFilter !== 'all' && s.category !== catFilter) return false;
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.slug.toLowerCase().includes(q);
  });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Services & Pricing</h1>
          <p>
            {state.services.length} services across {categories.length} categories. Edit flat PKR visit prices or pause availability.
          </p>
        </div>
        <div className="page-head__actions">
          <span
            className={`badge ${catalogStatus === 'live' ? 'badge--ok' : 'badge--sun'}`}
            title={catalogError || undefined}
          >
            {catalogStatus === 'live'
              ? 'Live API'
              : catalogStatus === 'loading'
              ? 'Syncing...'
              : 'Local Seed'}
          </span>
          <div className="lang-pill" role="group" aria-label="Catalogue language">
            <button
              type="button"
              className={`lang-pill__btn ${lang === 'en' ? 'is-active' : ''}`}
              onClick={() => setLang('en')}
            >
              EN
            </button>
            <button
              type="button"
              className={`lang-pill__btn ${lang === 'ur' ? 'is-active' : ''}`}
              onClick={() => setLang('ur')}
            >
              UR
            </button>
          </div>
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => syncCatalog(lang)}
            disabled={catalogStatus === 'loading'}
          >
            <RefreshCw size={14} className={catalogStatus === 'loading' ? 'spin' : ''} /> Sync
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <button
          className={`chip ${catFilter === 'all' ? 'is-active' : ''}`}
          onClick={() => setCatFilter('all')}
        >
          All ({state.services.length})
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={`chip ${catFilter === c.id ? 'is-active' : ''}`}
            onClick={() => setCatFilter(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Category</th>
                <th>Packages & Pricing (click price to edit)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const cat = categories.find((c) => c.id === s.category);
                return (
                  <tr key={s.slug}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{s.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>/{s.slug}</div>
                    </td>
                    <td><span className="badge">{cat?.name || s.category}</span></td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {s.packages.map((pkg) => {
                          const isEditing = editing?.slug === s.slug && editing?.pkgId === pkg.id;
                          return isEditing ? (
                            <form
                              key={pkg.id}
                              style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}
                              onSubmit={(e) => {
                                e.preventDefault();
                                updatePackagePrice(s.slug, pkg.id, editing.value);
                                setEditing(null);
                              }}
                            >
                              <input
                                type="number"
                                className="input"
                                style={{ width: 96, padding: '4px 8px', height: 28 }}
                                autoFocus
                                value={editing.value}
                                onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                                onBlur={() => {
                                  updatePackagePrice(s.slug, pkg.id, editing.value);
                                  setEditing(null);
                                }}
                              />
                            </form>
                          ) : (
                            <button
                              key={pkg.id}
                              type="button"
                              className="chip"
                              style={{ height: 28, fontSize: 12 }}
                              onClick={() =>
                                setEditing({ slug: s.slug, pkgId: pkg.id, value: String(pkg.price) })
                              }
                            >
                              <span>{pkg.name}:</span>
                              <strong>{pkr(pkg.price)}</strong>
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td>
                      <button
                        className={`badge ${s.active ? 'badge--ok' : 'badge--coral'}`}
                        style={{ border: 0, cursor: 'pointer' }}
                        onClick={() => toggleServiceActive(s.slug)}
                      >
                        {s.active ? 'Active' : 'Paused'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
