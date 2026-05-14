/**
 * MindFit Loop — Login Page JavaScript
 * ─────────────────────────────────────────────
 * Flow:
 *   1. Check localStorage → redirect if already logged in
 *   2. Splash Screen (2 s)
 *   3. Transition Screen (brand text reveal → 1.8 s)
 *   4. Login Screen
 *   5. On successful login → fade overlay → redirect index.html
 *
 * Auth simulation:
 *   Any valid-format email + password ≥ 6 chars → accepted.
 *   Extend the validate() function to hit a real API.
 */

'use strict';

/* ═══════════════════════════════════════════════════
   0. CONSTANTS & CONFIG
════════════════════════════════════════════════════ */
const CONFIG = {
  SPLASH_DURATION:     2000,   // ms before splash exits
  TRANSITION_DURATION: 2200,   // ms on the brand transition screen
  MIN_PW_LENGTH:       6,
  REDIRECT_URL:        'app.html',
  LS_KEY:              'mindfit_user',
};

let isSubmitting = false;

/* ═══════════════════════════════════════════════════
   1. PARTICLE BACKGROUND
════════════════════════════════════════════════════ */
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles;

  // Particle factory
  function makeParticle() {
    return {
      x:     Math.random() * W,
      y:     Math.random() * H,
      vx:    (Math.random() - 0.5) * 0.35,
      vy:    (Math.random() - 0.5) * 0.35,
      r:     Math.random() * 1.8 + 0.4,
      alpha: Math.random() * 0.5 + 0.1,
    };
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    const count = Math.floor((W * H) / 9000);
    particles = Array.from({ length: count }, makeParticle);
  }

  function drawConnections() {
    const maxDist = 130;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          // Alternate connections between cyan and blue for brand feel
          const alpha = (1 - dist / maxDist) * 0.10;
          const useCyan = (i + j) % 3 !== 0;
          ctx.beginPath();
          ctx.strokeStyle = useCyan
            ? `rgba(34,211,238,${alpha})`   /* brand cyan */
            : `rgba(59,130,246,${alpha})`;  /* brand blue */
          ctx.lineWidth = 0.7;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    // Draw connections first
    drawConnections();

    // Draw & move particles
    particles.forEach(p => {
      // Drift
      p.x += p.vx;
      p.y += p.vy;

      // Wrap around edges
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      // Draw dot — cycle through brand colors (cyan, blue, green)
      const colorPick = particles.indexOf(p) % 3;
      const dotColor = colorPick === 0
        ? `rgba(34,211,238,${p.alpha})`   /* cyan  */
        : colorPick === 1
        ? `rgba(59,130,246,${p.alpha})`   /* blue  */
        : `rgba(74,222,128,${p.alpha * 0.7})`; /* green */
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();
    });

    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();
  loop();
})();

/* ═══════════════════════════════════════════════════
   2. STAGE MANAGER
════════════════════════════════════════════════════ */
const Stage = (() => {
  const stages = {
    splash:     document.getElementById('splash-screen'),
    transition: document.getElementById('transition-screen'),
    login:      document.getElementById('login-screen'),
  };

  function show(id) {
    const el = stages[id];
    if (!el) return;
    el.classList.add('stage--active');
    el.removeAttribute('aria-hidden');
  }

  function hide(id) {
    const el = stages[id];
    if (!el) return;
    el.classList.remove('stage--active');
    el.setAttribute('aria-hidden', 'true');
  }

  return { show, hide };
})();

/* ═══════════════════════════════════════════════════
   3. FLOW CONTROLLER
════════════════════════════════════════════════════ */
function startFlow() {
  /* ── Check if user is already logged in ── */
  if (localStorage.getItem(CONFIG.LS_KEY)) {
    // Skip directly to app
    redirectToApp();
    return;
  }

  /* ── Step 1: Splash (already visible via CSS) ── */
  Stage.show('splash');

  setTimeout(() => {
    // Fade splash out
    Stage.hide('splash');

    /* ── Step 2: Transition screen ── */
    setTimeout(() => {
      Stage.show('transition');

      // Trigger text reveal animation
      const content = document.querySelector('.transition__content');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => { // double RAF to ensure repaint
          content.classList.add('reveal');
        });
      });

      setTimeout(() => {
        // Fade out transition
        Stage.hide('transition');

        /* ── Step 3: Login screen ── */
        setTimeout(() => {
          Stage.show('login');

          // Focus first field (accessibility)
          document.getElementById('email')?.focus();
        }, 600); // wait for transition fade-out
      }, CONFIG.TRANSITION_DURATION);
    }, 600); // gap after splash hides
  }, CONFIG.SPLASH_DURATION);
}

