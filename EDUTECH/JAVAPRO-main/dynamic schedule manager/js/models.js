/**
 * EDUTECH - Subject Data Models
 * Supports both Legacy (General Purpose) and MLIM (College Academic) attributes.
 */

class SubjectModel {
  constructor(data = {}) {
    this.id = data.id || Date.now() + Math.floor(Math.random() * 1000);
    this.name = data.name || 'New Subject';
    this.examDate = data.examDate || this.getDefaultExamDate();
    this.initialMastery = parseFloat(data.initialMastery) || 5.0; // 1.0 to 10.0 scale
    this.favorabilityIndex = parseInt(data.favorabilityIndex) || 2; // 1 (Low), 2 (Medium), 3 (High)
    this.testScores = data.testScores || []; // Logged test percentage scores [80, 85, ...]

    // MLIM Specialized College Attributes
    this.ia1 = data.ia1 !== undefined && data.ia1 !== '' ? parseFloat(data.ia1) : null;
    this.ia2 = data.ia2 !== undefined && data.ia2 !== '' ? parseFloat(data.ia2) : null;
    this.ia3 = data.ia3 !== undefined && data.ia3 !== '' ? parseFloat(data.ia3) : null;
    this.attendance = parseFloat(data.attendance) || 80.0;
    this.assignmentsCompleted = parseInt(data.assignmentsCompleted) || 8;
    this.assignmentsTotal = Math.max(1, parseInt(data.assignmentsTotal) || 10);
  }

  getDefaultExamDate() {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  }

  getDaysRemaining() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exam = new Date(this.examDate);
    exam.setHours(0, 0, 0, 0);
    const diffTime = exam - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays);
  }

  computeEp() {
    const initialNormalized = Math.min(Math.max(this.initialMastery / 10.0, 0.0), 1.0);
    if (!this.testScores || this.testScores.length === 0) {
      return initialNormalized;
    }
    const sum = this.testScores.reduce((acc, curr) => acc + curr, 0);
    const avgTestNormalized = (sum / this.testScores.length) / 100.0;
    const ep = (0.4 * initialNormalized) + (0.6 * avgTestNormalized);
    return Math.min(Math.max(ep, 0.05), 1.0);
  }

  getIAValues() {
    const values = [];
    if (this.ia1 !== null && !isNaN(this.ia1)) values.push(this.ia1);
    if (this.ia2 !== null && !isNaN(this.ia2)) values.push(this.ia2);
    if (this.ia3 !== null && !isNaN(this.ia3)) values.push(this.ia3);
    return values;
  }
}

window.SubjectModel = SubjectModel;
