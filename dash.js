const DEBUG = false;
/* ===================================
   STUDENT STRESS MONITORING SYSTEM
   Dashboard JavaScript - FULLY UPDATED
   ================================== */

// ==================
// GLOBAL VARIABLES
// ==================
let currentUser = null;
let stressData = [];
let moodData = [];
let sleepData = [];
let charts = {};

// ==================
// DOM LOADED
// ==================
document.addEventListener('DOMContentLoaded', function () {
    checkAuthentication();
    initSidebar();
    initNavigation();
    initThemeToggle();
    initUserProfile();
    initCharts();
    initAssessmentForm();
    initMoodTracker();
    initSleepTracker();       // FIX #3 — Sleep input form
    initToast();
    loadDashboardData();
    populateActivities();
    populateRecommendations();
    initSliderValues();
    initLogout();
    checkBreathingModuleLoaded();

    DEBUG && console.log('%c📊 Dashboard Loaded Successfully', 'color: #00d9ff; font-size: 16px; font-weight: bold;');
});


// ==================
// AUTHENTICATION CHECK
// ==================
function checkAuthentication() {
    const session = getStorageData('mindcare_session', null);

    if (!session) {
        window.location.href = 'login.html';
        return;
    }

    currentUser = session.user;
}


// ==================
// SIDEBAR
// ==================
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function () {
            sidebar.classList.toggle('collapsed');
        });
    }

    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function () {
            sidebar.classList.toggle('mobile-active');
        });
    }

    document.addEventListener('click', function (e) {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                sidebar.classList.remove('mobile-active');
            }
        }
    });
}


// ==================
// NAVIGATION
// ==================
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    const pages = document.querySelectorAll('.page-content');
    const pageTitle = document.getElementById('pageTitle');

    navItems.forEach(function (item) {
        item.addEventListener('click', function (e) {
            e.preventDefault();

            const pageName = this.getAttribute('data-page');

            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            pages.forEach(page => page.classList.remove('active'));
            const targetPage = document.getElementById(pageName + 'Page');
            if (targetPage) {
                targetPage.classList.add('active');
            }

            const titles = {
                'overview': 'Dashboard Overview',
                'assessment': 'Stress Assessment',
                'mood': 'Mood Tracker',
                'sleep': 'Sleep Analysis',
                'analytics': 'Advanced Analytics',
                'recommendations': 'AI Recommendations',
                'breathing': 'Breathing Exercises',
                'settings': 'Settings'
            };

            pageTitle.textContent = titles[pageName] || 'Dashboard';

            // FIX — Refresh analytics charts when navigating to analytics page
            if (pageName === 'analytics') {
                refreshAnalyticsCharts();
            }

            // FIX — Refresh sleep chart when navigating to sleep page
            if (pageName === 'sleep') {
                refreshSleepDisplay();
            }

            document.getElementById('sidebar').classList.remove('mobile-active');

            DEBUG && console.log(`📄 Navigated to: ${titles[pageName] || pageName}`);
        });
    });

    const startAssessmentBtn = document.getElementById('startAssessmentBtn');
    if (startAssessmentBtn) {
        startAssessmentBtn.addEventListener('click', function () {
            document.querySelector('[data-page="assessment"]').click();
        });
    }

    const viewDetailsBtn = document.getElementById('viewDetailsBtn');
    if (viewDetailsBtn) {
        viewDetailsBtn.addEventListener('click', function () {
            document.querySelector('[data-page="analytics"]').click();
        });
    }
}


// ==================
// THEME TOGGLE
// ==================
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('mindcare_theme') || 'dark';

    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        if (themeToggle) {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i><span class="nav-text">Light Mode</span>';
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            document.body.classList.toggle('light-mode');

            const isLight = document.body.classList.contains('light-mode');
            this.innerHTML = isLight
                ? '<i class="fas fa-sun"></i><span class="nav-text">Light Mode</span>'
                : '<i class="fas fa-moon"></i><span class="nav-text">Dark Mode</span>';

            localStorage.setItem('mindcare_theme', isLight ? 'light' : 'dark');

            DEBUG && console.log(`🎨 Theme switched to: ${isLight ? 'Light' : 'Dark'} Mode`);
        });
    }
}


// ==================
// USER PROFILE
// ==================
function initUserProfile() {
    if (!currentUser) return;

    const userNameElements = document.querySelectorAll('#userName, #welcomeName');
    userNameElements.forEach(el => {
        el.textContent = currentUser.name.split(' ')[0];
    });

    const userEmailEl = document.getElementById('userEmail');
    if (userEmailEl) {
        userEmailEl.textContent = currentUser.email;
    }

    const settingsName = document.getElementById('settingsName');
    const settingsEmail = document.getElementById('settingsEmail');
    const settingsUniversity = document.getElementById('settingsUniversity');

    if (settingsName) settingsName.value = currentUser.name;
    if (settingsEmail) settingsEmail.value = currentUser.email;
    if (settingsUniversity) settingsUniversity.value = currentUser.university || '';

    DEBUG && console.log(`👤 User loaded: ${currentUser.name}`);
}


// ==================
// CHARTS INITIALIZATION
// ==================
function initCharts() {
    initWeeklyStressChart();
    initMoodPieChart();
    initSleepChart();
    initMoodCalendarChart();
    // FIX — Analytics charts now initialized on demand via refreshAnalyticsCharts()
    // to avoid rendering on hidden canvases which causes sizing issues
}


// ==================
// FIX #2 — WEEKLY STRESS CHART USES REAL DATA
// ==================

/**
 * Build labels + data arrays from the last 7 days of saved assessments
 */
function getWeeklyChartData() {
    const history = getStorageData('mindcare_assessments', []);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Map day label → latest score that day
    const dayMap = {};
    history.forEach(function (entry) {
        const d = new Date(entry.date);
        const label = dayNames[d.getDay()];
        dayMap[label] = entry.score;
    });

    const labels = [];
    const data = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const label = dayNames[d.getDay()];
        labels.push(label);
        data.push(dayMap[label] !== undefined ? dayMap[label] : null);
    }

    return { labels, data };
}

/**
 * Weekly Stress Trend Chart
 */
