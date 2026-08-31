export function formatCurrency(amount: number, includeCurrency = true): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return includeCurrency ? '0,00 Lei' : '0,00';
  }
  
  const parts = amount.toFixed(2).split('.');
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const decimalPart = parts[1];
  
  const formatted = `${intPart},${decimalPart}`;
  return includeCurrency ? `${formatted} Lei` : formatted;
}

export function formatDateRomanian(dateString: string): string {
  if (!dateString) return '';
  // If already in DD/MM/YYYY format
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
    return dateString;
  }
  
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateString;
  }
}

export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function generateDevizNumber(existingCount = 0): string {
  const nextNum = existingCount + 1;
  return `NR${String(nextNum).padStart(3, '0')}`;
}
