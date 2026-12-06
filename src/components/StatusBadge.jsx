import { BOOKING_STATUSES } from '../data/catalog';

export default function StatusBadge({ status }) {
  const meta = BOOKING_STATUSES.find((s) => s.id === status) || {
    label: status,
    tone: 'violet',
  };
  return <span className={`badge badge--${meta.tone}`}>{meta.label}</span>;
}
