// Unit tests for the domain classes and the lab engine (Node built-in test runner).
// Run with: npm test
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vehicle, Car, RaceCar, Motorcycle, Scooter, Engine } from '../src/domain/index.js';
import { runScript } from '../src/lab/runner.js';
import { classChain, findOwner, hasOwnConstructor, membersOf, callableMethods } from '../src/lab/reflection.js';
import { findMemberRange, findClassLine } from '../src/lab/codeRanges.js';
import { CODE_LANGUAGES, memberIdentifier, sourcePath } from '../src/lab/codeLanguages.js';
import { DICTIONARY_KEYS, formatMessage } from '../src/i18n/index.js';

const lessons = JSON.parse(readFileSync(new URL('../src/data/lessons.json', import.meta.url), 'utf8'));
const readSource = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
// Frames store message keys; the tests read them in English.
const messages = (frames) => frames.map((frame) => formatMessage('en', frame.message));

describe('domain classes', () => {
  test('Vehicle is abstract', () => {
    assert.throws(() => new Vehicle('x', 'y'), /abstract/);
  });

  test('#fuel is private and read-only from outside', () => {
    const moto = new Motorcycle('Ducati', 'red');
    assert.ok(!Object.keys(moto).some((key) => key.includes('fuel')));
    assert.throws(() => {
      moto.fuel = 999;
    }, TypeError);
    assert.equal(moto.refuel(100), 15); // capped at the tank size
    assert.throws(() => moto.refuel(-1), /positive/);
  });

  test('polymorphism and super', () => {
    const race = new RaceCar('Ferrari', 'red', new Engine(500));
    assert.equal(race.describe(), 'Ferrari (red), car with 4 doors, race edition');
    assert.equal(new Motorcycle('Honda', 'white').honk(), 'Meep meep!');
    assert.equal(race.maxSpeed(), 320);
  });

  test('composition: the car needs a running engine', () => {
    const car = new Car('Kia', 'green', new Engine(150));
    car.refuel(10);
    assert.throws(() => car.accelerate(10), /Start the engine/);
    car.start();
    assert.equal(car.accelerate(30), 30);
  });

  test('Scooter forgets maxSpeed()', () => {
    const scooter = new Scooter('Vespa', 'green');
    scooter.refuel(5);
    assert.throws(() => scooter.accelerate(10), /must implement maxSpeed/);
  });
});

describe('reflection', () => {
  test('inheritance chain and method owner', () => {
    assert.deepEqual(classChain(RaceCar).map((c) => c.name), ['RaceCar', 'Car', 'Vehicle']);
    assert.equal(findOwner(RaceCar, 'brake'), Vehicle);
    assert.equal(findOwner(RaceCar, 'accelerate'), Car);
    assert.equal(findOwner(Motorcycle, 'start'), null);
  });

  test('own constructors are detected from the class source', () => {
    assert.equal(hasOwnConstructor(Car), true);
    assert.equal(hasOwnConstructor(RaceCar), false);
    assert.equal(hasOwnConstructor(Scooter), false);
  });

  test('UML members come from real reflection', () => {
    const { fields, methods } = membersOf(Vehicle);
    assert.ok(fields.some((f) => f.text === '+ static count'));
    assert.ok(fields.some((f) => f.text === '- #fuel'));
    assert.ok(methods.some((m) => m.text === '+ get fuel'));
    assert.ok(methods.some((m) => m.text === '+ maxSpeed() {abstract}'));
    assert.deepEqual(callableMethods(Motorcycle).slice(0, 2), ['maxSpeed', 'tankSize']);
    assert.ok(callableMethods(RaceCar).includes('start'));
  });
});

describe('code ranges', () => {
  const source = readFileSync(new URL('../src/domain/Car.js', import.meta.url), 'utf8');
  test('finds the constructor and a method body', () => {
    const lines = source.split('\n');
    const ctor = findMemberRange(source, 'constructor');
    assert.match(lines[ctor.start - 1], /constructor\(/);
    assert.match(lines[ctor.end - 1], /^\s*}\s*$/);
    const accelerate = findMemberRange(source, 'accelerate');
    assert.equal(accelerate.end - accelerate.start, 5);
    assert.equal(findMemberRange(source, 'wheelie'), null);
    assert.match(lines[findClassLine(source).start - 1], /export class Car/);
  });
});

