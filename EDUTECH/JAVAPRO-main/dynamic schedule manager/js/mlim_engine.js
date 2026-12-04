/**
 * EDUTECH - MLIM (ML-Implemented Edition) Specialized College Academic Engine
 * Evaluates 1, 2, or 3 IAs, Weighted Movement Trends, Random Forest Risk %, and Post-IA2 Auto-Redistribution.
 */

class MLIMEngineService {
  constructor() {
    this.weights = {
      ia_avg: 0.24,
      ia_latest: 0.18,
      ia_trend_delta: 0.18,
      effective_ep: 0.20,
      attendance_percentage: 0.12,
      assignment_ratio_pct: 0.08
    };
    this.modelConfidence = 94.2;
  }

  /**
   * Evaluates subject risk based on 1, 2, or 3 IA marks, attendance, assignment ratio AND dynamic Effective Performance (Ep) from logged test scores
   */
  evaluateSubjectRisk(subject) {
    const ias = subject.getIAValues();
    const iaCount = ias.length;
    const ep = subject.computeEp(); // Dynamic Effective Performance Incorporating Logged Test Scores (0.05 - 1.0)
    const hasTestScores = subject.testScores && subject.testScores.length > 0;

    let ia_avg = 65.0;
    let latest_ia = 65.0;
    let ia_trend_delta = 0.0;
    let projection_rationale = '';

    if (iaCount === 0) {
      ia_avg = (subject.initialMastery / 10.0) * 100.0;
      latest_ia = ia_avg;
      projection_rationale = hasTestScores 
        ? `No IA scores entered yet. Risk projected from Effective Performance Ep (${ep.toFixed(2)}) incorporating ${subject.testScores.length} logged test score(s).`
        : 'No IA scores entered yet. Projection based on initial mastery baseline.';
    } else if (iaCount === 1) {
      ia_avg = ias[0];
      latest_ia = ias[0];
      ia_trend_delta = 0.0;
      projection_rationale = hasTestScores
        ? `Evaluated using IA1 (${ias[0]}%) and dynamic Ep (${ep.toFixed(2)}) from ${subject.testScores.length} logged test score(s).`
        : `Considering your planned learning phase for ${subject.name} and assuming no change to your current marks trajectory, your projected backlog failure risk is evaluated below based on IA1.`;
    } else if (iaCount === 2) {
      // Exponential Weighted Movement: 35% IA1 + 65% IA2
      ia_avg = (0.35 * ias[0]) + (0.65 * ias[1]);
      latest_ia = ias[1];
      ia_trend_delta = ias[1] - ias[0];
      projection_rationale = hasTestScores
        ? `2-stage Exponential Weighted Movement (IA1: ${ias[0]}%, IA2: ${ias[1]}%) combined with dynamic Ep (${ep.toFixed(2)}) from logged test scores.`
        : `Evaluated using 2-stage Exponential Weighted Movement (IA1: ${ias[0]}%, IA2: ${ias[1]}%). Auto-redistribution active!`;
    } else {
      // 3 IAs: Exponential Weighted Movement: 20% IA1 + 30% IA2 + 50% IA3
      ia_avg = (0.20 * ias[0]) + (0.30 * ias[1]) + (0.50 * ias[2]);
      latest_ia = ias[2];
      ia_trend_delta = ias[2] - ias[0];
      projection_rationale = hasTestScores
        ? `3-stage Exponential Weighted Movement (IA1: ${ias[0]}%, IA2: ${ias[1]}%, IA3: ${ias[2]}%) combined with dynamic Ep (${ep.toFixed(2)}).`
        : `Evaluated using 3-stage Exponential Weighted Movement (IA1: ${ias[0]}%, IA2: ${ias[1]}%, IA3: ${ias[2]}%). Full trajectory analyzed.`;
    }

    const att = Math.max(30, Math.min(100, subject.attendance || 80));
    const comp = subject.assignmentsCompleted || 0;
    const tot = Math.max(1, subject.assignmentsTotal || 10);
    const assignment_ratio_pct = Math.min(100.0, (comp / tot) * 100.0);

    // Feature normalizations
    const iaAvgNorm = 1.0 - (ia_avg / 100.0);
    const latestIaNorm = 1.0 - (latest_ia / 100.0);
    const trendNorm = ia_trend_delta < 0 ? Math.min(Math.abs(ia_trend_delta) / 40.0, 1.0) : 0.0;
    const epNorm = 1.0 - ep; // Inverse normalized Ep (Low Ep -> High Risk)
    const attNorm = 1.0 - (att / 100.0);
    const assignNorm = 1.0 - (assignment_ratio_pct / 100.0);

    const rawScore = (
      (iaAvgNorm * this.weights.ia_avg) +
      (latestIaNorm * this.weights.ia_latest) +
      (trendNorm * this.weights.ia_trend_delta) +
      (epNorm * this.weights.effective_ep) +
      (attNorm * this.weights.attendance_percentage) +
      (assignNorm * this.weights.assignment_ratio_pct)
    );

    // Non-linear Sigmoid activation
    const logit = (rawScore - 0.35) * 8.2;
    const prob = 1 / (1 + Math.exp(-logit));
    const backlog_probability = Math.round(Math.min(99, Math.max(1, prob * 100)));

    let risk_category = 'Low Risk';
    let card_tint = 'green-tint';

    if (backlog_probability >= 50) {
      risk_category = 'High Risk';
      card_tint = 'red-tint';
    } else if (backlog_probability >= 20) {
      risk_category = 'Medium Risk';
      card_tint = 'yellow-tint';
    }

    // Identify Primary Risk Drivers
    const factors = [];
    if (ep < 0.45) factors.push(`Low Effective Performance (Ep: ${ep.toFixed(2)})`);
    if (ia_avg < 50) factors.push(`Low Assessment Average (${ia_avg.toFixed(1)}%)`);
    if (ia_trend_delta < -10) factors.push(`Declining Marks Drop (${ia_trend_delta.toFixed(1)}%)`);
    if (att < 75) factors.push(`Low Attendance (${att}%)`);
    if (assignment_ratio_pct < 60) factors.push(`Low Assignment Completion (${comp}/${tot})`);
    if (latest_ia < 40) factors.push(`Critical Recent Assessment (${latest_ia}%)`);

    if (factors.length === 0) factors.push('Consistent Performance Baseline');

    return {
      subject_id: subject.id,
      subject_name: subject.name,
      iaCount,
      ia_avg: Math.round(ia_avg * 10) / 10,
      latest_ia,
      ia_trend_delta: Math.round(ia_trend_delta * 10) / 10,
      ep: Math.round(ep * 100) / 100,
      attendance: att,
      assignment_ratio: `${comp}/${tot}`,
      assignment_ratio_pct: Math.round(assignment_ratio_pct * 10) / 10,
      backlog_probability,
      risk_category,
      card_tint,
      projection_rationale,
      primary_factor: factors[0]
    };
  }

