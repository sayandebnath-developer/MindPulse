/* ===================================
   BREATHING EXERCISE SYSTEM
   ================================== */

// Breathing Techniques Configuration
const breathingTechniques = {
    box: {
        name: 'Box Breathing',
        description: 'Also known as square breathing, this technique is used by Navy SEALs to stay calm under pressure. Breathe in for 4 counts, hold for 4, exhale for 4, hold for 4.',
        benefits: [
            'Reduces stress and anxiety',
            'Improves focus and concentration',
            'Lowers blood pressure',
            'Promotes better sleep'
        ],
        pattern: [
            { phase: 'Breathe In', duration: 4000, type: 'inhale' },
            { phase: 'Hold', duration: 4000, type: 'hold' },
            { phase: 'Breathe Out', duration: 4000, type: 'exhale' },
            { phase: 'Hold', duration: 4000, type: 'hold' }
        ]
    },
    '478': {
        name: '4-7-8 Technique',
        description: 'Developed by Dr. Andrew Weil, this powerful relaxation technique can help you fall asleep in 60 seconds. Inhale for 4, hold for 7, exhale for 8.',
        benefits: [
            'Helps you fall asleep faster',
            'Reduces anxiety',
            'Manages cravings',
            'Controls anger responses'
        ],
        pattern: [
            { phase: 'Breathe In', duration: 4000, type: 'inhale' },
            { phase: 'Hold', duration: 7000, type: 'hold' },
            { phase: 'Breathe Out', duration: 8000, type: 'exhale' }
        ]
    },
    coherent: {
        name: 'Coherent Breathing',
        description: 'Also called resonant breathing, this technique involves breathing at a rate of 5 breaths per minute to maximize heart rate variability.',
        benefits: [
            'Improves heart rate variability',
            'Balances autonomic nervous system',
            'Reduces stress hormones',
            'Enhances emotional regulation'
        ],
        pattern: [
            { phase: 'Breathe In', duration: 6000, type: 'inhale' },
            { phase: 'Breathe Out', duration: 6000, type: 'exhale' }
        ]
    },
    deep: {
        name: 'Deep Breathing',
        description: 'Simple and effective deep breathing exercise. Breathe deeply from your diaphragm, filling your lungs completely.',
        benefits: [
            'Increases oxygen in the bloodstream',
            'Lowers heart rate',
            'Improves digestion',
            'Strengthens immune system'
        ],
        pattern: [
            { phase: 'Breathe In Deeply', duration: 5000, type: 'inhale' },
            { phase: 'Hold', duration: 2000, type: 'hold' },
            { phase: 'Breathe Out Slowly', duration: 6000, type: 'exhale' }
        ]
    },
    alternate: {
        name: 'Alternate Nostril',
        description: 'Ancient yogic breathing technique (Nadi Shodhana) that balances the left and right hemispheres of the brain.',
        benefits: [
            'Balances left and right brain',
            'Calms the nervous system',
            'Improves respiratory function',
            'Enhances mental clarity'
        ],
        pattern: [
            { phase: 'Inhale Left', duration: 4000, type: 'inhale' },
            { phase: 'Hold', duration: 4000, type: 'hold' },
            { phase: 'Exhale Right', duration: 4000, type: 'exhale' },
            { phase: 'Inhale Right', duration: 4000, type: 'inhale' },
            { phase: 'Hold', duration: 4000, type: 'hold' },
            { phase: 'Exhale Left', duration: 4000, type: 'exhale' }
        ]
    },
    wim: {
        name: 'Wim Hof Method',
        description: 'Powerful breathing technique combining deep breathing with breath retention. 30-40 power breaths followed by breath hold.',
        benefits: [
            'Increases energy levels',
            'Improves immune response',
            'Reduces inflammation',
            'Enhances mental resilience'
        ],
        pattern: [
            { phase: 'Power Breathe', duration: 2000, type: 'inhale', repeat: 30 },
            { phase: 'Exhale & Hold', duration: 90000, type: 'hold' },
            { phase: 'Recovery Breath', duration: 15000, type: 'inhale' }
        ]
    }
};

// Breathing Exercise State
let currentTechnique = 'box';
let isBreathing = false;
let isPaused = false;
let currentPhaseIndex = 0;
let cyclesCompleted = 0;
let sessionStartTime = null;
let totalElapsedTime = 0;
let breathingInterval = null;
let phaseTimeout = null;
let soundEnabled = true;
let hapticEnabled = false;

