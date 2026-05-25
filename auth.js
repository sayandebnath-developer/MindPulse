/* ===================================
   STUDENT STRESS MONITORING SYSTEM
   Authentication JavaScript
   ================================== */

// ==================
// GLOBAL VARIABLES
// ==================
let currentForm = 'login';
let passwordStrength = 0;

function encodePassword(password) {
    return btoa(password);
}

function decodePassword(encoded) {
    return atob(encoded);
}

// ==================
// DOM LOADED
// ==================
document.addEventListener('DOMContentLoaded', function () {
    initParticles();
    initFormSwitching();
    initPasswordToggle();
    initPasswordStrength();
    initLoginForm();
    initSignupForm();
    initForgotPasswordForm();
    initSocialLogin();
    initToastClose();
});


// ==================
// PARTICLES ANIMATION
// ==================
function initParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;

    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
        createParticle(particlesContainer);
    }
}

/**
 * Create a single particle element
 * @param {HTMLElement} container - Particles container
 */
function createParticle(container) {
    const particle = document.createElement('div');
    particle.className = 'particle';

    // Random position and animation
    const startX = Math.random() * 100;
    const endX = startX + (Math.random() - 0.5) * 20;
    const duration = 10 + Math.random() * 10;
    const delay = Math.random() * 15;
    const size = 2 + Math.random() * 3;

    particle.style.left = startX + '%';
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    particle.style.animationDuration = duration + 's';
    particle.style.animationDelay = delay + 's';

    container.appendChild(particle);

    // Add horizontal drift
    particle.style.setProperty('--end-x', endX + '%');
}


// ==================
// FORM SWITCHING
// ==================
function initFormSwitching() {
    const showSignupBtn = document.getElementById('showSignup');
    const showLoginBtn = document.getElementById('showLogin');
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    const backToLoginBtn = document.getElementById('backToLogin');

    // Show Signup Form
    if (showSignupBtn) {
        showSignupBtn.addEventListener('click', function (e) {
            e.preventDefault();
            switchForm('signup');
        });
    }

    // Show Login Form
    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', function (e) {
            e.preventDefault();
            switchForm('login');
        });
    }

    // Show Forgot Password Form
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function (e) {
            e.preventDefault();
            switchForm('forgot');
        });
    }

    // Back to Login from Forgot Password
    if (backToLoginBtn) {
        backToLoginBtn.addEventListener('click', function (e) {
            e.preventDefault();
            switchForm('login');
        });
    }
}

/**
 * Switch between forms with animation
 * @param {string} formType - 'login', 'signup', or 'forgot'
 */
function switchForm(formType) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotForm = document.getElementById('forgotPasswordForm');

    // Hide all forms
    loginForm.classList.add('hidden');
    signupForm.classList.add('hidden');
    forgotForm.classList.add('hidden');

    // Show selected form
    setTimeout(function () {
        if (formType === 'login') {
            loginForm.classList.remove('hidden');
            currentForm = 'login';
        } else if (formType === 'signup') {
            signupForm.classList.remove('hidden');
            currentForm = 'signup';
        } else if (formType === 'forgot') {
            forgotForm.classList.remove('hidden');
            currentForm = 'forgot';
        }
    }, 100);

    // Clear all form fields and errors
    clearFormErrors();
}


// ==================
// PASSWORD TOGGLE
// ==================
function initPasswordToggle() {
    const toggleButtons = document.querySelectorAll('.toggle-password');

    toggleButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            const targetId = this.getAttribute('data-target');
            const targetInput = document.getElementById(targetId);
            const icon = this.querySelector('i');

            if (targetInput.type === 'password') {
                targetInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
                this.classList.add('active');
            } else {
                targetInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
                this.classList.remove('active');
            }
        });
    });
}


