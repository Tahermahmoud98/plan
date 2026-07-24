/**
 * ================================================================
 *  PLAN APP — SECURITY MODULE  (security.js)
 *  Multi-layer client-side protection:
 *   1. Rate Limiting          – Brute-force / login flood guard
 *   2. Input Sanitizer        – XSS / HTML injection prevention
 *   3. Session Timeout        – Auto-logout on inactivity (60 min)
 *   4. Password Strength      – Enforce strong passwords
 *   5. Anti-Clickjacking      – Prevent iframe embedding
 *   6. Secure Storage Wrapper – Block storing sensitive data
 *   7. Console Warning        – Social engineering deterrent
 * ================================================================
 */
(function SecurityModule() {
    'use strict';

    // ── 1. RATE LIMITING ────────────────────────────────────────
    const RL = {
        MAX_ATTEMPTS  : 5,
        LOCKOUT_MS    : 15 * 60 * 1000,   // 15 minutes
        WINDOW_MS     : 10 * 60 * 1000,   // 10-minute attempt window
        STORAGE_KEY   : '_sec_rl'
    };

    const _rlGet = () => {
        try { return JSON.parse(sessionStorage.getItem(RL.STORAGE_KEY) || '{}'); }
        catch { return {}; }
    };
    const _rlSave = (d) => {
        try { sessionStorage.setItem(RL.STORAGE_KEY, JSON.stringify(d)); } catch {}
    };
    const _rlKey = (id) => btoa(String(id || 'anon')).replace(/[^a-z0-9]/gi, '').substring(0, 24);

    /**
     * Call BEFORE a login attempt.
     * @returns {{ allowed: boolean, message?: string }}
     */
    window.rlCheck = function(identifier) {
        const data = _rlGet();
        const key  = _rlKey(identifier);
        const now  = Date.now();
        const entry = data[key];

        if (!entry) return { allowed: true };

        // Still locked out?
        if (entry.lockedUntil && now < entry.lockedUntil) {
            const mins = Math.ceil((entry.lockedUntil - now) / 60000);
            return {
                allowed : false,
                message : `تم تعليق تسجيل الدخول لمدة ${mins} دقيقة بسبب محاولات متكررة. حاول لاحقاً.`
            };
        }

        // Reset if window expired
        if (now - (entry.firstAttempt || now) > RL.WINDOW_MS) {
            delete data[key];
            _rlSave(data);
        }

        return { allowed: true };
    };

    /** Call AFTER a FAILED login attempt. */
    window.rlFailed = function(identifier) {
        const data  = _rlGet();
        const key   = _rlKey(identifier);
        const now   = Date.now();

        if (!data[key]) data[key] = { attempts: 0, firstAttempt: now, lockedUntil: null };
        const entry = data[key];

        entry.attempts++;
        if (entry.attempts >= RL.MAX_ATTEMPTS) {
            entry.lockedUntil = now + RL.LOCKOUT_MS;
            entry.attempts    = 0;
            entry.firstAttempt = now;
        }

        data[key] = entry;
        _rlSave(data);

        const remaining = RL.MAX_ATTEMPTS - (entry.attempts % RL.MAX_ATTEMPTS);
        return remaining;   // returns how many attempts left
    };

    /** Call AFTER a SUCCESSFUL login (clear the counter). */
    window.rlSuccess = function(identifier) {
        const data = _rlGet();
        delete data[_rlKey(identifier)];
        _rlSave(data);
    };


    // ── 2. INPUT SANITIZER (XSS / HTML Injection) ──────────────
    /**
     * Escape HTML entities in a string.
     * Use this before setting .textContent is even safer —
     * but call sanitize() before storing to Firestore too.
     */
    window.sanitize = function(str) {
        if (typeof str !== 'string') return '';
        return str
            .replace(/&/g,  '&amp;')
            .replace(/</g,  '&lt;')
            .replace(/>/g,  '&gt;')
            .replace(/"/g,  '&quot;')
            .replace(/'/g,  '&#x27;')
            .replace(/`/g,  '&#x60;')
            .replace(/\//g, '&#x2F;')
            .trim()
            .substring(0, 500);       // hard length cap
    };

    /** Safely set element text (never use innerHTML with user data). */
    window.safeText = function(el, text) {
        if (el) el.textContent = String(text ?? '').substring(0, 500);
    };


    // ── 3. SESSION TIMEOUT (Auto-logout after 60 min idle) ─────
    const SESSION_IDLE_MS = 60 * 60 * 1000;   // 60 minutes
    let _sessionTimer = null;

    const _resetSession = () => {
        clearTimeout(_sessionTimer);
        _sessionTimer = setTimeout(async () => {
            if (typeof fbAuth !== 'undefined' && fbAuth.currentUser) {
                await fbAuth.signOut();
                // Show toast if available
                if (typeof showToast === 'function') {
                    showToast('تم تسجيل خروجك تلقائياً بسبب عدم النشاط.', 'info');
                } else {
                    alert('تم تسجيل خروجك تلقائياً بسبب عدم النشاط.');
                }
            }
        }, SESSION_IDLE_MS);
    };

    ['click', 'keydown', 'mousemove', 'touchstart', 'scroll', 'input']
        .forEach(ev => document.addEventListener(ev, _resetSession, { passive: true }));

    _resetSession();   // kick off timer on page load


    // ── 4. PASSWORD STRENGTH CHECKER ───────────────────────────
    /**
     * @returns {{ score: 0-5, level: 'weak'|'medium'|'strong', hint: string }}
     */
    window.checkPasswordStrength = function(pwd) {
        let score = 0;
        if (!pwd || pwd.length < 6) return { score: 0, level: 'weak', hint: 'کلیل دیواست لانی کم 6 پیت بی' };
        if (pwd.length >= 8)              score++;
        if (pwd.length >= 12)             score++;
        if (/[A-Z]/.test(pwd))            score++;
        if (/[0-9]/.test(pwd))            score++;
        if (/[^A-Za-z0-9]/.test(pwd))     score++;

        const level = score <= 1 ? 'weak' : score <= 3 ? 'medium' : 'strong';
        const hints  = { weak: 'کلیل نەبەس قووت', medium: 'کلیل باشە', strong: 'کلیل زۆر قووت ✓' };
        return { score, level, hint: hints[level] };
    };


    // ── 5. ANTI-CLICKJACKING ────────────────────────────────────
    if (window.self !== window.top) {
        // This page is inside an iframe — escape immediately
        try { window.top.location.replace(window.self.location.href); }
        catch { document.body.innerHTML = ''; }
    }


    // ── 6. SECURE STORAGE WRAPPER ──────────────────────────────
    // Prevents passwords / tokens from accidentally landing in localStorage
    const _BLOCKED_KEYS = ['password', 'passwd', 'token', 'secret', 'key', 'auth'];
    window.secStore = {
        set(key, value) {
            if (_BLOCKED_KEYS.some(b => String(key).toLowerCase().includes(b))) {
                console.warn('[SECURITY] Blocked storing sensitive key:', key);
                return false;
            }
            try { localStorage.setItem(key, value); return true; }
            catch { return false; }
        },
        get(key)    { try { return localStorage.getItem(key); }    catch { return null; } },
        remove(key) { try { localStorage.removeItem(key); }        catch {} }
    };


    // ── 7. SOCIAL-ENGINEERING / CONSOLE WARNING ─────────────────
    const _cw = [
        ['%c⛔  STOP! ', 'color:#ff3b30;font-size:52px;font-weight:900;'],
        ['%cهذه الأداة مخصصة للمطورين فقط.\nإذا طلب منك أحد نسخ ولصق أي كود هنا — فهذا اختراق لحسابك!',
         'color:#ff3b30;font-size:16px;font-weight:bold;'],
        ['%cThis is a browser feature intended for developers.\nIf someone told you to copy-paste something here, it is a scam.',
         'color:#ff9500;font-size:13px;'],
    ];
    _cw.forEach(([msg, style]) => console.log(msg, style));


    // ── 8. PREVENT PASSWORD FIELD COPY / AUTOCOMPLETE ──────────
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('input[type="password"]').forEach(el => {
            el.setAttribute('autocomplete', 'new-password');
            el.addEventListener('copy',  e => e.preventDefault());
            el.addEventListener('cut',   e => e.preventDefault());
            el.addEventListener('paste', e => {
                // Allow paste on confirm-password for usability; block on login
                if (el.id === 'login_password') e.preventDefault();
            });
        });
    });


    // Exposed version for debugging
    window.__secVersion = '2.0.0';
    Object.freeze(window.__secVersion);

})();