describe('runner', () => {
  for (const lesson of lessons) {
    test(`lesson "${lesson.id}" fails only where it should`, () => {
      const frames = runScript(lesson.actions);
      assert.equal(frames[0].kind, 'start');
      assert.equal(frames.at(-1).kind, 'end');
      lesson.actions.forEach((action, index) => {
        const failed = frames.some((f) => f.actionIndex === index && f.kind === 'error');
        assert.equal(failed, Boolean(action.expectError), `action ${index} (${action.do} ${action.method ?? action.class ?? ''})`);
      });
      // The call stack is always empty between actions.
      for (const frame of frames.filter((f) => ['result', 'error', 'created', 'end'].includes(f.kind))) {
        assert.equal(frame.stack.length, 0);
      }
    });
  }

  test('method lookup walks RaceCar -> Car -> Vehicle', () => {
    const frames = runScript([
      { do: 'new', class: 'Engine', as: 'e', args: [1] },
      { do: 'new', class: 'RaceCar', as: 'r', args: ['F', 'red', '@e'] },
      { do: 'call', target: 'r', method: 'brake' },
    ]);
    const lookups = frames.filter((f) => f.kind === 'lookup');
    assert.deepEqual(lookups.map((f) => f.lookup.index), [0, 1, 2]);
    assert.deepEqual(lookups.at(-1).lookup, { chain: ['RaceCar', 'Car', 'Vehicle'], index: 2, found: true, method: 'brake' });
  });

  test('super calls, delegation and error propagation are traced', () => {
    const text = messages(runScript(lessons.find((l) => l.id === 'composition').actions)).join('\n');
    assert.match(text, /super\.accelerate\(30\) runs the parent version Vehicle\.accelerate/);
    assert.match(text, /Delegation: Car\.start asks engine1 to run Engine\.start/);
    assert.match(text, /Read engine1\.running -> false \(getter in Engine\)/);
    assert.match(text, /Car\.accelerate throws Error: Start the engine first/);
  });

  test('the call stack shows nested calls', () => {
    const frames = runScript([
      { do: 'new', class: 'Motorcycle', as: 'm', args: ['H', 'w'] },
      { do: 'call', target: 'm', method: 'refuel', args: [5] },
    ]);
    const deepest = Math.max(...frames.map((f) => f.stack.length));
    assert.equal(deepest, 2); // Vehicle.refuel -> Motorcycle.tankSize
  });

  test('objects show public and private fields and references', () => {
    const frames = runScript(lessons.find((l) => l.id === 'composition').actions.slice(0, 2));
    const car = frames.at(-1).objects.find((o) => o.label === 'car1');
    const names = car.fields.map((f) => `${f.visibility}:${f.name}`);
    assert.deepEqual(names, ['public:brand', 'public:color', 'public:speed', 'public:doors', 'private:#fuel', 'private:#engine']);
    assert.equal(car.fields.at(-1).ref, 'obj1');
  });

  test('runs are deterministic and static state is reset', () => {
    const actions = lessons.find((l) => l.id === 'classes').actions;
    const first = runScript(actions);
    const second = runScript(actions);
    assert.deepEqual(messages(first), messages(second));
    assert.equal(first.at(-1).statics['Vehicle.count'], 2);
  });

  test('frames are independent snapshots', () => {
    const frames = runScript(lessons.find((l) => l.id === 'inheritance').actions);
    const copy = structuredClone(frames);
    frames[3].objects.length = 0;
    frames[3].stack.push({});
    assert.deepEqual(frames.slice(4), copy.slice(4));
  });

  test('a mistake in the script becomes an error frame, not a crash', () => {
    const frames = runScript([{ do: 'call', target: 'ghost', method: 'honk' }]);
    assert.ok(frames.some((f) => f.kind === 'error' && /no object called "ghost"/.test(formatMessage('en', f.message))));
  });

  test('tracing does not stay active after a run', () => {
    runScript([{ do: 'new', class: 'Engine', as: 'e', args: [1] }]);
    const engine = new Engine(10);
    assert.equal(engine.start(), 'Engine (10 hp) started');
  });
});

