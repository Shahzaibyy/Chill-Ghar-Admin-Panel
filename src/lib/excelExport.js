import XLSX from 'xlsx-js-style';

const BORDER_LIGHT = {
  top: { style: 'thin', color: { rgb: 'E4DEF7' } },
  bottom: { style: 'thin', color: { rgb: 'E4DEF7' } },
  left: { style: 'thin', color: { rgb: 'E4DEF7' } },
  right: { style: 'thin', color: { rgb: 'E4DEF7' } },
};

const STATUS_STYLE = {
  completed: { bg: 'DCF5EA', fg: '0D6A43' },
  in_progress: { bg: 'E8E2FF', fg: '3A20B5' },
  assigned: { bg: 'E6F0FF', fg: '1D4ED8' },
  confirmed: { bg: 'F4F1FF', fg: '4A2BDC' },
  pending: { bg: 'FFF1C7', fg: '7A5600' },
  cancelled: { bg: 'FFE8E6', fg: 'B91C1C' },
};

const COLUMNS = [
  { key: 'id', label: 'Booking ID', width: 14 },
  { key: 'customerName', label: 'Customer', width: 20 },
  { key: 'customerPhone', label: 'Phone', width: 16 },
  { key: 'serviceName', label: 'Service', width: 24 },
  { key: 'packageName', label: 'Package', width: 20 },
  { key: 'price', label: 'Price (PKR)', width: 14 },
  { key: 'city', label: 'City', width: 14 },
  { key: 'area', label: 'Area', width: 16 },
  { key: 'slotDay', label: 'Day', width: 12 },
  { key: 'slotHour', label: 'Time', width: 10 },
  { key: 'paymentMethod', label: 'Payment', width: 17 },
  { key: 'paymentStatus', label: 'Pay Status', width: 13 },
  { key: 'safetyCode', label: 'Safety Code', width: 13 },
  { key: 'status', label: 'Status', width: 15 },
];

