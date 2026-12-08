import { readFileSync } from 'node:fs';
import { parseCsv, cleanData } from './cleaner.js';

const path = process.argv[2] ?? 'data.csv';
const text = readFileSync(path, 'utf8');

console.log(JSON.stringify(cleanData(parseCsv(text)), null, 2));
