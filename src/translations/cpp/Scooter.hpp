#pragma once
#include "Vehicle.hpp"

// Scooter does not override the pure virtual maxSpeed(), so it is still abstract.
// The class itself compiles, but creating one does NOT:
//   error: invalid new-expression of abstract class type 'Scooter'
// C++ catches the missing method at compile time;
// JavaScript only finds out when accelerate() runs.
class Scooter : public Vehicle {
public:
    using Vehicle::Vehicle;

    int tankSize() const override {
        return 6;
    }
};