export function buildStyledBookingsWorkbook(bookings) {
  const wb = XLSX.utils.book_new();
  const totalCols = COLUMNS.length;

  const activeTotal = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + Number(b.price || 0), 0);

  const generatedAt = new Date().toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const rows = [];

  // Row 1: Title Banner
  const titleRow = Array.from({ length: totalCols }, (_, i) => ({
    v: i === 0 ? 'CHILL GHAR — BOOKINGS & OPERATIONS REPORT' : '',
    t: 's',
    s: {
      fill: { fgColor: { rgb: '1F1A3D' } },
      font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: 'FFC83D' } },
      alignment: { vertical: 'center', horizontal: 'left', indent: 1 },
    },
  }));
  rows.push(titleRow);

  // Row 2: Subtitle / Summary
  const subRow = Array.from({ length: totalCols }, (_, i) => ({
    v:
      i === 0
        ? `Generated: ${generatedAt}   |   Records: ${bookings.length}   |   Active Total: PKR ${activeTotal.toLocaleString('en-PK')}`
        : '',
    t: 's',
    s: {
      fill: { fgColor: { rgb: 'F4F1FF' } },
      font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '1F1A3D' } },
      alignment: { vertical: 'center', horizontal: 'left', indent: 1 },
      border: { bottom: { style: 'medium', color: { rgb: '5B3DF5' } } },
    },
  }));
  rows.push(subRow);

  // Row 3: Blank spacer
  rows.push(Array.from({ length: totalCols }, () => ({ v: '', t: 's' })));

  // Row 4: Table Headers
  const headerRow = COLUMNS.map((col) => ({
    v: col.label,
    t: 's',
    s: {
      fill: { fgColor: { rgb: '5B3DF5' } },
      font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
      alignment: {
        vertical: 'center',
        horizontal: col.key === 'price' ? 'right' : col.key === 'safetyCode' ? 'center' : 'left',
      },
      border: BORDER_LIGHT,
    },
  }));
  rows.push(headerRow);

  // Data Rows
  bookings.forEach((b, idx) => {
    const zebraBg = idx % 2 === 0 ? 'FFFFFF' : 'F7F5FF';
    const row = COLUMNS.map((col) => {
      const raw = b[col.key] ?? '';
      const baseStyle = {
        fill: { fgColor: { rgb: zebraBg } },
        font: { name: 'Calibri', sz: 10.5, color: { rgb: '1F1A3D' } },
        alignment: { vertical: 'center', horizontal: 'left' },
        border: BORDER_LIGHT,
      };

      if (col.key === 'id') {
        return {
          v: String(raw),
          t: 's',
          s: { ...baseStyle, font: { ...baseStyle.font, bold: true, color: { rgb: '4A2BDC' } } },
        };
      }

      if (col.key === 'price') {
        return {
          v: Number(raw || 0),
          t: 'n',
          z: '#,##0',
          s: {
            ...baseStyle,
            font: { ...baseStyle.font, bold: true },
            alignment: { vertical: 'center', horizontal: 'right' },
          },
        };
      }

      if (col.key === 'safetyCode') {
        return {
          v: String(raw),
          t: 's',
          s: {
            ...baseStyle,
            font: { ...baseStyle.font, bold: true, color: { rgb: '1F1A3D' } },
            alignment: { vertical: 'center', horizontal: 'center' },
          },
        };
      }

      if (col.key === 'paymentStatus') {
        const paid = String(raw) === 'Paid';
        return {
          v: String(raw),
          t: 's',
          s: {
            ...baseStyle,
            fill: { fgColor: { rgb: paid ? 'DCF5EA' : 'FFF1C7' } },
            font: { ...baseStyle.font, bold: true, color: { rgb: paid ? '0D6A43' : '7A5600' } },
            alignment: { vertical: 'center', horizontal: 'center' },
          },
        };
      }

      if (col.key === 'status') {
        const st = STATUS_STYLE[String(raw)] || { bg: 'F4F1FF', fg: '4A2BDC' };
        return {
          v: String(raw).replace('_', ' ').toUpperCase(),
          t: 's',
          s: {
            ...baseStyle,
            fill: { fgColor: { rgb: st.bg } },
            font: { ...baseStyle.font, bold: true, sz: 9.5, color: { rgb: st.fg } },
            alignment: { vertical: 'center', horizontal: 'center' },
          },
        };
      }

      return { v: String(raw), t: 's', s: baseStyle };
    });

    rows.push(row);
  });

  // Total Footer Row
  const totalRow = COLUMNS.map((col, i) => {
    if (i === 0) {
      return {
        v: 'TOTAL (ACTIVE)',
        t: 's',
        s: {
          fill: { fgColor: { rgb: '1F1A3D' } },
          font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: 'FFFFFF' } },
          alignment: { vertical: 'center', horizontal: 'left' },
        },
      };
    }
    if (col.key === 'price') {
      return {
        v: activeTotal,
        t: 'n',
        z: '"PKR "#,##0',
        s: {
          fill: { fgColor: { rgb: '1F1A3D' } },
          font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFC83D' } },
          alignment: { vertical: 'center', horizontal: 'right' },
        },
      };
    }
    return {
      v: '',
      t: 's',
      s: { fill: { fgColor: { rgb: '1F1A3D' } } },
    };
  });
  rows.push(totalRow);

  const ws = XLSX.utils.aoa_to_sheet(rows);

  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: totalCols - 1 } },
  ];

  ws['!cols'] = COLUMNS.map((col, idx) => {
    const maxDataLen = bookings.reduce(
      (max, b) => Math.max(max, String(b[col.key] ?? '').length),
      col.label.length
    );
    const wch = Math.max(col.width, Math.min(34, maxDataLen + 4));
    return { wch, key: idx };
  });

  ws['!rows'] = [
    { hpt: 30 }, // Title
    { hpt: 22 }, // Subtitle
    { hpt: 8 },  // Spacer
    { hpt: 26 }, // Header
    ...bookings.map(() => ({ hpt: 21 })),
    { hpt: 25 }, // Total
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Bookings');
  return wb;
}

export function workbookToBase64(wb) {
  return XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
}

export function workbookToUint8Array(wb) {
  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
}
