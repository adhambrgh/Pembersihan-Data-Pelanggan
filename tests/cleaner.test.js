import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  normalizeName,
  normalizeEmail,
  isValidEmail,
  normalizePhone,
  isValidPhone,
  parseCsv,
  cleanData,
} from '../src/cleaner.js';

const soal = cleanData(parseCsv(readFileSync(new URL('../data.csv', import.meta.url), 'utf8')));

test('data soal -> data bersih id 1 & 5', () => {
  assert.deepEqual(soal.data_bersih, [
    { id: 1, nama: 'Budi Santoso', email: 'budi.s@mail.com', telepon: '6281234567890' },
    { id: 5, nama: 'Dewi Lestari', email: 'dewi@mail.com', telepon: '628123456789' },
  ]);
});

test('data soal -> data ditolak id 2,3,4 dengan alasan sesuai', () => {
  assert.deepEqual(soal.data_ditolak, [
    { id: 2, alasan: 'email tidak valid' },
    { id: 3, alasan: 'email duplikat dengan id 1' },
    { id: 4, alasan: 'nomor telepon tidak valid' },
  ]);
});

test('email: validasi satu @ dan domain bertitik, lalu lowercase', () => {
  assert.equal(isValidEmail('a@b'), false);
  assert.equal(isValidEmail('a@@b.c'), false);
  assert.equal(isValidEmail('a@b.c'), true);
  assert.equal(normalizeEmail('  A@B.COM '), 'a@b.com');
});

test('telepon: buang +/spasi/hubung, awalan 0 -> 62, cek panjang', () => {
  assert.equal(normalizePhone('+62 857 1111 2222'), '6285711112222');
  assert.equal(normalizePhone('0812-3456-7890'), '6281234567890');
  assert.equal(isValidPhone('0899'), false);
  assert.equal(isValidPhone('6281234567890123'), false);
});

test('nama: spasi tengah kolaps + kapital tiap kata', () => {
  assert.equal(normalizeName('  budi   santoso '), 'Budi Santoso');
  assert.equal(normalizeName('SITI AMINAH'), 'Siti Aminah');
});

test('duplikat beda casing ditolak dengan id pertama', () => {
  const r = cleanData([
    { id: '1', nama: 'a', email: 'X@mail.com', telepon: '6281234567890' },
    { id: '2', nama: 'b', email: 'x@MAIL.com', telepon: '6281234567891' },
  ]);
  assert.equal(r.data_bersih.length, 1);
  assert.deepEqual(r.data_ditolak, [{ id: 2, alasan: 'email duplikat dengan id 1' }]);
});
