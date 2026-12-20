// Extra facts about each class that JavaScript reflection cannot give us:
// - private fields are invisible from outside (that is the whole point of #),
// - public fields only exist on objects, not on the class,
// - the position of each class box in the UML diagram.
// Methods, getters, statics and the inheritance chain are read with real reflection.
export const CLASS_INFO = {
  Vehicle: {
    abstract: true,
    fields: ['brand', 'color', 'speed'],
    privates: [{ name: '#fuel', read: (object) => object.fuel }],
    abstractMethods: ['maxSpeed'],
    layout: { row: 0, x: 396 },
  },
  Engine: {
    fields: ['horsepower'],
    privates: [{ name: '#running', read: (object) => object.running }],
    layout: { row: 1, x: 8 },
  },
  Car: {
    fields: ['doors'],
    // #engine holds the object passed as the 3rd constructor argument.
    refs: [{ name: '#engine', type: 'Engine', argIndex: 2 }],
    layout: { row: 1, x: 200 },
  },
  Motorcycle: {
    fields: ['hasSidecar'],
    layout: { row: 1, x: 400 },
  },
  Scooter: {
    fields: [],
    layout: { row: 1, x: 592 },
  },
  RaceCar: {
    fields: [],
    layout: { row: 2, x: 200 },
  },
};

// Default arguments for the playground buttons.
export const DEFAULT_ARGS = { accelerate: [20], refuel: [10] };

// Presets for objects created in the playground.
export const PLAYGROUND_PRESETS = {
  Car: { prefix: 'car', brands: ['Toyota', 'Fiat', 'Volvo', 'Kia'], colors: ['red', 'royalblue', 'seagreen', 'silver'] },
  RaceCar: { prefix: 'race', brands: ['Ferrari', 'McLaren', 'Porsche'], colors: ['crimson', 'orange', 'gold'] },
  Motorcycle: { prefix: 'moto', brands: ['Ducati', 'Honda', 'Yamaha'], colors: ['red', 'white', 'royalblue'] },
  Scooter: { prefix: 'scooter', brands: ['Vespa', 'Piaggio'], colors: ['mediumaquamarine', 'pink'] },
  Engine: { prefix: 'engine', horsepower: [120, 90, 150, 500] },
  Vehicle: { prefix: 'vehicle', brands: ['Generic'], colors: ['gray'] },
};