/* ═══════════════════════════════════════════════════
   4. FORM VALIDATION HELPERS
════════════════════════════════════════════════════ */
/** Returns true if the email looks valid */
function isValidEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

/**
 * Mark a field group as errored and display a message.
 * @param {string} groupId   - e.g. 'group-email'
 * @param {string} errorId   - e.g. 'email-error'
 * @param {string} message   - human-readable error text
 */
function setFieldError(groupId, errorId, message) {
  const group = document.getElementById(groupId);
  const span  = document.getElementById(errorId);
  if (!group || !span) return;
  group.classList.add('has-error');
  span.textContent = message;
}

function clearFieldError(groupId, errorId) {
  const group = document.getElementById(groupId);
  const span  = document.getElementById(errorId);
  if (!group || !span) return;
  group.classList.remove('has-error');
  span.textContent = '';
}

function clearAllErrors() {
  clearFieldError('group-email',    'email-error');
  clearFieldError('group-password', 'password-error');
  hideGeneralError();
}

/* ── General error banner ── */
function showGeneralError(msg) {
  const el = document.getElementById('general-error');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
}

function hideGeneralError() {
  const el = document.getElementById('general-error');
  if (!el) return;
  el.classList.remove('visible');
}

/* ═══════════════════════════════════════════════════
   5. SIMULATED BACKEND AUTH
════════════════════════════════════════════════════ */
/**
 * Simulates an async login request.
 * Replace the body with a real fetch() call when ready.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{success: boolean, error?: string}>}
 */
function simulateLogin(email, password) {
  return new Promise(resolve => {
    // Simulate network latency (800–1400 ms)
    const delay = 800 + Math.random() * 600;

    setTimeout(() => {
      // ── Simulated rule: any valid email + pw ≥ 6 chars succeeds ──
      // Swap this block with a real API call:
      // const res = await fetch('/api/login', { method:'POST', body: ... })
      if (isValidEmail(email) && password.length >= CONFIG.MIN_PW_LENGTH) {
        resolve({ success: true });
      } else {
        resolve({
          success: false,
          error: 'Invalid credentials. Please try again.',
        });
      }
    }, delay);
  });
}

/* ═══════════════════════════════════════════════════
   6. LOGIN BUTTON — LOADING STATE
════════════════════════════════════════════════════ */
function setLoading(isLoading) {
  const btn = document.getElementById('login-btn');
  if (!btn) return;
  if (isLoading) {
    btn.classList.add('btn--loading');
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
  } else {
    btn.classList.remove('btn--loading');
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
  }
}

/* ═══════════════════════════════════════════════════
   7. PAGE TRANSITION & REDIRECT
════════════════════════════════════════════════════ */
function redirectToApp() {
  const overlay = document.getElementById('page-overlay');
  if (overlay) {
    overlay.classList.add('page-overlay--fade-in');
    // Wait for fade, then navigate
    setTimeout(() => {
      window.location.href = CONFIG.REDIRECT_URL;
    }, 600);
  } else {
    window.location.href = CONFIG.REDIRECT_URL;
  }
}

/* ═══════════════════════════════════════════════════
   8. FORM SUBMIT HANDLER
════════════════════════════════════════════════════ */
document.getElementById('login-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  if (isSubmitting) return;

  clearAllErrors();

  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const remember = document.getElementById('remember').checked;

  /* ── Client-side validation ── */
  let hasError = false;

  if (!email) {
    setFieldError('group-email', 'email-error', 'Email is required.');
    hasError = true;
  } else if (!isValidEmail(email)) {
    setFieldError('group-email', 'email-error', 'Enter a valid email address.');
    hasError = true;
  }

  if (!password) {
    setFieldError('group-password', 'password-error', 'Password is required.');
    hasError = true;
  } else if (password.length < CONFIG.MIN_PW_LENGTH) {
    setFieldError('group-password', 'password-error',
      `Password must be at least ${CONFIG.MIN_PW_LENGTH} characters.`);
    hasError = true;
  }

  if (hasError) return;

  /* ── Call simulated backend ── */
  isSubmitting = true;
  setLoading(true);

  try {
    const result = await simulateLogin(email, password);

    if (result.success) {
      // Persist login state
      const userData = {
        email,
        loggedInAt: new Date().toISOString(),
        remember,
      };
      localStorage.setItem(CONFIG.LS_KEY, JSON.stringify(userData));

      // Navigate to app
      redirectToApp();
      return;
    }

    showGeneralError(result.error || 'Something went wrong. Please try again.');
  } catch (err) {
    showGeneralError('Unable to process login. Please try again.');
    console.error('Login error:', err);
  } finally {
    setLoading(false);
    isSubmitting = false;
  }
});