// DOM Elements
let breathCircle, breathPhase, breathCount, startBtn, pauseBtn, resetBtn;
let progressBar, progressTime, cyclesDisplay, instructionsText;

// Initialize Breathing System
function initBreathingExercise() {
    // Get DOM elements
    breathCircle = document.getElementById('breathCircle');
    breathPhase = document.getElementById('breathPhase');
    breathCount = document.getElementById('breathCount');
    startBtn = document.getElementById('startBreathingBtn');
    pauseBtn = document.getElementById('pauseBreathingBtn');
    resetBtn = document.getElementById('resetBreathingBtn');
    progressBar = document.getElementById('breathingProgressBar');
    progressTime = document.getElementById('progressTime');
    cyclesDisplay = document.getElementById('cyclesCompleted');
    instructionsText = document.querySelector('.instruction-text');

    // Load saved stats
    loadBreathingStats();

    // Technique selector
    const techniqueCards = document.querySelectorAll('.technique-card');
    techniqueCards.forEach(card => {
        card.addEventListener('click', function() {
            const technique = this.getAttribute('data-technique');
            selectTechnique(technique);
            
            techniqueCards.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Control buttons
    if (startBtn) {
        startBtn.addEventListener('click', startBreathing);
    }
    if (pauseBtn) {
        pauseBtn.addEventListener('click', togglePause);
    }
    if (resetBtn) {
        resetBtn.addEventListener('click', resetBreathing);
    }

    // Settings
    const soundToggle = document.getElementById('soundToggle');
    const hapticToggle = document.getElementById('hapticToggle');
    
    if (soundToggle) {
        soundToggle.addEventListener('change', function() {
            soundEnabled = this.checked;
        });
    }
    
    if (hapticToggle) {
        hapticToggle.addEventListener('change', function() {
            hapticEnabled = this.checked;
        });
    }

    // Initialize with box breathing
    selectTechnique('box');
}

// Select Breathing Technique
function selectTechnique(techniqueKey) {
    if (isBreathing) {
        resetBreathing();
    }

    currentTechnique = techniqueKey;
    const technique = breathingTechniques[techniqueKey];

    // Update UI
    document.getElementById('techniqueName').textContent = technique.name;
    document.getElementById('techniqueDescription').textContent = technique.description;

    // Update benefits list
    const benefitsList = document.getElementById('techniqueBenefits');
    benefitsList.innerHTML = technique.benefits.map(benefit => 
        `<li>${benefit}</li>`
    ).join('');

    instructionsText.textContent = `Click "Start" to begin ${technique.name}`;
}

// Start Breathing Exercise
function startBreathing() {
    if (isBreathing && !isPaused) return;

    if (isPaused) {
        isPaused = false;
        pauseBtn.querySelector('span').textContent = 'Pause';
        pauseBtn.querySelector('i').className = 'fas fa-pause';
    } else {
        isBreathing = true;
        sessionStartTime = Date.now() - totalElapsedTime;
        cyclesCompleted = 0;
        currentPhaseIndex = 0;
    }

    // Update UI
    startBtn.classList.add('hidden');
    pauseBtn.classList.remove('hidden');

    // Start breathing cycle
    runBreathingCycle();

    // Update progress timer
    breathingInterval = setInterval(updateProgress, 100);
}

// Run Breathing Cycle
function runBreathingCycle() {
    if (!isBreathing || isPaused) return;

    const technique = breathingTechniques[currentTechnique];
    const currentPattern = technique.pattern[currentPhaseIndex];

    // Update phase text
    breathPhase.textContent = currentPattern.phase;
    
    // Animate circle
    breathCircle.classList.remove('inhale', 'exhale', 'hold');
    breathCircle.classList.add(currentPattern.type);

    // Update circle size based on type
    if (currentPattern.type === 'inhale') {
        breathCircle.setAttribute('r', '80');
        breathCircle.style.opacity = '1';
    } else if (currentPattern.type === 'exhale') {
        breathCircle.setAttribute('r', '40');
        breathCircle.style.opacity = '0.5';
    }

    // Countdown
    let remaining = Math.ceil(currentPattern.duration / 1000);
    breathCount.textContent = remaining;

    const countdownInterval = setInterval(() => {
        remaining--;
        if (remaining >= 0) {
            breathCount.textContent = remaining;
            
            // Haptic feedback
            if (hapticEnabled && remaining <= 3 && remaining > 0) {
                vibrateDevice(50);
            }
        }
    }, 1000);

    // Play sound
    if (soundEnabled) {
        playBreathSound(currentPattern.type);
    }

    // Move to next phase
    phaseTimeout = setTimeout(() => {
        clearInterval(countdownInterval);
        
        currentPhaseIndex++;
        
        // Check if cycle completed
        if (currentPhaseIndex >= technique.pattern.length) {
            currentPhaseIndex = 0;
            cyclesCompleted++;
            cyclesDisplay.textContent = cyclesCompleted;
            
            // Save progress
            saveBreathingProgress();
        }

        // Check session duration
        const sessionDuration = parseInt(document.getElementById('sessionDuration').value) * 60 * 1000;
        const elapsed = Date.now() - sessionStartTime;

        if (elapsed >= sessionDuration) {
            completeSession();
        } else {
            runBreathingCycle();
        }
    }, currentPattern.duration);
}

// Toggle Pause
function togglePause() {
    if (!isBreathing) return;

    isPaused = !isPaused;

    if (isPaused) {
        pauseBtn.querySelector('span').textContent = 'Resume';
        pauseBtn.querySelector('i').className = 'fas fa-play';
        clearTimeout(phaseTimeout);
        clearInterval(breathingInterval);
        totalElapsedTime = Date.now() - sessionStartTime;
    } else {
        pauseBtn.querySelector('span').textContent = 'Pause';
        pauseBtn.querySelector('i').className = 'fas fa-pause';
        sessionStartTime = Date.now() - totalElapsedTime;
        runBreathingCycle();
        breathingInterval = setInterval(updateProgress, 100);
    }
}

// Reset Breathing
function resetBreathing() {
    isBreathing = false;
    isPaused = false;
    currentPhaseIndex = 0;
    cyclesCompleted = 0;
    totalElapsedTime = 0;

    clearTimeout(phaseTimeout);
    clearInterval(breathingInterval);

    // Reset UI
    startBtn.classList.remove('hidden');
    pauseBtn.classList.add('hidden');
    pauseBtn.querySelector('span').textContent = 'Pause';
    pauseBtn.querySelector('i').className = 'fas fa-pause';
    
    breathPhase.textContent = 'Ready';
    breathCount.textContent = '0';
    cyclesDisplay.textContent = '0';
    progressBar.style.width = '0%';
    
    const sessionDuration = parseInt(document.getElementById('sessionDuration').value);
    progressTime.textContent = `0:00 / ${sessionDuration}:00`;

    breathCircle.classList.remove('inhale', 'exhale', 'hold');
    breathCircle.setAttribute('r', '60');
    breathCircle.style.opacity = '1';

    instructionsText.textContent = `Click "Start" to begin ${breathingTechniques[currentTechnique].name}`;
}

// Update Progress
function updateProgress() {
    const sessionDuration = parseInt(document.getElementById('sessionDuration').value) * 60 * 1000;
    const elapsed = Date.now() - sessionStartTime;
    const progress = Math.min((elapsed / sessionDuration) * 100, 100);

    progressBar.style.width = progress + '%';

    const elapsedMin = Math.floor(elapsed / 60000);
    const elapsedSec = Math.floor((elapsed % 60000) / 1000);
    const totalMin = parseInt(document.getElementById('sessionDuration').value);

    progressTime.textContent = `${elapsedMin}:${elapsedSec.toString().padStart(2, '0')} / ${totalMin}:00`;
}

// Complete Session
function completeSession() {
    isBreathing = false;
    clearTimeout(phaseTimeout);
    clearInterval(breathingInterval);

    // Save session
    saveBreathingSession();

    // Show completion message
    breathPhase.textContent = 'Complete!';
    breathCount.textContent = '✓';
    
    // Update UI
    startBtn.classList.remove('hidden');
    pauseBtn.classList.add('hidden');

    // Show toast
    showToast('Session Complete!', `Great job! You completed ${cyclesCompleted} breathing cycles.`, 'success');

    // Celebrate with haptic
    if (hapticEnabled) {
        vibrateDevice([100, 50, 100, 50, 100]);
    }
}

// Save Breathing Progress
function saveBreathingProgress() {
    const stats = getStorageData('mindcare_breathing_stats', {
        totalSessions: 0,
        totalTime: 0,
        streak: 0,
        lastSession: null,
        techniques: {}
    });

    // Update technique stats
    if (!stats.techniques[currentTechnique]) {
        stats.techniques[currentTechnique] = { count: 0, time: 0 };
    }

    setStorageData('mindcare_breathing_stats', stats);
}

// Save Breathing Session
function saveBreathingSession() {
    const stats = getStorageData('mindcare_breathing_stats', {
        totalSessions: 0,
        totalTime: 0,
        streak: 0,
        lastSession: null,
        techniques: {},
        sessions: []
    });

    const sessionDuration = parseInt(document.getElementById('sessionDuration').value);

    stats.totalSessions++;
    stats.totalTime += sessionDuration;
    
    // Update technique stats
    if (!stats.techniques[currentTechnique]) {
        stats.techniques[currentTechnique] = { count: 0, time: 0 };
    }
    stats.techniques[currentTechnique].count++;
    stats.techniques[currentTechnique].time += sessionDuration;

    // Update streak
    const today = new Date().toDateString();
    const lastDate = stats.lastSession ? new Date(stats.lastSession).toDateString() : null;
    
    if (lastDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastDate === yesterday.toDateString()) {
            stats.streak++;
        } else if (lastDate !== today) {
            stats.streak = 1;
        }
    }

    stats.lastSession = new Date().toISOString();

    // Save recent session
    if (!stats.sessions) stats.sessions = [];
    stats.sessions.unshift({
        technique: currentTechnique,
        duration: sessionDuration,
        cycles: cyclesCompleted,
        date: new Date().toISOString()
    });
    stats.sessions = stats.sessions.slice(0, 10); // Keep last 10

    setStorageData('mindcare_breathing_stats', stats);
    loadBreathingStats();
}

// Load Breathing Stats
function loadBreathingStats() {
    const stats = getStorageData('mindcare_breathing_stats', {
        totalSessions: 0,
        totalTime: 0,
        streak: 0,
        techniques: {},
        sessions: []
    });

    // Update stats display
    document.getElementById('breathingStreak').textContent = stats.streak + ' days';
    document.getElementById('totalBreathingTime').textContent = stats.totalTime + ' min';
    document.getElementById('totalSessions').textContent = stats.totalSessions;

    // Find favorite technique
    let favorite = 'Box Breathing';
    let maxCount = 0;
    for (const [key, value] of Object.entries(stats.techniques || {})) {
        if (value.count > maxCount) {
            maxCount = value.count;
            favorite = breathingTechniques[key].name;
        }
    }
    document.getElementById('favoriteTechnique').textContent = favorite;

    // Load recent sessions
    const sessionsList = document.getElementById('recentSessionsList');
    if (stats.sessions && stats.sessions.length > 0) {
        sessionsList.innerHTML = stats.sessions.slice(0, 5).map(session => `
            <div class="session-item">
                <div class="session-technique">${breathingTechniques[session.technique].name}</div>
                <div class="session-duration">${session.duration} min • ${session.cycles} cycles</div>
            </div>
        `).join('');
    } else {
        sessionsList.innerHTML = '<p class="no-sessions">No sessions yet. Start your first exercise!</p>';
    }
}

// Play Breath Sound
function playBreathSound(type) {
    // Simple beep using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = type === 'inhale' ? 440 : 220;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        // Audio not supported
    }
}

// Vibrate Device
function vibrateDevice(pattern) {
    if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
    }
}

// Utility Functions
function getStorageData(key, defaultValue) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        return defaultValue;
    }
}

function setStorageData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error('Storage error:', e);
    }
}

function showToast(title, message, type) {
    const toast = document.getElementById('toast');
    const toastTitle = document.getElementById('toastTitle');
    const toastMessage = document.getElementById('toastMessage');

    if (toast && toastTitle && toastMessage) {
        toastTitle.textContent = title;
        toastMessage.textContent = message;
        toast.classList.remove('error', 'success', 'info');
        toast.classList.add(type || 'success', 'show');

        setTimeout(() => toast.classList.remove('show'), 5000);
    }
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBreathingExercise);
} else {
    initBreathingExercise();
}