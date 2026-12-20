import { Car } from './Car.js';

// Multi-level inheritance: RaceCar -> Car -> Vehicle.
// RaceCar declares no constructor: JavaScript gives it a default one
// that passes every argument to the Car constructor with super(...args).
export class RaceCar extends Car {
  maxSpeed() {
    return 320;
  }

  tankSize() {
    return 80;
  }

  honk() {
    return 'VROOOM!';
  }

  describe() {
    return `${super.describe()}, race edition`;
  }
}