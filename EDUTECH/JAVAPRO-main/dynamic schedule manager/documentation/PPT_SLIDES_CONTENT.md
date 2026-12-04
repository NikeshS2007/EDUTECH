# EDUTECH - Java Project Review II Presentation Slides Content

---

## Slide 1: Title Slide
- **Title**: CS5304 - JAVA PROGRAMMING PROJECT REVIEW II
- **Project Name**: EDUTECH - Dynamic Backlog Mitigation & Adaptive Workload Scheduling Engine
- **Presented by**: 
  - NT KAVIN (Reg No: 2104252040603)
  - S NIKESH (Reg No: 2104251040814)
- **Supervisor**: LAVANYA RAMDOSS
- **Institution**: CHENNAI INSTITUTE OF TECHNOLOGY (Autonomous)

---

## Slide 2: Table of Contents
1. Project Introduction & Problem Statement
2. Package Structure & Architectural Design
3. Java OOP Concepts Mapping (Review II Requirements)
4. Functional Features (CRUD Operations)
5. Non-Functional Requirements & Security
6. Mathematical Scheduling Engine & Formulas
7. Data Persistence & SQL Database Schema
8. Literature Reference
9. Execution Output & Demonstration

---

## Slide 3: Introduction & Problem Statement
- **Problem Statement**:
  - Traditional calendar tools use static, linear study schedules that fail to adapt when students fall behind.
  - Self-reported mastery degrades rapidly without objective test score validation.
  - Students face course backlogs due to poor time prioritization ahead of exam deadlines.
- **Proposed Solution**:
  - A lightweight, pure-Java scheduling engine that dynamically calculates subject urgency.
  - Combines initial mastery, recent test scores, exam proximity, and subject favorability to allocate daily study hours.

---

## Slide 4: Package & Directory Structure (Review II Template)
```
dynamic schedule manager/
├── src/
│   ├── model/         --> AbstractEntity.java, TopicModel.java, User.java
│   ├── repository/    --> TopicRepository.java, UserRepository.java
│   ├── service/       --> SchedulerService.java, AuthService.java
│   ├── util/          --> Validation.java, FileManager.java, DBConnection.java
│   ├── menu/          --> Menu.java
│   └── Main.java      --> Main Application Entry
├── data/              --> edutech_users.csv, backup.txt, logs.txt
└── sql/               --> schema.sql, sample_data.sql
```
- **Decoupled Architecture**: Strict separation of concern across `model`, `repository`, `service`, `util`, and `menu` packages.

---

## Slide 5: Java OOP Concepts Applied
| OOP Concept | Project Implementation |
|---|---|
| **Abstraction** | `AbstractEntity.java` defines abstract method `getSummary()`. |
| **Inheritance** | `TopicModel` and `User` extend `AbstractEntity`. |
| **Encapsulation** | Private attributes with validated getters and setters in domain models. |
| **Polymorphism** | Method overriding for customized `getSummary()` across entity classes. |
| **Packages & Collections** | Organized under `model`, `repository`, `service`, `util`, `menu` using `ArrayList` and `LinkedHashMap`. |

---

## Slide 6: Functional Requirements (Full CRUD Operations)
- **[C]reate Record**: Add new subjects with exam dates, initial mastery (1–10), and favorability (1–3).
- **[R]ead Record**: View formatted subject table and search subjects by name or serial number.
- **[U]pdate Record**: Edit subject parameters and dynamically append log test percentage scores (0–100%).
- **[D]elete Record**: Remove subjects with automatic serial number re-indexing.
- **Compute Schedule**: Mathematically allocate daily study hours across subjects.

---

## Slide 7: Non-Functional Requirements & Security
- **Console-Based Interface**: Interactive terminal menu system built using Java `Scanner` and formatted `printf` tables.
- **Fast Execution & Multithreading**: Background daemon monitoring thread running concurrent health check pulses every minute.
- **Secure Input & Error Handling**:
  - Regex email format checking (`Validation.isValidEmail`).
  - Boundary checking on mastery, dates, and test scores.
  - Robust exception handling preventing application crashes.
  - Passwords hashed using **SHA-256** prior to disk storage.

---

## Slide 8: Mathematical Scheduling Engine
- **Effective Performance ($Ep$)**:
  $$Ep = 0.4 \times \left(\frac{\text{Initial Mastery}}{10}\right) + 0.6 \times \left(\frac{\text{Avg Test Score}}{100}\right)$$
- **Urgency Coefficient**:
  $$\text{Urgency} = \left(1.0 + (3 - \text{Favorability}) \times 0.1\right) \times \frac{1.0 - Ep}{\max(\text{Days Left}, 1.0)}$$
- **Proportional Hours Allocation**: Allocates total daily study hours proportionally while enforcing a **50% maximum cap per subject** to avoid burnout.

---

## Slide 9: Data Persistence & SQL Integration
- **Flat-File CSV Persistence**: Automatically saves and loads subject data per user (`data/edutech_data_<email>.csv`).
- **Backup & Logging**: Automatic backup snapshots in `data/backup.txt` and activity logging in `data/logs.txt`.
- **SQL Component**: Relational database integration scripts in `sql/schema.sql` and `sample_data.sql` for `users`, `subjects`, and `test_scores`.

---

## Slide 10: Literature Reference & Conclusion
- **Literature Reference**:
  - *Roberts, S. W. (1959)*. "Control Chart Tests Based on Geometric Moving Averages." *Technometrics*.
  - Justifies the use of weighted moving averages to prioritize recent test performance over static historical estimates.
- **Conclusion**:
  - EDUTECH provides a framework-free, mathematically rigorous Java utility for dynamic workload optimization, satisfying all Review II guidelines.
