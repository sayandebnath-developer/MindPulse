/* ===================================
   STUDENT STRESS MONITORING SYSTEM
   Main JavaScript - Landing Page
   ================================== */

// ==================
// DOM LOADED
// ==================
document.addEventListener('DOMContentLoaded', function () {
    initPreloader();
    initNavbar();
    initMobileMenu();
    initScrollReveal();
    initCounterAnimation();
    initSmoothScroll();
    initBackToTop();
    initContactForm();
    initPreviewChart();
    initTypingEffect();
    initParallaxOrbs();

    console.log('%c🧠 MindPulse v2.0 Loaded', 'color: #00d9ff; font-size: 16px; font-weight: bold;');
});


// ==================
// PRELOADER
// ==================
function initPreloader() {
    const preloader = document.getElementById('preloader');

    window.addEventListener('load', function () {
        // Add delay for effect
        setTimeout(function () {
            preloader.classList.add('hidden');

            // Remove from DOM after animation
            setTimeout(function () {
                preloader.style.display = 'none';
            }, 500);
        }, 1500);
    });
}


// ==================
// NAVBAR
// ==================
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');

    // Scroll Effect - Add class on scroll
    window.addEventListener('scroll', function () {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active nav link based on scroll position
        updateActiveNavLink(navLinks);
    });
}

/**
 * Updates active class on nav links based on scroll position
 * @param {NodeList} navLinks - All navigation links
 */
function updateActiveNavLink(navLinks) {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 100;

    sections.forEach(function (section) {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            navLinks.forEach(function (link) {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + sectionId) {
                    link.classList.add('active');
                }
            });
        }
    });
}


// ==================
// MOBILE MENU
// ==================
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const allNavLinks = navLinks.querySelectorAll('.nav-link');

    // Toggle mobile menu
    hamburger.addEventListener('click', function () {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu when clicking a link
    allNavLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
        if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}


// ==================
// SCROLL REVEAL
// ==================
function initScrollReveal() {
    const revealElements = document.querySelectorAll('[data-reveal]');

    // Create Intersection Observer
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                // Add delay if data-delay attribute exists
                const delay = entry.target.getAttribute('data-delay') || 0;

                setTimeout(function () {
                    entry.target.classList.add('revealed');
                }, delay);

                // Unobserve after revealing
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe all reveal elements
    revealElements.forEach(function (el) {
        observer.observe(el);
    });
}


// ==================
// COUNTER ANIMATION
// ==================
function initCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number');

    // Create observer for counters
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.5
    });

    counters.forEach(function (counter) {
        observer.observe(counter);
    });
}

/**
 * Animate a counter from 0 to target value
 * @param {HTMLElement} element - Counter element
 */
function animateCounter(element) {
    const target   = parseInt(element.getAttribute('data-target'));
    const suffix   = element.getAttribute('data-suffix') !== null
                     ? element.getAttribute('data-suffix')
                     : (target >= 1000 ? 'K+' : (target < 100 ? '%' : '+'));
    const label    = element.getAttribute('data-label'); // optional final text override
    const duration = 2000;
    const startTime = performance.now();

    function updateCounter(currentTime) {
        const elapsed  = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut  = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.round(target * easeOut);

        if (progress >= 1 && label) {
            // Show final override label (e.g. "Real-time") at end of animation
            element.textContent = label;
        } else if (target >= 1000) {
            element.textContent = (currentValue / 1000).toFixed(currentValue >= target ? 0 : 1) + 'K+';
        } else {
            element.textContent = currentValue + suffix;
        }

        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }

    requestAnimationFrame(updateCounter);
}


// ==================
// SMOOTH SCROLL
// ==================
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');

            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                const navbarHeight = document.getElementById('navbar').offsetHeight;
                const targetPosition = targetElement.offsetTop - navbarHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}


// ==================
// BACK TO TOP
// ==================
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');

    // Show/hide button based on scroll position
    window.addEventListener('scroll', function () {
        if (window.scrollY > 500) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    // Scroll to top on click
    backToTopBtn.addEventListener('click', function () {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}


// ==================
// CONTACT FORM
// ==================
function initContactForm() {
    const form = document.getElementById('contactForm');

    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        // Get form data
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            subject: document.getElementById('subject').value.trim(),
            message: document.getElementById('message').value.trim()
        };

        // Validate form
        if (!validateForm(formData)) return;

        // Simulate form submission
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        // Show loading state
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;

        // Simulate API call delay
        setTimeout(function () {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

            // Reset form
            form.reset();

            // Show success toast
            showToast('Message sent successfully! We\'ll get back to you soon.');

            // Store in localStorage
            saveContactMessage(formData);
        }, 2000);
    });
}

/**
 * Validate form data
 * @param {Object} data - Form data object
 * @returns {boolean} - Whether form is valid
 */
function validateForm(data) {
    // Check empty fields
    if (!data.name || !data.email || !data.subject || !data.message) {
        showToast('Please fill in all fields.');
        return false;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        showToast('Please enter a valid email address.');
        return false;
    }

    // Validate minimum message length
    if (data.message.length < 10) {
        showToast('Message must be at least 10 characters.');
        return false;
    }

    return true;
}