/* ═══════════════════════════════════════════════════
   9. GUEST LOGIN
════════════════════════════════════════════════════ */
document.getElementById('guest-btn').addEventListener('click', () => {
  const guestData = {
    email:      'guest@mindfit.local',
    guest:      true,
    loggedInAt: new Date().toISOString(),
  };
  localStorage.setItem(CONFIG.LS_KEY, JSON.stringify(guestData));
  redirectToApp();
});

/* ═══════════════════════════════════════════════════
   10. FORGOT PASSWORD (stub)
════════════════════════════════════════════════════ */
document.getElementById('forgot-btn').addEventListener('click', () => {
  // Replace with your modal / reset-password route
  const email = document.getElementById('email').value.trim();
  if (email && isValidEmail(email)) {
    showGeneralError(`Password reset link sent to ${email} (simulated).`);
    // Change error color temporarily to accent color for "success" feel
    const el = document.getElementById('general-error');
    if (el) {
      el.style.color        = 'var(--accent)';
      el.style.background   = 'rgba(99,219,180,0.08)';
      el.style.borderColor  = 'rgba(99,219,180,0.25)';
      setTimeout(() => {
        el.removeAttribute('style');
        hideGeneralError();
      }, 3500);
    }
  } else {
    setFieldError('group-email', 'email-error', 'Enter your email above to reset password.');
    document.getElementById('email').focus();
  }
});

/* ═══════════════════════════════════════════════════
   11. PASSWORD VISIBILITY TOGGLE
════════════════════════════════════════════════════ */
document.getElementById('toggle-password').addEventListener('click', () => {
  const input    = document.getElementById('password');
  const eyeOpen  = document.getElementById('eye-open');
  const eyeClosed = document.getElementById('eye-closed');
  const isHidden = input.type === 'password';

  input.type = isHidden ? 'text' : 'password';
  eyeOpen.style.display  = isHidden ? 'none'  : 'block';
  eyeClosed.style.display = isHidden ? 'block' : 'none';

  document.getElementById('toggle-password')
    .setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
});

/* ═══════════════════════════════════════════════════
   12. LIVE INLINE VALIDATION (on-blur)
════════════════════════════════════════════════════ */
document.getElementById('email').addEventListener('blur', function () {
  const val = this.value.trim();
  if (!val) {
    setFieldError('group-email', 'email-error', 'Email is required.');
  } else if (!isValidEmail(val)) {
    setFieldError('group-email', 'email-error', 'Enter a valid email address.');
  } else {
    clearFieldError('group-email', 'email-error');
  }
});

document.getElementById('password').addEventListener('blur', function () {
  const val = this.value;
  if (!val) {
    setFieldError('group-password', 'password-error', 'Password is required.');
  } else if (val.length < CONFIG.MIN_PW_LENGTH) {
    setFieldError('group-password', 'password-error',
      `Password must be at least ${CONFIG.MIN_PW_LENGTH} characters.`);
  } else {
    clearFieldError('group-password', 'password-error');
  }
});

// Clear error as user types (after it was shown)
['email', 'password'].forEach(id => {
  document.getElementById(id).addEventListener('input', function () {
    const groupId = id === 'email' ? 'group-email' : 'group-password';
    const errId   = id === 'email' ? 'email-error'  : 'password-error';
    clearFieldError(groupId, errId);
    hideGeneralError();
  });
});

/* ═══════════════════════════════════════════════════
   13. KICK OFF THE FLOW
════════════════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', startFlow);
