import { useState } from 'react';
import { MapPin, Plus, RefreshCw } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export default function Cities() {
  const {
    state,
    updateCityStatus,
    addCityArea,
    catalogStatus,
    catalogError,
    lang,
    setLang,
    syncCatalog,
  } = useAdmin();
  const [draftAreas, setDraftAreas] = useState({});

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Cities & Coverage Areas</h1>
          <p>Control city launch stages and add new serviceable sectors or societies.</p>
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
          <div className="lang-pill" role="group" aria-label="Cities language">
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

      <div className="cities-grid">
        {state.cities.map((city) => (
          <div key={city.id} className="card">
            <div className="card__head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={17} color="var(--violet-500)" />
                <h2>{city.name}</h2>
              </div>
              <select
                className="select"
                style={{ width: 'auto', padding: '5px 10px', fontSize: 12.5 }}
                value={city.status}
                onChange={(e) => updateCityStatus(city.id, e.target.value)}
              >
                <option value="Live">Live</option>
                <option value="Next">Next</option>
                <option value="Waitlist">Waitlist</option>
              </select>
            </div>

            <div className="card__body" style={{ display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {city.areas.map((a) => (
                  <span key={a} className="badge" style={{ background: 'var(--mist)', color: 'var(--ink)' }}>
                    {a}
                  </span>
                ))}
              </div>

              <form
                style={{ display: 'flex', gap: 8 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = draftAreas[city.id] || '';
                  if (!val.trim()) return;
                  addCityArea(city.id, val);
                  setDraftAreas((prev) => ({ ...prev, [city.id]: '' }));
                }}
              >
                <input
                  className="input"
                  style={{ height: 34, fontSize: 13 }}
                  placeholder={`Add area in ${city.name}...`}
                  value={draftAreas[city.id] || ''}
                  onChange={(e) =>
                    setDraftAreas((prev) => ({ ...prev, [city.id]: e.target.value }))
                  }
                />
                <button type="submit" className="btn btn--sm">
                  <Plus size={14} /> Add
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
