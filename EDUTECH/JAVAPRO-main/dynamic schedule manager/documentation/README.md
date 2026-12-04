# EDUTECH - Dynamic Backlog Mitigation & Adaptive Workload Scheduling Engine

## Project Overview
EDUTECH is a Java-based console application designed to help students optimize study schedules ahead of exams. It calculates subject urgencies dynamically using Effective Performance (Ep), exam proximity (Days Left), and student favorability, then fairly distributes available study hours.

## Key Features & OOP Implementation
- **Abstraction**: `AbstractEntity` defines common attributes (`createdAt`, `getSummary()`).
- **Inheritance**: `TopicModel` and `User` extend `AbstractEntity`.
- **Encapsulation**: Private variables with strict getters/setters and range validation.
- **Polymorphism**: Method overriding (`getSummary()`) and overloading.
- **Concurrency**: Background health check thread.
- **Persistence**: Flat file CSV read/write per user with backup support.

## Package Architecture
- `src/model/`: Domain entities (`AbstractEntity`, `TopicModel`, `User`).
- `src/repository/`: Data persistence (`TopicRepository`, `UserRepository`).
- `src/service/`: Core math engine (`SchedulerService`, `AuthService`).
- `src/util/`: Utilities (`Validation`, `FileManager`, `DBConnection`).
- `src/menu/`: User interface and table display (`Menu`).
- `src/Main.java`: Console menu loop & application entry.
