import { CLASSES, Vehicle } from '../domain/index.js';
import { setActiveTracer } from './instrument.js';
import { CLASS_INFO } from './classInfo.js';
import { classChain, findOwner, hasOwnConstructor, parentOf } from './reflection.js';

// Runs a script of actions against REAL objects of the garage classes and records
// an immutable frame after every visible event. The UI only replays these frames.
//
// Action types:
//   { do: 'new', class, as, args }          create an object (args "@label" = another object)
//   { do: 'call', target, method, args }    call a method (with method lookup)
//   { do: 'each', targets, method, args }   same call on several objects (polymorphism)
//   { do: 'get', target, prop }             read a property
//   { do: 'set', target, prop, value }      write a property (may fail: encapsulation)
//   { do: 'instanceof', target, class }     type check along the chain
//   { do: 'static', class, prop }           read a static field
//   { do: 'note' }                          explanation only
// Any action may have "say": { en, el } sentences shown before it runs.

const MAX_CONSOLE = 40;

// Frame messages are lists of segments, translated when they are shown (see src/i18n).
const msg = (key, params = {}) => ({ key, params });
const code = (text) => msg('run.code', { text });

// A mistake in the script itself (unknown object or class), not in the garage code.
class ScriptError extends Error {
  constructor(key, params) {
    super(`${key} ${JSON.stringify(params)}`);
    this.segment = msg(key, params);
  }
}

