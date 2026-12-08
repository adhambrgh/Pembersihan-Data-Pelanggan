export function normalizeName(s) {
  return s
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export function normalizeEmail(s) {
  return s.trim().toLowerCase();
}

export function isValidEmail(s) {
  const parts = s.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  return local.length > 0 && domain.includes('.');
}

export function normalizePhone(s) {
  let digits = s.replace(/[\s\-+]/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  }
  return digits;
}

export function isValidPhone(s) {
  return /^628\d{8,11}$/.test(s);
}

export function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',');
    if (cols.length !== 4) {
      rows.push({ rusak: true, id: cols[0] });
      continue;
    }
    const [id, nama, email, telepon] = cols;
    rows.push({ id, nama, email, telepon });
  }
  return rows;
}

export function cleanData(rows) {
  const dataBersih = [];
  const dataDitolak = [];
  const seenEmails = new Map(); // email -> id pertama

  for (const row of rows) {
    if (row.rusak) {
      dataDitolak.push({ id: Number(row.id), alasan: 'format baris tidak valid' });
      continue;
    }

    const id = Number(row.id);
    const nama = normalizeName(row.nama);
    const email = normalizeEmail(row.email);
    const telepon = normalizePhone(row.telepon);

    if (!isValidEmail(email)) {
      dataDitolak.push({ id, alasan: 'email tidak valid' });
      continue;
    }
    if (!isValidPhone(telepon)) {
      dataDitolak.push({ id, alasan: 'nomor telepon tidak valid' });
      continue;
    }
    if (seenEmails.has(email)) {
      dataDitolak.push({ id, alasan: `email duplikat dengan id ${seenEmails.get(email)}` });
      continue;
    }

    seenEmails.set(email, id);
    dataBersih.push({ id, nama, email, telepon });
  }

  return { data_bersih: dataBersih, data_ditolak: dataDitolak };
}
