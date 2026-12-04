# EDUTECH Engine - Dynamic Workload Scheduling & ML Backlog Mitigation Architecture

## Overview
EDUTECH Engine is a deployable, full-fledged Web Application featuring a **Dual-Mode System**:

1. **🏛️ Legacy Mode (General Purpose Engine)**:
   - Designed for **anyone with deadlines** (office workers, teachers, self-learners, students of all ages).
   - Manages tasks/subjects with: Exam Date / Deadline, Initial Mastery (1–10 scale), Favorability Index (1=Low, 2=Medium, 3=High), Logged Test Scores, Daily Study Hours budget, and Inverse Urgency Allocation.

2. **🤖 MLIM Mode (ML-Implemented Specialized College AI Engine)**:
   - Specialized specifically for **college academic semester students**.
   - Maintains all original attributes (Name, Exam Date, Mastery 1-10, Favorability 1-3, Logged Tests) and adds:
     - **Flexible IA Results (1, 2, or 3 IA marks supported)**:
       - *1 IA Score*: Displays AI Scenario Rationale (*"Considering your planned learning phase and assuming no change to your current trajectory..."*).
       - *2 or 3 IA Scores*: Computes **Exponential Weighted Movement Trend** (weighting recent IA scores higher).
     - **Attendance %** & **Assignment Completion Ratio** (`Completed / Total`).
     - **Random Forest Backlog Risk Probability %** ($0\% - 100\%$) mapped onto 🟢 Low Risk (0-20%), 🟡 Medium Risk (20-50%), 🔴 High Risk (50%+).
     - **Post-IA2 Automatic Timetable Redistribution**: Automatically overrides fixed manual hours and redistributes daily study hours dynamically to protect high-risk subjects.

---

## File Structure

```
dynamic schedule manager/
├── index.html                       # Deployable Single-Page Application UI
├── styles.css                       # Dark Glassmorphism Design System
├── js/
│   ├── models.js                    # SubjectModel (Legacy & MLIM Attributes)
│   ├── legacy_scheduler.js          # General-Purpose Inverse Urgency Engine
│   ├── mlim_engine.js               # Random Forest ML Engine & Auto-Redistributor
│   └── app.js                       # Mode Switcher, UI Controllers & Chart.js Engine
├── data/                            # Persistent Data Storage
├── src/                             # Native Java Application Core
└── README.md                        # Project Documentation
```

---

## How to Run & Deploy

### Option 1: Launch Web Application Immediately
Simply open `index.html` in any web browser:
```powershell
Start-Process "d:\kavin\Documents\dynamic schedule manager\index.html"
```

### Option 2: Deploy to Production
Since `index.html` is self-contained with standard HTML5, CSS3, and JavaScript (ES6+), it can be deployed to Vercel, Netlify, GitHub Pages, or any web server instantly by uploading the project root folder.
