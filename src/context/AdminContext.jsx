import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { SEED_STATE } from '../data/seed';
import { CATEGORIES } from '../data/catalog';
import { loadAdminState, saveAdminState } from '../lib/tauriBridge';
import { randDigits } from '../lib/format';
import {
  adminLogin,
  adminLogout,
  approveAdminPartner,
  getAdminPartnerDetail,
  getCategories,
  getCities,
  getServiceDetail,
  getServices,
  getStoredSession,
  listAdminPartners,
  rejectAdminPartner,
  setApiBaseUrl,
  subscribeAuth,
} from '../lib/api';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [state, setState] = useState(SEED_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState([]);
  const saveTimer = useRef(null);

  const [authSession, setAuthSession] = useState(() => getStoredSession());
  const [lang, setLang] = useState('en');
  const [categories, setCategories] = useState(CATEGORIES);
  const [catalogStatus, setCatalogStatus] = useState('idle'); // idle | loading | live | error
  const [catalogError, setCatalogError] = useState(null);

  const [partnerQueue, setPartnerQueue] = useState({
    items: [],
    nextCursor: null,
    status: 'submitted',
    loading: false,
    error: null,
  });

  const notify = useCallback((message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    return subscribeAuth((session) => {
      setAuthSession(session);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    loadAdminState().then((loaded) => {
      if (!mounted) return;
      if (loaded && loaded.bookings) {
        const nextSettings = {
          ...SEED_STATE.settings,
          ...(loaded.settings || {}),
        };
        if (nextSettings.apiBaseUrl === 'https://api.chillghar.pk/v1') {
          nextSettings.apiBaseUrl = SEED_STATE.settings.apiBaseUrl;
        }
        setApiBaseUrl(nextSettings.apiBaseUrl);
        setState((prev) => ({ ...prev, ...loaded, settings: nextSettings }));
      }
      setHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (state.settings?.apiBaseUrl) {
      setApiBaseUrl(state.settings.apiBaseUrl);
    }
  }, [state.settings?.apiBaseUrl]);

  const syncCatalog = useCallback(async (targetLang = lang) => {
    setCatalogStatus('loading');
    setCatalogError(null);
    try {
      const [apiCities, apiCats, apiServices] = await Promise.all([
        getCities(targetLang),
        getCategories(targetLang),
        getServices(undefined, targetLang),
      ]);

      const serviceDetails = await Promise.all(
        (apiServices || []).map((svc) =>
          getServiceDetail(svc.slug, targetLang).catch(() => svc)
        )
      );

      if (Array.isArray(apiCats) && apiCats.length > 0) {
        setCategories(
          apiCats.map((c) => ({
            id: c.slug,
            uuid: c.id,
            name: c.name,
            iconKey: c.icon_key,
            serviceCount: c.service_count,
          }))
        );
      }

      setState((prev) => {
        const nextCities =
          Array.isArray(apiCities) && apiCities.length > 0
            ? apiCities.map((c) => {
                const existing = prev.cities.find(
                  (ec) =>
                    ec.id === c.slug ||
                    ec.slug === c.slug ||
                    ec.name.toLowerCase() === c.name.toLowerCase()
                );
                return {
                  id: c.id,
                  slug: c.slug,
                  name: c.name,
                  province: c.province,
                  status: existing?.status || 'Live',
                  areas: existing?.areas || [],
                };
              })
            : prev.cities;

        const nextServices =
          serviceDetails.length > 0
            ? serviceDetails.map((s) => {
                const existing = prev.services.find((es) => es.slug === s.slug);
                return {
                  id: s.id,
                  slug: s.slug,
                  category: s.category_slug,
                  name: s.name,
                  fulfilment: s.fulfilment,
                  locationLabel: s.location_label,
                  duration: s.duration,
                  inclusions: s.inclusions || [],
                  rating: s.rating,
                  active: existing ? existing.active : true,
                  packages: (s.packages || []).map((p) => ({
                    id: p.id || p.slug,
                    slug: p.slug,
                    name: p.name,
                    description: p.description,
                    price: Math.round((p.price?.amount_paisa || 0) / 100),
                    priceDisplay: p.price?.display,
                  })),
                };
              })
            : prev.services;

        return { ...prev, cities: nextCities, services: nextServices };
      });

      setCatalogStatus('live');
      return true;
    } catch (err) {
      setCatalogStatus('error');
      setCatalogError(err?.message || 'Unable to reach Chill Ghar API');
      return false;
    }
  }, [lang]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      syncCatalog(lang);
    }, 0);
    return () => clearTimeout(timer);
  }, [hydrated, lang, syncCatalog]);

  const fetchPartnerApplications = useCallback(
    async ({ status = 'submitted', cursor = null, append = false } = {}) => {
      if (!getStoredSession()?.access_token) {
        setPartnerQueue((prev) => ({
          ...prev,
          status,
          items: [],
          nextCursor: null,
          loading: false,
          error: null,
        }));
        return;
      }
      setPartnerQueue((prev) => ({ ...prev, status, loading: true, error: null }));
      try {
        const res = await listAdminPartners({ status, limit: 20, cursor });
        setPartnerQueue((prev) => ({
          status,
          items: append ? [...prev.items, ...(res?.items || [])] : res?.items || [],
          nextCursor: res?.next_cursor || null,
          loading: false,
          error: null,
        }));
      } catch (err) {
        setPartnerQueue((prev) => ({
          ...prev,
          loading: false,
          error: err?.message || 'Failed to load partner applications',
        }));
      }
    },
    []
  );

  useEffect(() => {
    if (!authSession?.access_token) return;
    const timer = setTimeout(() => {
      fetchPartnerApplications({ status: partnerQueue.status });
    }, 0);
    return () => clearTimeout(timer);
  }, [authSession?.access_token, fetchPartnerApplications, partnerQueue.status]);

  const loginAdmin = async (email, password) => {
    const session = await adminLogin(email, password);
    notify(`Signed in as ${email}`);
    await fetchPartnerApplications({ status: 'submitted' });
    return session;
  };

  const logoutAdmin = async () => {
    await adminLogout();
    setPartnerQueue({
      items: [],
      nextCursor: null,
      status: 'submitted',
      loading: false,
      error: null,
    });
    notify('Signed out from Admin API');
  };

  const fetchPartnerDetail = useCallback(async (id) => {
    return getAdminPartnerDetail(id);
  }, []);

  const approvePartnerApplication = useCallback(
    async (id) => {
      await approveAdminPartner(id);
      notify('Partner application approved');
      await fetchPartnerApplications({ status: partnerQueue.status });
    },
    [fetchPartnerApplications, notify, partnerQueue.status]
  );

  const rejectPartnerApplication = useCallback(
    async (id, reason) => {
      await rejectAdminPartner(id, reason);
      notify('Partner application rejected');
      await fetchPartnerApplications({ status: partnerQueue.status });
    },
    [fetchPartnerApplications, notify, partnerQueue.status]
  );

  useEffect(() => {
    if (!hydrated) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveAdminState(state);
    }, 250);
    return () => clearTimeout(saveTimer.current);
  }, [state, hydrated]);

  // Booking mutations
  const createBooking = (payload) => {
    const booking = {
      ...payload,
      id: `CG-${randDigits(6)}`,
      safetyCode: randDigits(4),
      status: payload.proId ? 'assigned' : 'confirmed',
      paymentStatus: payload.paymentMethod === 'Cash on service' ? 'Pending' : 'Paid',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, bookings: [booking, ...prev.bookings] }));
    notify(`Booking ${booking.id} created (Safety code ${booking.safetyCode})`);
    return booking;
  };

  const updateBooking = (id, patch) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const assignProToBooking = (bookingId, proId) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              proId,
              status: b.status === 'pending' || b.status === 'confirmed' ? 'assigned' : b.status,
            }
          : b
      ),
      pros: prev.pros.map((p) => (p.id === proId ? { ...p, status: 'busy' } : p)),
    }));
    notify('Pro assigned to booking');
  };

  // Pro mutations
  const addPro = (pro) => {
    const entry = {
      ...pro,
      id: `PRO-${randDigits(3)}`,
      rating: 5.0,
      jobsCompleted: 0,
      status: 'available',
    };
    setState((prev) => ({ ...prev, pros: [entry, ...prev.pros] }));
    notify(`${entry.name} added to active pros`);
  };

  const updatePro = (id, patch) => {
    setState((prev) => ({
      ...prev,
      pros: prev.pros.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };



  // Pro Applications
  const reviewApplication = (appId, decision) => {
    const app = state.proApplications.find((a) => a.id === appId);
    if (!app) return;

    setState((prev) => {
      const nextApps = prev.proApplications.map((a) =>
        a.id === appId ? { ...a, status: decision } : a
      );
      let nextPros = prev.pros;
      if (decision === 'approved') {
        const newPro = {
          id: `PRO-${randDigits(3)}`,
          name: app.name,
          phone: app.phone,
          cnicVerified: true,
          city: app.city,
          areas: [app.area],
          categories: ['cleaning'],
          rating: 5.0,
          jobsCompleted: 0,
          status: 'available',
          payoutMethod: 'JazzCash',
        };
        nextPros = [newPro, ...prev.pros];
      }
      return { ...prev, proApplications: nextApps, pros: nextPros };
    });

    notify(
      decision === 'approved'
        ? `${app.name} approved & onboarded as a Pro`
        : `${app.name} application marked ${decision}`
    );
  };

  

  // Services & Packages
  const toggleServiceActive = (slug) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.slug === slug ? { ...s, active: !s.active } : s)),
    }));
    notify('Service availability updated');
  };

  const updatePackagePrice = (slug, pkgId, price) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.slug === slug
          ? {
              ...s,
              packages: s.packages.map((p) =>
                p.id === pkgId ? { ...p, price: Math.max(0, Number(price) || 0) } : p
              ),
            }
          : s
      ),
    }));
    notify('Package price saved');
  };

  // Cities & Areas
  const updateCityStatus = (cityId, status) => {
    setState((prev) => ({
      ...prev,
      cities: prev.cities.map((c) => (c.id === cityId ? { ...c, status } : c)),
    }));
    notify('City launch status updated');
  };

  const addCityArea = (cityId, areaName) => {
    const clean = areaName.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      cities: prev.cities.map((c) =>
        c.id === cityId && !c.areas.includes(clean)
          ? { ...c, areas: [...c.areas, clean] }
          : c
      ),
    }));
    notify(`Added ${clean}`);
  };

  // Leads & Inbox
  const updateMessageStatus = (id, status) => {
    setState((prev) => ({
      ...prev,
      contactMessages: prev.contactMessages.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
    notify('Message updated');
  };

  const updateLocalityStatus = (id, status) => {
    setState((prev) => ({
      ...prev,
      localityRequests: prev.localityRequests.map((l) => (l.id === id ? { ...l, status } : l)),
    }));
    notify('Locality request updated');
  };

  // Settings & Reset
  const updateSettings = (patch) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    notify('Settings saved');
  };

  const resetDemoData = () => {
    setState(SEED_STATE);
    notify('Workspace reset to default Chill Ghar seed data');
  };

  return (
    <AdminContext.Provider
      value={{
        state,
        hydrated,
        toasts,
        notify,
        createBooking,
        updateBooking,
        assignProToBooking,
        addPro,
        updatePro,
        reviewApplication,
        toggleServiceActive,
        updatePackagePrice,
        updateCityStatus,
        addCityArea,
        updateMessageStatus,
        updateLocalityStatus,
        updateSettings,
        resetDemoData,
        authSession,
        loginAdmin,
        logoutAdmin,
        lang,
        setLang,
        categories,
        catalogStatus,
        catalogError,
        syncCatalog,
        partnerQueue,
        fetchPartnerApplications,
        fetchPartnerDetail,
        approvePartnerApplication,
        rejectPartnerApplication,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);