function initWeeklyStressChart() {
    const ctx = document.getElementById('weeklyStressChart');
    if (!ctx) return;

    const weeklyData = getWeeklyChartData();

    const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(0, 217, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 217, 255, 0)');

    charts.weeklyStress = new Chart(ctx, {
        type: 'line',
        data: {
            labels: weeklyData.labels,
            datasets: [{
                label: 'Stress Level',
                data: weeklyData.data,
                borderColor: '#00d9ff',
                backgroundColor: gradient,
                borderWidth: 3,
                pointBackgroundColor: '#00d9ff',
                pointBorderColor: '#0a1128',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
                tension: 0.4,
                fill: true,
                spanGaps: true   // FIX — connect lines even when some days have no data
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 17, 40, 0.9)',
                    padding: 12,
                    titleColor: '#00d9ff',
                    bodyColor: '#fff',
                    borderColor: '#00d9ff',
                    borderWidth: 1,
                    callbacks: {
                        label: function (context) {
                            const v = context.parsed.y;
                            if (v === null) return 'No data';
                            const cat = v < 30 ? 'Low' : v < 50 ? 'Moderate' : v < 70 ? 'High' : 'Critical';
                            return `Stress: ${v}/100 (${cat})`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' }
                },
                y: {
                    min: 0,
                    max: 100,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' }
                }
            },
            animation: {
                duration: 2000,
                easing: 'easeInOutQuart'
            }
        }
    });
}


// ==================
// MOOD PIE CHART — uses real saved mood data
// ==================
function initMoodPieChart() {
    const ctx = document.getElementById('moodPieChart');
    if (!ctx) return;

    const moodCounts = getRealMoodCounts();

    charts.moodPie = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Excellent', 'Good', 'Okay', 'Bad', 'Very Bad'],
            datasets: [{
                data: [
                    moodCounts.excellent,
                    moodCounts.good,
                    moodCounts.okay,
                    moodCounts.bad,
                    moodCounts['very-bad']
                ],
                backgroundColor: [
                    '#10b981',
                    '#00d9ff',
                    '#f59e0b',
                    '#ef4444',
                    '#7c3aed'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: 'rgba(255, 255, 255, 0.8)',
                        padding: 15,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 17, 40, 0.9)',
                    padding: 12,
                    titleColor: '#00d9ff',
                    bodyColor: '#fff'
                }
            },
            cutout: '70%'
        }
    });
}

/**
 * Count mood entries by type from localStorage
 */
function getRealMoodCounts() {
    const moods = getStorageData('mindcare_moods', []);
    const counts = { 'excellent': 0, 'good': 0, 'okay': 0, 'bad': 0, 'very-bad': 0 };

    if (moods.length === 0) {
        // Return demo distribution if no real data
        return { 'excellent': 3, 'good': 7, 'okay': 4, 'bad': 2, 'very-bad': 1 };
    }

    moods.forEach(function (entry) {
        if (counts[entry.mood] !== undefined) {
            counts[entry.mood]++;
        }
    });

    return counts;
}


// ==================
// SLEEP CHART — uses real saved sleep data
// ==================
function initSleepChart() {
    const ctx = document.getElementById('sleepChart');
    if (!ctx) return;

    const sleepChartData = getRealSleepChartData();

    charts.sleep = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sleepChartData.labels,
            datasets: [{
                label: 'Sleep Hours',
                data: sleepChartData.data,
                backgroundColor: sleepChartData.data.map(function (h) {
                    if (h === null) return 'rgba(124, 58, 237, 0.2)';
                    return h >= 7 && h <= 9 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(124, 58, 237, 0.6)';
                }),
                borderColor: '#7c3aed',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 17, 40, 0.9)',
                    padding: 12,
                    titleColor: '#7c3aed',
                    bodyColor: '#fff',
                    callbacks: {
                        label: function (context) {
                            const v = context.parsed.y;
                            if (!v) return 'No data';
                            const status = v >= 7 && v <= 9 ? '✅ Healthy' : v < 7 ? '⚠️ Low' : '⚠️ High';
                            return `${v} hrs — ${status}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' }
                },
                y: {
                    min: 0,
                    max: 12,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        callback: function (value) { return value + 'h'; }
                    }
                }
            }
        }
    });
}

/**
 * Get last 7 days of real sleep data from localStorage
 */
function getRealSleepChartData() {
    const sleepLogs = getStorageData('mindcare_sleep', []);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const dayMap = {};
    sleepLogs.forEach(function (entry) {
        const d = new Date(entry.date);
        const label = dayNames[d.getDay()];
        dayMap[label] = entry.hours;
    });

    const labels = [];
    const data = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const label = dayNames[d.getDay()];
        labels.push(label);
        data.push(dayMap[label] !== undefined ? dayMap[label] : null);
    }

    return { labels, data };
}


// ==================
// MOOD CALENDAR CHART — uses real saved mood data
// ==================
function initMoodCalendarChart() {
    const ctx = document.getElementById('moodCalendarChart');
    if (!ctx) return;

    const moodChartData = getRealMoodCalendarData();

    charts.moodCalendar = new Chart(ctx, {
        type: 'line',
        data: {
            labels: moodChartData.labels,
            datasets: [{
                label: 'Mood Score',
                data: moodChartData.data,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 3,
                pointHoverRadius: 5,
                spanGaps: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 17, 40, 0.9)',
                    callbacks: {
                        label: function (context) {
                            const moods = ['', 'Very Bad', 'Bad', 'Okay', 'Good', 'Excellent'];
                            return moods[context.parsed.y] || 'Unknown';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        maxRotation: 45,
                        minRotation: 45
                    }
                },
                y: {
                    min: 1,
                    max: 5,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        stepSize: 1,
                        callback: function (value) {
                            const moods = ['', 'Very Bad', 'Bad', 'Okay', 'Good', 'Excellent'];
                            return moods[value] || '';
                        }
                    }
                }
            }
        }
    });
}

/**
 * Convert saved mood entries to chart-ready format (last 30 days)
 */
function getRealMoodCalendarData() {
    const moodLogs = getStorageData('mindcare_moods', []);
    const moodValues = { 'very-bad': 1, 'bad': 2, 'okay': 3, 'good': 4, 'excellent': 5 };

    const dayMap = {};
    moodLogs.forEach(function (entry) {
        const d = new Date(entry.date);
        const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        dayMap[label] = moodValues[entry.mood] || 3;
    });

    const labels = [];
    const data = [];

    for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        labels.push(label);
        data.push(dayMap[label] !== undefined ? dayMap[label] : null);
    }

    return { labels, data };
}


// ==================
// FIX — ANALYTICS CHARTS (initialized on demand)
// ==================

/**
 * Called when user navigates to the analytics page.
 * Destroys old instances first to avoid the "canvas already in use" error.
 */
function refreshAnalyticsCharts() {
    // Destroy existing analytics charts before re-creating
    if (charts.monthlyStress) { charts.monthlyStress.destroy(); charts.monthlyStress = null; }
    if (charts.correlation)   { charts.correlation.destroy();   charts.correlation   = null; }

    initMonthlyStressChart();
    initCorrelationChart();
}

/**
 * Monthly Stress Overview Chart — built from real assessment history
 */
function initMonthlyStressChart() {
    const ctx = document.getElementById('monthlyStressChart');
    if (!ctx) return;

    const history = getStorageData('mindcare_assessments', []);

    // Group into 4 weekly buckets
    const weeks = [[], [], [], []];
    const now = new Date();

    history.forEach(function (entry) {
        const diffDays = Math.floor((now - new Date(entry.date)) / (1000 * 60 * 60 * 24));
        if (diffDays < 7)        weeks[3].push(entry.score);
        else if (diffDays < 14)  weeks[2].push(entry.score);
        else if (diffDays < 21)  weeks[1].push(entry.score);
        else if (diffDays < 28)  weeks[0].push(entry.score);
    });

    const avg = arr => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
    const peak = arr => arr.length ? Math.max(...arr) : null;

    const avgData  = weeks.map(avg);
    const peakData = weeks.map(peak);

    charts.monthlyStress = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [
                {
                    label: 'Average Stress',
                    data: avgData,
                    borderColor: '#00d9ff',
                    backgroundColor: 'rgba(0, 217, 255, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    spanGaps: true
                },
                {
                    label: 'Peak Stress',
                    data: peakData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    spanGaps: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: 'rgba(255, 255, 255, 0.8)' }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' }
                },
                y: {
                    min: 0, max: 100,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' }
                }
            }
        }
    });
}

/**
 * Correlation Chart — Sleep vs Stress from real data
 */
function initCorrelationChart() {
    const ctx = document.getElementById('correlationChart');
    if (!ctx) return;

    const history = getStorageData('mindcare_assessments', []);

    // Build scatter data from real responses where sleep was recorded
    let scatterData = history
        .filter(function (e) { return e.responses && e.responses.q2; })
        .map(function (e) { return { x: e.responses.q2, y: e.score }; });

    // Fallback demo data if not enough real entries
    if (scatterData.length < 4) {
        scatterData = [
            { x: 6, y: 65 }, { x: 7, y: 52 }, { x: 8, y: 38 },
            { x: 7.5, y: 45 }, { x: 6.5, y: 58 }, { x: 9, y: 30 }, { x: 8.5, y: 35 }
        ];
    }

    charts.correlation = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Sleep vs Stress',
                data: scatterData,
                backgroundColor: 'rgba(0, 217, 255, 0.6)',
                borderColor: '#00d9ff',
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: 'rgba(255, 255, 255, 0.8)' }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 17, 40, 0.9)',
                    callbacks: {
                        label: function (context) {
                            return `Sleep: ${context.parsed.x}h, Stress: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Sleep Hours',
                        color: 'rgba(255, 255, 255, 0.8)'
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' }
                },
                y: {
                    min: 0, max: 100,
                    title: {
                        display: true,
                        text: 'Stress Level',
                        color: 'rgba(255, 255, 255, 0.8)'
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' }
                }
            }
        }
    });
}


