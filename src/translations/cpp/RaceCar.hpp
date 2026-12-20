#pragma once
#include "Car.hpp"

// Multi-level inheritance: RaceCar -> Car -> Vehicle.
class RaceCar : public Car {
public:
    // Reuse Car's constructors: the closest C++ match to
    // JavaScript's default constructor that calls super(...args).
    using Car::Car;

    int maxSpeed() const override {
        return 320;
    }

    int tankSize() const override {
        return 80;
    }

    std::string honk() const override {
        return "VROOOM!";
    }

    std::string describe() const override {
        return Car::describe() + ", race edition";
    }
};