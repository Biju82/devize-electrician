import type { Deviz } from '../types/deviz';
import { formatCurrency, formatDateRomanian } from './formatters';

export function generateWhatsAppMessage(deviz: Deviz): string {
  const total = deviz.items.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  
  let msg = `⚡ *DEVIZ ESTIMATIV ${deviz.number}* ⚡\n`;
  msg += `📅 *Data:* ${formatDateRomanian(deviz.date)}\n`;
  msg += `👤 *Client:* ${deviz.client.name || 'Client'}\n`;
  msg += `🏢 *Executant:* ${deviz.furnizor.brandTitle || deviz.furnizor.name}\n\n`;
  
  msg += `📋 *SERVICII & LUCRĂRI:*\n`;
  deviz.items.forEach((it, idx) => {
    msg += `${idx + 1}. ${it.description} — ${it.quantity} ${it.um} × ${formatCurrency(it.unitPrice)} = *${formatCurrency(it.total)}*\n`;
  });
  
  msg += `\n💰 *TOTAL DEVIZ:* *${formatCurrency(total)}*\n`;
  msg += `⏳ *Valabilitate:* ${deviz.validityDays} zile\n`;

  if (deviz.showDetails && deviz.details) {
    msg += `\n📝 *${deviz.detailsTitle || 'Detalii lucrări:'}*\n${deviz.details}\n`;
  }

  msg += `\nℹ️ _${deviz.disclaimer || 'Materialele nu sunt incluse dacă nu sunt menționate expres.'}_\n`;
  msg += `\n📞 Pentru confirmare sau detalii: ${deviz.furnizor.phone || ''}`;

  return encodeURIComponent(msg);
}

export function openWhatsApp(deviz: Deviz) {
  const encodedText = generateWhatsAppMessage(deviz);
  const cleanPhone = (deviz.client.phone || '').replace(/[^0-9]/g, '');
  
  let url = `https://wa.me/?text=${encodedText}`;
  if (cleanPhone.length >= 10) {
    let formattedPhone = cleanPhone;
    if (formattedPhone.startsWith('0') && formattedPhone.length === 10) {
      formattedPhone = '4' + formattedPhone;
    }
    url = `https://wa.me/${formattedPhone}?text=${encodedText}`;
  }
  
  window.open(url, '_blank');
}
