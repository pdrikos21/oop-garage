import { DEFAULT_ARGS, PLAYGROUND_PRESETS } from './classInfo.js';

// Pure helpers that turn playground button clicks into script actions.
// The playground is just a script that grows, so it replays exactly like a lesson.

function nextName(className, actions) {
  const { prefix } = PLAYGROUND_PRESETS[className];
  const index = actions.filter((a) => a.do === 'new' && a.class === className).length;
  return { label: `${prefix}${index + 1}`, index };
}

const pick = (list, index) => list[index % list.length];

// Actions that build one object of the class (cars get their own new engine first).
export function createActions(className, actions) {
  const preset = PLAYGROUND_PRESETS[className];
  const { label, index } = nextName(className, actions);

  if (className === 'Engine') {
    return [{ do: 'new', class: 'Engine', as: label, args: [pick(preset.horsepower, index)] }];
  }

  const args = [pick(preset.brands, index), pick(preset.colors, index)];
  if (className === 'Car' || className === 'RaceCar') {
    const [engine] = createActions('Engine', actions);
    return [engine, { do: 'new', class: className, as: label, args: [...args, `@${engine.as}`] }];
  }
  return [{ do: 'new', class: className, as: label, args }];
}

export function callAction(label, method) {
  return { do: 'call', target: label, method, args: DEFAULT_ARGS[method] ?? [] };
}

export function setAction(label, prop, value) {
  return { do: 'set', target: label, prop, value };
}