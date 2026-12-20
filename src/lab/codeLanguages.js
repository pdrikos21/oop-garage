// The languages the code viewer can show. Only JavaScript actually runs in the browser;
// the others are hand-written equivalents of the same classes (src/translations).
export const CODE_LANGUAGES = [
  { id: 'js', label: 'JavaScript', extension: 'js' },
  { id: 'java', label: 'Java', extension: 'java' },
  { id: 'csharp', label: 'C#', extension: 'cs' },
  { id: 'cpp', label: 'C++', extension: 'hpp' },
];

// Java names getters getX / isX for booleans.
const JAVA_GETTERS = { fuel: 'getFuel', running: 'isRunning' };

// Name of a JavaScript member (method, getter or "constructor") in another language.
export function memberIdentifier(language, className, member) {
  if (!member) return null;
  if (language === 'js') return member;
  if (member === 'constructor') return className; // constructors carry the class name
  if (language === 'java') return JAVA_GETTERS[member] ?? member;
  if (language === 'csharp') return member[0].toUpperCase() + member.slice(1); // PascalCase
  return member; // C++ keeps the same names
}

// Path of a source file, relative to src/.
export function sourcePath(language, className) {
  if (language === 'js') return `domain/${className}.js`;
  const { extension } = CODE_LANGUAGES.find((l) => l.id === language);
  return `translations/${language}/${className}.${extension}`;
}