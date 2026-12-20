import { Vehicle } from './Vehicle.js';

// A Motorcycle IS a Vehicle with its own fields and behaviour.
export class Motorcycle extends Vehicle {
  constructor(brand, color, hasSidecar = false) {
    super(brand, color);
    this.hasSidecar = hasSidecar;
  }

  maxSpeed() {
    return this.hasSidecar ? 140 : 220;
  }

  tankSize() {
    return 15;
  }

  honk() {
    return 'Meep meep!';
  }

  // Only motorcycles can do this: Car has no such method.
  wheelie() {
    if (this.speed < 30) {
      throw new Error(`${this.brand} is too slow for a wheelie`);
    }
    return `${this.brand} pops a wheelie!`;
  }

  describe() {
    return `${super.describe()}, motorcycle${this.hasSidecar ? ' with sidecar' : ''}`;
  }
}