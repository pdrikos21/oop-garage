// Abstract base class of every vehicle in the garage.
// "abstract": the compiler itself refuses new Vehicle(...).
public abstract class Vehicle {
    // Static field: it belongs to the class itself and is shared by all vehicles.
    public static int count = 0;

    // Private field: only code written inside Vehicle can read or change it.
    private int fuel = 0;

    // Public fields, like in the JavaScript version.
    public String brand;
    public String color;
    public int speed;

    // protected: only subclasses can call it (through super).
    protected Vehicle(String brand, String color) {
        this.brand = brand;
        this.color = color;
        this.speed = 0;
        Vehicle.count += 1;
    }

    // Getter: the outside world can READ the fuel level, but not write it.
    public int getFuel() {
        return fuel;
    }

    // The only way to change fuel from outside: a method that validates its input.
    public int refuel(int liters) {
        if (liters <= 0) {
            throw new IllegalArgumentException("Refuel amount must be positive");
        }
        fuel = Math.min(fuel + liters, tankSize());
        return fuel;
    }

    public int accelerate(int amount) {
        if (fuel <= 0) {
            throw new IllegalStateException(brand + " is out of fuel");
        }
        fuel -= 1; // every push on the pedal costs 1 liter
        speed = Math.min(speed + amount, maxSpeed());
        return speed;
    }

    public int brake() {
        speed = 0;
        return speed;
    }

    public String honk() {
        return "Beep!";
    }

    public String describe() {
        return brand + " (" + color + ")";
    }

    // Default tank size in liters; subclasses may override it.
    public int tankSize() {
        return 50;
    }

    // Abstract method: no body here, every concrete subclass MUST implement it.
    public abstract int maxSpeed();
}