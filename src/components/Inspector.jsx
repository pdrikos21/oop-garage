import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/I18nContext.js';

// Call stack (which methods are running right now) and console output.
// Console lines are program output, so they stay as JavaScript prints them;
// only messages about the script itself are translated.
export default function Inspector({ stack, consoleLines }) {
  const { t, format } = useI18n();
  const consoleRef = useRef(null);

  // Always show the newest console line.
  useEffect(() => {
    const box = consoleRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [consoleLines]);

  return (
    <section className="panel inspector" aria-label={`${t('inspector.callStack')}, ${t('inspector.console')}`}>
      <div>
        <h2>{t('inspector.callStack')}</h2>
        {stack.length === 0 ? (
          <p className="muted mono">{t('inspector.empty')}</p>
        ) : (
          <ol className="stack mono">
            {[...stack].reverse().map((entry, i) => (
              <li key={i} className={i === 0 ? 'top' : undefined}>
                {entry.label}.{entry.method}() <span className="muted">{t('inspector.in', { cls: entry.className })}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div>
        <h2>{t('inspector.console')}</h2>
        <div className="console mono" ref={consoleRef}>
          {consoleLines.length === 0 ? (
            <span className="muted">{t('inspector.consoleEmpty')}</span>
          ) : (
            consoleLines.map((line, i) => (
              <div key={i} className={`console-line ${line.type}`}>
                &gt; {line.segment ? format([line.segment]) : line.text}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}