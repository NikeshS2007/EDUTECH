/**
 * EDUTECH - Legacy General-Purpose Dynamic Urgency & Study Hour Scheduler
 * For anyone with deadlines (office workers, teachers, students of all ages).
 */

class LegacySchedulerService {
  constructor() {
    this.maxSubjectFraction = 0.45;
  }

  computeUrgencyCoefficient(subject) {
    const ep = subject.computeEp();
    const days = subject.getDaysRemaining();
    const favorabilityWeight = 1.0 + (3 - subject.favorabilityIndex) * 0.1;
    return (favorabilityWeight * (1.0 - ep)) / days;
  }

  allocateHours(subjects, totalDailyHours = 6.0) {
    const allocation = new Map();
    if (!subjects || subjects.length === 0) return allocation;

    const urgencies = new Map();
    let totalUrgency = 0.0;

    subjects.forEach(subj => {
      const u = this.computeUrgencyCoefficient(subj);
      urgencies.set(subj.id, u);
      totalUrgency += u;
    });

    if (totalUrgency <= 0.0) {
      const equalShare = totalDailyHours / subjects.length;
      subjects.forEach(subj => allocation.set(subj.id, equalShare));
      return allocation;
    }

    const cap = totalDailyHours * this.maxSubjectFraction;
    let remainingHours = totalDailyHours;
    let remainingUrgency = totalUrgency;

    const sortedSubjects = [...subjects].sort((a, b) => urgencies.get(b.id) - urgencies.get(a.id));

    sortedSubjects.forEach(subj => {
      const u = urgencies.get(subj.id);
      let share = remainingUrgency > 0.0 ? (u / remainingUrgency) * remainingHours : 0.0;
      if (share > cap) {
        allocation.set(subj.id, cap);
        remainingHours -= cap;
        remainingUrgency -= u;
      } else {
        allocation.set(subj.id, share);
      }
    });

    return allocation;
  }
}

window.legacyScheduler = new LegacySchedulerService();
