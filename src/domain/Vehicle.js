// Abstract base class of every vehicle in the garage.
// "Abstract" means: you never build a plain Vehicle, only one of its subclasses.
export class Vehicle {
  // Static field: it belongs to the class itself and is shared by all vehicles.
  static count = 0;

  // Private field: only code written inside Vehicle can read or change it.
  #fuel = 0;

  constructor(brand, color) {
    // new.target is the class that "new" was called with.
    if (new.target === Vehicle) {
      throw new Error('Vehicle is abstract: build a Car, a Motorcycle or a RaceCar');
    }
    this.brand = brand;
    this.color = color;
    this.speed = 0;
    Vehicle.count += 1;
  }

  // Getter: the outside world can READ the fuel level, but not write it.
  get fuel() {
    return this.#fuel;
  }

  // The only way to change #fuel from outside: a method that validates its input.
  refuel(liters) {
    if (liters <= 0) {
      throw new Error('Refuel amount must be positive');
    }
    this.#fuel = Math.min(this.#fuel + liters, this.tankSize());
    return this.#fuel;
  }

  accelerate(amount) {
    if (this.#fuel <= 0) {
      throw new Error(`${this.brand} is out of fuel`);
    }
    this.#fuel -= 1; // every push on the pedal costs 1 liter
    this.speed = Math.min(this.speed + amount, this.maxSpeed());
    return this.speed;
  }

  brake() {
    this.speed = 0;
    return this.speed;
  }

  honk() {
    return 'Beep!';
  }

  describe() {
    return `${this.brand} (${this.color})`;
  }

  // Default tank size in liters; subclasses may override it.
  tankSize() {
    return 50;
  }

  // Abstract method: every subclass MUST override it.
  maxSpeed() {
    throw new Error(`${this.constructor.name} must implement maxSpeed()`);
  }
}