// ==================
// PASSWORD STRENGTH
// ==================
function initPasswordStrength() {
    const passwordInput = document.getElementById('signupPassword');
    const strengthIndicator = document.getElementById('passwordStrength');

    if (!passwordInput || !strengthIndicator) return;

    passwordInput.addEventListener('input', function () {
        const password = this.value;
        const strength = calculatePasswordStrength(password);

        updatePasswordStrengthUI(strength, strengthIndicator);
    });
}

/**
 * Calculate password strength
 * @param {string} password - Password string
 * @returns {number} - Strength score (0-4)
 */
function calculatePasswordStrength(password) {
    let strength = 0;

    if (password.length === 0) {
        return 0;
    }

    // Length check
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;

    // Contains lowercase and uppercase
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;

    // Contains numbers
    if (/\d/.test(password)) strength++;

    // Contains special characters
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    // Cap at 4
    return Math.min(strength, 4);
}

/**
 * Update password strength UI
 * @param {number} strength - Strength score (0-4)
 * @param {HTMLElement} indicator - Strength indicator element
 */
function updatePasswordStrengthUI(strength, indicator) {
    // Remove all strength classes
    indicator.classList.remove('weak', 'medium', 'strong', 'very-strong');

    if (strength === 0) {
        indicator.classList.remove('visible');
        return;
    }

    indicator.classList.add('visible');

    const strengthText = indicator.querySelector('.strength-text');
    const strengthClasses = ['', 'weak', 'medium', 'strong', 'very-strong'];
    const strengthLabels = ['', 'Weak', 'Medium', 'Strong', 'Very Strong'];

    indicator.classList.add(strengthClasses[strength]);
    strengthText.textContent = strengthLabels[strength] + ' Password';
    passwordStrength = strength;
}


// ==================
// LOGIN FORM
// ==================
function initLoginForm() {
    const form = document.getElementById('loginFormSubmit');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        handleLogin();
    });
}

/**
 * Handle login form submission
 */
function handleLogin() {
    // Clear previous errors
    clearFormErrors();

    // Get form values
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const remember = document.getElementById('rememberMe').checked;

    // Validate
    let isValid = true;

    if (!validateEmail(email)) {
        showFieldError('loginEmailError', 'Please enter a valid email address');
        isValid = false;
    }

    if (password.length < 6) {
        showFieldError('loginPasswordError', 'Password must be at least 6 characters');
        isValid = false;
    }

    if (!isValid) return;

    // Show loading
    showLoading();
    const loginBtn = document.getElementById('loginBtn');
    loginBtn.classList.add('loading');

    // Simulate API call
    setTimeout(function () {
        hideLoading();
        loginBtn.classList.remove('loading');

        // Check credentials (demo - check localStorage)
        const users = getStorageData('mindcare_users', []);
        const user = users.find(u => u.email === email && decodePassword(u.password) === password);

        if (user) {
            // Successful login
            const sessionData = {
                user: {
                    name: user.name,
                    email: user.email,
                    university: user.university
                },
                loginTime: new Date().toISOString(),
                remember: remember
            };

            // Save session
            setStorageData('mindcare_session', sessionData);

            // Show success toast
            showToast('Login Successful!', 'Welcome back, ' + user.name, 'success');

            // Redirect to dashboard
            setTimeout(function () {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            // Failed login
            showToast('Login Failed', 'Invalid email or password. Please try again.', 'error');
        }
    }, 1500);
}


// ==================
// SIGNUP FORM
// ==================
function initSignupForm() {
    const form = document.getElementById('signupFormSubmit');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        handleSignup();
    });
}

/**
 * Handle signup form submission
 */
