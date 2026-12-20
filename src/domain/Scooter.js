import { Vehicle } from './Vehicle.js';

// A deliberately incomplete subclass: it forgets to implement maxSpeed().
// JavaScript has no "abstract" keyword, so the mistake only shows up at run time.
export class Scooter extends Vehicle {
  tankSize() {
    return 6;
  }
}