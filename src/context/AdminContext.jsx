import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { SEED_STATE } from '../data/seed';
import { loadAdminState, saveAdminState } from '../lib/tauriBridge';
import { randDigits } from '../lib/format';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [state, setState] = useState(SEED_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState([]);
  const saveTimer = useRef(null);

  const notify = useCallback((message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    let mounted = true;
    loadAdminState().then((loaded) => {
      if (!mounted) return;
      if (loaded && loaded.bookings) {
        setState((prev) => ({ ...prev, ...loaded }));
      }
      setHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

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
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);