// ==================
// FIX #2 — ASSESSMENT FORM with proper persistence
// ==================
function initAssessmentForm() {
    const form = document.getElementById('assessmentForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        handleAssessmentSubmit();
    });
}

function handleAssessmentSubmit() {
    showLoading();

    const q1 = parseInt(document.getElementById('q1').value);
    const q2 = parseFloat(document.getElementById('q2').value);
    const q3 = parseInt(document.querySelector('input[name="mood"]:checked').value);
    const q4 = parseInt(document.getElementById('q4').value);
    const q5 = parseInt(document.getElementById('q5').value);
    const q6 = document.querySelector('input[name="exercise"]:checked').value === 'yes' ? 1 : 0;
    const q7 = parseInt(document.getElementById('q7').value);

    const stressScore = calculateStressScore({
        stressFeeling: q1,
        sleepHours: q2,
        mood: q3,
        workload: q4,
        energy: q5,
        exercise: q6,
        focus: q7
    });

    setTimeout(function () {
        hideLoading();

        document.getElementById('assessmentForm').style.display = 'none';
        const resultDiv = document.getElementById('assessmentResult');
        resultDiv.style.display = 'block';

        document.getElementById('resultScore').textContent = stressScore;

        const resultMessage = document.getElementById('resultMessage');
        if (stressScore < 30) {
            resultMessage.textContent = 'Your stress level is low. Excellent — keep up your healthy habits!';
            resultMessage.style.color = '#10b981';
        } else if (stressScore < 50) {
            resultMessage.textContent = 'Your stress level is moderate. Stay aware of your triggers and keep managing well.';
            resultMessage.style.color = '#00d9ff';
        } else if (stressScore < 70) {
            resultMessage.textContent = 'Your stress level is high. Try our breathing exercises and implement stress-relief strategies.';
            resultMessage.style.color = '#f59e0b';
        } else {
            resultMessage.textContent = 'Your stress level is critical. Please consider speaking to a counselor or trusted adult soon.';
            resultMessage.style.color = '#ef4444';
        }

        createResultChart(stressScore);

        // FIX #2 — Save with full detail including timestamp and day label
        const assessmentEntry = {
            date: new Date().toISOString(),
            score: stressScore,
            day: new Date().toLocaleDateString('en-IN', { weekday: 'short' }),
            responses: { q1, q2, q3, q4, q5, q6, q7 }
        };

        saveAssessment(assessmentEntry);

        // Update dashboard overview stats
        updateDashboardStats(stressScore);

        // FIX — Update weekly chart immediately with new data
        if (charts.weeklyStress) {
            const newData = getWeeklyChartData();
            charts.weeklyStress.data.labels = newData.labels;
            charts.weeklyStress.data.datasets[0].data = newData.data;
            charts.weeklyStress.update();
        }

        // FIX — Update recommendations based on the new score
        populateRecommendations(stressScore);

        // FIX — Update activity list
        populateActivities();

        showToast('Assessment Complete', `Your stress score is ${stressScore}/100`, 'success');

        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });

        DEBUG && console.log(`✅ Assessment completed. Score: ${stressScore}`);
    }, 2000);
}

