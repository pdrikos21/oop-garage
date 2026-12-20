import { CLASSES } from '../domain/index.js';
import { CLASS_INFO } from '../lab/classInfo.js';
import { membersOf, parentOf } from '../lab/reflection.js';
import { useI18n } from '../i18n/I18nContext.js';

// UML class diagram drawn with plain SVG. Boxes are generated from the real classes,
// and the current frame highlights the class that runs and the method lookup path.

const BOX_W = 168;
const HEADER_H = 34;
const ROW_H = 15;
const PAD = 6;
const ROW_GAP = 44;
const WIDTH = 770;

// Static layout, computed once from reflection.
const BOXES = (() => {
  const boxes = Object.values(CLASSES).map((cls) => {
    const { fields, methods } = membersOf(cls);
    const height = HEADER_H + PAD + fields.length * ROW_H + PAD + methods.length * ROW_H + PAD;
    const { row, x } = CLASS_INFO[cls.name].layout;
    return { name: cls.name, cls, fields, methods, height, row, x, parent: parentOf(cls)?.name ?? null };
  });
  let y = 10;
  const rows = Math.max(...boxes.map((b) => b.row)) + 1;
  for (let row = 0; row < rows; row++) {
    const inRow = boxes.filter((b) => b.row === row);
    inRow.forEach((b) => {
      b.y = y;
    });
    y += Math.max(...inRow.map((b) => b.height)) + ROW_GAP;
  }
  return boxes;
})();
const HEIGHT = Math.max(...BOXES.map((b) => b.y + b.height)) + 10;
const byName = Object.fromEntries(BOXES.map((b) => [b.name, b]));

// Visual state of every class box for the current frame.
function boxStates(frame) {
  const states = {};
  const { lookup, focus } = frame;
  if (lookup) {
    lookup.chain.forEach((name, i) => {
      if (i < lookup.index) states[name] = 'searched';
      else if (i === lookup.index) {
        const missing = !lookup.found && i === lookup.chain.length - 1;
        states[name] = lookup.found ? 'found' : missing ? 'missing' : 'searching';
      }
    });
  } else if (focus) {
    states[focus.className] = 'executing';
  }
  return states;
}

function InheritanceArrow({ child, parent }) {
  const cx = child.x + BOX_W / 2;
  const px = parent.x + BOX_W / 2;
  const top = parent.y + parent.height;
  const midY = top + ROW_GAP / 2;
  return (
    <g className="edge">
      <path d={`M ${cx} ${child.y} V ${midY} H ${px} V ${top + 12}`} />
      <polygon className="arrow-head" points={`${px},${top} ${px - 7},${top + 12} ${px + 7},${top + 12}`} />
    </g>
  );
}

// HAS-A edge drawn as UML aggregation: hollow diamond on the owner's side.
// The Engine is created outside the Car and can live without it.
function AggregationEdge({ owner, part }) {
  const y = owner.y + 24;
  const right = part.x + BOX_W;
  const left = owner.x;
  return (
    <g className="edge">
      <line x1={right} y1={y} x2={left - 20} y2={y} />
      <polygon className="diamond" points={`${left},${y} ${left - 10},${y - 5} ${left - 20},${y} ${left - 10},${y + 5}`} />
      <text className="edge-label" x={(right + left) / 2} y={y - 9}>
        has
      </text>
    </g>
  );
}

export default function ClassDiagram({ frame, shownClass, onSelectClass }) {
  const { t } = useI18n();
  const states = boxStates(frame);
  const { focus, lookup, statics } = frame;

  return (
    <section className="panel diagram" aria-label={t('diagram.title')}>
      <div className="panel-title">
        <h2>{t('diagram.title')}</h2>
        <span className="muted">{t('diagram.hint')}</span>
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t('diagram.aria')}>
        {BOXES.filter((b) => b.parent).map((b) => (
          <InheritanceArrow key={`inh-${b.name}`} child={b} parent={byName[b.parent]} />
        ))}
        <AggregationEdge owner={byName.Car} part={byName.Engine} />

        {BOXES.map((box) => {
          const state = states[box.name] ?? 'idle';
          const info = CLASS_INFO[box.name];
          const fieldsTop = box.y + HEADER_H + PAD;
          const methodsTop = fieldsTop + box.fields.length * ROW_H + PAD;
          const activeRow = (key) =>
            (focus && focus.className === box.name && focus.member === key) ||
            (lookup && lookup.found && lookup.method === key && lookup.chain[lookup.index] === box.name);

          return (
            <g
              key={box.name}
              className={`uml-box state-${state} ${shownClass === box.name ? 'shown' : ''}`}
              onClick={() => onSelectClass(box.name)}
              role="button"
              tabIndex={0}
              aria-label={t('diagram.showCode', { cls: box.name })}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectClass(box.name);
                }
              }}
            >
              <rect className="box" x={box.x} y={box.y} width={BOX_W} height={box.height} rx="6" />
              {info.abstract && (
                <text className="stereotype" x={box.x + BOX_W / 2} y={box.y + 13}>
                  {'<<abstract>>'}
                </text>
              )}
              <text className={`class-name ${info.abstract ? 'abstract' : ''}`} x={box.x + BOX_W / 2} y={box.y + (info.abstract ? 27 : 22)}>
                {box.name}
              </text>
              <line className="divider" x1={box.x} x2={box.x + BOX_W} y1={box.y + HEADER_H} y2={box.y + HEADER_H} />

              {box.fields.map((field, i) => (
                <text key={field.key} className={`member ${field.private ? 'private' : ''}`} x={box.x + 8} y={fieldsTop + (i + 1) * ROW_H - 4}>
                  {field.static ? `${field.text} = ${statics[`${box.name}.${field.static}`] ?? '?'}` : field.text}
                </text>
              ))}

              <line className="divider" x1={box.x} x2={box.x + BOX_W} y1={methodsTop - PAD / 2} y2={methodsTop - PAD / 2} />

              {box.methods.map((method, i) => {
                const rowY = methodsTop + i * ROW_H;
                return (
                  <g key={method.key}>
                    {activeRow(method.key) && (
                      <rect className="row-highlight" x={box.x + 3} y={rowY} width={BOX_W - 6} height={ROW_H} rx="3" />
                    )}
                    <text className={`member ${method.abstract ? 'abstract' : ''}`} x={box.x + 8} y={rowY + ROW_H - 4}>
                      {method.text}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      <ul className="diagram-legend">
        <li>
          <span className="swatch swatch-executing" /> {t('diagram.running')}
        </li>
        <li>
          <span className="swatch swatch-searching" /> {t('diagram.lookup')}
        </li>
        <li>
          <span className="swatch swatch-found" /> {t('diagram.found')}
        </li>
        <li>
          <span className="swatch swatch-missing" /> {t('diagram.missing')}
        </li>
        <li className="muted">{t('diagram.notation')}</li>
      </ul>
    </section>
  );
}