function handleSignup() {
    // Clear previous errors
    clearFormErrors();

    // Get form values
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const university = document.getElementById('signupUniversity').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;

    // Validate
    let isValid = true;

    if (name.length < 2) {
        showFieldError('signupNameError', 'Name must be at least 2 characters');
        isValid = false;
    }

    if (!validateEmail(email)) {
        showFieldError('signupEmailError', 'Please enter a valid email address');
        isValid = false;
    }

    if (university.length < 2) {
        showFieldError('signupUniversityError', 'Please enter your university name');
        isValid = false;
    }

    if (password.length < 8) {
        showFieldError('signupPasswordError', 'Password must be at least 8 characters');
        isValid = false;
    }

    if (passwordStrength < 2) {
        showFieldError('signupPasswordError', 'Please choose a stronger password');
        isValid = false;
    }

    if (password !== confirmPassword) {
        showFieldError('signupConfirmPasswordError', 'Passwords do not match');
        isValid = false;
    }

    if (!agreeTerms) {
        showToast('Terms Required', 'Please accept the terms and conditions', 'error');
        isValid = false;
    }

    if (!isValid) return;

    // Show loading
    showLoading();
    const signupBtn = document.getElementById('signupBtn');
    signupBtn.classList.add('loading');

    // Simulate API call
    setTimeout(function () {
        hideLoading();
        signupBtn.classList.remove('loading');

        // Check if email already exists
        const users = getStorageData('mindcare_users', []);
        const emailExists = users.some(u => u.email === email);

        if (emailExists) {
            showToast('Email Exists', 'This email is already registered. Please login.', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: generateUserId(),
            name: name,
            email: email,
            university: university,
            password: encodePassword(password),
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        setStorageData('mindcare_users', users);

        // Show success
        showToast('Account Created!', 'Your account has been created successfully.', 'success');

        // Auto login and redirect
        setTimeout(function () {
            const sessionData = {
                user: {
                    name: newUser.name,
                    email: newUser.email,
                    university: newUser.university
                },
                loginTime: new Date().toISOString(),
                remember: true
            };

            setStorageData('mindcare_session', sessionData);
            window.location.href = 'dashboard.html';
        }, 1500);
    }, 2000);
}


// ==================
// FORGOT PASSWORD FORM
// ==================
function initForgotPasswordForm() {
    const form = document.getElementById('forgotPasswordFormSubmit');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        handleForgotPassword();
    });
}

/**
 * Handle forgot password form submission
 */
function handleForgotPassword() {
    // Clear previous errors
    clearFormErrors();

    // Get form values
    const email = document.getElementById('forgotEmail').value.trim();

    // Validate
    if (!validateEmail(email)) {
        showFieldError('forgotEmailError', 'Please enter a valid email address');
        return;
    }

    // Show loading
    showLoading();
    const resetBtn = document.getElementById('resetBtn');
    resetBtn.classList.add('loading');

    // Simulate API call
    setTimeout(function () {
        hideLoading();
        resetBtn.classList.remove('loading');

        // Check if email exists
        const users = getStorageData('mindcare_users', []);
        const userExists = users.some(u => u.email === email);

        if (userExists) {
            showToast('Email Sent!', 'Password reset link has been sent to your email.', 'success');

            // Clear form
            document.getElementById('forgotEmail').value = '';

            // Switch to login after delay
            setTimeout(function () {
                switchForm('login');
            }, 2000);
        } else {
            showToast('Email Not Found', 'No account found with this email address.', 'error');
        }
    }, 1500);
}


// ==================
// SOCIAL LOGIN
// ==================
function initSocialLogin() {
    const socialButtons = document.querySelectorAll('.social-btn');

    socialButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            const provider = this.classList.contains('google-btn') ? 'Google' : 'Facebook';
            handleSocialLogin(provider);
        });
    });
}

/**
 * Handle social login
 * @param {string} provider - Social provider name
 */
function handleSocialLogin(provider) {
    showLoading();

    // Simulate OAuth flow
    setTimeout(function () {
        hideLoading();
        showToast('Demo Mode', provider + ' login is not available in demo mode.', 'info');
    }, 1000);
}


// ==================
// VALIDATION FUNCTIONS
// ==================

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean} - Is valid
 */
function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

/**
 * Show field-specific error
 * @param {string} errorId - Error element ID
 * @param {string} message - Error message
 */
