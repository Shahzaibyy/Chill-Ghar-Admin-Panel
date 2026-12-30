import { useEffect, useState } from 'react';
import {
  Check,
  CreditCard,
  ExternalLink,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

const DOC_LABELS = {
  cnic_front: 'CNIC Front',
  cnic_back: 'CNIC Back',
  selfie: 'Live Selfie',
  police_certificate: 'Police Certificate',
};

function DocumentCard({ doc }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="doc-card">
      <div className="doc-card__head">
        <span className="doc-card__title">
          <FileText size={13} /> {DOC_LABELS[doc.type] || doc.type}
        </span>
        <span
          className={`badge ${
            doc.review_status === 'accepted'
              ? 'badge--ok'
              : doc.review_status === 'rejected'
              ? 'badge--coral'
              : 'badge--sun'
          }`}
        >
          {doc.review_status}
        </span>
      </div>

      {doc.url && !imgFailed ? (
        <a href={doc.url} target="_blank" rel="noreferrer" className="doc-card__preview">
          <img
            src={doc.url}
            alt={DOC_LABELS[doc.type] || doc.type}
            onError={() => setImgFailed(true)}
          />
          <span className="doc-card__open-pill">
            <ExternalLink size={12} /> Open
          </span>
        </a>
      ) : doc.url ? (
        <a
          href={doc.url}
          target="_blank"
          rel="noreferrer"
          className="btn btn--ghost btn--sm"
          style={{ justifyContent: 'center' }}
        >
          <ExternalLink size={13} /> Open Document
        </a>
      ) : (
        <div className="doc-card__empty">
          No document URL (storage disabled or not uploaded)
        </div>
      )}
    </div>
  );
}

