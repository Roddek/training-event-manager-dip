const pad2 = (value) => String(value).padStart(2, '0');

const formatParts = (year, month, day) => {
  if (!year || !month || !day) {
    return '';
  }
  return `${year}. ${pad2(month)}. ${pad2(day)}.`;
};

// Formats a date for UI as: YYYY. MM. DD.
export function formatDateYMD(value) {
  if (typeof value === 'string') {
    return value.replaceAll('-', '. ') + '.';
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return '';
    }
    return formatParts(value.getFullYear(), value.getMonth() + 1, value.getDate());
  }

  return '';
}