function showFieldError(errorId, message) {
    const errorElement = document.getElementById(errorId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';

        // Add error class to input
        const input = errorElement.previousElementSibling;
        if (input && input.tagName === 'INPUT') {
            input.style.borderColor = '#ef4444';
        } else if (input && input.classList.contains('password-input')) {
            input.querySelector('input').style.borderColor = '#ef4444';
        }
    }
}

/**
 * Clear all form errors
 */
function clearFormErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(function (el) {
        el.textContent = '';
        el.style.display = 'none';
    });

    // Reset input border colors
    const inputs = document.querySelectorAll('input');
    inputs.forEach(function (input) {
        input.style.borderColor = '';
    });
}


// ==================
// TOAST NOTIFICATIONS
// ==================

/**
 * Show toast notification
 * @param {string} title - Toast title
 * @param {string} message - Toast message
 * @param {string} type - Toast type (success, error, info)
 */
function showToast(title, message, type) {
    type = type || 'success';
    const toast = document.getElementById('toast');
    const toastTitle = document.getElementById('toastTitle');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = toast.querySelector('i');

    // Set content
    toastTitle.textContent = title;
    toastMessage.textContent = message;

    // Set icon and color
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle'
    };

    // Remove existing type classes
    toast.classList.remove('success', 'error', 'info');
    toast.classList.add(type);

    toastIcon.className = 'fas ' + (icons[type] || icons.success);

    // Show toast
    toast.classList.add('show');

    // Auto hide after 5 seconds
    setTimeout(function () {
        toast.classList.remove('show');
    }, 5000);
}

/**
 * Initialize toast close button
 */
function initToastClose() {
    const closeBtn = document.getElementById('toastClose');
    const toast = document.getElementById('toast');

    if (closeBtn) {
        closeBtn.addEventListener('click', function () {
            toast.classList.remove('show');
        });
    }
}


// ==================
// LOADING OVERLAY
// ==================

/**
 * Show loading overlay
 */
function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.classList.add('show');
    }
}

/**
 * Hide loading overlay
 */
function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.classList.remove('show');
    }
}


// ==================
// UTILITY FUNCTIONS
// ==================

/**
 * Generate unique user ID
 * @returns {string} - Unique ID
 */
function generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Get data from localStorage
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key not found
 * @returns {*} - Stored data or default value
 */
function getStorageData(key, defaultValue) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.error('Error reading localStorage:', e);
        return defaultValue;
    }
}

/**
 * Save data to localStorage
 * @param {string} key - Storage key
 * @param {*} value - Data to store
 */
function setStorageData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error('Error writing to localStorage:', e);
    }
}

/**
 * Check if user is logged in
 * @returns {boolean} - Is logged in
 */
function isLoggedIn() {
    const session = getStorageData('mindcare_session', null);
    return session !== null;
}

/**
 * Get current user data
 * @returns {Object|null} - User data or null
 */
function getCurrentUser() {
    const session = getStorageData('mindcare_session', null);
    return session ? session.user : null;
}

/**
 * Logout user
 */
function logout() {
    localStorage.removeItem('mindcare_session');
    window.location.href = 'login.html';
}


// ==================
// AUTO-FILL DEMO DATA
// ==================
(function () {
    // Check if demo data should be created
    const users = getStorageData('mindcare_users', []);

    if (users.length === 0) {
        // Create demo user
        const demoUser = {
            id: 'user_demo_001',
            name: 'Alex Johnson',
            email: 'demo@mindcare.edu',
            university: 'MIT',
            password: encodePassword('Demo@123'),
            createdAt: new Date().toISOString()
        };

        setStorageData('mindcare_users', [demoUser]);
    }
})();


// ==================
// KEYBOARD SHORTCUTS
// ==================
document.addEventListener('keydown', function (e) {
    // Ctrl/Cmd + Enter to submit form
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (currentForm === 'login') {
            handleLogin();
        } else if (currentForm === 'signup') {
            handleSignup();
        } else if (currentForm === 'forgot') {
            handleForgotPassword();
        }
    }
});