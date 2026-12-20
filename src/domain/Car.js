import { Vehicle } from './Vehicle.js';

// A Car IS a Vehicle (inheritance) and HAS an Engine (aggregation: the engine is created outside and passed in).
export class Car extends Vehicle {
  // Private reference to another object: the engine this car uses.
  #engine;

  constructor(brand, color, engine, doors = 4) {
    super(brand, color); // the Vehicle part must be built first
    this.doors = doors;
    this.#engine = engine;
  }

  // Delegation: the car asks its engine to do the work.
  start() {
    return this.#engine.start();
  }

  // Override that adds a check, then reuses the parent's code with super.
  accelerate(amount) {
    if (!this.#engine.running) {
      throw new Error('Start the engine first');
    }
    return super.accelerate(amount);
  }

  maxSpeed() {
    return 180;
  }

  // Override that extends the parent's result instead of replacing it.
  describe() {
    return `${super.describe()}, car with ${this.doors} doors`;
  }
}