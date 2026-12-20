#pragma once
#include <string>

// An Engine is not a Vehicle: a Car simply HAS one (HAS-A, drawn as UML aggregation).
class Engine {
public:
    int horsepower;

    // explicit: an int is never silently converted into an Engine.
    explicit Engine(int horsepower) : horsepower(horsepower) {}

    // Read-only view of the private state.
    bool running() const {
        return running_;
    }

    std::string start() {
        running_ = true;
        return "Engine (" + std::to_string(horsepower) + " hp) started";
    }

    std::string stop() {
        running_ = false;
        return "Engine stopped";
    }

private:
    bool running_ = false;
};