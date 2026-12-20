// An Engine is not a Vehicle: a Car simply HAS one (HAS-A, drawn as UML aggregation).
export class Engine {
  #running = false;

  constructor(horsepower) {
    this.horsepower = horsepower;
  }

  // Read-only view of the private state.
  get running() {
    return this.#running;
  }

  start() {
    this.#running = true;
    return `Engine (${this.horsepower} hp) started`;
  }

  stop() {
    this.#running = false;
    return 'Engine stopped';
  }
}