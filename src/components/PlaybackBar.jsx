import { useI18n } from '../i18n/I18nContext.js';

// Playback controls and the explanation of the current frame.
export default function PlaybackBar({
  frame,
  cursor,
  lastIndex,
  status,
  speed,
  onPrev,
  onNext,
  onPlay,
  onPause,
  onReset,
  onEnd,
  onSpeedChange,
}) {
  const { t, format } = useI18n();
  const running = status === 'running';
  const atStart = cursor === 0;
  const atEnd = cursor >= lastIndex;
  const playLabel =
    status === 'completed' ? t('playback.replay') : status === 'paused' ? t('playback.resume') : t('playback.play');

  return (
    <section className="panel playback" aria-label={t('playback.label')}>
      <div className="playback-controls">
        <button type="button" className="btn" onClick={onReset} disabled={atStart && !running}>
          {t('playback.reset')}
        </button>
        <button type="button" className="btn" onClick={onPrev} disabled={running || atStart}>
          {t('playback.prev')}
        </button>
        {running ? (
          <button type="button" className="btn btn-primary" onClick={onPause}>
            {t('playback.pause')}
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onPlay} disabled={lastIndex === 0}>
            {playLabel}
          </button>
        )}
        <button type="button" className="btn" onClick={onNext} disabled={running || atEnd}>
          {t('playback.next')}
        </button>
        <button type="button" className="btn" onClick={onEnd} disabled={running || atEnd}>
          {t('playback.end')}
        </button>

        <label className="speed" htmlFor="speed">
          {t('playback.delay')} <span className="mono">{speed} ms</span>
          <input
            id="speed"
            type="range"
            min="150"
            max="1500"
            step="50"
            value={speed}
            onChange={(event) => onSpeedChange(Number(event.target.value))}
          />
        </label>

        <span className="mono step-counter">{t('playback.step', { cursor, last: lastIndex })}</span>
      </div>

      <p className="frame-message" aria-live="polite">
        <span className={`kind-tag kind-${frame.kind}`}>{t(`kind.${frame.kind}`)}</span>
        {format(frame.message)}
      </p>
    </section>
  );
}