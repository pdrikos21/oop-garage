import { CLASSES } from '../domain/index.js';
import { DEFAULT_ARGS } from '../lab/classInfo.js';
import { callableMethods } from '../lab/reflection.js';
import VehicleIcon from './VehicleIcon.jsx';
import { useI18n } from '../i18n/I18nContext.js';

const CREATABLE = ['Car', 'RaceCar', 'Motorcycle', 'Scooter', 'Engine', 'Vehicle'];

function Gauge({ label, value, max, unit }) {
  const { t } = useI18n();
  const percent = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="gauge">
      <div className="gauge-row">
        <span>{label}</span>
        <span className="mono">{max === null ? `${value} ${unit} ${t('objects.noMaxSpeed')}` : `${value} / ${max} ${unit}`}</span>
      </div>
      <div className="gauge-track">
        <div className="gauge-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

// One object as it exists in memory right now.
function ObjectCard({ object, active, playground, onCall, onSet }) {
  const { t } = useI18n();
  const methods = callableMethods(CLASSES[object.className]);

  return (
    <article className={`object-card ${active ? 'active' : ''}`} aria-label={t('objects.cardAria', { label: object.label, cls: object.className })}>
      <header className="object-header">
        <span className="mono object-label">{object.label}</span>
        <span className="muted">: {object.className}</span>
      </header>

      {object.kind === 'vehicle' ? (
        <>
          <VehicleIcon className={object.className} color={object.color} />
          <Gauge label={t('objects.speed')} value={object.gauges.speed} max={object.gauges.maxSpeed} unit="km/h" />
          <Gauge label={t('objects.fuel')} value={object.gauges.fuel} max={object.gauges.tank} unit="L" />
        </>
      ) : (
        <p className={`engine-state ${object.running ? 'on' : 'off'}`}>{object.running ? t('objects.running') : t('objects.stopped')}</p>
      )}

      <table className="fields mono">
        <tbody>
          {object.fields.map((field) => (
            <tr key={field.name} className={field.visibility}>
              <td>
                {field.name}
                {field.visibility === 'private' && <span className="badge">{t('objects.private')}</span>}
              </td>
              <td className={field.ref ? 'ref' : undefined}>{field.ref ? `-> ${field.value}` : field.value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {playground && (
        <div className="object-actions">
          {methods.map((method) => (
            <button key={method} type="button" className="chip" onClick={() => onCall(object.label, method)}>
              {method}({(DEFAULT_ARGS[method] ?? []).join(', ')})
            </button>
          ))}
          {object.kind === 'vehicle' && (
            <>
              <button type="button" className="chip chip-try" onClick={() => onSet(object.label, 'fuel', 999)}>
                fuel = 999
              </button>
              <button type="button" className="chip chip-try" onClick={() => onSet(object.label, 'color', 'black')}>
                color = "black"
              </button>
            </>
          )}
        </div>
      )}
    </article>
  );
}

export default function ObjectsPanel({ objects, activeObject, playground, onCreate, onCall, onSet, onClear }) {
  const { t } = useI18n();

  return (
    <section className="panel objects" aria-label={t('objects.title')}>
      <div className="panel-title">
        <h2>{t('objects.title')}</h2>
        <span className="muted">{t('objects.inMemory', { count: objects.length })}</span>
      </div>

      {playground && (
        <div className="create-bar">
          {CREATABLE.map((className) => (
            <button key={className} type="button" className="btn btn-small" onClick={() => onCreate(className)}>
              new {className}
              {className === 'Vehicle' ? ` ${t('objects.abstract')}` : ''}
            </button>
          ))}
          <button type="button" className="btn btn-small btn-danger" onClick={onClear}>
            {t('objects.clear')}
          </button>
        </div>
      )}

      {objects.length === 0 ? (
        <p className="muted empty">{t('objects.empty')}</p>
      ) : (
        <div className="object-grid">
          {objects.map((object) => (
            <ObjectCard
              key={object.id}
              object={object}
              active={object.id === activeObject}
              playground={playground}
              onCall={onCall}
              onSet={onSet}
            />
          ))}
        </div>
      )}
    </section>
  );
}