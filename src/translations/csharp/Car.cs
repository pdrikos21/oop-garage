using System;

// A Car IS a Vehicle (inheritance) and HAS an Engine (aggregation: the engine is created outside and passed in).
public class Car : Vehicle
{
    // Private reference to another object: the engine this car uses.
    private readonly Engine engine;

    public int Doors { get; set; }

    public Car(string brand, string color, Engine engine, int doors = 4)
        : base(brand, color) // the Vehicle part must be built first
    {
        Doors = doors;
        this.engine = engine;
    }

    // Delegation: the car asks its engine to do the work.
    public string Start()
    {
        return engine.Start();
    }

    // Override that adds a check, then reuses the parent's code with base.
    public override int Accelerate(int amount)
    {
        if (!engine.Running)
        {
            throw new InvalidOperationException("Start the engine first");
        }
        return base.Accelerate(amount);
    }

    public override int MaxSpeed()
    {
        return 180;
    }

    // Override that extends the parent's result instead of replacing it.
    public override string Describe()
    {
        return $"{base.Describe()}, car with {Doors} doors";
    }
}