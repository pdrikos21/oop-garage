// Find which source lines belong to a class member, so the code viewer can highlight them.
// Works on JavaScript, Java, C# and C++ source text (brace-based languages).

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// A definition line: optional modifiers / return type, then the name, then "(" or "=>".
// Lines that start with a statement keyword are calls, not definitions.
function signaturePattern(identifier) {
  return new RegExp(
    `^\\s*(?!return\\b|throw\\b|if\\b|else\\b|new\\b)(?:[\\w:<>*&]+\\s+)*${escapeRegExp(identifier)}\\s*(\\(|=>)`,
  );
}

// Lines (1-based, inclusive) of a member definition; null if not found.
export function findMemberRange(source, identifier) {
  if (!identifier) return null;
  const lines = source.split(/\r?\n/);
  const pattern = signaturePattern(identifier);
  const start = lines.findIndex((line) => pattern.test(line));
  if (start === -1) return null;

  // A declaration without a body ends on its own line: "abstract int maxSpeed();", "int Fuel => fuel;"
  const first = lines[start];
  if (!first.includes('{') && first.trim().endsWith(';')) return { start: start + 1, end: start + 1 };

  // Otherwise follow the braces until the body closes (it may open on a later line).
  let depth = 0;
  let opened = false;
  for (let i = start; i < lines.length; i++) {
    for (const char of lines[i]) {
      if (char === '{') {
        depth += 1;
        opened = true;
      } else if (char === '}') {
        depth -= 1;
      }
    }
    if (opened && depth === 0) return { start: start + 1, end: i + 1 };
  }
  return { start: start + 1, end: lines.length };
}

// Line of the class declaration (used when no member is in focus).
export function findClassLine(source) {
  const index = source
    .split(/\r?\n/)
    .findIndex((line) => /^\s*(export\s+)?(public\s+)?(abstract\s+)?class\s+\w+/.test(line));
  return index === -1 ? null : { start: index + 1, end: index + 1 };
}