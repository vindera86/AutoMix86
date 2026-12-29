/**
 * Разбор строк артикулов свечей. Разделители «/» и «|» работают только вне
 * скобок: даты («05/2004»), перечисления моторов («BKC / BXE») и пояснения
 * в скобках не должны рвать строку на отдельные позиции.
 */

/** Делит строку по разделителям только вне круглых скобок. */
export function splitTopLevel(text = '', separators = '/|') {
  const sep = new Set(separators);
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0 && sep.has(ch)) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** Убирает содержимое скобок (включая вложенные) и сжимает пробелы. */
export function stripParens(text = '') {
  let depth = 0;
  let out = '';
  for (const ch of String(text)) {
    if (ch === '(') depth += 1;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0) out += ch;
  }
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Denso-строка → группы по моторам: [{ label, plugs }].
 * Группы разделены «|»; подпись мотора — текст до первого двоеточия вне скобок;
 * внутри группы свечи разделены «/» вне скобок.
 */
export function parseDensoGroups(text = '') {
  return splitTopLevel(text, '|')
    .map((segment) => {
      let depth = 0;
      let colon = -1;
      for (let i = 0; i < segment.length; i += 1) {
        const ch = segment[i];
        if (ch === '(') depth += 1;
        else if (ch === ')') depth = Math.max(0, depth - 1);
        else if (ch === ':' && depth === 0) {
          colon = i;
          break;
        }
      }
      const label = colon > 0 ? segment.slice(0, colon).trim() : '';
      const body = colon > 0 ? segment.slice(colon + 1).trim() : segment;
      return { label, plugs: splitTopLevel(body, '/') };
    })
    .filter((group) => group.plugs.length > 0);
}
