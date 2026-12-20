import { useI18n } from '../i18n/I18nContext.js';

// Mode switch (guided lessons or free playground), lesson picker and lesson summary.
export default function LessonPanel({ mode, onModeChange, lessons, lesson, onSelectLesson, actionIndex, totalActions }) {
  const { t, l } = useI18n();
  const step = Math.max(0, Math.min(actionIndex + 1, totalActions));

  return (
    <section className="panel lesson-panel" aria-label={t('lessons.tabLessons')}>
      <div className="mode-tabs" role="tablist" aria-label={t('lessons.mode')}>
        {['lessons', 'playground'].map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={`tab ${mode === m ? 'tab-active' : ''}`}
            onClick={() => onModeChange(m)}
          >
            {m === 'lessons' ? t('lessons.tabLessons') : t('lessons.tabPlayground')}
          </button>
        ))}
      </div>

      {mode === 'lessons' ? (
        <>
          <div className="lesson-pills">
            {lessons.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={`pill ${item.id === lesson.id ? 'pill-active' : ''}`}
                onClick={() => onSelectLesson(item.id)}
              >
                <span className="mono">{index + 1}</span> {l(item.title)}
              </button>
            ))}
          </div>
          <div className="lesson-summary">
            <h2>{l(lesson.title)}</h2>
            <p>{l(lesson.summary)}</p>
            <p className="muted mono">{t('lessons.action', { step, total: totalActions })}</p>
          </div>
        </>
      ) : (
        <div className="lesson-summary">
          <h2>{t('playground.title')}</h2>
          <p>{t('playground.text')}</p>
        </div>
      )}
    </section>
  );
}