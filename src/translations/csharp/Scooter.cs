// This class does NOT compile in C#:
//   error CS0534: 'Scooter' does not implement inherited
//                 abstract member 'Vehicle.MaxSpeed()'
// C# catches the missing method at compile time;
// JavaScript only finds out when Accelerate() runs.
public class Scooter : Vehicle
{
    public Scooter(string brand, string color)
        : base(brand, color)
    {
    }

    public override int TankSize()
    {
        return 6;
    }
}