function createResultChart(score) {
    const ctx = document.getElementById('resultChart');
    if (!ctx) return;

    if (charts.result) {
        charts.result.destroy();
    }

    const color = score < 30 ? '#10b981' : score < 50 ? '#00d9ff' : score < 70 ? '#f59e0b' : '#ef4444';

    charts.result = new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [score, 100 - score],
                backgroundColor: [color, 'rgba(255, 255, 255, 0.1)'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '80%',
            plugins: {
                legend: { display: false },
                tooltip: { enabled: false }
            }
        }
    });
}

function saveAssessment(assessment) {
    const assessments = getStorageData('mindcare_assessments', []);
    assessments.push(assessment);

    if (assessments.length > 30) {
        assessments.shift();
    }

    setStorageData('mindcare_assessments', assessments);
    DEBUG && console.log('💾 Assessment saved to localStorage');
}

function updateDashboardStats(stressScore) {
    const stressValueEl = document.getElementById('stressValue');
    const stressBarEl   = document.getElementById('stressBar');
    const statusEl      = document.querySelector('.stress-card .stat-status');

    if (stressValueEl) stressValueEl.textContent = stressScore;
    if (stressBarEl)   stressBarEl.style.width = stressScore + '%';

    if (statusEl) {
        if (stressScore < 30) {
            statusEl.textContent = 'Low Risk';
            statusEl.className = 'stat-status low';
        } else if (stressScore < 50) {
            statusEl.textContent = 'Moderate';
            statusEl.className = 'stat-status good';
        } else if (stressScore < 70) {
            statusEl.textContent = 'High Risk';
            statusEl.className = 'stat-status';
            statusEl.style.background = 'rgba(245, 158, 11, 0.15)';
            statusEl.style.color = '#f59e0b';
        } else {
            statusEl.textContent = 'Critical';
            statusEl.className = 'stat-status';
            statusEl.style.background = 'rgba(239, 68, 68, 0.15)';
            statusEl.style.color = '#ef4444';
        }
    }
}


// ==================
// SLIDER VALUES
// ==================
function initSliderValues() {
    const sliders = document.querySelectorAll('.slider');

    sliders.forEach(function (slider) {
        const valueId = slider.id + 'Value';
        const valueEl = document.getElementById(valueId);

        if (valueEl) {
            updateSliderValue(slider, valueEl);

            slider.addEventListener('input', function () {
                updateSliderValue(this, valueEl);
            });
        }
    });
}

function updateSliderValue(slider, valueEl) {
    const value = slider.value;
    const id = slider.id;

    if (id === 'q2') {
        valueEl.textContent = value + ' hrs';
    } else {
        valueEl.textContent = value;
    }
}


// ==================
// MOOD TRACKER
// ==================
function initMoodTracker() {
    const moodButtons = document.querySelectorAll('.mood-btn');
    const saveMoodBtn  = document.getElementById('saveMoodBtn');
    let selectedMood   = null;

    moodButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            moodButtons.forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
            selectedMood = this.getAttribute('data-mood');
        });
    });

    if (saveMoodBtn) {
        saveMoodBtn.addEventListener('click', function () {
            if (!selectedMood) {
                showToast('Select Mood', 'Please select a mood first', 'error');
                return;
            }

            const note = document.getElementById('moodNote').value;

            saveMoodEntry({
                date: new Date().toISOString(),
                mood: selectedMood,
                note: note
            });

            // FIX — Refresh mood pie chart with updated real data
            if (charts.moodPie) {
                const counts = getRealMoodCounts();
                charts.moodPie.data.datasets[0].data = [
                    counts.excellent, counts.good, counts.okay,
                    counts.bad, counts['very-bad']
                ];
                charts.moodPie.update();
            }

            // FIX — Refresh mood calendar chart
            if (charts.moodCalendar) {
                const calData = getRealMoodCalendarData();
                charts.moodCalendar.data.labels = calData.labels;
                charts.moodCalendar.data.datasets[0].data = calData.data;
                charts.moodCalendar.update();
            }

            showToast('Mood Saved', 'Your mood has been recorded successfully', 'success');

            moodButtons.forEach(b => b.classList.remove('selected'));
            const moodNoteEl = document.getElementById('moodNote');
            moodNoteEl.value = '';
            moodNoteEl.style.height = 'auto';
            selectedMood = null;

            DEBUG && console.log('😊 Mood saved');
        });
    }

    /* ── Auto-expand mood note textarea ── */
    const moodNote = document.getElementById('moodNote');
    if (moodNote) {
        moodNote.addEventListener('input', function () {
            this.style.height = 'auto';
            this.style.height = this.scrollHeight + 'px';
        });
    }
}

function saveMoodEntry(entry) {
    const moods = getStorageData('mindcare_moods', []);
    moods.push(entry);

    if (moods.length > 60) {
        moods.shift();
    }

    setStorageData('mindcare_moods', moods);
    DEBUG && console.log('💾 Mood entry saved to localStorage');
}


// ==================
// FIX #3 — SLEEP TRACKER (real input form logic)
// ==================
function initSleepTracker() {
    const saveSleepBtn = document.getElementById('saveSleepBtn');
    if (!saveSleepBtn) return;

    saveSleepBtn.addEventListener('click', function () {
        const bedtime  = document.getElementById('sleepBedtime') ? document.getElementById('sleepBedtime').value : null;
        const waketime = document.getElementById('sleepWaketime') ? document.getElementById('sleepWaketime').value : null;
        const quality  = document.getElementById('sleepQuality')  ? document.getElementById('sleepQuality').value  : '3';

        if (!bedtime || !waketime) {
            showToast('Missing Info', 'Please enter both bedtime and wake time', 'error');
            return;
        }

        const hours = calculateSleepHours(bedtime, waketime);

        if (hours <= 0 || hours > 24) {
            showToast('Invalid Time', 'Please check your bedtime and wake time', 'error');
            return;
        }

        const sleepEntry = {
            date: new Date().toISOString(),
            bedtime: bedtime,
            waketime: waketime,
            hours: parseFloat(hours.toFixed(1)),
            quality: parseInt(quality)
        };

        saveSleepEntry(sleepEntry);
        refreshSleepDisplay();

        // Update the sleep stat card on the overview page
        const sleepValueEl = document.getElementById('sleepValue');
        if (sleepValueEl) sleepValueEl.textContent = hours.toFixed(1) + 'h';

        showToast('Sleep Logged', `${hours.toFixed(1)} hours of sleep recorded`, 'success');

        DEBUG && console.log(`😴 Sleep saved: ${hours.toFixed(1)} hrs`);
    });
}

