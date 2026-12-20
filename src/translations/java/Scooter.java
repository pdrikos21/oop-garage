// This class does NOT compile in Java:
//   error: Scooter is not abstract and does not override
//          abstract method maxSpeed() in Vehicle
// Java catches the missing method at compile time;
// JavaScript only finds out when accelerate() runs.
public class Scooter extends Vehicle {
    public Scooter(String brand, String color) {
        super(brand, color);
    }

    @Override
    public int tankSize() {
        return 6;
    }
}