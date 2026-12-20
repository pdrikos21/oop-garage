import { CLASSES } from '../domain/index.js';

// Instrumentation: every method and getter on the garage prototypes is wrapped once,
// so the lab can see each real call (including super calls and calls between objects)
// without changing a single line of the domain classes.
// When no tracer is active, the wrappers just call the original function.

let activeTracer = null;
const WRAPPED = Symbol('oop-garage.wrapped');

export function setActiveTracer(tracer) {
  activeTracer = tracer;
}

function wrap(cls, name, original, kind) {
  const traced = function (...args) {
    const tracer = activeTracer;
    if (!tracer || tracer.silent) return original.apply(this, args);

    tracer.enter({ receiver: this, cls, name, args, kind });
    let result;
    try {
      // "this" stays the real object, so private fields keep working.
      result = original.apply(this, args);
    } catch (error) {
      tracer.fail({ receiver: this, cls, name, error, kind });
      throw error;
    }
    tracer.exit({ receiver: this, cls, name, result, kind });
    return result;
  };
  traced[WRAPPED] = true;
  return traced;
}

for (const cls of Object.values(CLASSES)) {
  const proto = cls.prototype;
  for (const name of Object.getOwnPropertyNames(proto)) {
    if (name === 'constructor') continue;
    const descriptor = Object.getOwnPropertyDescriptor(proto, name);
    if (typeof descriptor.value === 'function' && !descriptor.value[WRAPPED]) {
      Object.defineProperty(proto, name, { ...descriptor, value: wrap(cls, name, descriptor.value, 'method') });
    } else if (descriptor.get && !descriptor.get[WRAPPED]) {
      Object.defineProperty(proto, name, { ...descriptor, get: wrap(cls, name, descriptor.get, 'getter') });
    }
  }
}