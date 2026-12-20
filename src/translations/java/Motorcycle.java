// A Motorcycle IS a Vehicle with its own fields and behaviour.
public class Motorcycle extends Vehicle {
    public boolean hasSidecar;

    public Motorcycle(String brand, String color, boolean hasSidecar) {
        super(brand, color);
        this.hasSidecar = hasSidecar;
    }

    // Overload instead of a default parameter: no sidecar.
    public Motorcycle(String brand, String color) {
        this(brand, color, false);
    }

    @Override
    public int maxSpeed() {
        return hasSidecar ? 140 : 220;
    }

    @Override
    public int tankSize() {
        return 15;
    }

    @Override
    public String honk() {
        return "Meep meep!";
    }

    // Only motorcycles can do this: Car has no such method.
    public String wheelie() {
        if (speed < 30) {
            throw new IllegalStateException(brand + " is too slow for a wheelie");
        }
        return brand + " pops a wheelie!";
    }

    @Override
    public String describe() {
        return super.describe() + ", motorcycle" + (hasSidecar ? " with sidecar" : "");
    }
}