/**
 * Save contact message to localStorage
 * @param {Object} data - Contact form data
 */
function saveContactMessage(data) {
    const messages = JSON.parse(localStorage.getItem('mindPulse_messages') || '[]');
    data.timestamp = new Date().toISOString();
    messages.push(data);
    localStorage.setItem('mindPulse_messages', JSON.stringify(messages));
}


// ==================
// TOAST NOTIFICATION
// ==================

/**
 * Show a toast notification
 * @param {string} message - Toast message text
 * @param {string} type - Toast type (success, error, info)
 */
function showToast(message, type) {
    type = type || 'success';
    var toast = document.getElementById('toast');
    var toastMessage = document.getElementById('toastMessage');
    var toastIcon = toast.querySelector('i');

    // Set message
    toastMessage.textContent = message;

    // Set icon based on type
    var iconClasses = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        info: 'fas fa-info-circle'
    };

    var iconColors = {
        success: '#10b981',
        error: '#ef4444',
        info: '#00d9ff'
    };

    toastIcon.className = iconClasses[type] || iconClasses.success;
    toastIcon.style.color = iconColors[type] || iconColors.success;

    // Show toast
    toast.classList.add('show');

    // Auto hide after 3 seconds
    setTimeout(function () {
        toast.classList.remove('show');
    }, 3000);
}


// ==================
// PREVIEW CHART
// ==================
function initPreviewChart() {
    var canvas = document.getElementById('previewChart');
    if (!canvas) return;

    var ctx = canvas.getContext('2d');

    // Create gradient
    var gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(0, 217, 255, 0.4)');
    gradient.addColorStop(1, 'rgba(0, 217, 255, 0.0)');

    // Chart configuration
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Stress Level',
                data: [65, 55, 70, 45, 60, 35, 42],
                borderColor: '#00d9ff',
                backgroundColor: gradient,
                borderWidth: 2.5,
                pointBackgroundColor: '#00d9ff',
                pointBorderColor: '#0a1128',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.5)',
                        font: {
                            size: 10
                        }
                    },
                    border: {
                        display: false
                    }
                },
                y: {
                    display: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.5)',
                        font: {
                            size: 10
                        }
                    },
                    border: {
                        display: false
                    },
                    min: 20,
                    max: 80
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
// TYPING EFFECT
// ==================
function initTypingEffect() {
    var badge = document.querySelector('.hero-badge span');
    if (!badge) return;

    var text = badge.textContent;
    badge.textContent = '';

    var charIndex = 0;

    function typeCharacter() {
        if (charIndex < text.length) {
            badge.textContent += text.charAt(charIndex);
            charIndex++;
            setTimeout(typeCharacter, 50);
        }
    }

    // Start typing after a delay
    setTimeout(typeCharacter, 2000);
}


// ==================
// PARALLAX ORBS
// ==================
function initParallaxOrbs() {
    var orbs = document.querySelectorAll('.gradient-orb');

    window.addEventListener('mousemove', function (e) {
        var mouseX = e.clientX / window.innerWidth;
        var mouseY = e.clientY / window.innerHeight;

        orbs.forEach(function (orb, index) {
            var speed = (index + 1) * 20;
            var x = (mouseX - 0.5) * speed;
            var y = (mouseY - 0.5) * speed;

            orb.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
        });
    });
}


// ==================
// UTILITY FUNCTIONS
// ==================

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Delay in milliseconds
 * @returns {Function} - Debounced function
 */
function debounce(func, wait) {
    var timeout;
    return function () {
        var context = this;
        var args = arguments;
        clearTimeout(timeout);
        timeout = setTimeout(function () {
            func.apply(context, args);
        }, wait);
    };
}

/**
 * Throttle function to limit function calls
 * @param {Function} func - Function to throttle
 * @param {number} limit - Minimum delay in ms
 * @returns {Function} - Throttled function
 */
function throttle(func, limit) {
    var inThrottle;
    return function () {
        var context = this;
        var args = arguments;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(function () {
                inThrottle = false;
            }, limit);
        }
    };
}

/**
 * Format a date to readable string
 * @param {Date} date - Date object
 * @returns {string} - Formatted date string
 */
function formatDate(date) {
    var options = {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

/**
 * Generate a random integer between min and max
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} - Random integer
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Get data from localStorage
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key not found
 * @returns {*} - Stored data or default value
 */
function getStorageData(key, defaultValue) {
    try {
        var data = localStorage.getItem(key);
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


// ==================
// EASTER EGG
// ==================
(function () {
    var konami = [];
    var konamiCode = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65];

    document.addEventListener('keydown', function (e) {
        konami.push(e.keyCode);
        if (konami.length > konamiCode.length) {
            konami.shift();
        }
        if (JSON.stringify(konami) === JSON.stringify(konamiCode)) {
            showToast('🎉 You found the secret! You are awesome!', 'info');
            document.body.style.animation = 'rainbow 2s';
        }
    });
})();

function openDemoModal() {
    const modal = document.getElementById('demoModal');
    modal.style.display = 'flex';
}

function closeDemoModal() {
    const modal = document.getElementById('demoModal');
    modal.style.display = 'none';
}