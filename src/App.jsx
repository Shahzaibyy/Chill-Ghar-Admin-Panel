import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Kanban,
  Users,
  Sparkles,
  MapPin,
  Inbox,
  Settings as SettingsIcon,
  Search,
  Plus,
  CheckCircle2,
  Menu,
  X,
  ChevronDown,
  LogIn,
  LogOut,
} from 'lucide-react';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { isTauri } from './lib/tauriBridge';
import Overview from './pages/Overview';
import Bookings from './pages/Bookings';
import Dispatch from './pages/Dispatch';
import Pros from './pages/Pros';
import ServicesCatalog from './pages/ServicesCatalog';
import Cities from './pages/Cities';
import LeadsInbox from './pages/LeadsInbox';
import Settings from './pages/Settings';
import BookingDrawer from './components/BookingDrawer';
import NewBookingModal from './components/NewBookingModal';
import AdminLoginModal from './components/AdminLoginModal';

function AdminShell() {
  const { state, toasts, authSession, logoutAdmin, catalogStatus, partnerQueue } = useAdmin();
  const [page, setPage] = useState('overview');
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    const handleChange = (e) => setIsCompactViewport(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const hasOverlayOpen = mobileNavOpen || showNewBooking || Boolean(selectedBookingId);

  useEffect(() => {
    if (!hasOverlayOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [hasOverlayOpen]);

  const navigateTo = (nextPage) => {
    setPage(nextPage);
    setMobileNavOpen(false);
  };

  const activeJobsCount = state.bookings.filter((b) =>
    ['pending', 'confirmed', 'assigned', 'in_progress'].includes(b.status)
  ).length;
  const pendingApps = authSession
    ? (partnerQueue.status === 'submitted' ? partnerQueue.items.length : 0)
    : state.proApplications.filter((a) => a.status === 'pending').length;
  const unreadInbox = state.contactMessages.filter((m) => m.status === 'unread').length;

  const navGroups = [
    {
      label: 'Operations',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'bookings', label: 'Bookings', icon: CalendarCheck, badge: activeJobsCount || null },
        { id: 'dispatch', label: 'Dispatch Board', icon: Kanban },
        { id: 'pros', label: 'Pros & Apps', icon: Users, badge: pendingApps || null },
      ],
    },
    {
      label: 'Catalog & Growth',
      items: [
        { id: 'services', label: 'Services & Pricing', icon: Sparkles },
        { id: 'cities', label: 'Cities & Areas', icon: MapPin },
        { id: 'leads', label: 'Leads & Inbox', icon: Inbox, badge: unreadInbox || null },
      ],
    },
    {
      label: 'System',
      items: [{ id: 'settings', label: 'Settings', icon: SettingsIcon }],
    },
  ];

  return (
    <div className="app-shell">
      {mobileNavOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileNavOpen ? 'is-open' : ''}`}>
        <div className="sidebar__brand">
          <img src="/wordmark-horizontal-white.svg" alt="Chill Ghar" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="sidebar__tag">Admin</span>
            <button
              type="button"
              className="sidebar__close"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {navGroups.map((group) => (
          <div key={group.label} className="nav-group">
            <div className="nav-group__label">{group.label}</div>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${page === item.id ? 'is-active' : ''}`}
                  onClick={() => navigateTo(item.id)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                  {item.badge ? <span className="nav-item__badge">{item.badge}</span> : null}
                </button>
              );
            })}
          </div>
        ))}

        <div className="sidebar__footer">
          <span className="runtime-dot">
            {authSession
              ? 'Live API Connected'
              : catalogStatus === 'live'
              ? 'Public API Synced'
              : isTauri()
              ? 'Tauri v2 Native'
              : 'Web Preview Mode'}
          </span>
          <span style={{ opacity: 0.75 }}>
            {state.services.length} services · {state.cities.length} cities
          </span>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="topbar__left">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div className="search-box">
              <Search size={15} />
              <input
                type="search"
                aria-label="Search booking ID, customer, phone, service, or area"
                placeholder={
                  isCompactViewport
                    ? 'Find booking by ID or customer'
                    : 'Find booking by ID, customer, phone, service, area'
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="topbar__right">
            <div className="select-pill">
              <select
                className="select-pill__control"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                aria-label="Filter by city"
              >
                <option value="all">All Cities</option>
                {state.cities.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              <ChevronDown size={15} className="select-pill__icon" aria-hidden="true" />
            </div>

            {authSession ? (
              <button
                type="button"
                className="btn btn--ghost"
                onClick={logoutAdmin}
                title={`Signed in as ${authSession.email || 'Admin'}`}
              >
                <LogOut size={15} /> <span className="btn__label">Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setShowLogin(true)}
              >
                <LogIn size={15} /> <span className="btn__label">Staff Sign In</span>
              </button>
            )}

            <button className="btn btn--sun" onClick={() => setShowNewBooking(true)}>
              <Plus size={15} /> <span className="btn__label">New Booking</span>
            </button>
          </div>
        </header>

        <main className="content">
          {page === 'overview' && (
            <Overview
              onNavigate={navigateTo}
              onOpenBooking={(id) => setSelectedBookingId(id)}
            />
          )}
          {page === 'bookings' && (
            <Bookings
              search={search}
              cityFilter={cityFilter}
              onOpenBooking={(id) => setSelectedBookingId(id)}
              onNewBooking={() => setShowNewBooking(true)}
            />
          )}
          {page === 'dispatch' && (
            <Dispatch
              cityFilter={cityFilter}
              onOpenBooking={(id) => setSelectedBookingId(id)}
            />
          )}
          {page === 'pros' && (
            <Pros
              search={search}
              cityFilter={cityFilter}
              onOpenLogin={() => setShowLogin(true)}
            />
          )}
          {page === 'services' && <ServicesCatalog search={search} />}
          {page === 'cities' && <Cities />}
          {page === 'leads' && <LeadsInbox />}
          {page === 'settings' && <Settings />}
        </main>
      </div>

      {selectedBookingId && (
        <BookingDrawer
          bookingId={selectedBookingId}
          onClose={() => setSelectedBookingId(null)}
        />
      )}

      {showNewBooking && <NewBookingModal onClose={() => setShowNewBooking(false)} />}

      {showLogin && <AdminLoginModal onClose={() => setShowLogin(false)} />}

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <CheckCircle2 size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AdminProvider>
      <AdminShell />
    </AdminProvider>
  );
}
