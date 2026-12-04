/**
 * EDUTECH - Main Application Controller
 * Controls Mode Switcher, Glassmorphism Web Authentication, UI Navigation, and Chart rendering.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Global State
  let activeMode = 'legacy'; // 'legacy' or 'mlim'
  let subjects = [];
  let totalDailyHours = 6.0;
  let chartAllocation = null;

  // DOM Elements
  const modeLegacyBtn = document.getElementById('mode-legacy');
  const modeMlimBtn = document.getElementById('mode-mlim');
  const modeBannerText = document.getElementById('mode-banner-text');

  const navTabs = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  // Auth DOM Elements
  const headerUserWidget = document.getElementById('header-user-widget');
  const authModal = document.getElementById('auth-modal');
  const btnCloseAuthModal = document.getElementById('btn-close-auth-modal');
  const authTabLogin = document.getElementById('auth-tab-login');
  const authTabSignup = document.getElementById('auth-tab-signup');
  const webLoginForm = document.getElementById('web-login-form');
  const webSignupForm = document.getElementById('web-signup-form');
  const loginAlert = document.getElementById('login-alert');
  const signupAlert = document.getElementById('signup-alert');

  // Initialize Session & Data
  loadUserData();

  // Mode Switcher Handlers
  modeLegacyBtn.addEventListener('click', () => setMode('legacy'));
  modeMlimBtn.addEventListener('click', () => setMode('mlim'));

  function setMode(mode) {
    activeMode = mode;
    if (mode === 'legacy') {
      modeLegacyBtn.className = 'mode-btn active legacy';
      modeMlimBtn.className = 'mode-btn';
      modeBannerText.innerHTML = `
        <h2>🏛️ Legacy General-Purpose Mode Active</h2>
        <p>Dynamic workload & exam deadline scheduler designed for anyone (office workers, teachers, self-learners, students of all ages).</p>
      `;
    } else {
      modeLegacyBtn.className = 'mode-btn';
      modeMlimBtn.className = 'mode-btn active mlim';
      modeBannerText.innerHTML = `
        <h2>🤖 MLIM College AI Engine Active</h2>
        <p>Specialized AI academic engine for college students evaluating 1, 2, or 3 IA marks, attendance, assignment ratios, and post-IA2 auto-redistribution.</p>
      `;
    }

    renderSubjectForm();
    renderSubjectTable();
    renderTimetableAllocation();
    renderMLIMRiskDashboard();
  }

  // Tab Navigation Handlers
  navTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      navTabs.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(targetTab).classList.add('active');

      if (targetTab === 'tab-timetable') {
        renderTimetableAllocation();
      }
    });
  });

  // --- WEB AUTHENTICATION & SESSION CONTROLLERS ---
  function renderUserHeaderWidget() {
    const currentUser = window.webAuth.getCurrentUser();
    if (currentUser) {
      headerUserWidget.innerHTML = `
        <span class="glass-pill" style="border-color: rgba(16, 185, 129, 0.4); color: #6ee7b7; font-weight: 700;">
          👤 ${currentUser}
        </span>
        <button id="btn-switch-user" class="btn-glass-secondary btn-sm" style="font-size: 0.78rem;">
          🔑 Switch / Login
        </button>
      `;
      document.getElementById('btn-switch-user').addEventListener('click', openAuthModal);
    } else {
      headerUserWidget.innerHTML = `
        <button id="btn-open-login" class="btn-glass-primary btn-sm" style="font-size: 0.78rem;">
          🔑 Login / Sign Up
        </button>
      `;
      document.getElementById('btn-open-login').addEventListener('click', openAuthModal);
    }
  }

  function openAuthModal() {
    authModal.classList.add('active');
    loginAlert.style.display = 'none';
    signupAlert.style.display = 'none';
  }

  function closeAuthModal() {
    authModal.classList.remove('active');
  }

  if (btnCloseAuthModal) {
    btnCloseAuthModal.addEventListener('click', closeAuthModal);
  }

  authTabLogin.addEventListener('click', () => {
    authTabLogin.classList.add('active');
    authTabSignup.classList.remove('active');
    webLoginForm.classList.add('active');
    webSignupForm.classList.remove('active');
  });

  authTabSignup.addEventListener('click', () => {
    authTabSignup.classList.add('active');
    authTabLogin.classList.remove('active');
    webSignupForm.classList.add('active');
    webLoginForm.classList.remove('active');
  });

  webLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const res = window.webAuth.login(email, password);
    if (res.success) {
      closeAuthModal();
      loadUserData();
    } else {
      loginAlert.textContent = res.message;
      loginAlert.style.display = 'block';
    }
  });

  webSignupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm-password').value;

    if (password !== confirm) {
      signupAlert.textContent = 'Passwords do not match. Please try again.';
      signupAlert.style.display = 'block';
      return;
    }

    const res = window.webAuth.signUp(email, password);
    if (res.success) {
      closeAuthModal();
      loadUserData();
    } else {
      signupAlert.textContent = res.message;
      signupAlert.style.display = 'block';
    }
  });

  // Load User Subjects from localStorage (per-user storage)
  function loadUserData() {
    renderUserHeaderWidget();
    const currentUser = window.webAuth.getCurrentUser();
    const storageKey = `edutech_subjects_${currentUser}`;

    try {
      const data = localStorage.getItem(storageKey);
      if (data) {
        const rawList = JSON.parse(data);
        subjects = rawList.map(item => new window.SubjectModel(item));
      } else {
        subjects = initSampleData();
        saveUserData();
      }
    } catch (e) {
      subjects = initSampleData();
    }

    setMode(activeMode);
  }

  function saveUserData() {
    const currentUser = window.webAuth.getCurrentUser();
    if (!currentUser) return;
    const storageKey = `edutech_subjects_${currentUser}`;
    localStorage.setItem(storageKey, JSON.stringify(subjects));
  }

  // Populate Initial Sample Subjects
  function initSampleData() {
    return [
      new window.SubjectModel({
        id: 1,
        name: 'Data Structures & Algorithms',
        examDate: getFutureDate(25),
        initialMastery: 6.5,
        favorabilityIndex: 3,
        testScores: [75, 82],
        ia1: 72,
        ia2: 54,
        ia3: 46,
        attendance: 72,
        assignmentsCompleted: 7,
        assignmentsTotal: 10
      }),
      new window.SubjectModel({
        id: 2,
        name: 'Operating Systems',
        examDate: getFutureDate(18),
        initialMastery: 5.0,
        favorabilityIndex: 2,
        testScores: [60],
        ia1: 65,
        ia2: 42,
        ia3: null,
        attendance: 68,
        assignmentsCompleted: 6,
        assignmentsTotal: 10
      }),
      new window.SubjectModel({
        id: 3,
        name: 'Database Management Systems',
        examDate: getFutureDate(32),
        initialMastery: 8.0,
        favorabilityIndex: 3,
        testScores: [88, 92],
        ia1: 85,
        ia2: null,
        ia3: null,
        attendance: 92,
        assignmentsCompleted: 10,
        assignmentsTotal: 10
      }),
      new window.SubjectModel({
        id: 4,
        name: 'Computer Networks',
        examDate: getFutureDate(14),
        initialMastery: 4.5,
        favorabilityIndex: 1,
        testScores: [55],
        ia1: 58,
        ia2: 38,
        ia3: null,
        attendance: 64,
        assignmentsCompleted: 5,
        assignmentsTotal: 10
      })
    ];
  }

  function getFutureDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  // --- RENDER FORM & SUBJECT INPUTS ---
  function renderSubjectForm() {
    const formContainer = document.getElementById('subject-form-container');
    if (!formContainer) return;

    formContainer.innerHTML = `
      <div class="glass-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-size: 1.1rem; color: #fff;">➕ Add New Subject Record (${activeMode === 'legacy' ? 'General Purpose' : 'College Academic'})</h3>
          <span class="glass-pill" style="font-size: 0.78rem;">${activeMode === 'legacy' ? '🏛️ Legacy Mode' : '🤖 MLIM AI Mode'}</span>
        </div>

        <form id="add-subject-form">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.25rem; margin-bottom: 1.25rem;">
            
            <div class="input-field">
              <label>Subject Name / Task Title</label>
              <input type="text" id="inp-name" class="glass-input" placeholder="e.g. Data Structures" required>
            </div>

            <div class="input-field">
              <label>Exam Date / Target Deadline</label>
              <input type="date" id="inp-date" class="glass-input" value="${getFutureDate(20)}" required>
            </div>

            <div class="input-field">
              <label>Initial Mastery (1.0 to 10.0)</label>
              <input type="number" id="inp-mastery" class="glass-input" min="1.0" max="10.0" step="0.5" value="6.0" required>
            </div>

            <div class="input-field">
              <label>Favorability Index</label>
              <select id="inp-favorability" class="glass-select">
                <option value="1">1 - Low Preference (Hard/Urgent)</option>
                <option value="2" selected>2 - Medium Preference</option>
                <option value="3">3 - High Preference (Easy/Enjoyable)</option>
              </select>
            </div>

          </div>

          ${activeMode === 'mlim' ? `
          <div style="background: rgba(6, 182, 212, 0.08); border: 1px dashed rgba(6, 182, 212, 0.3); padding: 1.25rem; border-radius: 14px; margin-bottom: 1.25rem;">
            <h4 style="color: #6ee7b7; font-size: 0.9rem; margin-bottom: 0.75rem;">🎓 Specialized College Assessment Metrics (Enter 1, 2, or 3 IA scores):</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 1rem;">
              
              <div class="input-field">
                <label>IA 1 Score (%)</label>
                <input type="number" id="inp-ia1" class="glass-input" min="0" max="100" placeholder="e.g. 72">
              </div>

              <div class="input-field">
                <label>IA 2 Score (%)</label>
                <input type="number" id="inp-ia2" class="glass-input" min="0" max="100" placeholder="e.g. 58">
              </div>

              <div class="input-field">
                <label>IA 3 Score (%)</label>
                <input type="number" id="inp-ia3" class="glass-input" min="0" max="100" placeholder="e.g. 45">
              </div>

              <div class="input-field">
                <label>Attendance (%)</label>
                <input type="number" id="inp-att" class="glass-input" min="0" max="100" value="80">
              </div>

              <div class="input-field">
                <label>Assignments (Comp/Tot)</label>
                <div style="display: flex; gap: 4px; align-items: center;">
                  <input type="number" id="inp-comp" class="glass-input" min="0" value="8" style="text-align: center;">
                  <span style="color: var(--text-sub);">/</span>
                  <input type="number" id="inp-tot" class="glass-input" min="1" value="10" style="text-align: center;">
                </div>
              </div>

            </div>
          </div>
          ` : ''}

          <div style="display: flex; justify-content: flex-end;">
            <button type="submit" class="btn-glass-primary">➕ Save Subject Record</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById('add-subject-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inp-name').value;
      const examDate = document.getElementById('inp-date').value;
      const initialMastery = parseFloat(document.getElementById('inp-mastery').value);
      const favorabilityIndex = parseInt(document.getElementById('inp-favorability').value);

      let ia1 = null, ia2 = null, ia3 = null, attendance = 80, assignmentsCompleted = 8, assignmentsTotal = 10;
      if (activeMode === 'mlim') {
        const ia1Val = document.getElementById('inp-ia1').value;
        const ia2Val = document.getElementById('inp-ia2').value;
        const ia3Val = document.getElementById('inp-ia3').value;
        if (ia1Val !== '') ia1 = parseFloat(ia1Val);
        if (ia2Val !== '') ia2 = parseFloat(ia2Val);
        if (ia3Val !== '') ia3 = parseFloat(ia3Val);
        attendance = parseFloat(document.getElementById('inp-att').value) || 80;
        assignmentsCompleted = parseInt(document.getElementById('inp-comp').value) || 8;
        assignmentsTotal = Math.max(1, parseInt(document.getElementById('inp-tot').value) || 10);
      }

      const newSubject = new window.SubjectModel({
        id: Date.now(),
        name,
        examDate,
        initialMastery,
        favorabilityIndex,
        testScores: [],
        ia1, ia2, ia3,
        attendance,
        assignmentsCompleted,
        assignmentsTotal
      });

      subjects.push(newSubject);
      saveUserData();
      renderSubjectForm();
      renderSubjectTable();
      renderTimetableAllocation();
      renderMLIMRiskDashboard();
    });
  }

  // --- RENDER SUBJECT TABLE ---
  function renderSubjectTable() {
    const tableContainer = document.getElementById('subject-table-container');
    if (!tableContainer) return;

    if (subjects.length === 0) {
      tableContainer.innerHTML = `<div class="glass-card" style="text-align: center; color: var(--text-muted);">No subjects currently logged in your study plan.</div>`;
      return;
    }

    let rowsHtml = '';
    subjects.forEach((subj, idx) => {
      let riskBadge = '';
      if (activeMode === 'mlim') {
        const riskEval = window.mlimEngine.evaluateSubjectRisk(subj);
        riskBadge = `<span class="risk-badge ${riskEval.card_tint}">${riskEval.backlog_probability}% (${riskEval.risk_category})</span>`;
      }

      rowsHtml += `
        <tr>
          <td><strong>#${idx + 1}</strong></td>
          <td><strong>${subj.name}</strong></td>
          <td>${subj.examDate}</td>
          <td><span style="color: ${subj.getDaysRemaining() <= 7 ? '#ef4444' : '#6ee7b7'}; font-weight: 700;">${subj.getDaysRemaining()} days</span></td>
          <td>${subj.initialMastery.toFixed(1)} / 10</td>
          <td>${subj.favorabilityIndex} (${['Low', 'Med', 'High'][subj.favorabilityIndex - 1]})</td>
          <td><strong>${subj.computeEp().toFixed(2)}</strong></td>
          ${activeMode === 'mlim' ? `
            <td>${subj.getIAValues().length > 0 ? subj.getIAValues().join('% → ') + '%' : 'None'}</td>
            <td>${riskBadge}</td>
          ` : ''}
          <td>
            <button class="btn-glass-secondary btn-sm" onclick="logTestScoreModal(${subj.id})">📝 Score</button>
            <button class="btn-glass-danger btn-sm" onclick="deleteSubject(${subj.id})">🗑️</button>
          </td>
        </tr>
      `;
    });

    tableContainer.innerHTML = `
      <div class="glass-card">
        <h3 style="font-size: 1.1rem; color: #fff; margin-bottom: 1rem;">Logged Subject Master List (${subjects.length} Subjects)</h3>
        <div class="table-responsive">
          <table class="glass-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Subject Name</th>
                <th>Exam Date</th>
                <th>Days Left</th>
                <th>Mastery</th>
                <th>Fav (1-3)</th>
                <th>Effective Ep</th>
                ${activeMode === 'mlim' ? `<th>IA Scores</th><th>ML Risk Status</th>` : ''}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Delete & Log Test Score Handlers
  window.deleteSubject = function(id) {
    subjects = subjects.filter(s => s.id !== id);
    saveUserData();
    renderSubjectTable();
    renderTimetableAllocation();
    renderMLIMRiskDashboard();
  };

  window.logTestScoreModal = function(id) {
    const subj = subjects.find(s => s.id === id);
    if (!subj) return;
    const scoreStr = prompt(`Enter test score percentage (0 - 100) for "${subj.name}":`);
    if (scoreStr !== null && scoreStr.trim() !== '') {
      const score = parseFloat(scoreStr);
      if (!isNaN(score) && score >= 0 && score <= 100) {
        subj.testScores.push(score);
        saveUserData();
        renderSubjectTable();
        renderTimetableAllocation();
        renderMLIMRiskDashboard();
      } else {
        alert('Please enter a valid score between 0 and 100.');
      }
    }
  };

  // --- RENDER TIMETABLE ALLOCATION (MODE DEPENDENT) ---
  function renderTimetableAllocation() {
    const timetableContainer = document.getElementById('timetable-container');
    if (!timetableContainer) return;

    if (subjects.length === 0) {
      timetableContainer.innerHTML = `<div class="glass-card" style="text-align: center; color: var(--text-muted);">Please add at least one subject to generate your study timetable.</div>`;
      return;
    }

    let allocationMap = new Map();
    let displayTotalHours = totalDailyHours;
    let autoRedistributionReport = '';

    if (activeMode === 'legacy') {
      allocationMap = window.legacyScheduler.allocateHours(subjects, totalDailyHours);
    } else {
      const mlimResult = window.mlimEngine.allocateMLIMHours(subjects, totalDailyHours);
      allocationMap = mlimResult.allocation;
      displayTotalHours = mlimResult.activeTotalHours;

      if (mlimResult.hasPostIA2 && mlimResult.highRiskCount > 0) {
        autoRedistributionReport = `
          <div style="background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.3); padding: 1rem; border-radius: 12px; margin-bottom: 1.25rem;">
            <strong style="color: #fca5a5;">🚨 Post-IA2 Automatic Timetable Redistribution Active!</strong>
            <p style="font-size: 0.82rem; color: #cbd5e1; margin-top: 4px;">
              Detected ${mlimResult.highRiskCount} High-Risk subject(s) after IA2 assessments. Total daily study pool expanded from ${totalDailyHours.toFixed(1)} hrs to <strong>${displayTotalHours.toFixed(1)} hrs</strong> to inject mandatory remedial study blocks.
            </p>
          </div>
        `;
      }
    }

    // Build Timetable Table
    let rowsHtml = '';
    const chartLabels = [];
    const chartData = [];

    subjects.forEach(subj => {
      const hours = allocationMap.get(subj.id) || 0.0;
      const mins = Math.round(hours * 60);
      chartLabels.push(subj.name);
      chartData.push(parseFloat(hours.toFixed(2)));

      rowsHtml += `
        <tr>
          <td><strong>${subj.name}</strong></td>
          <td>${subj.getDaysRemaining()} days</td>
          <td>${subj.computeEp().toFixed(2)}</td>
          <td><strong>${hours.toFixed(2)} hrs</strong></td>
          <td><span class="glass-pill">${mins} mins/day</span></td>
        </tr>
      `;
    });

    timetableContainer.innerHTML = `
      <div class="glass-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h3 style="font-size: 1.15rem; color: #fff;">Daily Study Timetable (${displayTotalHours.toFixed(1)} Total Daily Hrs)</h3>
            <p style="font-size: 0.8rem; color: var(--text-sub);">${activeMode === 'legacy' ? 'Calculated via General-Purpose Inverse Urgency Allocation' : 'Calculated via AI ML Risk-Weighted Movement Engine'}</p>
          </div>

          <div style="display: flex; gap: 8px; align-items: center;">
            <label style="font-size: 0.82rem; color: var(--text-sub);">Daily Study Budget:</label>
            <input type="number" id="inp-daily-budget" class="glass-input" min="1" max="18" step="0.5" value="${totalDailyHours}" style="width: 80px; text-align: center;">
          </div>
        </div>

        ${autoRedistributionReport}

        <div class="table-responsive" style="margin-bottom: 1.5rem;">
          <table class="glass-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Days to Exam</th>
                <th>Effective Ep</th>
                <th>Allocated Hours/Day</th>
                <th>Daily Study Time</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <div style="position: relative; height: 260px; width: 100%;">
          <canvas id="chart-allocation"></canvas>
        </div>
      </div>
    `;

    // Handle Daily Budget Change
    document.getElementById('inp-daily-budget').addEventListener('change', (e) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val > 0 && val <= 24) {
        totalDailyHours = val;
        renderTimetableAllocation();
      }
    });

    // Render Chart.js Bar Chart
    const ctx = document.getElementById('chart-allocation').getContext('2d');
    if (chartAllocation) chartAllocation.destroy();

    chartAllocation = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: chartLabels,
        datasets: [{
          label: 'Allocated Hours / Day',
          data: chartData,
          backgroundColor: activeMode === 'legacy' ? 'rgba(99, 102, 241, 0.75)' : 'rgba(6, 182, 212, 0.75)',
          borderColor: activeMode === 'legacy' ? '#6366f1' : '#06b6d4',
          borderWidth: 1,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
          x: { grid: { display: false }, ticks: { color: '#f8fafc' } }
        }
      }
    });
  }

  // --- RENDER MLIM RISK DASHBOARD (SPECIALIZED COLLEGE MODE) ---
  function renderMLIMRiskDashboard() {
    const riskContainer = document.getElementById('mlim-risk-container');
    if (!riskContainer) return;

    if (activeMode === 'legacy') {
      riskContainer.innerHTML = `
        <div class="glass-card" style="text-align: center; padding: 2.5rem;">
          <h3 style="color: #a5b4fc; margin-bottom: 0.5rem;">🏛️ Legacy Mode Active</h3>
          <p style="color: var(--text-sub); font-size: 0.9rem;">Switch to <strong>🤖 MLIM College AI Engine Mode</strong> at the top right to access subject IA mark evaluations, learning-phase projections, and Random Forest risk cards.</p>
        </div>
      `;
      return;
    }

    if (subjects.length === 0) {
      riskContainer.innerHTML = `<div class="glass-card" style="text-align: center; color: var(--text-muted);">Please add subjects to view ML risk cards.</div>`;
      return;
    }

    let cardsHtml = '';
    subjects.forEach(subj => {
      const riskEval = window.mlimEngine.evaluateSubjectRisk(subj);

      cardsHtml += `
        <div class="tinted-glass-card ${riskEval.card_tint}">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <div>
                <span style="font-size: 0.75rem; color: var(--text-sub); text-transform: uppercase; font-weight: 700;">College Academic Subject</span>
                <h3 style="font-size: 1.1rem; color: #fff;">${riskEval.subject_name}</h3>
              </div>
              <span class="risk-badge ${riskEval.card_tint}">${riskEval.risk_category}</span>
            </div>

            <div style="margin: 1rem 0;">
              <div style="font-size: 0.8rem; color: var(--text-sub);">Backlog / Arrear Failure Probability</div>
              <div style="font-size: 2.2rem; font-weight: 800; line-height: 1;">${riskEval.backlog_probability}%</div>
            </div>

            <div style="background: rgba(0, 0, 0, 0.3); padding: 10px; border-radius: 10px; font-size: 0.8rem; color: #cbd5e1; margin-bottom: 1rem;">
              <strong style="color: #6ee7b7; display: block; margin-bottom: 2px;">💡 AI Scenario & Rationale:</strong>
              ${riskEval.projection_rationale}
            </div>

            <div style="display: flex; flex-wrap: wrap; gap: 6px; font-size: 0.75rem;">
              <span class="glass-pill" style="border-color: rgba(99, 102, 241, 0.4); color: #a5b4fc;">Effective Ep: ${riskEval.ep}</span>
              <span class="glass-pill">IA Avg: ${riskEval.ia_avg}%</span>
              <span class="glass-pill">Att: ${riskEval.attendance}%</span>
              <span class="glass-pill">Assign: ${riskEval.assignment_ratio}</span>
            </div>
          </div>
        </div>
      `;
    });

    riskContainer.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.15rem; color: #fff; margin-bottom: 4px;">🎓 Subject Risk Cards & Scenario Projections</h3>
        <p style="font-size: 0.82rem; color: var(--text-sub);">Evaluates 1, 2, or 3 IA marks with Random Forest backlog failure probability classification.</p>
      </div>

      <div class="tinted-grid">
        ${cardsHtml}
      </div>
    `;
  }
});