describe('playground helpers', () => {
  test('a new car comes with its own new engine and unique names', async () => {
    const { createActions, callAction } = await import('../src/lab/playground.js');
    const first = createActions('Car', []);
    assert.deepEqual(first.map((a) => a.as), ['engine1', 'car1']);
    assert.equal(first[1].args[2], '@engine1');
    const second = createActions('RaceCar', first);
    assert.deepEqual(second.map((a) => a.as), ['engine2', 'race1']);
    assert.deepEqual(callAction('car1', 'accelerate'), { do: 'call', target: 'car1', method: 'accelerate', args: [20] });
    const frames = runScript([...first, ...second, callAction('race1', 'refuel')]);
    assert.ok(!frames.some((f) => f.kind === 'error'));
  });
});

describe('code in four languages', () => {
  for (const { id: language } of CODE_LANGUAGES) {
    test(`every class member can be highlighted in ${language}`, () => {
      for (const [className, cls] of Object.entries({ Vehicle, Car, RaceCar, Motorcycle, Scooter, Engine })) {
        const source = readSource(sourcePath(language, className));
        assert.ok(findClassLine(source), `${language} ${className}: class line`);
        for (const { key } of membersOf(cls).methods) {
          const identifier = memberIdentifier(language, className, key);
          assert.ok(findMemberRange(source, identifier), `${language} ${className}.${key} (${identifier})`);
        }
      }
    });
  }

  test('identifiers follow each language convention', () => {
    assert.equal(memberIdentifier('java', 'Vehicle', 'fuel'), 'getFuel');
    assert.equal(memberIdentifier('csharp', 'Car', 'accelerate'), 'Accelerate');
    assert.equal(memberIdentifier('cpp', 'Car', 'constructor'), 'Car');
    assert.equal(memberIdentifier('js', 'Car', 'constructor'), 'constructor');
  });

  test('abstract and expression-bodied members are one line', () => {
    const csharp = readSource(sourcePath('csharp', 'Vehicle'));
    const fuel = findMemberRange(csharp, 'Fuel');
    const maxSpeed = findMemberRange(csharp, 'MaxSpeed');
    assert.equal(fuel.start, fuel.end);
    assert.equal(maxSpeed.start, maxSpeed.end);
  });
});

describe('translations', () => {
  test('English and Greek have exactly the same keys', () => {
    assert.deepEqual([...DICTIONARY_KEYS.el].sort(), [...DICTIONARY_KEYS.en].sort());
  });

  test('every message the runner produces exists in both languages', async () => {
    const { createActions, callAction, setAction } = await import('../src/lab/playground.js');
    const playground = [...createActions('Car', []), ...createActions('Vehicle', [])];
    const scripts = [
      ...lessons.map((l) => l.actions),
      [...playground, callAction('car1', 'start'), setAction('car1', 'speed', 5), setAction('car1', 'wings', 2)],
      [{ do: 'call', target: 'ghost', method: 'honk' }, { do: 'new', class: 'Boat', as: 'b' }],
    ];
    for (const script of scripts) {
      for (const frame of runScript(script)) {
        for (const segment of frame.message) {
          if (segment.localized) continue;
          assert.ok(DICTIONARY_KEYS.en.includes(segment.key), `missing en: ${segment.key}`);
          assert.ok(DICTIONARY_KEYS.el.includes(segment.key), `missing el: ${segment.key}`);
        }
      }
    }
  });

  test('every lesson text is written in both languages', () => {
    const greek = /[\u0370-\u03FF]/; // Greek letters: also catches a broken file encoding
    for (const lesson of lessons) {
      for (const text of [lesson.title, lesson.summary, ...lesson.actions.filter((a) => a.say).map((a) => a.say)]) {
        assert.ok(text.en && text.el, `${lesson.id}: missing translation`);
        assert.match(text.el, greek, `${lesson.id}: Greek text is not Greek`);
      }
    }
  });

  test('Greek interface texts contain Greek letters', () => {
    const greek = /[\u0370-\u03FF]/;
    assert.match(formatMessage('el', [{ key: 'objects.speed' }]), greek);
    assert.match(formatMessage('el', [{ key: 'run.lookupFound', params: { method: 'm', cls: 'C', child: 'D' } }]), greek);
  });
});