/**
 * Calculate hours between two HH:MM time strings (handles overnight)
 */
function calculateSleepHours(bedtime, waketime) {
    const [bH, bM] = bedtime.split(':').map(Number);
    const [wH, wM] = waketime.split(':').map(Number);

    let bedMinutes  = bH * 60 + bM;
    let wakeMinutes = wH * 60 + wM;

    // If wake time is before or equal to bedtime, assume overnight
    if (wakeMinutes <= bedMinutes) {
        wakeMinutes += 24 * 60;
    }

    return (wakeMinutes - bedMinutes) / 60;
}

function saveSleepEntry(entry) {
    const logs = getStorageData('mindcare_sleep', []);
    logs.push(entry);

    if (logs.length > 30) {
        logs.shift();
    }

    setStorageData('mindcare_sleep', logs);
    DEBUG && console.log('💾 Sleep entry saved to localStorage');
}

/**
 * Refresh sleep page stat cards and chart from localStorage
 */
function refreshSleepDisplay() {
    const logs = getStorageData('mindcare_sleep', []);

    if (logs.length === 0) return;

    // Calculate stats from real data
    const hours       = logs.map(l => l.hours);
    const avgHours    = (hours.reduce((a, b) => a + b, 0) / hours.length).toFixed(1);
    const avgQuality  = Math.round(logs.reduce((a, l) => a + (l.quality || 3), 0) / logs.length);
    const latest      = logs[logs.length - 1];

    const qualityMap = { 1: '20/100', 2: '40/100', 3: '60/100', 4: '80/100', 5: '95/100' };

    // Update stat cards if they exist in the DOM
    const avgDurationEl = document.querySelector('.sleep-stat-card:nth-child(1) .sleep-stat-value');
    const qualityEl     = document.querySelector('.sleep-stat-card:nth-child(2) .sleep-stat-value');
    const bedtimeEl     = document.querySelector('.sleep-stat-card:nth-child(3) .sleep-stat-value');
    const waketimeEl    = document.querySelector('.sleep-stat-card:nth-child(4) .sleep-stat-value');

    if (avgDurationEl) avgDurationEl.textContent = avgHours + ' hrs';
    if (qualityEl)     qualityEl.textContent     = qualityMap[avgQuality] || '60/100';
    if (bedtimeEl && latest.bedtime)  bedtimeEl.textContent  = formatTime12h(latest.bedtime);
    if (waketimeEl && latest.waketime) waketimeEl.textContent = formatTime12h(latest.waketime);

    // Update the sleep chart with real data
    if (charts.sleep) {
        const newData = getRealSleepChartData();
        charts.sleep.data.labels = newData.labels;
        charts.sleep.data.datasets[0].data = newData.data;
        charts.sleep.data.datasets[0].backgroundColor = newData.data.map(function (h) {
            if (h === null) return 'rgba(124, 58, 237, 0.2)';
            return h >= 7 && h <= 9 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(124, 58, 237, 0.6)';
        });
        charts.sleep.update();
    }

    // Update overview sleep card
    const sleepValueEl = document.getElementById('sleepValue');
    if (sleepValueEl) sleepValueEl.textContent = avgHours + 'h';
}

/**
 * Convert HH:MM to 12-hour format e.g. "22:30" → "10:30 PM"
 */
function formatTime12h(timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}