export function runScript(actions) {
  const frames = [];
  const records = []; // { id, label, className, obj, refs: [{ name, target }] }
  const recordOf = new Map(); // real object -> record
  const stack = []; // { label, className, method, receiver }
  const consoleLines = [];
  const reported = new WeakSet(); // errors already shown once
  let actionIndex = -1;

  // Static state survives between runs, so every script starts from zero.
  Vehicle.count = 0;

  const labelOf = (obj) => recordOf.get(obj)?.label ?? null;
  const idOf = (obj) => recordOf.get(obj)?.id ?? null;

  function format(value) {
    if (typeof value === 'string') return `"${value}"`;
    if (value && typeof value === 'object') return labelOf(value) ?? `[${value.constructor.name}]`;
    return String(value);
  }
  const formatArgs = (args) => args.map(format).join(', ');

  function readSafely(read) {
    try {
      return read();
    } catch {
      return null;
    }
  }

  // ---- Tracer: receives every real call from the instrumented prototypes ----
  const tracer = {
    silent: false,

    enter({ receiver, cls, name, args, kind }) {
      if (kind === 'getter') return; // getters are shown as one "get" frame on exit
      const label = labelOf(receiver) ?? 'this';
      const caller = stack.at(-1);
      const call = `${name}(${formatArgs(args)})`;
      const where = { cls: cls.name, name };
      const isSuper = caller && caller.receiver === receiver && findOwner(receiver.constructor, name) !== cls;
      let message;

      if (!caller) {
        message = [msg('run.callTop', { label, call, ...where })];
      } else if (caller.receiver !== receiver) {
        message = [msg('run.callDelegation', { callerCls: caller.className, callerMethod: caller.method, label, ...where })];
      } else if (isSuper) {
        message = [msg('run.callSuper', { call, ...where })];
      } else {
        message = [msg('run.callThis', { call, ...where })];
      }

      const overridden = findOwner(parentOf(cls), name);
      if (overridden && !isSuper) message.push(msg('run.overrides', { parent: overridden.name, name }));

      stack.push({ label, className: cls.name, method: name, receiver });
      push('call', message, { focus: { className: cls.name, member: name }, active: idOf(receiver) });
    },

    exit({ receiver, cls, name, result, kind }) {
      const focus = { className: cls.name, member: name };
      if (kind === 'getter') {
        const label = labelOf(receiver) ?? 'this';
        push('get', [msg('run.getter', { label, name, value: format(result), cls: cls.name })], {
          focus,
          active: idOf(receiver),
        });
        return;
      }
      stack.pop();
      push('return', [msg('run.return', { cls: cls.name, name, value: format(result) })], { focus, active: idOf(receiver) });
    },

    fail({ receiver, cls, name, error, kind }) {
      if (kind !== 'getter') stack.pop();
      const first = !reported.has(error);
      reported.add(error);
      const message = first
        ? msg('run.throw', { cls: cls.name, name, error: `${error.name}: ${error.message}` })
        : msg('run.throwPasses', { cls: cls.name, name });
      push('throw', [message], { focus: { className: cls.name, member: name }, active: idOf(receiver) });
    },
  };

  // ---- Snapshots ----
  function snapshotObjects() {
    tracer.silent = true; // reading state for the picture must not create frames
    try {
      return records.map((record) => {
        const { obj } = record;
        const fields = Object.entries(obj).map(([name, value]) => ({
          name,
          value: format(value),
          visibility: 'public',
        }));
        for (const cls of classChain(obj.constructor).reverse()) {
          for (const p of CLASS_INFO[cls.name]?.privates ?? []) {
            fields.push({ name: p.name, value: format(p.read(obj)), visibility: 'private' });
          }
        }
        for (const ref of record.refs) {
          fields.push({ name: ref.name, value: ref.target.label, visibility: 'private', ref: ref.target.id });
        }

        const isVehicle = obj instanceof Vehicle;
        return {
          id: record.id,
          label: record.label,
          className: record.className,
          kind: isVehicle ? 'vehicle' : 'engine',
          color: isVehicle ? obj.color : null,
          running: isVehicle ? null : obj.running,
          gauges: isVehicle
            ? {
                speed: obj.speed,
                maxSpeed: readSafely(() => obj.maxSpeed()),
                fuel: obj.fuel,
                tank: readSafely(() => obj.tankSize()),
              }
            : null,
          fields,
        };
      });
    } finally {
      tracer.silent = false;
    }
  }

  function push(kind, message, { focus = null, lookup = null, active = null } = {}) {
    frames.push({
      kind,
      message,
      actionIndex,
      focus,
      lookup,
      activeObject: active,
      objects: snapshotObjects(),
      stack: stack.map(({ label, className, method }) => ({ label, className, method })),
      console: consoleLines.slice(-MAX_CONSOLE),
      statics: { 'Vehicle.count': Vehicle.count },
    });
  }

  const log = (type, text) => consoleLines.push({ type, text });

  function findRecord(label) {
    const record = records.find((r) => r.label === label);
    if (!record) throw new ScriptError('run.noObject', { label });
    return record;
  }

  // "@engine1" means "the object called engine1".
  function resolve(value) {
    return typeof value === 'string' && value.startsWith('@') ? findRecord(value.slice(1)).obj : value;
  }

  // ---- Actions ----
  function doNew({ class: className, as, args = [] }) {
    const cls = CLASSES[className];
    if (!cls) throw new ScriptError('run.unknownClass', { cls: className });
    const realArgs = args.map(resolve);
    const source = `const ${as} = new ${className}(${formatArgs(realArgs)})`;
    const chain = classChain(cls);
    const ctorMember = (c) => (hasOwnConstructor(c) ? 'constructor' : null);

    push('new', [msg('run.new', { code: source, cls: className })], {
      focus: { className, member: ctorMember(cls) },
    });
    chain.forEach((c, i) => {
      if (i === 0) {
        if (!hasOwnConstructor(c)) {
          push('constructor', [msg('run.ctorDefault', { cls: c.name })], {
            focus: { className: c.name, member: null },
          });
        }
        return;
      }
      push('constructor', [msg('run.ctorSuper', { cls: c.name })], {
        focus: { className: c.name, member: ctorMember(c) },
      });
    });

    let obj;
    try {
      obj = Reflect.construct(cls, realArgs);
    } catch (error) {
      log('error', `${source} -> Uncaught ${error.name}: ${error.message}`);
      push('error', [msg('run.uncaught', { error: `${error.name}: ${error.message}` })], {
        focus: { className: chain.at(-1).name, member: 'constructor' },
      });
      return;
    }

    // Back down the chain: each own constructor finishes after its super() call.
    for (let i = chain.length - 2; i >= 0; i--) {
      if (hasOwnConstructor(chain[i])) {
        push('constructor', [msg('run.ctorBack', { cls: chain[i].name })], {
          focus: { className: chain[i].name, member: 'constructor' },
        });
      }
    }

    const record = { id: `obj${records.length + 1}`, label: as, className, obj, refs: [] };
    for (const c of chain) {
      for (const ref of CLASS_INFO[c.name]?.refs ?? []) {
        const target = recordOf.get(realArgs[ref.argIndex]);
        if (target) record.refs.push({ name: ref.name, target });
      }
    }
    records.push(record);
    recordOf.set(obj, record);

    const message = [msg('run.created', { label: as, cls: className })];
    if (obj instanceof Vehicle) message.push(msg('run.createdCount', { count: Vehicle.count }));
    log('ok', source);
    push('created', message, { active: record.id });
  }

  function doCall({ target, method, args = [] }) {
    const record = findRecord(target);
    const { obj } = record;
    const realArgs = args.map(resolve);
    const call = `${record.label}.${method}(${formatArgs(realArgs)})`;

    // Method lookup: walk up the inheritance chain until a class defines the method.
    const chain = classChain(obj.constructor);
    const names = chain.map((c) => c.name);
    for (let i = 0; i < chain.length; i++) {
      const name = chain[i].name;
      const found = Object.hasOwn(chain[i].prototype, method);
      const isLast = i === chain.length - 1;
      let key;
      if (i === 0) key = found ? 'run.lookupOwnFound' : 'run.lookupOwnMissing';
      else key = found ? 'run.lookupFound' : 'run.lookupMissing';
      const message = [msg(key, { call, cls: name, method, child: names[0] })];
      if (!found && isLast) message.push(msg('run.lookupNowhere'));
      push('lookup', message, {
        lookup: { chain: names, index: i, found, method },
        focus: { className: name, member: found ? method : null },
        active: record.id,
      });
      if (found) break;
    }

    try {
      // Same error JavaScript gives for calling a missing method, with the real variable name.
      if (typeof obj[method] !== 'function') throw new TypeError(`${record.label}.${method} is not a function`);
      const result = obj[method](...realArgs);
      log('ok', `${call} -> ${format(result)}`);
      push('result', [code(`${call} -> ${format(result)}`)], { active: record.id });
    } catch (error) {
      stack.length = 0;
      log('error', `${call} -> Uncaught ${error.name}: ${error.message}`);
      push('error', [msg('run.uncaught', { error: `${error.name}: ${error.message}` })], { active: record.id });
    }
  }

  function doEach({ targets, method, args = [] }) {
    targets.forEach((label, i) => {
      const record = findRecord(label);
      push('loop', [msg('run.loop', { index: i + 1, total: targets.length, label, cls: record.className })], {
        active: record.id,
      });
      doCall({ target: label, method, args });
    });
  }

  function doGet({ target, prop }) {
    const record = findRecord(target);
    const value = record.obj[prop]; // a getter here produces its own frame
    log('ok', `${record.label}.${prop} -> ${format(value)}`);
    push('result', [code(`${record.label}.${prop} -> ${format(value)}`)], { active: record.id });
  }

  function doSet({ target, prop, value }) {
    const record = findRecord(target);
    const realValue = resolve(value);
    const source = `${record.label}.${prop} = ${format(realValue)}`;
    const existed = prop in record.obj;
    try {
      record.obj[prop] = realValue; // modules run in strict mode: a getter-only property throws
      log('ok', source);
      push('set', [msg(existed ? 'run.setPublic' : 'run.setNew', { code: source, prop })], { active: record.id });
    } catch (error) {
      log('error', `${source} -> ${error.name}: ${error.message}`);
      push('error', [code(`${error.name}: ${error.message}`)], { active: record.id });
    }
  }

  function doInstanceof({ target, class: className }) {
    const record = findRecord(target);
    const names = classChain(record.obj.constructor).map((c) => c.name);
    const result = record.obj instanceof CLASSES[className];
    const index = names.indexOf(className);
    const params = { label: record.label, cls: className, chain: names.join(' -> ') };
    log('ok', `${record.label} instanceof ${className} -> ${result}`);
    push('result', [msg(result ? 'run.instanceofTrue' : 'run.instanceofFalse', params)], {
      lookup: { chain: names, index: result ? index : names.length - 1, found: result, method: null },
      active: record.id,
    });
  }

  function doStatic({ class: className, prop }) {
    const value = CLASSES[className][prop];
    log('ok', `${className}.${prop} -> ${format(value)}`);
    push('result', [msg('run.static', { cls: className, prop, value: format(value) })], {
      focus: { className, member: null },
    });
  }

  const HANDLERS = {
    new: doNew,
    call: doCall,
    each: doEach,
    get: doGet,
    set: doSet,
    instanceof: doInstanceof,
    static: doStatic,
    note: () => {},
  };

  // ---- Run ----
  setActiveTracer(tracer);
  try {
    push('start', [msg(actions.length ? 'run.ready' : 'run.empty')]);
    actions.forEach((action, index) => {
      actionIndex = index;
      // "say" is written in both languages in lessons.json: { "en": ..., "el": ... }.
      if (action.say) push(action.do === 'note' ? 'note' : 'say', [{ localized: action.say }]);
      try {
        HANDLERS[action.do](action);
      } catch (error) {
        if (!(error instanceof ScriptError)) throw error; // a real bug in the lab: do not hide it
        stack.length = 0;
        consoleLines.push({ type: 'error', segment: error.segment });
        push('error', [error.segment]);
      }
    });
    actionIndex = actions.length;
    push('end', [msg('run.end')]);
  } finally {
    setActiveTracer(null);
  }

  return frames;
}