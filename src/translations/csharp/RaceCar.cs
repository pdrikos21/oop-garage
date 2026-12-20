// Multi-level inheritance: RaceCar -> Car -> Vehicle.
// Unlike JavaScript, C# does not create this constructor for us:
// constructors are not inherited, so RaceCar must declare one.
public class RaceCar : Car
{
    public RaceCar(string brand, string color, Engine engine)
        : base(brand, color, engine)
    {
    }

    public override int MaxSpeed()
    {
        return 320;
    }

    public override int TankSize()
    {
        return 80;
    }

    public override string Honk()
    {
        return "VROOOM!";
    }

    public override string Describe()
    {
        return $"{base.Describe()}, race edition";
    }
}