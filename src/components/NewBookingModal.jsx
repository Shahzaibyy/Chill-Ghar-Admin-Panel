import { useState } from 'react';
import { X } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { PAYMENT_METHODS } from '../data/catalog';
import { pkr } from '../lib/format';

export default function NewBookingModal({ onClose }) {
  const { state, createBooking } = useAdmin();
  const activeServices = state.services.filter((s) => s.active);
  const [serviceSlug, setServiceSlug] = useState(activeServices[0]?.slug || '');
  const selectedService =
    activeServices.find((s) => s.slug === serviceSlug) || activeServices[0];

  const [pkgId, setPkgId] = useState(selectedService?.packages[0]?.id || '');
  const selectedPkg =
    selectedService?.packages.find((p) => p.id === pkgId) || selectedService?.packages[0];

  const [city, setCity] = useState(state.cities[0]?.name || 'Islamabad');
  const cityObj = state.cities.find((c) => c.name === city) || state.cities[0];
  const [area, setArea] = useState(cityObj?.areas[0] || '');
  const [address, setAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [slotDay, setSlotDay] = useState('Today');
  const [slotHour, setSlotHour] = useState('15:00');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [proId, setProId] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !address.trim()) return;
    createBooking({
      serviceSlug: selectedService.slug,
      serviceName: selectedService.name,
      packageName: selectedPkg.name,
      price: selectedPkg.price,
      repeat: 'once',
      city,
      area,
      address,
      customerName,
      customerPhone,
      slotDay,
      slotHour,
      paymentMethod,
      proId: proId || null,
      notes,
    });
    onClose();
  };

  return (
    <div className="modal-wrap" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="drawer__head">
          <h2 style={{ fontSize: 18 }}>Create Manual / WhatsApp Booking</h2>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal__form">
          <div className="drawer__body">
            <div className="form-2">
              <div className="field">
                <label>Service</label>
                <select
                  className="select"
                  value={serviceSlug}
                  onChange={(e) => {
                    const next = activeServices.find((s) => s.slug === e.target.value);
                    setServiceSlug(e.target.value);
                    setPkgId(next?.packages[0]?.id || '');
                  }}
                >
                  {activeServices.map((s) => (
                    <option key={s.slug} value={s.slug}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Package</label>
                <select className="select" value={pkgId} onChange={(e) => setPkgId(e.target.value)}>
                  {selectedService?.packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {pkr(p.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Customer Name</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Sara Ahmed"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="field">
                <label>Mobile Number</label>
                <input
                  className="input"
                  required
                  placeholder="0300 1234567"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              <div className="field">
                <label>City</label>
                <select
                  className="select"
                  value={city}
                  onChange={(e) => {
                    const next = state.cities.find((c) => c.name === e.target.value);
                    setCity(e.target.value);
                    setArea(next?.areas[0] || '');
                  }}
                >
                  {state.cities.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Area / Sector</label>
                <select className="select" value={area} onChange={(e) => setArea(e.target.value)}>
                  {cityObj?.areas.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div className="field full">
                <label>Street Address</label>
                <input
                  className="input"
                  required
                  placeholder="House / Flat #, Street, Block"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div className="field">
                <label>Day</label>
                <select className="select" value={slotDay} onChange={(e) => setSlotDay(e.target.value)}>
                  <option value="Today">Today</option>
                  <option value="Tomorrow">Tomorrow</option>
                </select>
              </div>

              <div className="field">
                <label>Time Slot</label>
                <select className="select" value={slotHour} onChange={(e) => setSlotHour(e.target.value)}>
                  {['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'].map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Payment Method</label>
                <select className="select" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>{pm}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Assign Pro (Optional)</label>
                <select className="select" value={proId} onChange={(e) => setProId(e.target.value)}>
                  <option value="">Leave unassigned</option>
                  {state.pros.map((pro) => (
                    <option key={pro.id} value={pro.id}>
                      {pro.name} ({pro.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field full">
                <label>Notes</label>
                <input
                  className="input"
                  placeholder="Optional instructions"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="drawer__foot">
            <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn">Create Booking</button>
          </div>
        </form>
      </div>
    </div>
  );
}