export default function PartnerApplicationModal({ partnerId, onClose }) {
  const { fetchPartnerDetail, approvePartnerApplication, rejectPartnerApplication } = useAdmin();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [reason, setReason] = useState('');
  const [acting, setActing] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchPartnerDetail(partnerId)
      .then((data) => {
        if (!mounted) return;
        setDetail(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err?.message || 'Failed to load partner application');
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [partnerId, fetchPartnerDetail]);

  const handleApprove = async () => {
    setActing(true);
    setError('');
    try {
      await approvePartnerApplication(partnerId);
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to approve application');
      setActing(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    const clean = reason.trim();
    if (clean.length < 10) {
      setError('Rejection reason must be at least 10 characters.');
      return;
    }
    setActing(true);
    setError('');
    try {
      await rejectPartnerApplication(partnerId, clean);
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to reject application');
      setActing(false);
    }
  };

  const initials = (detail?.full_name || 'CG')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="modal-wrap" onClick={onClose}>
      <div className="modal modal--lg" onClick={(e) => e.stopPropagation()}>
        <div className="drawer__head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="icon-pill">
              <ShieldCheck size={16} />
            </div>
            <div>
              <h2 className="modal__title">Partner Application Review</h2>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Audited unmasked view · 10-minute document links
              </div>
            </div>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="drawer__body">
          {loading && (
            <div style={{ display: 'grid', gap: 12 }}>
              <div className="skeleton" style={{ height: 68 }} />
              <div className="skeleton" style={{ height: 140 }} />
              <div className="skeleton" style={{ height: 120 }} />
            </div>
          )}

          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          {!loading && detail && (
            <>
              <div className="partner-hero">
                <div className="partner-hero__left">
                  <div className="partner-avatar">{initials}</div>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 800 }}>
                      {detail.full_name || 'Unnamed Applicant'}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 12.5, color: 'var(--text-soft)', marginTop: 2 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Phone size={12} /> {detail.phone}
                      </span>
                      {detail.city && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={12} /> {detail.city}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span
                  className={`badge ${
                    detail.status === 'approved'
                      ? 'badge--ok'
                      : detail.status === 'rejected'
                      ? 'badge--coral'
                      : 'badge--sun'
                  }`}
                >
                  {detail.status}
                </span>
              </div>

              <div className="form-2 info-grid-box">
                <div>
                  <div className="info-label">Father / Husband</div>
                  <div className="info-val">{detail.father_or_husband_name || '—'}</div>
                </div>
                <div>
                  <div className="info-label">DOB &amp; Gender</div>
                  <div className="info-val">
                    {detail.date_of_birth || '—'} {detail.gender ? `· ${detail.gender}` : ''}
                  </div>
                </div>
                <div>
                  <div className="info-label">CNIC Number</div>
                  <div className="info-val" style={{ fontFamily: 'monospace', fontSize: 14 }}>
                    {detail.cnic || '—'}
                  </div>
                </div>
                <div>
                  <div className="info-label">CNIC Expiry</div>
                  <div className="info-val">
                    {detail.cnic_lifetime ? 'Lifetime' : detail.cnic_expiry_date || '—'}
                  </div>
                </div>
                <div className="full">
                  <div className="info-label">Home Address</div>
                  <div className="info-val">{detail.home_address || '—'}</div>
                </div>
                <div className="full">
                  <div className="info-label">Skills</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                    {(detail.skills || []).length > 0 ? (
                      detail.skills.map((sk) => (
                        <span key={sk} className="badge">{sk}</span>
                      ))
                    ) : (
                      <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>None listed</span>
                    )}
                  </div>
                </div>
              </div>

              {detail.rejection_reason && (
                <div className="alert-error">
                  <strong>Rejection reason:</strong> {detail.rejection_reason}
                </div>
              )}

              <div>
                <h3 className="section-subhead">
                  <FileText size={14} /> Verification Documents
                </h3>
                <div className="form-2">
                  {(detail.documents || []).map((doc) => (
                    <DocumentCard key={doc.type} doc={doc} />
                  ))}
                </div>
              </div>

              {detail.contacts?.length > 0 && (
                <div>
                  <h3 className="section-subhead">
                    <UserCheck size={14} /> References &amp; Emergency Contacts
                  </h3>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {detail.contacts.map((c, idx) => (
                      <div key={`${c.kind}-${idx}`} className="list-row-card">
                        <div>
                          <strong>{c.full_name}</strong>{' '}
                          <span style={{ color: 'var(--text-soft)' }}>({c.relationship})</span>
                          <span className="badge" style={{ marginLeft: 8 }}>{c.kind}</span>
                        </div>
                        <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{c.phone}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detail.payout_accounts?.length > 0 && (
                <div>
                  <h3 className="section-subhead">
                    <CreditCard size={14} /> Payout Accounts
                  </h3>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {detail.payout_accounts.map((pa, idx) => (
                      <div key={idx} className="list-row-card">
                        <div>
                          <strong>{pa.account_title}</strong> · {pa.method}
                          {pa.bank_name ? ` (${pa.bank_name})` : ''}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <code>{pa.display_hint}</code>
                          {pa.is_default && <span className="badge badge--ok">Default</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showRejectBox && detail.status === 'submitted' && (
                <form onSubmit={handleReject} className="reject-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label htmlFor="reject-reason" style={{ fontSize: 12.5, fontWeight: 700 }}>
                      Rejection Reason (visible to partner)
                    </label>
                    <span style={{ fontSize: 11.5, color: reason.trim().length < 10 ? '#be123c' : 'var(--text-muted)' }}>
                      {reason.trim().length} / 500 (min 10)
                    </span>
                  </div>
                  <textarea
                    id="reject-reason"
                    className="textarea"
                    rows={3}
                    required
                    minLength={10}
                    maxLength={500}
                    placeholder="e.g. CNIC photo is blurry, please retake it."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => setShowRejectBox(false)}
                      disabled={acting}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn--danger btn--sm" disabled={acting}>
                      {acting ? 'Rejecting...' : 'Confirm Rejection'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>

        {!loading && detail?.status === 'submitted' && !showRejectBox && (
          <div className="drawer__foot">
            <button
              type="button"
              className="btn btn--danger"
              disabled={acting}
              onClick={() => setShowRejectBox(true)}
            >
              <X size={15} /> Reject
            </button>
            <button
              type="button"
              className="btn btn--ok"
              disabled={acting}
              onClick={handleApprove}
            >
              <Check size={15} /> {acting ? 'Approving...' : 'Approve Partner'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
