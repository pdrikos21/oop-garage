import { useEffect, useMemo, useRef } from 'react';
import { CLASSES } from '../domain/index.js';
import { findClassLine, findMemberRange } from '../lab/codeRanges.js';
import { CODE_LANGUAGES, memberIdentifier, sourcePath } from '../lab/codeLanguages.js';
import { useI18n } from '../i18n/I18nContext.js';

// Vite's ?raw import gives the exact source text of the files.
// The JavaScript files are the ones that actually run; the others are equivalents.
const RAW_SOURCES = import.meta.glob(['../domain/*.js', '../translations/*/*'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const sourceOf = (language, className) => RAW_SOURCES[`../${sourcePath(language, className)}`];

// Minimal syntax colouring for all four languages: keywords, strings, private fields, comments.
const KEYWORDS = [
  'class', 'extends', 'constructor', 'super', 'this', 'return', 'if', 'throw', 'new', 'static', 'get', 'set',
  'export', 'import', 'from', 'const', 'public', 'private', 'protected', 'abstract', 'virtual', 'override',
  'final', 'readonly', 'using', 'base', 'explicit', 'inline', 'default', 'int', 'bool', 'boolean', 'void',
  'string', 'true', 'false',
];
const TOKEN = new RegExp(
  `(\`[^\`]*\`|\\$?"[^"]*"|'[^']*'|#\\w+|@\\w+|\\b(?:${KEYWORDS.join('|')})\\b)`,
  'g',
);

function highlight(code) {
  const commentAt = code.indexOf('//');
  const body = commentAt === -1 ? code : code.slice(0, commentAt);
  const comment = commentAt === -1 ? '' : code.slice(commentAt);
  const parts = body.split(TOKEN).map((part, i) => {
    if (i % 2 === 0) return part; // plain text between tokens
    let kind = 'tok-keyword';
    if (/^\$?[`'"]/.test(part)) kind = 'tok-string';
    else if (/^#(include|pragma)$/.test(part) || part.startsWith('@')) kind = 'tok-meta';
    else if (part.startsWith('#')) kind = 'tok-private';
    return (
      <span key={i} className={kind}>
        {part}
      </span>
    );
  });
  return (
    <>
      {parts}
      {comment && <span className="tok-comment">{comment}</span>}
    </>
  );
}

export default function CodeViewer({
  className,
  member,
  codeLanguage,
  onCodeLanguageChange,
  follow,
  onToggleFollow,
  onSelectClass,
}) {
  const { t } = useI18n();
  const source = sourceOf(codeLanguage, className);
  const lines = useMemo(() => source.replace(/\s+$/, '').split(/\r?\n/), [source]);
  const range = useMemo(() => {
    const identifier = memberIdentifier(codeLanguage, className, member);
    return identifier ? findMemberRange(source, identifier) : findClassLine(source);
  }, [source, codeLanguage, className, member]);
  const scrollRef = useRef(null);
  const languageInfo = CODE_LANGUAGES.find((l) => l.id === codeLanguage);

  // Keep the highlighted lines in view inside the code box (not the whole page).
  useEffect(() => {
    const box = scrollRef.current;
    if (!box || !range) return;
    const line = box.querySelector(`[data-line="${range.start}"]`);
    if (line) box.scrollTop = Math.max(0, line.offsetTop - box.clientHeight / 3);
  }, [range, className, codeLanguage]);

  return (
    <section className="panel code" aria-label={t('code.title')}>
      <div className="panel-title">
        <h2>{t('code.title')}</h2>
        <label className="follow">
          <input type="checkbox" checked={follow} onChange={onToggleFollow} /> {t('code.follow')}
        </label>
      </div>

      <div className="segmented code-languages" role="group" aria-label={t('code.languages')}>
        {CODE_LANGUAGES.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === codeLanguage}
            className={option.id === codeLanguage ? 'active' : undefined}
            onClick={() => onCodeLanguageChange(option.id)}
          >
            {option.label}
            {option.id === 'js' && <span className="runs-badge">{t('code.runs')}</span>}
          </button>
        ))}
      </div>

      {codeLanguage !== 'js' && <p className="code-note">{t('code.equivalent', { language: languageInfo.label })}</p>}

      <div className="code-tabs" role="tablist" aria-label={t('code.classes')}>
        {Object.keys(CLASSES).map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={name === className}
            className={`tab ${name === className ? 'tab-active' : ''}`}
            onClick={() => onSelectClass(name)}
          >
            {name}.{languageInfo.extension}
          </button>
        ))}
      </div>

      <div className="code-box mono" ref={scrollRef}>
        {lines.map((text, index) => {
          const number = index + 1;
          const lit = range && number >= range.start && number <= range.end;
          return (
            <div key={number} data-line={number} className={`code-line ${lit ? 'lit' : ''}`}>
              <span className="line-number">{number}</span>
              <span className="line-text">{highlight(text)}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}