/**
 * Normalizes Pakistani mobile numbers to 03XXXXXXXXX format.
 * Returns null if the input does not match a valid 11-digit 03XXXXXXXXX mobile number.
 */
export function normalizePakPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  let normalized = digits;
  if (digits.startsWith('923') && digits.length === 12) {
    normalized = '0' + digits.slice(2);
  } else if (digits.startsWith('00923') && digits.length === 14) {
    normalized = '0' + digits.slice(4);
  } else if (digits.startsWith('3') && digits.length === 10) {
    normalized = '0' + digits;
  }
  if (/^03[0-9]{9}$/.test(normalized)) {
    return normalized;
  }
  return null;
}

/**
 * Normalizes a 13-digit Pakistani CNIC string.
 */
export function normalizeCnic(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (/^[0-9]{13}$/.test(digits)) {
    return digits;
  }
  return null;
}

export function formatCnicDisplay(cnic: string): string {
  const digits = cnic.replace(/\D/g, '');
  if (digits.length !== 13) return cnic;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

/**
 * Formats a UTC ISO timestamp in Asia/Karachi (or configured IANA timezone).
 */
export function formatLocalTime(
  utcIso: string | Date | null | undefined,
  timeZone = 'Asia/Karachi'
): string {
  if (!utcIso) return '—';
  const date = typeof utcIso === 'string' ? new Date(utcIso) : utcIso;
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('en-PK', {
      timeZone,
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function formatPkr(amount: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK', {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}
