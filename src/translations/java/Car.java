// A Car IS a Vehicle (inheritance) and HAS an Engine (aggregation: the engine is created outside and passed in).
public class Car extends Vehicle {
    // Private reference to another object: the engine this car uses.
    private final Engine engine;
    public int doors;

    public Car(String brand, String color, Engine engine, int doors) {
        super(brand, color); // the Vehicle part must be built first
        this.doors = doors;
        this.engine = engine;
    }

    // Java has no default parameters: an overloaded constructor gives doors = 4.
    public Car(String brand, String color, Engine engine) {
        this(brand, color, engine, 4);
    }

    // Delegation: the car asks its engine to do the work.
    public String start() {
        return engine.start();
    }

    // Override that adds a check, then reuses the parent's code with super.
    @Override
    public int accelerate(int amount) {
        if (!engine.isRunning()) {
            throw new IllegalStateException("Start the engine first");
        }
        return super.accelerate(amount);
    }

    @Override
    public int maxSpeed() {
        return 180;
    }

    // Override that extends the parent's result instead of replacing it.
    @Override
    public String describe() {
        return super.describe() + ", car with " + doors + " doors";
    }
}