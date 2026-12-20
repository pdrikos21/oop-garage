// An Engine is not a Vehicle: a Car simply HAS one (HAS-A, drawn as UML aggregation).
public class Engine
{
    private bool running = false;

    public int Horsepower { get; set; }

    public Engine(int horsepower)
    {
        Horsepower = horsepower;
    }

    // Read-only property over the private state.
    public bool Running => running;

    public string Start()
    {
        running = true;
        return $"Engine ({Horsepower} hp) started";
    }

    public string Stop()
    {
        running = false;
        return "Engine stopped";
    }
}