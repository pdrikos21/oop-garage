using System;

// A Motorcycle IS a Vehicle with its own fields and behaviour.
public class Motorcycle : Vehicle
{
    public bool HasSidecar { get; set; }

    public Motorcycle(string brand, string color, bool hasSidecar = false)
        : base(brand, color)
    {
        HasSidecar = hasSidecar;
    }

    public override int MaxSpeed()
    {
        return HasSidecar ? 140 : 220;
    }

    public override int TankSize()
    {
        return 15;
    }

    public override string Honk()
    {
        return "Meep meep!";
    }

    // Only motorcycles can do this: Car has no such method.
    public string Wheelie()
    {
        if (Speed < 30)
        {
            throw new InvalidOperationException($"{Brand} is too slow for a wheelie");
        }
        return $"{Brand} pops a wheelie!";
    }

    public override string Describe()
    {
        return $"{base.Describe()}, motorcycle{(HasSidecar ? " with sidecar" : "")}";
    }
}