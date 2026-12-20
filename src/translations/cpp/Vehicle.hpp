#pragma once
#include <algorithm>
#include <stdexcept>
#include <string>

// Abstract base class: a class with a pure virtual method (= 0 below)
// cannot be instantiated, so new Vehicle(...) does not compile.
class Vehicle {
public:
    // Static member: it belongs to the class itself and is shared by all vehicles.
    static inline int count = 0;

    // Public members, like in the JavaScript version.
    std::string brand;
    std::string color;
    int speed = 0;

    Vehicle(std::string brand, std::string color) : brand(std::move(brand)), color(std::move(color)) {
        count += 1;
    }

    // Virtual destructor: deleting a Car through a Vehicle* must run Car's destructor too.
    virtual ~Vehicle() = default;

    // Getter: the outside world can READ the fuel level, but not write it.
    int fuel() const {
        return fuel_;
    }

    // The only way to change fuel_ from outside: a method that validates its input.
    int refuel(int liters) {
        if (liters <= 0) {
            throw std::invalid_argument("Refuel amount must be positive");
        }
        fuel_ = std::min(fuel_ + liters, tankSize());
        return fuel_;
    }

    // virtual: subclasses are allowed to override it.
    virtual int accelerate(int amount) {
        if (fuel_ <= 0) {
            throw std::runtime_error(brand + " is out of fuel");
        }
        fuel_ -= 1; // every push on the pedal costs 1 liter
        speed = std::min(speed + amount, maxSpeed());
        return speed;
    }

    int brake() {
        speed = 0;
        return speed;
    }

    virtual std::string honk() const {
        return "Beep!";
    }

    virtual std::string describe() const {
        return brand + " (" + color + ")";
    }

    // Default tank size in liters; subclasses may override it.
    virtual int tankSize() const {
        return 50;
    }

    // Pure virtual method (= 0): every concrete subclass MUST implement it.
    virtual int maxSpeed() const = 0;

private:
    // Private member: only code written inside Vehicle can read or change it.
    int fuel_ = 0;
};