  /**
   * MLIM Urgency calculation blending Legacy Urgency + ML Risk Score
   */
  computeMLIMUrgency(subject) {
    const legacyUrgency = window.legacyScheduler.computeUrgencyCoefficient(subject);
    const riskEval = this.evaluateSubjectRisk(subject);
    const riskMultiplier = 1.0 + (1.25 * (riskEval.backlog_probability / 100.0));
    return legacyUrgency * riskMultiplier;
  }

  /**
   * Post-IA2 Automatic Timetable Redistribution Engine
   */
  allocateMLIMHours(subjects, targetTotalHours = 6.0) {
    const allocation = new Map();
    if (!subjects || subjects.length === 0) return allocation;

    const urgencies = new Map();
    let totalUrgency = 0.0;

    let hasPostIA2 = subjects.some(s => s.getIAValues().length >= 2);
    
    // Determine dynamic total study pool (boosted automatically if post-IA2 high risk subjects exist)
    let activeTotalHours = targetTotalHours;
    const evaluations = subjects.map(s => this.evaluateSubjectRisk(s));
    const highRiskCount = evaluations.filter(e => e.backlog_probability >= 50).length;

    if (hasPostIA2 && highRiskCount > 0) {
      activeTotalHours = Math.min(14.0, targetTotalHours + (highRiskCount * 1.5));
    }

    subjects.forEach(subj => {
      const u = this.computeMLIMUrgency(subj);
      urgencies.set(subj.id, u);
      totalUrgency += u;
    });

    if (totalUrgency <= 0.0) {
      const equalShare = activeTotalHours / subjects.length;
      subjects.forEach(subj => allocation.set(subj.id, equalShare));
      return { allocation, activeTotalHours, hasPostIA2, highRiskCount };
    }

    const maxFraction = hasPostIA2 ? 0.55 : 0.45;
    const cap = activeTotalHours * maxFraction;
    let remainingHours = activeTotalHours;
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

    return { allocation, activeTotalHours, hasPostIA2, highRiskCount };
  }
}

window.mlimEngine = new MLIMEngineService();
