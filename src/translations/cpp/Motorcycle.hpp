#pragma once
#include "Vehicle.hpp"

// A Motorcycle IS a Vehicle with its own fields and behaviour.
class Motorcycle : public Vehicle {
public:
    bool hasSidecar;

    Motorcycle(std::string brand, std::string color, bool hasSidecar = false)
        : Vehicle(std::move(brand), std::move(color)), hasSidecar(hasSidecar) {}

    int maxSpeed() const override {
        return hasSidecar ? 140 : 220;
    }

    int tankSize() const override {
        return 15;
    }

    std::string honk() const override {
        return "Meep meep!";
    }

    // Only motorcycles can do this: Car has no such method.
    std::string wheelie() const {
        if (speed < 30) {
            throw std::runtime_error(brand + " is too slow for a wheelie");
        }
        return brand + " pops a wheelie!";
    }

    std::string describe() const override {
        return Vehicle::describe() + ", motorcycle" + (hasSidecar ? " with sidecar" : "");
    }
};