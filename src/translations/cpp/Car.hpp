#pragma once
#include "Engine.hpp"
#include "Vehicle.hpp"

// A Car IS a Vehicle (public inheritance) and HAS an Engine (aggregation: the engine is created outside and passed in).
class Car : public Vehicle {
public:
    int doors;

    Car(std::string brand, std::string color, Engine* engine, int doors = 4)
        : Vehicle(std::move(brand), std::move(color)), doors(doors), engine(engine) {}

    // Delegation: the car asks its engine to do the work.
    std::string start() {
        return engine->start();
    }

    // Override that adds a check, then reuses the parent's code.
    int accelerate(int amount) override {
        if (!engine->running()) {
            throw std::runtime_error("Start the engine first");
        }
        return Vehicle::accelerate(amount); // C++ names the parent class instead of "super"
    }

    int maxSpeed() const override {
        return 180;
    }

    // Override that extends the parent's result instead of replacing it.
    std::string describe() const override {
        return Vehicle::describe() + ", car with " + std::to_string(doors) + " doors";
    }

private:
    // Non-owning pointer: the engine is a separate object created outside the car.
    Engine* engine;
};