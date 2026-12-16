// "R$ 45,50" — igual ao site: `R$ ${valor.toFixed(2).replace('.', ',')}`
export function formatCurrency(value) {
  const [inteiro, centavos] = Number(value || 0).toFixed(2).split('.');
  return `R$ ${inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${centavos}`;
}

// Aceita "35", "35,00", "35.5" ou "1.234,50" e devolve número (ou NaN).
export function parseCurrency(text) {
  const clean = String(text).trim().replace(/\s/g, '').replace(/^R\$/i, '');
  if (!clean) return NaN;
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return NaN;
  return Number(normalized);
}

// Máscara 000.000.000-00 enquanto digita.
export function maskCpf(text) {
  const digits = text.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
}

// CPF com os dois dígitos verificadores (mesma regra da API).
export function isValidCpf(text) {
  const cpf = String(text).replace(/\D/g, '');
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const digit = (size) => {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(cpf[i]) * (size + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

export function isValidEmail(text) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
}

// "4111111111111111" -> "4111 1111 1111 1111"
export function maskCardNumber(text) {
  return text.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
}

// "1230" -> "12/30"
export function maskExpiry(text) {
  const digits = text.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

// "8020123456784192" -> "8020 •••• •••• 4192"
export function maskCitizenCard(numero) {
  if (!numero) return '';
  return `${numero.slice(0, 4)} •••• •••• ${numero.slice(-4)}`;
}

// Data/hora no padrão brasileiro: "14/12/2026 14:35"
export function formatDateTime(iso) {
  if (!iso) return '';
  const data = new Date(iso);
  const dois = (n) => String(n).padStart(2, '0');
  return `${dois(data.getDate())}/${dois(data.getMonth() + 1)}/${data.getFullYear()} ${dois(data.getHours())}:${dois(
    data.getMinutes()
  )}`;
}

// Datas do relatório: "14/12/2026" <-> "2026-12-14"
export function maskDate(text) {
  const d = text.replace(/\D/g, '').slice(0, 8);
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}

export function brToIso(text) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const [, dia, mes, ano] = match;
  const iso = `${ano}-${mes}-${dia}`;
  const data = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(iso) ? iso : null;
}

export function dateToBr(date) {
  const dois = (n) => String(n).padStart(2, '0');
  return `${dois(date.getDate())}/${dois(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export const MODALIDADES = {
  pix: { label: 'Pix', description: 'Aprovação em segundos' },
  debito: { label: 'Débito', description: 'Confirmação no app do banco' },
  credito: { label: 'Crédito', description: 'Aprovação na hora' },
};

export const STATUS = {
  pendente: { label: 'Aguardando pagamento', color: '#8A6100', bg: '#FFF6DD' },
  aprovado: { label: 'Aprovada', color: '#056B68', bg: '#DDF6F3' },
  recusado: { label: 'Recusada', color: '#9B302B', bg: '#FFF0EF' },
  expirado: { label: 'Expirada', color: '#5A6472', bg: '#EEF1F4' },
  estornado: { label: 'Estornada', color: '#5A6472', bg: '#EEF1F4' },
};
