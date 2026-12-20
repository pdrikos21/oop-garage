// An Engine is not a Vehicle: a Car simply HAS one (HAS-A, drawn as UML aggregation).
public class Engine {
    private boolean running = false;
    public int horsepower;

    public Engine(int horsepower) {
        this.horsepower = horsepower;
    }

    // Read-only view of the private state (Java names boolean getters "isX").
    public boolean isRunning() {
        return running;
    }

    public String start() {
        running = true;
        return "Engine (" + horsepower + " hp) started";
    }

    public String stop() {
        running = false;
        return "Engine stopped";
    }
}