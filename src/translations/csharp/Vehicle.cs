using System;

// Abstract base class of every vehicle in the garage.
// "abstract": the compiler itself refuses new Vehicle(...).
public abstract class Vehicle
{
    // Static field: it belongs to the class itself and is shared by all vehicles.
    public static int Count = 0;

    // Private field: only code written inside Vehicle can read or change it.
    private int fuel = 0;

    // Public auto-properties, the C# way to expose data.
    public string Brand { get; set; }
    public string Color { get; set; }
    public int Speed { get; set; }

    // protected: only subclasses can call it (through base).
    protected Vehicle(string brand, string color)
    {
        Brand = brand;
        Color = color;
        Speed = 0;
        Count += 1;
    }

    // Read-only property: the outside world can READ the fuel level, but not write it.
    public int Fuel => fuel;

    // The only way to change fuel from outside: a method that validates its input.
    public int Refuel(int liters)
    {
        if (liters <= 0)
        {
            throw new ArgumentException("Refuel amount must be positive");
        }
        fuel = Math.Min(fuel + liters, TankSize());
        return fuel;
    }

    // virtual: subclasses are allowed to override it.
    public virtual int Accelerate(int amount)
    {
        if (fuel <= 0)
        {
            throw new InvalidOperationException($"{Brand} is out of fuel");
        }
        fuel -= 1; // every push on the pedal costs 1 liter
        Speed = Math.Min(Speed + amount, MaxSpeed());
        return Speed;
    }

    public int Brake()
    {
        Speed = 0;
        return Speed;
    }

    public virtual string Honk()
    {
        return "Beep!";
    }

    public virtual string Describe()
    {
        return $"{Brand} ({Color})";
    }

    // Default tank size in liters; subclasses may override it.
    public virtual int TankSize()
    {
        return 50;
    }

    // Abstract method: no body here, every concrete subclass MUST implement it.
    public abstract int MaxSpeed();
}