// ==================
// ACTIVITIES — reflects real recent actions
// ==================
function populateActivities() {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;

    const activities = buildRecentActivities();

    if (activities.length === 0) {
        activityList.innerHTML = '<p style="color: rgba(255,255,255,0.5); text-align: center; padding: 1rem;">No activities yet. Start by taking an assessment!</p>';
        return;
    }

    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon" style="background: linear-gradient(135deg, ${activity.color}, ${activity.color}99)">
                <i class="fas ${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${activity.title}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
        </div>
    `).join('');
}

/**
 * Build activity list from real localStorage data
 */
function buildRecentActivities() {
    const allEvents = [];

    const assessments = getStorageData('mindcare_assessments', []);
    assessments.slice(-3).forEach(function (a) {
        allEvents.push({
            timestamp: new Date(a.date).getTime(),
            icon: 'fa-clipboard-check',
            title: `Stress Assessment: Score ${a.score}/100`,
            color: '#00d9ff'
        });
    });

    const moods = getStorageData('mindcare_moods', []);
    moods.slice(-2).forEach(function (m) {
        const labels = { 'excellent': 'Excellent 😄', 'good': 'Good 😊', 'okay': 'Okay 😐', 'bad': 'Bad 😕', 'very-bad': 'Very Bad 😢' };
        allEvents.push({
            timestamp: new Date(m.date).getTime(),
            icon: 'fa-smile',
            title: `Mood logged: ${labels[m.mood] || m.mood}`,
            color: '#10b981'
        });
    });

    const sleepLogs = getStorageData('mindcare_sleep', []);
    sleepLogs.slice(-2).forEach(function (s) {
        allEvents.push({
            timestamp: new Date(s.date).getTime(),
            icon: 'fa-bed',
            title: `Sleep recorded: ${s.hours} hours`,
            color: '#7c3aed'
        });
    });

    // Sort by most recent first
    allEvents.sort(function (a, b) { return b.timestamp - a.timestamp; });

    // Add relative time label
    return allEvents.slice(0, 5).map(function (ev) {
        ev.time = timeAgo(ev.timestamp);
        return ev;
    });
}

/**
 * Returns a human-readable "time ago" string
 */
function timeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60)          return 'Just now';
    if (seconds < 3600)        return Math.floor(seconds / 60) + ' minutes ago';
    if (seconds < 86400)       return Math.floor(seconds / 3600) + ' hours ago';
    if (seconds < 172800)      return '1 day ago';
    return Math.floor(seconds / 86400) + ' days ago';
}


// ==================
// FIX — DYNAMIC RECOMMENDATIONS based on stress score
// ==================
function populateRecommendations(stressScore) {
    const recList          = document.getElementById('recommendationsList');
    const aiRecommendations = document.getElementById('aiRecommendations');

    // Get latest score from storage if not passed in
    if (stressScore === undefined) {
        const assessments = getStorageData('mindcare_assessments', []);
        stressScore = assessments.length > 0 ? assessments[assessments.length - 1].score : 40;
    }

    const allRecs = {
        low: [
            { icon: 'fa-walking',    title: 'Keep Moving',       description: 'Your stress is low! A 15-min daily walk keeps it that way.',         color: '#10b981' },
            { icon: 'fa-book',       title: 'Journaling',         description: 'Write 3 things you are grateful for today.',                         color: '#00d9ff' },
            { icon: 'fa-music',      title: 'Listen to Music',    description: 'Relaxing music can maintain your calm and boost focus.',              color: '#7c3aed' }
        ],
        moderate: [
            { icon: 'fa-wind',       title: 'Practice Breathing', description: 'Try box breathing for 5 minutes to reset your nervous system.',      color: '#06b6d4' },
            { icon: 'fa-moon',       title: 'Improve Sleep',      description: 'Aim for 7–9 hours tonight. Avoid screens 30 min before bed.',       color: '#7c3aed' },
            { icon: 'fa-water',      title: 'Stay Hydrated',      description: 'Drink 8 glasses of water daily to lower cortisol levels.',           color: '#00d9ff' },
            { icon: 'fa-book',       title: 'Time Management',    description: 'Break study sessions into 25-min Pomodoro blocks with 5-min breaks.', color: '#f59e0b' }
        ],
        high: [
            { icon: 'fa-wind',       title: 'Breathing — Now',    description: 'Do 4-7-8 breathing immediately: inhale 4s, hold 7s, exhale 8s.',     color: '#ef4444' },
            { icon: 'fa-users',      title: 'Talk to Someone',    description: 'Reach out to a friend, family member, or college counselor today.',  color: '#f59e0b' },
            { icon: 'fa-running',    title: 'Physical Activity',  description: 'Even a 10-min walk outside can cut cortisol levels by up to 30%.',   color: '#10b981' },
            { icon: 'fa-ban',        title: 'Reduce Overload',    description: 'Identify and postpone non-urgent tasks. Say no when needed.',        color: '#7c3aed' },
            { icon: 'fa-phone',      title: 'Crisis Support',     description: 'iCall India helpline: 9152987821. You are not alone.',               color: '#ef4444' }
        ],
        critical: [
            { icon: 'fa-phone',      title: 'Call for Help',      description: 'Please contact iCall India: 9152987821. Speak to a counselor today.',color: '#ef4444' },
            { icon: 'fa-heartbeat',  title: 'Breathe First',      description: 'Stop everything. Take 10 slow deep breaths right now.',              color: '#f59e0b' },
            { icon: 'fa-user-md',    title: 'Seek Professional Help', description: 'Visit your college counselor or a mental health professional.',  color: '#00d9ff' }
        ]
    };

    let category;
    if      (stressScore < 30) category = 'low';
    else if (stressScore < 50) category = 'moderate';
    else if (stressScore < 70) category = 'high';
    else                       category = 'critical';

    const recommendations = allRecs[category];

    if (recList) {
        recList.innerHTML = recommendations.slice(0, 3).map(rec => `
            <div class="recommendation-item">
                <div class="recommendation-icon" style="background: linear-gradient(135deg, ${rec.color}, ${rec.color}99)">
                    <i class="fas ${rec.icon}"></i>
                </div>
                <div class="recommendation-content">
                    <div class="recommendation-title">${rec.title}</div>
                    <div class="recommendation-description">${rec.description}</div>
                </div>
            </div>
        `).join('');
    }

    if (aiRecommendations) {
        // Add a header showing which stress level it's based on
        const levelLabels = { low: '🟢 Low Stress', moderate: '🟡 Moderate Stress', high: '🟠 High Stress', critical: '🔴 Critical Stress' };

        aiRecommendations.innerHTML = `
            <div style="grid-column: 1 / -1; margin-bottom: 0.5rem;">
                <p style="color: rgba(255,255,255,0.6); font-size: 14px;">
                    Showing tips for: <strong style="color: #00d9ff;">${levelLabels[category]}</strong>
                    (score: ${stressScore}/100)
                </p>
            </div>
            ${recommendations.map(rec => `
                <div class="recommendation-card">
                    <div class="recommendation-icon" style="background: linear-gradient(135deg, ${rec.color}, ${rec.color}99)">
                        <i class="fas ${rec.icon}"></i>
                    </div>
                    <h4>${rec.title}</h4>
                    <p>${rec.description}</p>
                </div>
            `).join('')}
        `;
    }
}


// ==================
// LOAD DASHBOARD DATA
// ==================
function loadDashboardData() {
    const assessments = getStorageData('mindcare_assessments', []);

    if (assessments.length > 0) {
        const latest = assessments[assessments.length - 1];
        updateDashboardStats(latest.score);

        // Update weekly chart with real data
        if (charts.weeklyStress) {
            const newData = getWeeklyChartData();
            charts.weeklyStress.data.labels = newData.labels;
            charts.weeklyStress.data.datasets[0].data = newData.data;
            charts.weeklyStress.update();
        }
    } else {
        generateDemoData();
    }

    // Refresh sleep display from stored logs
    refreshSleepDisplay();

    DEBUG && console.log(`📊 Dashboard data loaded. ${assessments.length} assessments found.`);
}

function generateDemoData() {
    const demoAssessments = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        demoAssessments.push({
            date: date.toISOString(),
            score: Math.floor(Math.random() * 40) + 25,
            responses: {}
        });
    }

    setStorageData('mindcare_assessments', demoAssessments);
    loadDashboardData();
}


// ==================
// LOGOUT
// ==================
function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');

    if (logoutBtn) {
        logoutBtn.addEventListener('click', function (e) {
            e.preventDefault();

            if (confirm('Are you sure you want to logout?')) {
                localStorage.removeItem('mindcare_session');
                showToast('Logged Out', 'You have been logged out successfully', 'success');

                setTimeout(function () {
                    window.location.href = 'login.html';
                }, 1000);

                DEBUG && console.log('👋 User logged out');
            }
        });
    }
}


// ==================
// TOAST NOTIFICATION
// ==================
function initToast() {
    const toastClose = document.getElementById('toastClose');
    const toast = document.getElementById('toast');

    if (toastClose) {
        toastClose.addEventListener('click', function () {
            toast.classList.remove('show');
        });
    }
}

function showToast(title, message, type) {
    type = type || 'success';
    const toast        = document.getElementById('toast');
    const toastTitle   = document.getElementById('toastTitle');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon    = toast.querySelector('i');

    toastTitle.textContent   = title;
    toastMessage.textContent = message;

    const icons = {
        success: 'fa-check-circle',
        error:   'fa-exclamation-circle',
        info:    'fa-info-circle'
    };

    toast.classList.remove('error', 'success', 'info');
    toast.classList.add(type);
    toastIcon.className = 'fas ' + (icons[type] || icons.success);

    toast.classList.add('show');

    setTimeout(function () {
        toast.classList.remove('show');
    }, 5000);
}


// ==================
// LOADING OVERLAY
// ==================
function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.classList.add('show');
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.classList.remove('show');
}


// ==================
// CHECK BREATHING MODULE
// ==================
function checkBreathingModuleLoaded() {
    const breathingPage    = document.getElementById('breathingPage');
    const breathingNavItem = document.querySelector('[data-page="breathing"]');

    if (breathingPage) {
        DEBUG && console.log('✅ Breathing exercise module loaded successfully');
    } else {
        console.warn('⚠️ Breathing exercise page not found');
    }

    if (breathingNavItem) {
        DEBUG && console.log('✅ Breathing navigation item found');
    } else {
        console.warn('⚠️ Breathing navigation item not found');
    }

    if (typeof initBreathingExercise === 'function') {
        DEBUG && console.log('✅ breathing.js script loaded successfully');
    } else {
        console.warn('⚠️ breathing.js might not be loaded — check for the duplicate script tag');
    }
}


// ==================
// UTILITY FUNCTIONS
// ==================
function getStorageData(key, defaultValue) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.error('Error reading localStorage:', e);
        return defaultValue;
    }
}

function setStorageData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error('Error writing to localStorage:', e);
    }
}


// ==================
// KEYBOARD SHORTCUTS
// ==================
document.addEventListener('keydown', function (e) {
    if (e.altKey && !e.ctrlKey && !e.shiftKey) {
        const pages = ['overview', 'assessment', 'mood', 'sleep', 'analytics', 'recommendations', 'breathing'];
        const num   = parseInt(e.key);

        if (num >= 1 && num <= 7) {
            e.preventDefault();
            const navItem = document.querySelector(`[data-page="${pages[num - 1]}"]`);
            if (navItem) {
                navItem.click();
                DEBUG && console.log(`⌨️ Keyboard shortcut: Alt+${num} → ${pages[num - 1]}`);
            }
        }
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        DEBUG && console.log('🔍 Search shortcut triggered (feature coming soon)');
    }
});


// ==================
// CONSOLE WELCOME MESSAGE
// ==================
DEBUG && console.log('%c🧠 Mindpulse Dashboard', 'color: #00d9ff; font-size: 24px; font-weight: bold;');
DEBUG && console.log('%cStudent Stress Monitoring System v2.1 — Fixed & Updated', 'color: #7c3aed; font-size: 14px;');
DEBUG && console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #475569;');
DEBUG && console.log('%cFixes applied:', 'color: #10b981; font-weight: bold;');
DEBUG && console.log('%c  ✅ Assessment results saved to localStorage', 'color: #94a3b8;');
DEBUG && console.log('%c  ✅ Weekly chart uses real assessment data', 'color: #94a3b8;');
DEBUG && console.log('%c  ✅ Sleep tracker with input + persistence', 'color: #94a3b8;');
DEBUG && console.log('%c  ✅ Analytics charts fixed (on-demand render)', 'color: #94a3b8;');
DEBUG && console.log('%c  ✅ Recommendations dynamic by stress level', 'color: #94a3b8;');
DEBUG && console.log('%c  ✅ Mood/sleep charts use real stored data', 'color: #94a3b8;');
DEBUG && console.log('%c  ✅ Activity feed built from real actions', 'color: #94a3b8;');
DEBUG && console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #475569;');
DEBUG && console.log('%cKeyboard Shortcuts: Alt+1-7 to navigate', 'color: #94a3b8;');

// --- GLOBAL SEARCH FUNCTIONALITY ---
const searchInput = document.querySelector('.search-box input');
const searchBox = document.querySelector('.search-box');

// Create a search results dropdown
const searchResults = document.createElement('div');
searchResults.className = 'search-results-dropdown';
searchBox.style.position = 'relative';
searchBox.appendChild(searchResults);

searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === "") {
        searchResults.innerHTML = "";
        searchResults.style.display = "none";
        return;
    }

    // Search across ALL pages
    const allPages = document.querySelectorAll('.page-content');
    const results = [];

    allPages.forEach(page => {
        const pageTitle = page.id.replace('Page', '').replace(/([A-Z])/g, ' $1').trim();
        
        // Search in headings
        const headings = page.querySelectorAll('h2, h3, h4');
        headings.forEach(heading => {
            if (heading.textContent.toLowerCase().includes(searchTerm)) {
                results.push({
                    title: heading.textContent,
                    page: pageTitle,
                    pageId: page.id,
                    type: 'heading'
                });
            }
        });

        // Search in stat cards
        const statCards = page.querySelectorAll('.stat-card');
        statCards.forEach(card => {
            const label = card.querySelector('.stat-label');
            if (label && label.textContent.toLowerCase().includes(searchTerm)) {
                results.push({
                    title: label.textContent,
                    page: pageTitle,
                    pageId: page.id,
                    type: 'stat'
                });
            }
        });

        // Search in card titles
        const cardTitles = page.querySelectorAll('.card-title');
        cardTitles.forEach(title => {
            if (title.textContent.toLowerCase().includes(searchTerm)) {
                results.push({
                    title: title.textContent,
                    page: pageTitle,
                    pageId: page.id,
                    type: 'card'
                });
            }
        });

        // Search in activity/recommendation items
        const items = page.querySelectorAll('.activity-item, .recommendation-item');
        items.forEach(item => {
            const titleEl = item.querySelector('.activity-title, .recommendation-title');
            if (titleEl && titleEl.textContent.toLowerCase().includes(searchTerm)) {
                results.push({
                    title: titleEl.textContent,
                    page: pageTitle,
                    pageId: page.id,
                    type: 'item'
                });
            }
        });

        // Search in technique cards
        const techniqueCards = page.querySelectorAll('.technique-card');
        techniqueCards.forEach(card => {
            const h3 = card.querySelector('h3');
            if (h3 && h3.textContent.toLowerCase().includes(searchTerm)) {
                results.push({
                    title: h3.textContent,
                    page: pageTitle,
                    pageId: page.id,
                    type: 'technique'
                });
            }
        });

        // Search in sleep stat cards
        const sleepStats = page.querySelectorAll('.sleep-stat-card');
        sleepStats.forEach(card => {
            const h4 = card.querySelector('h4');
            const value = card.querySelector('.sleep-stat-value');
            if ((h4 && h4.textContent.toLowerCase().includes(searchTerm)) ||
                (value && value.textContent.toLowerCase().includes(searchTerm))) {
                results.push({
                    title: h4 ? h4.textContent : value.textContent,
                    page: pageTitle,
                    pageId: page.id,
                    type: 'sleep-stat'
                });
            }
        });

        // Search in question labels
        const questions = page.querySelectorAll('.question-label');
        questions.forEach(q => {
            if (q.textContent.toLowerCase().includes(searchTerm)) {
                results.push({
                    title: q.textContent.trim(),
                    page: pageTitle,
                    pageId: page.id,
                    type: 'question'
                });
            }
        });
    });

    // Display results
    if (results.length > 0) {
        searchResults.innerHTML = results.slice(0, 8).map((result, index) => `
            <div class="search-result-item" data-index="${index}">
                <div class="result-icon">
                    <i class="fas fa-${getIconForType(result.type)}"></i>
                </div>
                <div class="result-content">
                    <p class="result-title">${result.title}</p>
                    <p class="result-page">${result.page}</p>
                </div>
            </div>
        `).join('');

        // Add "View All Results" if more than 8
        if (results.length > 8) {
            searchResults.innerHTML += `<div class="search-result-more">
                Show ${results.length - 8} more results...
            </div>`;
        }

        searchResults.style.display = "block";

        // Add click listeners to results
        document.querySelectorAll('.search-result-item').forEach((item, index) => {
            item.addEventListener('click', () => {
                navigateToResult(results[index]);
            });
        });
    } else {
        searchResults.innerHTML = '<div class="search-no-results"><i class="fas fa-search"></i> No results found</div>';
        searchResults.style.display = "block";
    }
});

// Helper function to get icon based on result type
function getIconForType(type) {
    const icons = {
        'heading': 'heading',
        'stat': 'chart-line',
        'card': 'rectangle-landscape',
        'item': 'list',
        'technique': 'wind',
        'sleep-stat': 'bed',
        'question': 'question-circle'
    };
    return icons[type] || 'search';
}

// Navigate to search result
function navigateToResult(result) {
    // Switch to the target page
    const targetPage = document.getElementById(result.pageId);
    if (targetPage) {
        // Remove active class from all pages
        document.querySelectorAll('.page-content').forEach(page => {
            page.classList.remove('active');
        });
        // Add active class to target page
        targetPage.classList.add('active');

        // Update sidebar active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        const pageKey = result.pageId.replace('Page', '').toLowerCase();
        const navItem = Array.from(document.querySelectorAll('.nav-item'))
            .find(item => item.dataset.page === pageKey);
        if (navItem) navItem.classList.add('active');

        // Update page title
        document.getElementById('pageTitle').textContent = result.page;

        // Clear search
        searchInput.value = "";
        document.querySelector('.search-results-dropdown').innerHTML = "";
        document.querySelector('.search-results-dropdown').style.display = "none";

        // Scroll to top
        window.scrollTo(0, 0);

        // Show toast notification
        showToast(`Navigated to: ${result.title}`, 'search');
    }
}

// Close search dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) {
        document.querySelector('.search-results-dropdown').style.display = "none";
    }
});

// --- DYNAMIC SWITCHABLE THEMING ENGINE ---
document.addEventListener("DOMContentLoaded", () => {
    const themeWidgetBtn = document.getElementById("themeWidgetBtn");
    const themePopupCard = document.getElementById("themePopupCard");
    const themePresetButtons = document.querySelectorAll(".theme-preset-opt");

    // Ensure widget is always visible
    const themeWidgetContainer = document.getElementById("themeWidget");
    if (themeWidgetContainer) {
        themeWidgetContainer.style.display = "block";
    }

    // Toggle popover menu
    themeWidgetBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        themePopupCard.classList.toggle("show");
    });

    // Hide panel when clicking outside
    document.addEventListener("click", (e) => {
        if (!e.target.closest("#themeWidget")) {
            themePopupCard.classList.remove("show");
        }
    });

    // Close popup when pressing ESC
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            themePopupCard.classList.remove("show");
        }
    });

    // Color swap click action listener
    themePresetButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const selectedTheme = btn.getAttribute("data-theme");

            // Update visible check state marks
            themePresetButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            // Execute dynamic structural class mutation on Body element
            applyPresetTheme(selectedTheme);

            // Show confirmation toast
            showThemeChangeToast(selectedTheme);
        });
    });

    // Apply & Save Theme class to structural DOM
    function applyPresetTheme(themeName) {
        // Clear previous preset definitions
        document.body.classList.forEach((cls) => {
            if (cls.startsWith("theme-")) {
                document.body.classList.remove(cls);
            }
        });

        // Apply selected style standard class structure
        document.body.classList.add(`theme-${themeName}`);

        // Persist to local cache database for continuity across refreshes
        localStorage.setItem("selectedPresetTheme", themeName);
    }

    // Load persisted configurations from memory structure
    function loadPersistedTheme() {
        const cachedTheme = localStorage.getItem("selectedPresetTheme") || "forest"; // default is forest
        
        applyPresetTheme(cachedTheme);

        // Synchronize interface checking checks with applied loaded assets
        themePresetButtons.forEach((btn) => {
            if (btn.getAttribute("data-theme") === cachedTheme) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });
    }

    // Show toast notification when theme changes
    function showThemeChangeToast(themeName) {
        const themeNames = {
            'forest': 'Forest Theme',
            'ocean': 'Ocean Theme',
            'nebula': 'Nebula Theme',
            'crimson': 'Crimson Theme',
            'solar': 'Solar Theme',
            'arctic': 'Arctic Theme',
            'ember': 'Ember Theme',
            'aurora': 'Aurora Theme'
        };

        const toast = document.getElementById("toast");
        if (toast) {
            document.getElementById("toastTitle").textContent = "Theme Changed";
            document.getElementById("toastMessage").textContent = themeNames[themeName] || themeName;
            toast.classList.add("show");
            
            setTimeout(() => {
                toast.classList.remove("show");
            }, 3000);
        }
    }

    // Fire theme on system initialization
    loadPersistedTheme();
});