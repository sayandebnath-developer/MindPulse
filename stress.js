/* ===================================
   STUDENT STRESS MONITORING SYSTEM
   Stress Score Calculator
   ================================== */

/**
 * Calculate comprehensive stress score
 * @param {Object} data - Assessment data
 * @returns {number} - Stress score (0-100)
 */
function calculateStressScore(data) {
    const {
        stressFeeling,  // 0-10
        sleepHours,     // 0-12
        mood,           // 1-5
        workload,       // 0-10
        energy,         // 0-10
        exercise,       // 0-1
        focus           // 0-10
    } = data;

    // Weight factors
    const weights = {
        stressFeeling: 0.25,
        sleep: 0.20,
        mood: 0.15,
        workload: 0.15,
        energy: 0.10,
        exercise: 0.05,
        focus: 0.10
    };

    // Normalize and calculate components
    const stressComponent = (stressFeeling / 10) * 100;
    
    // Sleep score (optimal: 7-9 hours)
    let sleepScore;
    if (sleepHours >= 7 && sleepHours <= 9) {
        sleepScore = 0; // Optimal sleep = low stress
    } else if (sleepHours < 7) {
        sleepScore = (7 - sleepHours) * 15; // Less sleep = more stress
    } else {
        sleepScore = (sleepHours - 9) * 10; // Too much sleep = moderate stress
    }
    sleepScore = Math.min(sleepScore, 100);

    // Mood score (inverted: 5 = excellent = low stress)
    const moodScore = ((5 - mood) / 4) * 100;

    // Workload score
    const workloadScore = (workload / 10) * 100;

    // Energy score (inverted: high energy = low stress)
    const energyScore = ((10 - energy) / 10) * 100;

    // Exercise score (inverted: exercise = low stress)
    const exerciseScore = exercise === 1 ? 0 : 30;

    // Focus score (inverted: high focus = low stress)
    const focusScore = ((10 - focus) / 10) * 100;

    // Calculate weighted average
    const totalScore = 
        (stressComponent * weights.stressFeeling) +
        (sleepScore * weights.sleep) +
        (moodScore * weights.mood) +
        (workloadScore * weights.workload) +
        (energyScore * weights.energy) +
        (exerciseScore * weights.exercise) +
        (focusScore * weights.focus);

    // Round and clamp between 0-100
    return Math.round(Math.max(0, Math.min(100, totalScore)));
}

/**
 * Get stress level category
 */
function getStressCategory(score) {
    if (score < 30) return { level: 'Low', color: '#10b981', advice: 'Excellent! Keep up the good work.' };
    if (score < 50) return { level: 'Moderate', color: '#2dd4bf', advice: 'Manageable. Stay aware of triggers.' };
    if (score < 70) return { level: 'High', color: '#f59e0b', advice: 'Take action. Implement stress relief techniques.' };
                    return { level: 'Critical', color: '#f43f5e', advice: 'Seek professional help immediately.' };
}