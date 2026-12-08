'use strict';
// RFC 4180-style fields, preserving values (including leading zeros and cents).
function parseCSV(input) {
  const text = String(input).replace(/^\uFEFF/, '');
  if (!text) return [];
  const rows = [];
  let row = [], field = '', quoted = false, closed = false, ended = false;
  const cell = () => { row.push(field); field = ''; closed = false; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i]; ended = false;
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else { quoted = false; closed = true; }
      } else field += c;
    } else if (c === ',') cell();
    else if (c === '\r' || c === '\n') {
      cell(); rows.push(row); row = []; ended = true;
      if (c === '\r' && text[i + 1] === '\n') i++;
    } else if (c === '"' && !field && !closed) quoted = true;
    else {
      if (closed || c === '"') throw new Error('Malformed CSV: unexpected text or quote');
      field += c;
    }
  }
  if (quoted) throw new Error('Malformed CSV: unterminated quoted field');
  if (!ended) { cell(); rows.push(row); }
  return rows;
}
module.exports = { parseCSV };
