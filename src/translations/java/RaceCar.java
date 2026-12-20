// Multi-level inheritance: RaceCar -> Car -> Vehicle.
// Unlike JavaScript, Java does not create this constructor for us:
// constructors are not inherited, so RaceCar must declare one.
public class RaceCar extends Car {
    public RaceCar(String brand, String color, Engine engine) {
        super(brand, color, engine);
    }

    @Override
    public int maxSpeed() {
        return 320;
    }

    @Override
    public int tankSize() {
        return 80;
    }

    @Override
    public String honk() {
        return "VROOOM!";
    }

    @Override
    public String describe() {
        return super.describe() + ", race edition";
    }
}