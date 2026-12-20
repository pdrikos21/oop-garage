import { useEffect, useMemo, useState } from 'react';
import LanguageSwitch from './components/LanguageSwitch.jsx';
import LessonPanel from './components/LessonPanel.jsx';
import PlaybackBar from './components/PlaybackBar.jsx';
import ClassDiagram from './components/ClassDiagram.jsx';
import CodeViewer from './components/CodeViewer.jsx';
import ObjectsPanel from './components/ObjectsPanel.jsx';
import Inspector from './components/Inspector.jsx';
import { runScript } from './lab/runner.js';
import { callAction, createActions, setAction } from './lab/playground.js';
import { I18nContext } from './i18n/I18nContext.js';
import { formatMessage, initialLanguage, localized, saveLanguage, translate } from './i18n/index.js';
import lessons from './data/lessons.json';

const DEFAULT_SPEED = 700; // ms per frame

// App owns all state. Children receive values and report user actions through callbacks.
export default function App() {
  const [mode, setMode] = useState('lessons'); // lessons | playground
  const [lessonId, setLessonId] = useState(lessons[0].id);
  const [playgroundActions, setPlaygroundActions] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | running | paused | completed
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [selectedClass, setSelectedClass] = useState('Vehicle');
  const [follow, setFollow] = useState(true); // code viewer follows the execution
  const [language, setLanguage] = useState(initialLanguage); // interface language: en | el
  const [codeLanguage, setCodeLanguage] = useState('js'); // js | java | csharp | cpp

  // Translation helpers for every component (shared through context, see I18nContext).
  const i18n = useMemo(
    () => ({
      language,
      t: (key, params) => translate(language, key, params),
      l: (value) => localized(language, value),
      format: (segments) => formatMessage(language, segments),
    }),
    [language],
  );

  // Remember the choice and tell the browser (screen readers, Greek upper-case rules).
  useEffect(() => {
    saveLanguage(language);
    document.documentElement.lang = language;
  }, [language]);

  const lesson = lessons.find((l) => l.id === lessonId);
  const actions = mode === 'lessons' ? lesson.actions : playgroundActions;

  // The whole script runs once against real objects; playback only moves a cursor.
  // Frames hold message keys, so switching language does not re-run anything.
  const frames = useMemo(() => runScript(actions), [actions]);
  const lastIndex = frames.length - 1;
  const frame = frames[Math.min(cursor, lastIndex)];

  // Playback: one timer at a time, cleared on every change or unmount.
  useEffect(() => {
    if (status !== 'running') return undefined;
    const timerId = setTimeout(() => {
      const next = cursor + 1;
      setCursor(next);
      if (next >= lastIndex) setStatus('completed');
    }, speed);
    return () => clearTimeout(timerId);
  }, [status, cursor, speed, lastIndex]);

  function goTo(index) {
    const next = Math.max(0, Math.min(index, lastIndex));
    setCursor(next);
    setStatus(next >= lastIndex ? 'completed' : next === 0 ? 'idle' : 'paused');
  }

  function rewind() {
    setCursor(0);
    setStatus('idle');
  }

  function handlePlay() {
    if (status === 'completed') {
      setCursor(0); // play again from the start
    }
    setStatus('running');
  }

  function handleModeChange(nextMode) {
    setMode(nextMode);
    rewind();
  }

  function handleSelectLesson(id) {
    setLessonId(id);
    rewind();
  }

  // Playground: append actions and play the new frames right away.
  // The old "end" frame is where the new actions' frames begin.
  function appendActions(newActions) {
    setPlaygroundActions((previous) => [...previous, ...newActions]);
    setCursor(lastIndex);
    setStatus('running');
  }

  function handleCreate(className) {
    appendActions(createActions(className, playgroundActions));
  }

  function handleClearPlayground() {
    setPlaygroundActions([]);
    rewind();
  }

  function handleSelectClass(className) {
    setSelectedClass(className);
    setFollow(false);
  }

  // What the code viewer shows: the executing class, or the one the user picked.
  const followed = follow && frame.focus;
  const codeClass = followed ? frame.focus.className : selectedClass;
  const codeMember = followed ? frame.focus.member : null;

  return (
    <I18nContext.Provider value={i18n}>
      <div className="app">
        <header className="app-header">
          <h1>
            OOP Garage <span className="app-subtitle">{i18n.t('app.subtitle')}</span>
          </h1>
          <div className="header-tools">
            <LanguageSwitch onChange={setLanguage} />
            <span className={`status-badge status-${status}`}>{i18n.t(`status.${status}`)}</span>
          </div>
        </header>

        <LessonPanel
          mode={mode}
          onModeChange={handleModeChange}
          lessons={lessons}
          lesson={lesson}
          onSelectLesson={handleSelectLesson}
          actionIndex={frame.actionIndex}
          totalActions={actions.length}
        />

        <PlaybackBar
          frame={frame}
          cursor={cursor}
          lastIndex={lastIndex}
          status={status}
          speed={speed}
          onPrev={() => goTo(cursor - 1)}
          onNext={() => goTo(cursor + 1)}
          onPlay={handlePlay}
          onPause={() => setStatus('paused')}
          onReset={rewind}
          onEnd={() => goTo(lastIndex)}
          onSpeedChange={setSpeed}
        />

        <main className="workspace">
          <div className="column">
            <ClassDiagram frame={frame} shownClass={codeClass} onSelectClass={handleSelectClass} />
            <CodeViewer
              className={codeClass}
              member={codeMember}
              codeLanguage={codeLanguage}
              onCodeLanguageChange={setCodeLanguage}
              follow={follow}
              onToggleFollow={() => setFollow((value) => !value)}
              onSelectClass={handleSelectClass}
            />
          </div>
          <div className="column">
            <ObjectsPanel
              objects={frame.objects}
              activeObject={frame.activeObject}
              playground={mode === 'playground'}
              onCreate={handleCreate}
              onCall={(label, method) => appendActions([callAction(label, method)])}
              onSet={(label, prop, value) => appendActions([setAction(label, prop, value)])}
              onClear={handleClearPlayground}
            />
            <Inspector stack={frame.stack} consoleLines={frame.console} />
          </div>
        </main>
      </div>
    </I18nContext.Provider>
  );
}