/* ============================================================
   SkillVerse AI — Page Renderers and Event Handlers
   ============================================================ */
(function () {
    'use strict';

    window.SV = window.SV || {};
    window.SV.pages = window.SV.pages || {};

    var pages = window.SV.pages;
    var afterRender = {};

    // Local closure states for interactive pages
    var interviewState = {
        active: false,
        currentRound: 0,
        questions: [],
        answers: [],
        scores: [],
        feedback: ''
    };
    var activeRoadmapPhase = 'foundation';
    var roadmapChatHistory = [];

    window.SV.pages.scrollToSection = function (id) {
        var el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        } else {
            SV.navigate('landing');
            setTimeout(function () {
                var target = document.getElementById(id);
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            }, 150);
        }
    };

    /* ==========================================================
       1. LANDING PAGE
       ========================================================== */
    pages.landing = function () {
        var gamesHtml = '';
        var playableGames = (SV.data.games || []).slice(0, 4);
        var targetPage = SV.state.isLoggedIn ? 'dashboard' : 'auth';
        var ctaLabel = SV.state.isLoggedIn ? 'Go to Dashboard' : 'Start Your Journey';

        var authButtonsHtml = '';
        if (SV.state.isLoggedIn) {
            authButtonsHtml = 
                '<a class="landing-nav-link" onclick="SV.navigate(\'dashboard\')">Dashboard</a>' +
                '<button class="btn btn-secondary btn-sm" onclick="SV.logout()" style="background: rgba(239, 68, 68, 0.1); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.25);">Logout</button>';
        } else {
            authButtonsHtml = 
                '<button class="btn btn-primary btn-sm" onclick="SV.navigate(\'auth\')">Login</button>';
        }

        for (var i = 0; i < playableGames.length; i++) {
            var g = playableGames[i];
            gamesHtml += 
                '<div class="game-showcase-card" onclick="SV.navigate(\'' + targetPage + '\')">' +
                '  <div class="card-bg" style="background: ' + g.gradient + ';"></div>' +
                '  <div class="card-info">' +
                '    <div class="card-game-title">' + g.emoji + ' ' + g.name + '</div>' +
                '    <div class="card-game-tags">';
            for (var j = 0; j < Math.min(g.skills.length, 2); j++) {
                gamesHtml += '<span class="tag tag-purple">' + g.skills[j] + '</span>';
            }
            gamesHtml += 
                '    </div>' +
                '  </div>' +
                '</div>';
        }

        return '<div class="landing-page">' +
            '  <!-- Nav -->' +
            '  <nav class="landing-nav" id="landing-nav">' +
            '    <div class="sidebar-logo" onclick="window.SV.pages.scrollToSection(\'landing-nav\')">' +
            '      <span class="logo-icon">🎮</span>' +
            '      <span class="logo-text">SkillVerse<span class="logo-ai">AI</span></span>' +
            '    </div>' +
            '    <div class="landing-nav-links">' +
            '      <a class="landing-nav-link" onclick="window.SV.pages.scrollToSection(\'landing-nav\')">Home</a>' +
            '      <a class="landing-nav-link" onclick="window.SV.pages.scrollToSection(\'features\')">Features</a>' +
            '      <a class="landing-nav-link" onclick="window.SV.pages.scrollToSection(\'how-it-works\')">How It Works</a>' +
            '      ' + authButtonsHtml +
            '    </div>' +
            '  </nav>' +
            '  ' +
            '  <!-- Particles -->' +
            '  <div class="landing-particles" id="particles"></div>' +
            '  ' +
            '  <!-- Hero Section -->' +
            '  <section class="landing-hero" style="display: flex; align-items: center; justify-content: space-between; gap: 2rem; padding: 6rem 3rem 4rem; max-width: 1200px; margin: 0 auto; text-align: left;">' +
            '    <div class="hero-content" style="flex: 1; text-align: left;">' +
            '      <h1 class="hero-title" style="text-align: left; font-size: 3.8rem; line-height: 1.1; margin-bottom: 1rem;">' +
            '        PLAY.<br>' +
            '        DISCOVER.<br>' +
            '        LEARN.<br>' +
            '        <span class="highlight">GET VERIFIED.</span>' +
            '      </h1>' +
            '      <p class="hero-subtitle" style="text-align: left; margin: 0 0 2rem 0; font-size: 1.15rem; color: var(--text-secondary);">The AI-powered platform that turns gaming into career clarity. Play interactive scenarios, and AI analyzes your behaviors and choices to reveal your hidden potential.</p>' +
            '      <div class="hero-ctas" style="justify-content: flex-start; gap: 1rem; margin-bottom: 3rem; display: flex;">' +
            '        <button class="btn btn-primary btn-lg" onclick="SV.navigate(\'' + targetPage + '\')">' + ctaLabel + '</button>' +
            '        <button class="btn btn-secondary btn-lg" onclick="SV.toast(\'Demo video placeholder: Discovering Talent DNA\', \'info\')">Watch Demo ▶</button>' +
            '      </div>' +
            '    </div>' +
            '    <div class="hero-image" style="flex: 1; display: flex; justify-content: center; align-items: center;">' +
            '      <img src="images/spooky_mansion_hero.png" alt="Mansion of Hidden Talents" style="max-width: 90%; height: auto; border-radius: var(--radius-xl); box-shadow: var(--shadow-glow); border: 2px solid var(--accent-purple);">' +
            '    </div>' +
            '  </section>' +
            '  ' +
            '  <!-- Section 2: Active Simulations -->' +
            '  <section class="landing-cyber-section black-bg">' +
            '    <div class="cyber-stats-bar">' +
            '      <div class="cyber-stat">' +
            '        <div class="cyber-stat-val">10</div>' +
            '        <div class="cyber-stat-lbl">WORLDS</div>' +
            '      </div>' +
            '      <div class="cyber-stat-divider"></div>' +
            '      <div class="cyber-stat">' +
            '        <div class="cyber-stat-val">48</div>' +
            '        <div class="cyber-stat-lbl">TRAITS MAPPED</div>' +
            '      </div>' +
            '      <div class="cyber-stat-divider"></div>' +
            '      <div class="cyber-stat">' +
            '        <div class="cyber-stat-val">98.4</div>' +
            '        <div class="cyber-stat-lbl">INTEGRITY SCORE</div>' +
            '      </div>' +
            '      <div class="cyber-stat-divider"></div>' +
            '      <div class="cyber-stat">' +
            '        <div class="cyber-stat-val">1.2%</div>' +
            '        <div class="cyber-stat-lbl">AI DEPENDENCY</div>' +
            '      </div>' +
            '    </div>' +
            '    <div class="cyber-title-block">' +
            '      <h2 class="cyber-title">ACTIVE SIMULATIONS</h2>' +
            '      <div class="cyber-title-details">' +
            '        <span class="cyber-monotext cyan">CALIBRATION REQUIRED: 10 / 10 ENVIRONMENTS</span>' +
            '        <span class="cyber-monotext gray">+ SCROLL TO EXPLORE REALMS +</span>' +
            '      </div>' +
            '    </div>' +
            '    <div class="cyber-realms-row">' +
            '      <div class="cyber-realm-card" onclick="SV.navigate(\'' + targetPage + '\')">' +
            '        <span class="cyber-realm-tag">HORROR</span>' +
            '        <img src="images/horror_realm.png" alt="Horror Escape Mansion">' +
            '        <div class="cyber-realm-info">' +
            '          <h3>Horror Escape Mansion</h3>' +
            '          <p>Test crisis management, fear response, and logical decision speed under high stress.</p>' +
            '        </div>' +
            '      </div>' +
            '      <div class="cyber-realm-card" onclick="SV.navigate(\'' + targetPage + '\')">' +
            '        <span class="cyber-realm-tag">MYSTERY</span>' +
            '        <img src="images/mystery_realm.png" alt="Detective Mystery">' +
            '        <div class="cyber-realm-info">' +
            '          <h3>Detective Mystery</h3>' +
            '          <p>Analyze complex crime scenes, assess witness credibility, and perform threat vector checks.</p>' +
            '        </div>' +
            '      </div>' +
            '      <div class="cyber-realm-card" onclick="SV.navigate(\'' + targetPage + '\')">' +
            '        <span class="cyber-realm-tag">SIM</span>' +
            '        <img src="images/sim_realm.png" alt="Startup Simulator">' +
            '        <div class="cyber-realm-info">' +
            '          <h3>Startup Simulator</h3>' +
            '          <p>Manage capital allocation, product development pivots, team expansion, and financial runways.</p>' +
            '        </div>' +
            '      </div>' +
            '      <div class="cyber-realm-card" onclick="SV.navigate(\'' + targetPage + '\')">' +
            '        <span class="cyber-realm-tag">CREATIVE</span>' +
            '        <img src="images/creative_realm.png" alt="Creator Studio">' +
            '        <div class="cyber-realm-info">' +
            '          <h3>Creator Studio</h3>' +
            '          <p>Optimize digital channel distribution, audience hook retention, and branding aesthetics.</p>' +
            '        </div>' +
            '      </div>' +
            '    </div>' +
            '  </section>' +
            '  ' +
            '  <!-- Section 3: From Play to Paycheck -->' +
            '  <section id="how-it-works" class="landing-cyber-section black-bg border-top">' +
            '    <div class="cyber-title-block">' +
            '      <span class="cyber-monotext cyan">PROTOCOL</span>' +
            '      <h2 class="cyber-title">FROM PLAY TO PAYCHECK</h2>' +
            '    </div>' +
            '    <div class="cyber-phases-grid">' +
            '      <div class="cyber-phase-card">' +
            '        <div class="phase-num">I</div>' +
            '        <div class="phase-lbl">PHASE</div>' +
            '        <h3 class="phase-title">PLAY</h3>' +
            '        <p class="phase-desc">Enter cinematic game worlds. No quizzes.</p>' +
            '      </div>' +
            '      <div class="cyber-phase-card">' +
            '        <div class="phase-num">II</div>' +
            '        <div class="phase-lbl">PHASE</div>' +
            '        <h3 class="phase-title">ANALYZE</h3>' +
            '        <p class="phase-desc">AI reads decisions, pauses, pivots.</p>' +
            '      </div>' +
            '      <div class="cyber-phase-card">' +
            '        <div class="phase-num">III</div>' +
            '        <div class="phase-lbl">PHASE</div>' +
            '        <h3 class="phase-title">TALENT DNA</h3>' +
            '        <p class="phase-desc">A signature you didn\'t know you had.</p>' +
            '      </div>' +
            '      <div class="cyber-phase-card">' +
            '        <div class="phase-num">IV</div>' +
            '        <div class="phase-lbl">PHASE</div>' +
            '        <h3 class="phase-title">ROADMAP</h3>' +
            '        <p class="phase-desc">Skills, courses, projects — in order.</p>' +
            '      </div>' +
            '      <div class="cyber-phase-card">' +
            '        <div class="phase-num">V</div>' +
            '        <div class="phase-lbl">PHASE</div>' +
            '        <h3 class="phase-title">VERIFIED</h3>' +
            '        <p class="phase-desc">Skill Passport recruiters can scan.</p>' +
            '      </div>' +
            '    </div>' +
            '  </section>' +
            '  ' +
            '  <!-- Section 4: The Behavioral Intelligence Engine -->' +
            '  <section class="landing-cyber-section black-bg border-top split-layout">' +
            '    <div class="cyber-left-col">' +
            '      <span class="cyber-monotext cyan">PROPRIETARY SYSTEM</span>' +
            '      <h2 class="cyber-title">THE BEHAVIORAL<br>INTELLIGENCE ENGINE</h2>' +
            '      <p class="cyber-text">While you\'re playing, our engine analyzes micro-decisions, reaction times and risk-assessment patterns. This isn\'t a test. It\'s a digital mirror.</p>' +
            '      <ul class="cyber-bullet-list">' +
            '        <li><span class="bullet-line cyan"></span> ANTI-CHEAT BEHAVIORAL INTEGRITY</li>' +
            '        <li><span class="bullet-line purple"></span> TALENT DNA VECTOR MAPPING</li>' +
            '        <li><span class="bullet-line cyan"></span> REAL-TIME COGNITIVE TELEMETRY</li>' +
            '        <li><span class="bullet-line gray"></span> DYNAMIC FOLLOW-UP QUESTIONING</li>' +
            '      </ul>' +
            '    </div>' +
            '    <div class="cyber-right-col">' +
            '      <div class="dna-helix-wrap">' +
            '        <img src="images/dna_helix.png" alt="Behavioral DNA Helix">' +
            '      </div>' +
            '    </div>' +
            '  </section>' +
            '  ' +
            '  <!-- Section 5: Beyond The Games -->' +
            '  <section id="features" class="landing-cyber-section black-bg border-top">' +
            '    <div class="cyber-title-block">' +
            '      <span class="cyber-monotext cyan">MODULES</span>' +
            '      <h2 class="cyber-title">BEYOND THE GAMES</h2>' +
            '      <p class="cyber-text-small">Once your Talent DNA is mapped, SkillVerse becomes your career operating system.</p>' +
            '    </div>' +
            '    <div class="cyber-modules-grid">' +
            '      <div class="cyber-module-card">' +
            '        <div class="module-num">01</div>' +
            '        <h3 class="module-title">TALENT DNA REPORT</h3>' +
            '        <p class="module-desc">48-dimension cognitive profile generated from gameplay telemetry.</p>' +
            '        <span class="module-dot cyan"></span>' +
            '      </div>' +
            '      <div class="cyber-module-card">' +
            '        <div class="module-num">02</div>' +
            '        <h3 class="module-title">AI CAREER MENTOR</h3>' +
            '        <p class="module-desc">Always-on guide that remembers every choice you\'ve made in the verse.</p>' +
            '        <span class="module-dot cyan"></span>' +
            '      </div>' +
            '      <div class="cyber-module-card">' +
            '        <div class="module-num">03</div>' +
            '        <h3 class="module-title">VERIFIED SKILL PASSPORT</h3>' +
            '        <p class="module-desc">QR-verified credential employers can trust at a glance.</p>' +
            '        <span class="module-dot cyan"></span>' +
            '      </div>' +
            '      <div class="cyber-module-card">' +
            '        <div class="module-num">04</div>' +
            '        <h3 class="module-title">PERSONALIZED ROADMAP</h3>' +
            '        <p class="module-desc">Beginner → Professional pathway tuned to your strengths and gaps.</p>' +
            '        <span class="module-dot cyan"></span>' +
            '      </div>' +
            '      <div class="cyber-module-card">' +
            '        <div class="module-num">05</div>' +
            '        <h3 class="module-title">MOCK INTERVIEW SIM</h3>' +
            '        <p class="module-desc">HR, technical, and pitch rounds with real-time confidence scoring.</p>' +
            '        <span class="module-dot cyan"></span>' +
            '      </div>' +
            '      <div class="cyber-module-card">' +
            '        <div class="module-num">06</div>' +
            '        <h3 class="module-title">FREELANCE & JOBS HUB</h3>' +
            '        <p class="module-desc">Curated gigs and roles matched to your verified profile, not your resume.</p>' +
            '        <span class="module-dot cyan"></span>' +
            '      </div>' +
            '    </div>' +
            '  </section>' +
            '  ' +
            '  <!-- Footer Section -->' +
            '  <footer class="landing-cyber-footer black-bg">' +
            '    <div class="footer-top-row">' +
            '      <div class="footer-brand-col">' +
            '        <h2 class="footer-logo">SKILLVERSE</h2>' +
            '        <p class="footer-tagline">THE FUTURE OF RECRUITMENT ISN\'T A RESUME. IT\'S A REPLAY.</p>' +
            '      </div>' +
            '      <div class="footer-links-cols">' +
            '        <div class="footer-col">' +
            '          <h3>NETWORK</h3>' +
            '          <ul>' +
            '            <li><a onclick="SV.navigate(SV.state.isLoggedIn ? \'dashboard\' : \'auth\')">LAUNCHER</a></li>' +
            '            <li><a onclick="SV.navigate(SV.state.isLoggedIn ? \'community\' : \'auth\')">RANKINGS</a></li>' +
            '            <li><a onclick="SV.navigate(SV.state.isLoggedIn ? \'talent-dna\' : \'auth\')">INTELLIGENCE</a></li>' +
            '          </ul>' +
            '        </div>' +
            '        <div class="footer-col">' +
            '          <h3>COMPANY</h3>' +
            '          <ul>' +
            '            <li><a onclick="SV.toast(\'Ethics policy: Secure sandboxing & user privacy compliance.\', \'info\')">ETHICS</a></li>' +
            '            <li><a onclick="SV.toast(\'Privacy statement: All assessment behaviors are encrypted locally.\', \'info\')">PRIVACY</a></li>' +
            '            <li><a onclick="SV.navigate(SV.state.isLoggedIn ? \'chatbot\' : \'auth\')">SUPPORT</a></li>' +
            '          </ul>' +
            '        </div>' +
            '        <div class="footer-col">' +
            '          <h3>BUILD</h3>' +
            '          <ul>' +
            '            <li><a onclick="SV.toast(\'Changelog v1.4: Real-time dynamic admin sync enabled.\', \'info\')">CHANGELOG</a></li>' +
            '            <li><a onclick="SV.toast(\'System Status: All systems operational.\', \'success\')">STATUS</a></li>' +
            '            <li><a onclick="SV.toast(\'Press Kit: Mapped careers, simulation assets and media packages.\', \'info\')">PRESS KIT</a></li>' +
            '          </ul>' +
            '        </div>' +
            '      </div>' +
            '    </div>' +
            '    <div class="footer-bottom-row">' +
            '      <span class="footer-copyright">© 2026 SKILLVERSE AI / SV-9-INTELLIGENCE</span>' +
            '      <span class="footer-status">SYSTEM STATUS: <span class="status-green">OPTIMAL</span></span>' +
            '    </div>' +
            '  </footer>' +
            '</div>';
    };

    afterRender.landing = function () {
        // Particles generation
        var particlesContainer = document.getElementById('particles');
        if (particlesContainer) {
            particlesContainer.innerHTML = '';
            for (var i = 0; i < 30; i++) {
                var p = document.createElement('div');
                p.className = 'particle';
                p.style.left = Math.random() * 100 + '%';
                p.style.bottom = Math.random() * 20 + '%';
                var size = Math.random() * 5 + 2;
                p.style.width = size + 'px';
                p.style.height = size + 'px';
                p.style.animationDuration = (Math.random() * 12 + 6) + 's';
                p.style.animationDelay = (Math.random() * 5) + 's';
                particlesContainer.appendChild(p);
            }
        }
    };

    /* ==========================================================
       2. AUTHENTICATION PAGE
       ========================================================== */
    pages.auth = function () {
        return '<div class="auth-page">' +
            '  <div class="auth-card">' +
            '    <div style="font-size: 2.5rem; text-align: center; margin-bottom: 1rem;">👾</div>' +
            '    <h2 style="text-align: center; font-family: var(--font-display); font-weight: 800; font-size: 1.8rem;" class="mb-2">SkillVerse <span class="highlight">AI</span></h2>' +
            '    <div class="auth-tabs">' +
            '      <button class="auth-tab active" id="tab-login" onclick="window.SV.pages.toggleAuthTab(\'login\')">Login</button>' +
            '      <button class="auth-tab" id="tab-signup" onclick="window.SV.pages.toggleAuthTab(\'signup\')">Sign Up</button>' +
            '    </div>' +
            '    ' +
            '    <form id="auth-form" onsubmit="return false;">' +
            '      <div class="form-group hidden" id="group-name">' +
            '        <label class="form-label" for="auth-name">✉ Name</label>' +
            '        <input type="text" class="form-input" id="auth-name" placeholder="John Doe">' +
            '      </div>' +
            '      ' +
            '      <div class="form-group">' +
            '        <label class="form-label" for="auth-email">👤 Email or Phone</label>' +
            '        <input type="email" class="form-input" id="auth-email" value="alex@skillverse.ai" placeholder="you@example.com" required>' +
            '      </div>' +
            '      ' +
            '      <div class="form-group">' +
            '        <label class="form-label" for="auth-password">🔒 Password</label>' +
            '        <input type="password" class="form-input" id="auth-password" value="password" placeholder="••••••••" required>' +
            '      </div>' +
            '      ' +
            '      <div class="flex-between mb-2" id="forgot-link-wrap">' +
            '        <span></span>' +
            '        <a class="text-small" style="color: var(--accent-purple); cursor: pointer;" onclick="SV.toast(\'Password reset email sent (Simulation)\', \'success\')">Forgot Password?</a>' +
            '      </div>' +
            '      ' +
            '      <button class="btn btn-primary btn-block mt-2" type="submit" id="auth-submit-btn">Login</button>' +
            '      <button class="btn btn-secondary btn-block mt-2" type="button" id="demo-login-btn" style="background: rgba(139, 92, 246, 0.15); color: #c084fc; border: 1px solid rgba(139, 92, 246, 0.3);">Demo Login (One-Click)</button>' +
            '    </form>' +
            '    ' +
            '    <div class="auth-divider">or continue with</div>' +
            '    ' +
            '    <div class="social-logins">' +
            '      <button class="social-btn" onclick="window.SV.pages.socialLogin(\'Google\')">🔵</button>' +
            '      <button class="social-btn" onclick="window.SV.pages.socialLogin(\'GitHub\')">⚫</button>' +
            '      <button class="social-btn" onclick="window.SV.pages.socialLogin(\'LinkedIn\')">🔵</button>' +
            '      <button class="social-btn" onclick="window.SV.pages.socialLogin(\'Apple\')">🍏</button>' +
            '    </div>' +
            '    <div style="text-align: center; margin-top: 1.5rem; font-size: 0.85rem;" class="text-secondary">' +
            '      Don\'t have an account? <a onclick="window.SV.pages.toggleAuthTab(\'signup\')" style="color: var(--accent-purple); cursor: pointer;">Sign Up</a>' +
            '    </div>' +
            '  </div>' +
            '</div>';
    };

    window.SV.pages.toggleAuthTab = function (type) {
        var tabLogin = document.getElementById('tab-login');
        var tabSignup = document.getElementById('tab-signup');
        var groupName = document.getElementById('group-name');
        var btn = document.getElementById('auth-submit-btn');

        if (type === 'login') {
            tabLogin.classList.add('active');
            tabSignup.classList.remove('active');
            groupName.classList.add('hidden');
            btn.textContent = 'Login';
        } else {
            tabLogin.classList.remove('active');
            tabSignup.classList.add('active');
            groupName.classList.remove('hidden');
            btn.textContent = 'Create Account';
        }
    };

    window.SV.pages.socialLogin = function (provider) {
        SV.login('Alex Johnson', 'alex@skillverse.ai');
        SV.navigate('dashboard');
        SV.toast('Logged in successfully via ' + provider + ' (Demo Account)!', 'success');
    };

    afterRender.auth = function () {
        var form = document.getElementById('auth-form');
        if (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var nameVal = document.getElementById('auth-name').value || 'Alex Johnson';
                var emailVal = document.getElementById('auth-email').value;
                var isSignup = document.getElementById('tab-signup').classList.contains('active');

                if (emailVal) {
                    SV.login(nameVal, emailVal);
                    if (isSignup) {
                        SV.navigate('onboarding');
                    } else {
                        if (emailVal === 'alex@skillverse.ai' || SV.state.onboardingComplete) {
                            SV.navigate('dashboard');
                        } else {
                            SV.navigate('onboarding');
                        }
                    }
                    SV.toast('Logged in successfully!', 'success');
                }
            });
        }

        var demoBtn = document.getElementById('demo-login-btn');
        if (demoBtn) {
            demoBtn.addEventListener('click', function() {
                SV.login('Alex Johnson', 'alex@skillverse.ai');
                SV.navigate('dashboard');
                SV.toast('Welcome! Logged in with Demo Account.', 'success');
            });
        }
    };

    /* ==========================================================
       3. ONBOARDING PAGE (Unified Single Screen - Mockup 3)
       ========================================================== */
    var onboardingClosure = {
        step: 1,
        name: '',
        age: '',
        country: '',
        role: '',
        education: 'Select your education',
        interests: [],
        careerGoals: '',
        skills: []
    };

    pages.onboarding = function () {
        var step = onboardingClosure.step || 1;
        var progressPct = (step / 4) * 100;
        
        var contentHtml = '';
        if (step === 1) {
            contentHtml = 
                '<div class="onboarding-step">' +
                '  <h3 class="onboarding-title mb-2">Tell us about yourself 👤</h3>' +
                '  <p class="onboarding-subtitle mb-3" style="color: var(--text-secondary)">Let\'s get to know you to customize your experience.</p>' +
                '  ' +
                '  <div class="form-group">' +
                '    <label class="form-label" for="onboard-name">Full Name</label>' +
                '    <input type="text" class="form-input" id="onboard-name" placeholder="John Doe" value="' + onboardingClosure.name + '" oninput="window.SV.pages.onboardUpdateField(\'name\', this.value)">' +
                '  </div>' +
                '  ' +
                '  <div class="form-group">' +
                '    <label class="form-label" for="onboard-age">Age</label>' +
                '    <input type="number" class="form-input" id="onboard-age" placeholder="21" value="' + onboardingClosure.age + '" oninput="window.SV.pages.onboardUpdateField(\'age\', this.value)">' +
                '  </div>' +
                '  ' +
                '  <div class="form-group">' +
                '    <label class="form-label" for="onboard-country">Country</label>' +
                '    <input type="text" class="form-input" id="onboard-country" placeholder="India" value="' + onboardingClosure.country + '" oninput="window.SV.pages.onboardUpdateField(\'country\', this.value)">' +
                '  </div>' +
                '</div>';
        } else if (step === 2) {
            var roles = ['Student', 'Professional', 'Career Switcher'];
            var rolesHtml = '';
            for (var i = 0; i < roles.length; i++) {
                var selectedClass = onboardingClosure.role === roles[i] ? 'selected' : '';
                rolesHtml += 
                    '<div class="role-card ' + selectedClass + '" onclick="window.SV.pages.onboardSetRole(\'' + roles[i] + '\')">' +
                    '  <div class="role-icon">' + (roles[i] === 'Student' ? '🎓' : roles[i] === 'Professional' ? '💼' : '🔄') + '</div>' +
                    '  <div style="font-weight:600;">' + roles[i] + '</div>' +
                    '</div>';
            }
            contentHtml = 
                '<div class="onboarding-step">' +
                '  <h3 class="onboarding-title mb-2">Academic & Professional Background 🎓</h3>' +
                '  <p class="onboarding-subtitle mb-3" style="color: var(--text-secondary)">Your current status helps us align learning levels.</p>' +
                '  ' +
                '  <div class="mb-3">' +
                '    <label class="form-label">Current Status</label>' +
                '    <div class="role-grid" style="margin-top: 0.5rem;">' + rolesHtml + '</div>' +
                '  </div>' +
                '  ' +
                '  <div class="form-group">' +
                '    <label class="form-label" for="onboard-edu">Education Level</label>' +
                '    <select class="form-input" id="onboard-edu" onchange="window.SV.pages.onboardSetEducation(this.value)">' +
                '      <option disabled ' + (onboardingClosure.education === 'Select your education' ? 'selected' : '') + '>Select your education</option>' +
                '      <option value="High School"' + (onboardingClosure.education === 'High School' ? ' selected' : '') + '>High School</option>' +
                '      <option value="Undergraduate"' + (onboardingClosure.education === 'Undergraduate' ? ' selected' : '') + '>Undergraduate</option>' +
                '      <option value="Postgraduate"' + (onboardingClosure.education === 'Postgraduate' ? ' selected' : '') + '>Postgraduate</option>' +
                '      <option value="Self-taught"' + (onboardingClosure.education === 'Self-taught' ? ' selected' : '') + '>Self-taught</option>' +
                '    </select>' +
                '  </div>' +
                '</div>';
        } else if (step === 3) {
            var interests = [
                { name: 'Technology', emoji: '💻' },
                { name: 'Design', emoji: '🎨' },
                { name: 'Business', emoji: '📊' },
                { name: 'Content Creation', emoji: '🎬' },
                { name: 'Marketing', emoji: '📢' },
                { name: 'Writing', emoji: '✍️' },
                { name: 'Product Management', emoji: '📋' },
                { name: 'Other', emoji: '⚙️' }
            ];
            var interestsHtml = '';
            for (var i = 0; i < interests.length; i++) {
                var item = interests[i];
                var isSelected = onboardingClosure.interests.indexOf(item.name) !== -1;
                var selectedClass = isSelected ? 'selected' : '';
                interestsHtml += 
                    '<div class="role-card ' + selectedClass + '" style="padding: 1rem;" onclick="window.SV.pages.onboardToggleInterest(\'' + item.name + '\')">' +
                    '  <div style="font-size: 1.5rem;">' + item.emoji + '</div>' +
                    '  <div style="font-size: 0.85rem; font-weight: 600; margin-top: 5px;">' + item.name + '</div>' +
                    '</div>';
            }
            contentHtml = 
                '<div class="onboarding-step">' +
                '  <h3 class="onboarding-title mb-2">Interests & Career Goals 🎯</h3>' +
                '  <p class="onboarding-subtitle mb-3" style="color: var(--text-secondary)">Tell us what drives you.</p>' +
                '  ' +
                '  <div class="mb-3">' +
                '    <label class="form-label">Interests (Select multiple)</label>' +
                '    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; margin-top: 0.5rem;">' + interestsHtml + '</div>' +
                '  </div>' +
                '  ' +
                '  <div class="form-group">' +
                '    <label class="form-label" for="onboard-goals">What are your Career Goals?</label>' +
                '    <textarea class="form-input form-textarea" id="onboard-goals" placeholder="e.g. I want to build a startup in the AI space, or become a freelance designer traveling the world..." oninput="window.SV.pages.onboardUpdateField(\'careerGoals\', this.value)">' + onboardingClosure.careerGoals + '</textarea>' +
                '  </div>' +
                '</div>';
        } else if (step === 4) {
            var preSkills = ['Figma', 'JavaScript', 'Python', 'Marketing', 'UI/UX', 'Product Management', 'Data Analysis', 'Finance', 'Leadership', 'Sales'];
            var skillsHtml = '';
            for (var i = 0; i < preSkills.length; i++) {
                var isSelected = onboardingClosure.skills.indexOf(preSkills[i]) !== -1;
                var selectedClass = isSelected ? 'selected' : '';
                skillsHtml += '<button class="tag tag-selectable ' + selectedClass + '" onclick="window.SV.pages.onboardToggleSkill(\'' + preSkills[i] + '\')">' + preSkills[i] + '</button>';
            }
            
            var customSkillsHtml = '';
            onboardingClosure.skills.forEach(function (s) {
                if (preSkills.indexOf(s) === -1) {
                    customSkillsHtml += '<span class="tag tag-purple">' + s + ' <span style="cursor:pointer; margin-left:4px;" onclick="window.SV.pages.onboardToggleSkill(\'' + s + '\')">×</span></span>';
                }
            });

            contentHtml = 
                '<div class="onboarding-step">' +
                '  <h3 class="onboarding-title mb-2">Select Your Skills 🛠️</h3>' +
                '  <p class="onboarding-subtitle mb-3" style="color: var(--text-secondary)">Select your existing skill set. You can also add custom skills.</p>' +
                '  ' +
                '  <div class="mb-3">' +
                '    <label class="form-label">Core Skills</label>' +
                '    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem;">' + skillsHtml + '</div>' +
                '  </div>' +
                '  ' +
                '  <div class="form-group">' +
                '    <label class="form-label" for="onboard-custom-skill">Add Custom Skill</label>' +
                '    <div style="display: flex; gap: 0.5rem;">' +
                '      <input type="text" class="form-input" id="onboard-custom-skill" placeholder="e.g. React, Negotiation" onkeypress="window.SV.pages.onboardCustomSkillPress(event)">' +
                '      <button class="btn btn-secondary" onclick="window.SV.pages.onboardAddCustomSkill()">Add</button>' +
                '    </div>' +
                '  </div>' +
                '  ' +
                '  ' + (customSkillsHtml ? '<div class="mb-3"><label class="form-label">Custom Skills Added</label><div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-top:0.5rem;">' + customSkillsHtml + '</div></div>' : '') +
                '</div>';
        }

        var backBtn = step > 1 ? '<button class="btn btn-secondary" onclick="window.SV.pages.onboardPrevStep()">Back</button>' : '<span></span>';
        var nextBtn = step < 4 
            ? '<button class="btn btn-primary" onclick="window.SV.pages.onboardNextStep()">Next</button>'
            : '<button class="btn btn-primary" onclick="window.SV.pages.onboardComplete()">Complete Journey</button>';

        return '<div class="onboarding-page">' +
            '  <div class="onboarding-card" style="max-width: 650px; width: 100%;">' +
            '    <!-- Progress Bar -->' +
            '    <div style="height: 4px; background: var(--bg-elevated); border-radius: 2px; margin-bottom: 2rem; overflow: hidden;">' +
            '      <div style="width: ' + progressPct + '%; height: 100%; background: var(--accent-purple); transition: width 0.3s;"></div>' +
            '    </div>' +
            '    ' +
            '    ' + contentHtml +
            '    ' +
            '    <div class="flex-between mt-3" style="align-items: center;">' +
            '      ' + backBtn +
            '      ' + nextBtn +
            '      <span style="font-size: 0.85rem; color: var(--text-muted);">Step ' + step + ' of 4</span>' +
            '    </div>' +
            '  </div>' +
            '</div>';
    };

    window.SV.pages.onboardUpdateField = function (field, value) {
        onboardingClosure[field] = value;
    };

    window.SV.pages.onboardSetRole = function (role) {
        onboardingClosure.role = role;
        SV.render();
    };

    window.SV.pages.onboardSetEducation = function (edu) {
        onboardingClosure.education = edu;
    };

    window.SV.pages.onboardToggleInterest = function (interest) {
        var idx = onboardingClosure.interests.indexOf(interest);
        if (idx === -1) {
            onboardingClosure.interests.push(interest);
        } else {
            onboardingClosure.interests.splice(idx, 1);
        }
        SV.render();
    };

    window.SV.pages.onboardToggleSkill = function (skill) {
        var idx = onboardingClosure.skills.indexOf(skill);
        if (idx === -1) {
            onboardingClosure.skills.push(skill);
        } else {
            onboardingClosure.skills.splice(idx, 1);
        }
        SV.render();
    };

    window.SV.pages.onboardCustomSkillPress = function (event) {
        if (event.key === 'Enter') {
            window.SV.pages.onboardAddCustomSkill();
        }
    };

    window.SV.pages.onboardAddCustomSkill = function () {
        var input = document.getElementById('onboard-custom-skill');
        if (input && input.value.trim() !== '') {
            var val = input.value.trim();
            if (onboardingClosure.skills.indexOf(val) === -1) {
                onboardingClosure.skills.push(val);
            }
            input.value = '';
            SV.render();
        }
    };

    window.SV.pages.onboardNextStep = function () {
        var step = onboardingClosure.step;
        if (step === 1) {
            if (!onboardingClosure.name.trim()) { SV.toast('Please enter your name', 'warning'); return; }
            if (!onboardingClosure.age.trim()) { SV.toast('Please enter your age', 'warning'); return; }
            if (!onboardingClosure.country.trim()) { SV.toast('Please enter your country', 'warning'); return; }
        } else if (step === 2) {
            if (!onboardingClosure.role) { SV.toast('Please select your current status role', 'warning'); return; }
            if (onboardingClosure.education === 'Select your education') { SV.toast('Please select your education level', 'warning'); return; }
        } else if (step === 3) {
            if (onboardingClosure.interests.length === 0) { SV.toast('Please select at least one interest', 'warning'); return; }
        }
        onboardingClosure.step++;
        SV.render();
    };

    window.SV.pages.onboardPrevStep = function () {
        if (onboardingClosure.step > 1) {
            onboardingClosure.step--;
            SV.render();
        }
    };

    window.SV.pages.onboardComplete = function () {
        if (onboardingClosure.skills.length === 0) {
            SV.toast('Please select or add at least one skill', 'warning');
            return;
        }

        SV.state.onboardingComplete = true;
        SV.state.onboardingData = {
            name: onboardingClosure.name,
            age: onboardingClosure.age,
            country: onboardingClosure.country,
            role: onboardingClosure.role,
            education: onboardingClosure.education,
            interests: onboardingClosure.interests,
            careerGoals: onboardingClosure.careerGoals,
            skills: onboardingClosure.skills
        };
        // Update user details in state
        SV.state.user = {
            name: onboardingClosure.name,
            email: SV.state.user ? SV.state.user.email : 'alex@skillverse.ai',
            joinedAt: new Date().toISOString()
        };
        SV.saveState();
        SV.navigate('dashboard');
        SV.toast('Welcome to SkillVerse AI! Journey personalized.', 'success');
    };

    afterRender.onboarding = function () {};

    /* ==========================================================
       4. DASHBOARD PAGE (Netflix-style Mockup 4 Layout)
       ========================================================== */
    pages.dashboard = function () {
        var u = SV.state.user || { name: 'Alex' };
        var games = SV.data.games || [];
        var progress = SV.state.gameProgress || {};

        if (!games || games.length === 0) {
            return '<div class="page-error">' +
                '<h1>⚠️ Diagnostic Error</h1>' +
                '<p>Games data not found in SV.data.</p>' +
                '<p>SV.data keys: ' + JSON.stringify(Object.keys(SV.data || {})) + '</p>' +
                '<p>SV keys: ' + JSON.stringify(Object.keys(SV || {})) + '</p>' +
                '</div>';
        }

        var featuredGame = games.find(function (g) { return g.id === 'mansion'; }) || games[0];
        if (!featuredGame) {
            return '<div class="page-error">' +
                '<h1>⚠️ Diagnostic Error</h1>' +
                '<p>Featured game not found. games.length = ' + games.length + '</p>' +
                '</div>';
        }

        var mansionProg = progress[featuredGame.id] || { currentStage: 0, completed: false };
        var mansionPercent = Math.round((mansionProg.currentStage / featuredGame.stages) * 100);

        var played = SV.getGamesPlayed();
        var overallScore = SV.getTotalSkillScore();
        var careerMatchesCount = (SV.ai.matchCareers() || []).length;

        var readinessPercent = played === 0 ? 0 : Math.min(100, Math.round(72 * (played / 4)));
        var readinessStatus = readinessPercent === 0 ? 'Not Started' : readinessPercent >= 70 ? 'Good' : 'Needs Work';
        var readinessColor = readinessPercent === 0 ? 'var(--text-muted)' : readinessPercent >= 70 ? 'var(--accent-emerald)' : 'var(--accent-amber)';

        var talentDNAScoreText = played === 0 ? 'Locked' : '🧬 ' + overallScore + '%';
        var careerMatchesText = played === 0 ? 'Locked' : '🎯 ' + careerMatchesCount + ' Paths';
        
        // Calculate dynamic phase based on completed games
        var completedCount = 0;
        for (var k in progress) {
            if (progress[k] && progress[k].completed) completedCount++;
        }
        var learningPhase = completedCount >= 4 ? 3 : completedCount >= 2 ? 2 : 1;
        var learningProgressText = played === 0 ? 'Locked' : '📈 Phase ' + learningPhase;

        var integrityStatus = SV.state.integrityStatus || 'Verified';
        var integrityBadge = '';
        if (integrityStatus === 'Verified' || integrityStatus === 'Verified Thinker') {
            integrityBadge = '<span class="tag tag-emerald" style="margin-left: 0.5rem; vertical-align: middle;" title="Your assessments have been verified as authentic human actions.">🛡️ Human Verified</span>';
        } else if (integrityStatus === 'Needs Review') {
            integrityBadge = '<span class="tag tag-amber" style="margin-left: 0.5rem; vertical-align: middle;" title="Some actions flagged as suspicious. A manual review may be required.">⚠️ Needs Review</span>';
        } else if (integrityStatus === 'Flagged') {
            integrityBadge = '<span class="tag tag-red" style="margin-left: 0.5rem; vertical-align: middle;" title="High volume of assessment violations detected. Action required.">🚫 Integrity Flagged</span>';
        }

        var cooldownsHtml = '';
        var history = SV.state.integrityHistory || {};
        for (var gid in history) {
            var h = history[gid];
            if (h && h.cooldownUntil && Date.now() < h.cooldownUntil) {
                var remaining = h.cooldownUntil - Date.now();
                var hours = Math.floor(remaining / 3600000);
                var mins = Math.floor((remaining % 3600000) / 60000);
                var gmeta = SV.games.getGameMeta(gid) || { title: gid };
                cooldownsHtml += '<div class="card" style="border-color: var(--accent-red); background: rgba(239, 68, 68, 0.05); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1rem; display: flex; align-items: center; justify-content: space-between;">' +
                    '  <div style="display: flex; align-items: center; gap: 0.75rem;">' +
                    '    <span style="font-size: 1.5rem;">⚠️</span>' +
                    '    <div style="text-align: left;">' +
                    '      <div style="font-weight: 700; color: var(--accent-red);">' + gmeta.title + ' Disqualified</div>' +
                    '      <div style="font-size: 0.8rem; color: var(--text-secondary);">Retake cooldown active due to integrity warnings.</div>' +
                    '    </div>' +
                    '  </div>' +
                    '  <div style="font-family: var(--font-mono); font-weight: 700; color: var(--accent-amber);">' + hours + 'h ' + mins + 'm left</div>' +
                    '</div>';
            }
        }

        return '<div class="dashboard-page" style="display: flex; gap: 2rem; align-items: stretch; padding: 1.5rem;">' +
            '  ' +
            '  <!-- Left Column (Dashboard Activities) -->' +
            '  <div style="flex: 2; display: flex; flex-direction: column; gap: 2rem;">' +
            '    <div class="dashboard-header" style="margin-bottom: 0;">' +
            '      <div class="welcome-text">' +
            '        <h1>Welcome back, <span class="text-gradient">' + u.name + '</span>' + integrityBadge + '</h1>' +
            '        <p>Let\'s continue your journey</p>' +
            '      </div>' +
            '    </div>' +
            '    ' + cooldownsHtml +
            '    ' +
            '    <!-- Stats Bar -->' +
            '    <div class="stats-bar" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; width: 100%;">' +
            '      <div class="stat-card" onclick="SV.navigate(\'talent-dna\')" style="cursor: pointer;">' +
            '        <div class="stat-value" style="color: var(--accent-purple);">' + talentDNAScoreText + '</div>' +
            '        <div class="stat-label">Talent DNA Score</div>' +
            '      </div>' +
            '      <div class="stat-card" onclick="SV.navigate(\'careers\')" style="cursor: pointer;">' +
            '        <div class="stat-value" style="color: var(--accent-pink);">' + careerMatchesText + '</div>' +
            '        <div class="stat-label">Career Matches</div>' +
            '      </div>' +
            '      <div class="stat-card" onclick="SV.navigate(\'roadmap\')" style="cursor: pointer;">' +
            '        <div class="stat-value" style="color: var(--accent-cyan);">' + learningProgressText + '</div>' +
            '        <div class="stat-label">Learning Progress</div>' +
            '      </div>' +
            '      <div class="stat-card" onclick="SV.navigate(\'passport\')" style="cursor: pointer;">' +
            '        <div class="stat-value" style="color: var(--accent-amber);">🪙 ' + SV.state.coins + '</div>' +
            '        <div class="stat-label">Coins Balance</div>' +
            '      </div>' +
            '      <div class="stat-card" onclick="SV.navigate(\'certificates\')" style="cursor: pointer;">' +
            '        <div class="stat-value" style="color: var(--accent-emerald);">🏆 ' + SV.state.badges.length + '</div>' +
            '        <div class="stat-label">Badges Earned</div>' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <!-- Adventure Play Card -->' +
            '    <div class="card card-gradient" style="position: relative; overflow: hidden; padding: 2.5rem; display: flex; flex-direction: column; justify-content: flex-end; min-height: 220px; cursor: pointer; border-radius: var(--radius-xl);" onclick="SV.navigate(\'game-play\', {gameId: \'' + featuredGame.id + '\'})">' +
            '      <div class="banner-bg" style="position: absolute; inset: 0; background: linear-gradient(135deg, rgba(139,92,246,0.3) 0%, rgba(6,6,15,0.95) 70%), url(\'images/spooky_mansion_hero.png\') no-repeat center; background-size: cover; opacity: 0.8; z-index: 0;"></div>' +
            '      <div style="position: relative; z-index: 1;">' +
            '        <div class="tag tag-pink mb-1">CONTINUE YOUR ADVENTURE</div>' +
            '        <h2 style="font-family: var(--font-display); font-size: 2rem; font-weight: 800;" class="mb-1">' + featuredGame.emoji + ' ' + featuredGame.name + '</h2>' +
            '        <div style="max-width: 320px;" class="mb-2">' +
            '          <div class="flex-between text-small mb-1">' +
            '            <span>Your Progress</span>' +
            '            <span>' + mansionPercent + '%</span>' +
            '          </div>' +
            '          <div style="height: 6px; background: var(--bg-elevated); border-radius: 3px; overflow: hidden;">' +
            '            <div style="height: 100%; width: ' + mansionPercent + '%; background: var(--accent-purple);"></div>' +
            '          </div>' +
            '        </div>' +
            '        <button class="btn btn-primary">Continue Game</button>' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <!-- Quick Access Section -->' +
            '    <div>' +
            '      <div class="section-header"><h2>Quick Access</h2></div>' +
            '      <div class="quick-access">' +
            '        <div class="quick-access-item" onclick="SV.navigate(\'talent-dna\')">' +
            '          <div class="qa-icon" style="font-size: 1.8rem;">🧬</div>' +
            '          <div class="qa-label" style="font-size: 0.8rem; margin-top: 5px;">Talent DNA</div>' +
            '        </div>' +
            '        <div class="quick-access-item" onclick="SV.navigate(\'roadmap\')">' +
            '          <div class="qa-icon" style="font-size: 1.8rem;">🗺️</div>' +
            '          <div class="qa-label" style="font-size: 0.8rem; margin-top: 5px;">Roadmap</div>' +
            '        </div>' +
            '        <div class="quick-access-item" onclick="SV.navigate(\'courses\')">' +
            '          <div class="qa-icon" style="font-size: 1.8rem;">📚</div>' +
            '          <div class="qa-label" style="font-size: 0.8rem; margin-top: 5px;">Courses</div>' +
            '        </div>' +
            '        <div class="quick-access-item" onclick="SV.navigate(\'internships\')">' +
            '          <div class="qa-icon" style="font-size: 1.8rem;">💼</div>' +
            '          <div class="qa-label" style="font-size: 0.8rem; margin-top: 5px;">Internships</div>' +
            '        </div>' +
            '        <div class="quick-access-item" onclick="SV.navigate(\'jobs\')">' +
            '          <div class="qa-icon" style="font-size: 1.8rem;">👔</div>' +
            '          <div class="qa-label" style="font-size: 0.8rem; margin-top: 5px;">Jobs</div>' +
            '        </div>' +
            '        <div class="quick-access-item" onclick="SV.navigate(\'chatbot\')">' +
            '          <div class="qa-icon" style="font-size: 1.8rem;">🤖</div>' +
            '          <div class="qa-label" style="font-size: 0.8rem; margin-top: 5px;">AI Mentor</div>' +
            '        </div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  ' +
            '  <!-- Right Column (Readiness Circular Graph) -->' +
            '  <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; border-left: 1px solid var(--glass-border); padding-left: 2rem;">' +
            '    <div class="card card-glass w-full" style="padding: 2.5rem; text-align: center; border-radius: var(--radius-xl); display: flex; flex-direction: column; align-items: center; gap: 1.5rem;">' +
            '      <div style="font-weight: 700; font-family: var(--font-display); font-size: 1.15rem; color: var(--text-secondary)">Your Job Readiness</div>' +
            '      ' +
            '      <div style="display: flex; justify-content: center; align-items: center;">' +
            '        ' + SV.utils.createCircleProgress(readinessPercent, 140, 'var(--accent-purple)') +
            '      </div>' +
            '      ' +
            '      <div style="font-weight: 700; color: ' + readinessColor + '; font-size: 1.1rem;">' + readinessStatus + '</div>' +
            '      <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5;">' + (readinessPercent === 0 ? 'Your readiness score is calculated from assessment scores. Start a game to build your profile!' : 'You are on the right track! Solve more games and clear interview rounds to maximize your readiness score.') + '</p>' +
            '      ' +
            '      <button class="btn btn-primary btn-block" onclick="SV.navigate(\'' + (played === 0 ? 'universe' : 'jobs') + '\')">' + (played === 0 ? 'Start Assessment' : 'View Full Report') + '</button>' +
            '    </div>' +
            '  </div>' +
            '  ' +
            '</div>';
    };

    afterRender.dashboard = function () {};

    /* ==========================================================
       5. GAME ZONE / UNIVERSE PAGE (Browser)
       ========================================================== */
    var universeFilter = 'All Games';

    pages.universe = function () {
        var games = SV.data.games || [];
        var progress = SV.state.gameProgress || {};
        var categories = ['All Games', 'Horror', 'Mystery', 'Business', 'Tech', 'Creative'];

        var filtersHtml = '';
        for (var i = 0; i < categories.length; i++) {
            var cat = categories[i];
            var activeClass = universeFilter.toLowerCase() === cat.toLowerCase() ? 'active' : '';
            filtersHtml += '<button class="filter-chip ' + activeClass + '" onclick="window.SV.pages.filterUniverse(\'' + cat + '\')">' + cat + '</button>';
        }

        var gridHtml = '';
        for (var i = 0; i < games.length; i++) {
            var g = games[i];

            if (universeFilter !== 'All Games') {
                if (g.category.toLowerCase() !== universeFilter.toLowerCase() && g.theme.toLowerCase() !== universeFilter.toLowerCase()) {
                    continue;
                }
            }

            var lockedClass = g.playable ? '' : 'locked';
            var playedProg = progress[g.id];
            var progBadgeHtml = '';
            if (g.playable) {
                if (playedProg && playedProg.completed) {
                    progBadgeHtml = '<span class="tag tag-emerald">Completed ✅</span>';
                } else if (playedProg && playedProg.currentStage > 0) {
                    var pct = Math.round((playedProg.currentStage / g.stages) * 100);
                    progBadgeHtml = '<span class="tag tag-purple">Stage (' + pct + '%)</span>';
                } else {
                    progBadgeHtml = '<span class="tag tag-cyan">Unplayed</span>';
                }
            }

            var skillsHtml = '';
            for (var j = 0; j < g.skills.length; j++) {
                skillsHtml += '<span class="tag tag-purple">' + g.skills[j] + '</span>';
            }

            gridHtml += 
                '<div class="universe-card ' + lockedClass + '" onclick="window.SV.pages.universePlayGame(\'' + g.id + '\', ' + g.playable + ')">' +
                '  <div class="universe-card-cover" style="background: ' + g.gradient + ';">' +
                '    <div class="cover-overlay"></div>' +
                '    <div class="cover-content">' +
                '      <div class="game-emoji">' + g.emoji + '</div>' +
                '      <div class="game-name">' + g.name + '</div>' +
                '    </div>' +
                '  </div>' +
                '  <div class="universe-card-body">' +
                '    <p class="game-desc">' + g.description + '</p>' +
                '    <div class="skill-tags mb-2">' + skillsHtml + '</div>' +
                '    <div class="flex-between">' +
                '      <span class="game-difficulty">🔥 ' + g.difficulty + '</span>' +
                '      <span class="game-difficulty">⌛ ' + g.duration + '</span>' +
                '    </div>' +
                '  </div>' +
                '  <div class="universe-card-footer">' +
                '    ' + progBadgeHtml +
                '    <button class="play-btn">' + (g.playable ? 'Enter' : 'Locked') + '</button>' +
                '  </div>' +
                '</div>';
        }

        return '<div class="universe-page">' +
            '  <div style="margin-bottom: 1.5rem;"><a onclick="SV.navigate(\'dashboard\')" style="color: var(--accent-purple); cursor: pointer; text-decoration: none; font-weight: 600; font-size: 0.95rem; display: inline-flex; align-items: center; gap: 0.35rem; transition: color 0.2s;" onmouseover="this.style.color=\'var(--accent-purple-light)\'" onmouseout="this.style.color=\'var(--accent-purple)\'">← Back to Dashboard</a></div>' +
            '  <div class="universe-header">' +
            '    <h1>Game Zone 🌌</h1>' +
            '    <p style="color: var(--text-secondary)">Challenge your strengths in interactive simulations.</p>' +
            '  </div>' +
            '  <div class="universe-filters">' + filtersHtml + '</div>' +
            '  <div class="universe-grid">' + gridHtml + '</div>' +
            '</div>';
    };

    window.SV.pages.filterUniverse = function (category) {
        universeFilter = category;
        SV.render();
    };

    window.SV.pages.universePlayGame = function (gameId, playable) {
        if (!playable) {
            SV.toast('This game world is locked and coming soon!', 'warning');
            return;
        }
        SV.navigate('game-play', { gameId: gameId });
    };

    afterRender.universe = function () {};

    /* ==========================================================
       6. GAME PLAY PAGE (INTEGRATES GAMES.JS MAP & SCENARIOS)
       ========================================================== */
    pages['game-play'] = function () {
        var gameId = SV.state.currentParams.gameId;
        if (!gameId) {
            return '<div class="page-error" style="text-align: center; padding: 4rem 2rem;">' +
                '  <div style="font-size: 3rem; margin-bottom: 1rem;">🚧</div>' +
                '  <h1 style="font-family: var(--font-display); font-weight: 800; font-size: 2rem;">No Game World Selected</h1>' +
                '  <p style="color: var(--text-secondary); margin-bottom: 2rem; max-width: 450px; margin-left: auto; margin-right: auto; line-height: 1.6;">' +
                '    Please select an active game world from the Game Zone to begin your interactive skill assessment.' +
                '  </p>' +
                '  <button class="btn btn-primary" onclick="SV.navigate(\'universe\')">Go to Game Zone</button>' +
                '</div>';
        }
        return SV.games.start(gameId);
    };

    afterRender['game-play'] = function () {
        var gameId = SV.state.currentParams.gameId;
        if (gameId) {
            SV.games.afterStart(gameId);
        }
    };

    function renderSkillTreeSVG(dna) {
        var playedGames = SV.state.gameProgress || {};
        
        var isCodeArenaPlayed = playedGames['code-arena'] && playedGames['code-arena'].completed;
        var isDesignLabPlayed = playedGames['design-lab'] && playedGames['design-lab'].completed;
        var isMansionPlayed = playedGames['mansion'] && playedGames['mansion'].completed;
        var isRunnerPlayed = playedGames['runner'] && playedGames['runner'].completed;

        var logicVal = dna.scores['Logical Thinking'] || 50;
        var creativeVal = dna.scores['Creativity'] || 50;
        var leaderVal = dna.scores['Leadership'] || 50;
        var commsVal = dna.scores['Communication'] || 50;

        var codingVal = isCodeArenaPlayed ? (dna.scores['Programming Aptitude'] || 85) : 0;
        var dataVal = isCodeArenaPlayed ? (dna.scores['Pattern Recognition'] || 80) : 0;
        var uiuxVal = isDesignLabPlayed ? (dna.scores['UI/UX'] || 90) : 0;
        var storyVal = isDesignLabPlayed ? (dna.scores['Visual Communication'] || 85) : 0;
        var prodVal = isMansionPlayed ? (dna.scores['Decision Making'] || 85) : 0;
        var strategyVal = isMansionPlayed ? (dna.scores['Problem Solving'] || 88) : 0;
        var writingVal = isRunnerPlayed ? Math.round(commsVal * 0.95) : 0;
        var prVal = isRunnerPlayed ? Math.round(commsVal * 0.9) : 0;

        function strokeColor(val, baseColor) {
            return val > 0 ? baseColor : 'rgba(255, 255, 255, 0.15)';
        }

        var logicStroke = strokeColor(logicVal, '#3b82f6');
        var creativeStroke = strokeColor(creativeVal, '#ec4899');
        var leaderStroke = strokeColor(leaderVal, '#eab308');
        var commsStroke = strokeColor(commsVal, '#22c55e');

        var codingStroke = strokeColor(codingVal, '#3b82f6');
        var dataStroke = strokeColor(dataVal, '#06b6d4');
        var uiuxStroke = strokeColor(uiuxVal, '#a855f7');
        var storyStroke = strokeColor(storyVal, '#ec4899');
        var prodStroke = strokeColor(prodVal, '#f97316');
        var strategyStroke = strokeColor(strategyVal, '#eab308');
        var writingStroke = strokeColor(writingVal, '#10b981');
        var prStroke = strokeColor(prVal, '#14b8a6');

        return '<svg viewBox="0 0 800 420" width="100%" height="420px" xmlns="http://www.w3.org/2000/svg" style="background: rgba(10,10,25,0.4); border-radius: var(--radius-xl); border: 1px solid var(--glass-border); font-family: var(--font-sans);">' +
            '  <path d="M 400 50 L 130 180" stroke="' + logicStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 400 50 L 310 180" stroke="' + creativeStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 400 50 L 490 180" stroke="' + leaderStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 400 50 L 670 180" stroke="' + commsStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 130 180 L 70 320" stroke="' + codingStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 130 180 L 190 320" stroke="' + dataStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 310 180 L 250 320" stroke="' + uiuxStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 310 180 L 370 320" stroke="' + storyStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 490 180 L 430 320" stroke="' + prodStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 490 180 L 550 320" stroke="' + strategyStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 670 180 L 610 320" stroke="' + writingStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <path d="M 670 180 L 730 320" stroke="' + prStroke + '" stroke-width="2" fill="none" opacity="0.6" />' +
            '  <g transform="translate(400, 50)" style="cursor: pointer;" onclick="SV.toast(\'Core Talent DNA — Compiled from all behaviors\', \'info\')">' +
            '    <circle r="30" fill="#0f0f23" stroke="#a855f7" stroke-width="3" style="filter: drop-shadow(0 0 10px #a855f7);" />' +
            '    <text y="5" font-size="20" text-anchor="middle">🧬</text>' +
            '    <text y="48" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">TALENT DNA</text>' +
            '  </g>' +
            '  <g transform="translate(130, 180)" style="cursor: pointer;" onclick="SV.toast(\'Logic Branch — Boosted by Code Arena & Puzzles\', \'info\')">' +
            '    <circle r="25" fill="#0f0f23" stroke="' + logicStroke + '" stroke-width="3" />' +
            '    <text y="5" font-size="16" text-anchor="middle">💻</text>' +
            '    <text y="42" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">LOGIC</text>' +
            '    <text y="54" fill="#a0a0c0" font-size="9" text-anchor="middle">' + logicVal + '%</text>' +
            '  </g>' +
            '  <g transform="translate(310, 180)" style="cursor: pointer;" onclick="SV.toast(\'Creative Branch — Boosted by Design Lab & Mansion\', \'info\')">' +
            '    <circle r="25" fill="#0f0f23" stroke="' + creativeStroke + '" stroke-width="3" />' +
            '    <text y="5" font-size="16" text-anchor="middle">🎨</text>' +
            '    <text y="42" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">CREATIVE</text>' +
            '    <text y="54" fill="#a0a0c0" font-size="9" text-anchor="middle">' + creativeVal + '%</text>' +
            '  </g>' +
            '  <g transform="translate(490, 180)" style="cursor: pointer;" onclick="SV.toast(\'Leadership Branch — Boosted by Startup & Escape Mansion\', \'info\')">' +
            '    <circle r="25" fill="#0f0f23" stroke="' + leaderStroke + '" stroke-width="3" />' +
            '    <text y="5" font-size="16" text-anchor="middle">👑</text>' +
            '    <text y="42" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">LEADERSHIP</text>' +
            '    <text y="54" fill="#a0a0c0" font-size="9" text-anchor="middle">' + leaderVal + '%</text>' +
            '  </g>' +
            '  <g transform="translate(670, 180)" style="cursor: pointer;" onclick="SV.toast(\'Communication Branch — Boosted by Career Runner & PR choices\', \'info\')">' +
            '    <circle r="25" fill="#0f0f23" stroke="' + commsStroke + '" stroke-width="3" />' +
            '    <text y="5" font-size="16" text-anchor="middle">💬</text>' +
            '    <text y="42" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">COMMS</text>' +
            '    <text y="54" fill="#a0a0c0" font-size="9" text-anchor="middle">' + commsVal + '%</text>' +
            '  </g>' +
            '  <g transform="translate(70, 320)" style="cursor: pointer;" onclick="SV.toast(\'' + (codingVal > 0 ? 'Coding Level ' + codingVal + '% (Unlocked!)' : 'Coding (Locked) — Complete Code Arena to unlock') + '\', \'' + (codingVal > 0 ? 'success' : 'warning') + '\')">' +
            '    <circle r="20" fill="' + (codingVal > 0 ? '#0f0f23' : 'rgba(255,255,255,0.02)') + '" stroke="' + codingStroke + '" stroke-width="2" />' +
            '    <text y="4" font-size="12" text-anchor="middle">' + (codingVal > 0 ? '💻' : '🔒') + '</text>' +
            '    <text y="35" fill="' + (codingVal > 0 ? '#fff' : 'var(--text-muted)') + '" font-size="9" font-weight="600" text-anchor="middle">Coding</text>' +
            '  </g>' +
            '  <g transform="translate(190, 320)" style="cursor: pointer;" onclick="SV.toast(\'' + (dataVal > 0 ? 'Data Science Level ' + dataVal + '% (Unlocked!)' : 'Data Science (Locked) — Complete Code Arena to unlock') + '\', \'' + (dataVal > 0 ? 'success' : 'warning') + '\')">' +
            '    <circle r="20" fill="' + (dataVal > 0 ? '#0f0f23' : 'rgba(255,255,255,0.02)') + '" stroke="' + dataStroke + '" stroke-width="2" />' +
            '    <text y="4" font-size="12" text-anchor="middle">' + (dataVal > 0 ? '📊' : '🔒') + '</text>' +
            '    <text y="35" fill="' + (dataVal > 0 ? '#fff' : 'var(--text-muted)') + '" font-size="9" font-weight="600" text-anchor="middle">Data Sci</text>' +
            '  </g>' +
            '  <g transform="translate(250, 320)" style="cursor: pointer;" onclick="SV.toast(\'' + (uiuxVal > 0 ? 'UI/UX Design Level ' + uiuxVal + '% (Unlocked!)' : 'UI/UX Design (Locked) — Complete Design Lab to unlock') + '\', \'' + (uiuxVal > 0 ? 'success' : 'warning') + '\')">' +
            '    <circle r="20" fill="' + (uiuxVal > 0 ? '#0f0f23' : 'rgba(255,255,255,0.02)') + '" stroke="' + uiuxStroke + '" stroke-width="2" />' +
            '    <text y="4" font-size="12" text-anchor="middle">' + (uiuxVal > 0 ? '✨' : '🔒') + '</text>' +
            '    <text y="35" fill="' + (uiuxVal > 0 ? '#fff' : 'var(--text-muted)') + '" font-size="9" font-weight="600" text-anchor="middle">UI/UX</text>' +
            '  </g>' +
            '  <g transform="translate(370, 320)" style="cursor: pointer;" onclick="SV.toast(\'' + (storyVal > 0 ? 'Visual Communication Level ' + storyVal + '% (Unlocked!)' : 'Visual Comms (Locked) — Complete Design Lab to unlock') + '\', \'' + (storyVal > 0 ? 'success' : 'warning') + '\')">' +
            '    <circle r="20" fill="' + (storyVal > 0 ? '#0f0f23' : 'rgba(255,255,255,0.02)') + '" stroke="' + storyStroke + '" stroke-width="2" />' +
            '    <text y="4" font-size="12" text-anchor="middle">' + (storyVal > 0 ? '🎨' : '🔒') + '</text>' +
            '    <text y="35" fill="' + (storyVal > 0 ? '#fff' : 'var(--text-muted)') + '" font-size="9" font-weight="600" text-anchor="middle">Visual</text>' +
            '  </g>' +
            '  <g transform="translate(430, 320)" style="cursor: pointer;" onclick="SV.toast(\'' + (prodVal > 0 ? 'Product Management Level ' + prodVal + '% (Unlocked!)' : 'Product Management (Locked) — Play Escape Mansion to unlock') + '\', \'' + (prodVal > 0 ? 'success' : 'warning') + '\')">' +
            '    <circle r="20" fill="' + (prodVal > 0 ? '#0f0f23' : 'rgba(255,255,255,0.02)') + '" stroke="' + prodStroke + '" stroke-width="2" />' +
            '    <text y="4" font-size="12" text-anchor="middle">' + (prodVal > 0 ? '🚀' : '🔒') + '</text>' +
            '    <text y="35" fill="' + (prodVal > 0 ? '#fff' : 'var(--text-muted)') + '" font-size="9" font-weight="600" text-anchor="middle">Product</text>' +
            '  </g>' +
            '  <g transform="translate(550, 320)" style="cursor: pointer;" onclick="SV.toast(\'' + (strategyVal > 0 ? 'Business Strategy Level ' + strategyVal + '% (Unlocked!)' : 'Strategy (Locked) — Play Escape Mansion to unlock') + '\', \'' + (strategyVal > 0 ? 'success' : 'warning') + '\')">' +
            '    <circle r="20" fill="' + (strategyVal > 0 ? '#0f0f23' : 'rgba(255,255,255,0.02)') + '" stroke="' + strategyStroke + '" stroke-width="2" />' +
            '    <text y="4" font-size="12" text-anchor="middle">' + (strategyVal > 0 ? '📈' : '🔒') + '</text>' +
            '    <text y="35" fill="' + (strategyVal > 0 ? '#fff' : 'var(--text-muted)') + '" font-size="9" font-weight="600" text-anchor="middle">Strategy</text>' +
            '  </g>' +
            '  <g transform="translate(610, 320)" style="cursor: pointer;" onclick="SV.toast(\'' + (writingVal > 0 ? 'Technical Writing Level ' + writingVal + '% (Unlocked!)' : 'Writing (Locked) — Play Career Runner to unlock') + '\', \'' + (writingVal > 0 ? 'success' : 'warning') + '\')">' +
            '    <circle r="20" fill="' + (writingVal > 0 ? '#0f0f23' : 'rgba(255,255,255,0.02)') + '" stroke="' + writingStroke + '" stroke-width="2" />' +
            '    <text y="4" font-size="12" text-anchor="middle">' + (writingVal > 0 ? '📝' : '🔒') + '</text>' +
            '    <text y="35" fill="' + (writingVal > 0 ? '#fff' : 'var(--text-muted)') + '" font-size="9" font-weight="600" text-anchor="middle">Writing</text>' +
            '  </g>' +
            '  <g transform="translate(730, 320)" style="cursor: pointer;" onclick="SV.toast(\'' + (prVal > 0 ? 'Public Relations Level ' + prVal + '% (Unlocked!)' : 'Public Relations (Locked) — Play Career Runner to unlock') + '\', \'' + (prVal > 0 ? 'success' : 'warning') + '\')">' +
            '    <circle r="20" fill="' + (prVal > 0 ? '#0f0f23' : 'rgba(255,255,255,0.02)') + '" stroke="' + prStroke + '" stroke-width="2" />' +
            '    <text y="4" font-size="12" text-anchor="middle">' + (prVal > 0 ? '📢' : '🔒') + '</text>' +
            '    <text y="35" fill="' + (prVal > 0 ? '#fff' : 'var(--text-muted)') + '" font-size="9" font-weight="600" text-anchor="middle">Pub Rel</text>' +
            '  </g>' +
            '</svg>';
    }

    /* ==========================================================
       7. TALENT DNA REPORT PAGE
       ========================================================== */
    pages['talent-dna'] = function () {
        var played = SV.getGamesPlayed();
        if (played === 0) {
            return '<div class="page" style="max-width: 600px; margin: 4rem auto;">' +
                '  <div class="card card-glass text-center" style="padding: 3rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border); box-shadow: var(--shadow-glow);">' +
                '    <span style="font-size: 4rem; display: block; margin-bottom: 1.5rem; animation: pulse 2s infinite;">🧬</span>' +
                '    <h1 style="font-family: var(--font-display); font-size: 2rem; font-weight: 800; margin-bottom: 1rem;" class="text-gradient">Talent DNA Locked</h1>' +
                '    <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 2rem; font-size: 0.95rem;">' +
                '      Your cognitive radar profile and personality strengths are currently locked. ' +
                '      Complete your first game challenge in the Game Zone to begin behavior analysis!' +
                '    </p>' +
                '    <button onclick="SV.navigate(\'universe\')" class="btn btn-primary btn-lg btn-block" style="justify-content: center;">' +
                '      Enter Game Zone 🎮' +
                '    </button>' +
                '  </div>' +
                '</div>';
        }

        var dna = SV.ai.analyzeTalentDNA();

        // Skills list
        var skillsHtml = '';
        var skeys = Object.keys(dna.scores);
        for (var i = 0; i < skeys.length; i++) {
            var s = skeys[i];
            var val = dna.scores[s];
            skillsHtml += 
                '<div class="form-group mb-2">' +
                '  <div class="dna-skill-bar">' +
                '    <span class="skill-name" style="width: 150px;">' + s + '</span>' +
                '    <div class="skill-bar">' +
                '      <div class="skill-bar-fill" style="width: 0%;" data-width="' + val + '%"></div>' +
                '    </div>' +
                '    <span class="skill-value" style="width: 50px;">' + val + '%</span>' +
                '  </div>' +
                '</div>';
        }

        return '<div class="dna-page">' +
            '  <div class="dna-header">' +
            '    <h1>Your Talent DNA 🧬</h1>' +
            '    <div class="tag tag-emerald mt-1">AI Analysis Completed</div>' +
            '  </div>' +
            '  ' +
            '  <div class="dna-grid">' +
            '    <div class="card dna-chart-card">' +
            '      <div class="card-header">' +
            '        <div class="card-title">Cognitive Radar Profile</div>' +
            '      </div>' +
            '      <div style="display: flex; justify-content: center; align-items: center; min-height: 270px;">' +
            '        <canvas id="radarChart" width="300" height="300"></canvas>' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <div class="card dna-personality">' +
            '      <div class="card-title">Personality Profile</div>' +
            '      <div class="personality-type mt-1 mb-1">' + dna.personalityType + '</div>' +
            '      <p style="font-size: 0.9rem; line-height: 1.6; color: var(--text-secondary)">' + dna.description + '</p>' +
            '      <div class="mt-2">' +
            '        <strong>Hidden Talent:</strong>' +
            '        <div class="tag tag-pink mt-1">' + dna.hiddenTalent + '</div>' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <div class="card dna-integrity">' +
            '      <div class="card-title">Assessment Integrity</div>' +
            '      <div style="display: flex; flex-direction: column; gap: 0.85rem; margin-top: 0.75rem; text-align: left;">' +
            '        <div style="display: flex; justify-content: space-between; align-items: center;">' +
            '          <span style="font-size: 0.85rem; color: var(--text-secondary);">Proctor Status:</span>' +
            '          <span class="tag ' + (dna.verification.status === 'Verified Thinker' ? 'tag-emerald' : dna.verification.status === 'Needs Review' ? 'tag-amber' : 'tag-red') + '">' + dna.verification.status + '</span>' +
            '        </div>' +
            '        ' +
            '        <div>' +
            '          <div class="flex-between text-small mb-1">' +
            '            <span title="Human Assessment Integrity — reflects adherence to assessment rules.">🛡️ Integrity Score</span>' +
            '            <span>' + dna.verification.integrityScore + '%</span>' +
            '          </div>' +
            '          <div style="height: 6px; background: var(--bg-elevated); border-radius: 3px; overflow: hidden;">' +
            '            <div style="height: 100%; width: ' + dna.verification.integrityScore + '%; background: var(--accent-purple);"></div>' +
            '          </div>' +
            '        </div>' +
            '        ' +
            '        <div>' +
            '          <div class="flex-between text-small mb-1">' +
            '            <span title="Cognitive Authenticity — measures uniqueness and typing dynamics.">👤 Authenticity Score</span>' +
            '            <span>' + dna.verification.authenticityScore + '%</span>' +
            '          </div>' +
            '          <div style="height: 6px; background: var(--bg-elevated); border-radius: 3px; overflow: hidden;">' +
            '            <div style="height: 100%; width: ' + dna.verification.authenticityScore + '%; background: var(--accent-pink);"></div>' +
            '          </div>' +
            '        </div>' +
            '        ' +
            '        <div>' +
            '          <div class="flex-between text-small mb-1">' +
            '            <span title="AI Dependency — flags copy-paste and superhuman speed.">🤖 AI Dependency</span>' +
            '            <span>' + dna.verification.aiDependencyScore + '%</span>' +
            '          </div>' +
            '          <div style="height: 6px; background: var(--bg-elevated); border-radius: 3px; overflow: hidden;">' +
            '            <div style="height: 100%; width: ' + dna.verification.aiDependencyScore + '%; background: var(--accent-red);"></div>' +
            '          </div>' +
            '        </div>' +
            '        ' +
            '        <div style="font-size: 0.7rem; color: var(--text-muted); line-height: 1.4; margin-top: 0.25rem; text-align: center; border-top: 1px dashed var(--glass-border); padding-top: 0.5rem;">' +
            '          Data compiled from ' + dna.verification.gamesVerified + ' proctored session(s).' +
            '        </div>' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <div class="card" style="grid-column: span 2;">' +
            '      <div class="card-title">Skill Strengths</div>' +
            '      <div class="mt-2">' + skillsHtml + '</div>' +
            '    </div>' +
            '    ' +
            '    <div class="card" style="grid-column: span 2; margin-top: 1rem;">' +
            '      <div class="card-title">Interactive Career Skill Tree</div>' +
            '      <p style="color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 1.5rem; text-align: left;">Explore how your gameplay behaviors branch out into specialized technical and non-technical career paths. Tap nodes to inspect career requirements.</p>' +
            '      <div class="skill-tree-wrapper" style="width: 100%; overflow-x: auto;">' +
            '        ' + renderSkillTreeSVG(dna) +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '</div>';
    };

    afterRender['talent-dna'] = function () {
        var canvas = document.getElementById('radarChart');
        if (canvas) {
            var dna = SV.ai.analyzeTalentDNA();
            var labels = Object.keys(dna.scores);
            var values = labels.map(function (k) { return dna.scores[k]; });
            SV.utils.drawRadarChart('radarChart', labels, values, 'rgba(139, 92, 246, 1)');
        }

        // Animate fill bars
        var bars = document.querySelectorAll('.skill-bar-fill');
        setTimeout(function () {
            for (var i = 0; i < bars.length; i++) {
                var w = bars[i].getAttribute('data-width');
                bars[i].style.width = w;
            }
        }, 100);
    };

    /* ==========================================================
       8. CAREER WORLDS & RECOMMENDATIONS (Mockup 10 Layout)
       ========================================================== */
    pages.careers = function () {
        var played = SV.getGamesPlayed();
        if (played === 0) {
            return '<div class="page" style="max-width: 600px; margin: 4rem auto;">' +
                '  <div class="card card-glass text-center" style="padding: 3rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border); box-shadow: var(--shadow-glow-pink);">' +
                '    <span style="font-size: 4rem; display: block; margin-bottom: 1.5rem; animation: pulse 2s infinite;">🎯</span>' +
                '    <h1 style="font-family: var(--font-display); font-size: 2rem; font-weight: 800; margin-bottom: 1rem;" class="text-gradient">Career Matches Locked</h1>' +
                '    <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 2rem; font-size: 0.95rem;">' +
                '      We analyze your gameplay choices to recommend suitable tech, creative, business, and freelance careers. ' +
                '      Play at least one game assessment to find your matching paths!' +
                '    </p>' +
                '    <button onclick="SV.navigate(\'universe\')" class="btn btn-primary btn-lg btn-block" style="justify-content: center;">' +
                '      Enter Game Zone 🎮' +
                '    </button>' +
                '  </div>' +
                '</div>';
        }

        var matches = SV.ai.matchCareers() || [];
        var matchRowsHtml = '';
        for (var i = 0; i < Math.min(matches.length, 5); i++) {
            var c = matches[i];
            matchRowsHtml += 
                '<tr style="border-bottom: 1px solid var(--glass-border);">' +
                '  <td style="padding: 1rem; font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">' +
                '    <span>' + c.emoji + '</span>' +
                '    <span>' + c.title + '</span>' +
                '  </td>' +
                '  <td style="padding: 1rem; color: var(--accent-purple); font-weight: 700; text-align: center;">Match: ' + c.matchPercent + '%</td>' +
                '  <td style="padding: 1rem; text-align: right;">' +
                '    <button class="btn btn-secondary btn-sm" onclick="window.SV.pages.showCareerModal(\'' + c.id + '\')">Why this career?</button>' +
                '  </td>' +
                '</tr>';
        }

        return '<div class="careers-page">' +
            '  <div class="universe-header">' +
            '    <h1>Recommended Careers for You 🎯</h1>' +
            '    <p style="color: var(--text-secondary)">Based on your skills, interests and game behaviors.</p>' +
            '  </div>' +
            '  ' +
            '  <div class="tabs mb-3">' +
            '    <button class="tab active">Top Matches</button>' +
            '    <button class="tab" onclick="SV.toast(\'Showing alternative domains...\', \'info\')">Alternative Careers</button>' +
            '    <button class="tab" onclick="SV.toast(\'Showing future prospects...\', \'info\')">Future Potential</button>' +
            '  </div>' +
            '  ' +
            '  <div class="card" style="padding: 0;">' +
            '    <table style="width: 100%; border-collapse: collapse;">' +
            '      <thead>' +
            '        <tr style="border-bottom: 1px solid var(--glass-border); background: rgba(255,255,255,0.02);">' +
            '          <th style="padding: 1rem; text-align: left;">Career Path</th>' +
            '          <th style="padding: 1rem; text-align: center;">Match Score</th>' +
            '          <th style="padding: 1rem; text-align: right;">Action</th>' +
            '        </tr>' +
            '      </thead>' +
            '      <tbody>' +
            '        ' + matchRowsHtml +
            '      </tbody>' +
            '    </table>' +
            '  </div>' +
            '  ' +
            '  <div style="text-align: center;" class="mt-3">' +
            '    <button class="btn btn-primary btn-lg" onclick="SV.navigate(\'roadmap\')">View Personalized Roadmap</button>' +
            '  </div>' +
            '</div>';
    };

    window.SV.pages.showCareerModal = function (careerId) {
        var careers = SV.data.careers || [];
        var c = careers.find(function (x) { return x.id === careerId; });
        if (!c) return;

        var skillsHtml = '';
        for (var i = 0; i < c.skills.length; i++) {
            skillsHtml += '<span class="tag tag-purple">' + c.skills[i] + '</span>';
        }

        var html = 
            '<h2>' + c.emoji + ' ' + c.title + '</h2>' +
            '<p class="mt-2" style="line-height: 1.6; color: var(--text-secondary)">' + c.description + '</p>' +
            '<div class="mt-2">' +
            '  <strong>Salary Potential:</strong> <span style="color: var(--accent-emerald)">' + c.avgSalary + '</span>' +
            '</div>' +
            '<div class="mt-1">' +
            '  <strong>Growth Outlook:</strong> ' + (c.growth || 'Stable') +
            '</div>' +
            '<div class="mt-2">' +
            '  <strong>Core Skills Required:</strong>' +
            '  <div class="skill-tags mt-1">' + skillsHtml + '</div>' +
            '</div>' +
            '<div class="flex mt-3" style="gap: 1rem;">' +
            '  <button class="btn btn-primary" onclick="SV.hideModal(); SV.navigate(\'roadmap\');">Unlock Roadmap</button>' +
            '  <button class="btn btn-secondary" onclick="SV.hideModal()">Close</button>' +
            '</div>';
        SV.showModal(html);
    };

    afterRender.careers = function () {};

    /* ==========================================================
       9. LEARNING ROADMAP PAGE (Timeline Mockup 11 Layout)
       ========================================================== */
    pages.roadmap = function () {
        var played = SV.getGamesPlayed();
        if (played === 0) {
            return '<div class="page" style="max-width: 600px; margin: 4rem auto;">' +
                '  <div class="card card-glass text-center" style="padding: 3rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border); box-shadow: var(--shadow-glow-cyan);">' +
                '    <span style="font-size: 4rem; display: block; margin-bottom: 1.5rem; animation: pulse 2s infinite;">🗺️</span>' +
                '    <h1 style="font-family: var(--font-display); font-size: 2rem; font-weight: 800; margin-bottom: 1rem;" class="text-gradient">Personalized Roadmap Locked</h1>' +
                '    <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 2rem; font-size: 0.95rem;">' +
                '      Your AI personalized learning roadmap is currently locked. ' +
                '      Complete your first game challenge to let our AI build your skill path!' +
                '    </p>' +
                '    <button onclick="SV.navigate(\'universe\')" class="btn btn-primary btn-lg btn-block" style="justify-content: center;">' +
                '      Enter Game Zone 🎮' +
                '    </button>' +
                '  </div>' +
                '</div>';
        }

        var roadmap = SV.ai.generateRoadmap();
        if (!roadmap) {
            return '<div class="page-error" style="text-align:center; padding:3rem;"><h1>⚠️ Generation Error</h1><p>Failed to generate roadmap data.</p></div>';
        }

        var career = roadmap.targetCareer;
        var matchScore = roadmap.matchPercent;
        var timeline = roadmap.timeline;
        var gaps = roadmap.skillsGap;
        var modifier = roadmap.performanceModifier;

        // Active phase object
        var activePhaseObj = timeline.find(function (p) { return p.id === activeRoadmapPhase; }) || timeline[0];

        // 1. Career Match Header HTML
        var matchGaugeColor = matchScore >= 85 ? 'var(--accent-emerald)' : 'var(--accent-purple)';
        var headerHtml = 
            '<div class="card card-gradient mb-3" style="position: relative; overflow: hidden; padding: 2rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border);">' +
            '  <div style="position: absolute; inset: 0; background: linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(6,6,15,0.9) 75%), url(\'images/creative_realm.png\') no-repeat center; background-size: cover; opacity: 0.25; z-index: 0;"></div>' +
            '  <div style="position: relative; z-index: 1; text-align: left;">' +
            '    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;">' +
            '      <div>' +
            '        <span class="tag tag-pink mb-1">AI CAREER PATH RECOMMENDATION</span>' +
            '        <h2 style="font-family: var(--font-display); font-size: 2.2rem; font-weight: 800; margin-bottom: 0.5rem; text-transform: uppercase;">' + career.emoji + ' ' + career.title + '</h2>' +
            '        <p style="color: var(--text-secondary); max-width: 600px; font-size: 0.9rem; line-height: 1.5;">' + roadmap.rationale + '</p>' +
            '      </div>' +
            '      <div style="background: rgba(0,0,0,0.5); border: 1px solid var(--glass-border); padding: 1rem 1.5rem; border-radius: var(--radius-lg); text-align: center; min-width: 140px; backdrop-filter: blur(10px);">' +
            '        <div style="font-size: 2.2rem; font-weight: 800; font-family: var(--font-display); color: ' + matchGaugeColor + ';">' + matchScore + '%</div>' +
            '        <div style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; margin-top: 2px; letter-spacing: 0.05em;">Fit Match Score</div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '</div>';

        // 2. Timeline Step Tabs HTML
        var timelineTabsHtml = '';
        timeline.forEach(function (p) {
          var isCurrent = p.id === activeRoadmapPhase;
          var statusIcon = p.status === 'completed' ? '🟢' : p.status === 'active' ? '⏳' : '🔒';
          var activeClass = isCurrent ? 'active' : '';
          
          timelineTabsHtml += 
              '<div class="timeline-step-tab ' + activeClass + '" onclick="window.SV.pages.selectRoadmapPhase(\'' + p.id + '\')">' +
              '  <div class="step-tab-header">' +
              '    <span class="step-tab-status">' + statusIcon + '</span>' +
              '    <span class="step-tab-title">' + p.title + '</span>' +
              '  </div>' +
              '  <div class="step-tab-meta">' +
              '    <span class="step-tab-time">' + p.estTime + '</span>' +
              '    <span class="step-tab-percent">' + p.progressPct + '%</span>' +
              '  </div>' +
              '  <div class="step-tab-bar"><div class="step-tab-bar-fill" style="width: ' + p.progressPct + '%;"></div></div>' +
              '</div>';
        });

        var timelineWrapperHtml = '<div class="timeline-tabs-row">' + timelineTabsHtml + '</div>';

        // 3. Skill Gap Analytics HTML
        var skillGapsHtml = '';
        gaps.forEach(function (g) {
          var gapColor = g.gap > 20 ? 'var(--accent-red)' : 'var(--accent-amber)';
          skillGapsHtml += 
              '<div class="gap-item" style="margin-bottom: 1rem; text-align: left;">' +
              '  <div class="flex-between text-small mb-1">' +
              '    <span style="font-weight: 600; font-size: 0.8rem;">' + g.skill + '</span>' +
              '    <span style="font-size: 0.75rem; color: ' + gapColor + ';">Gap: -' + Math.round(g.gap) + '%</span>' +
              '  </div>' +
              '  <div class="gap-progress-container" style="height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; position: relative; overflow: hidden; margin: 4px 0;">' +
              '    <div class="gap-bar-required" style="position: absolute; top:0; left:0; height:100%; width: 85%; background: rgba(255,255,255,0.15);" title="Required: 85%"></div>' +
              '    <div class="gap-bar-current" style="position: absolute; top:0; left:0; height:100%; width: ' + Math.min(85, g.current) + '%; background: var(--accent-purple);" title="Current: ' + g.current + '%"></div>' +
              '  </div>' +
              '  <div class="flex-between" style="font-size: 0.65rem; color: var(--text-muted); margin-top: 2px;">' +
              '     <span>Current: ' + Math.round(g.current) + '%</span>' +
              '     <span>Required: 85%</span>' +
              '  </div>' +
              '</div>';
        });

        var skillGapsCardHtml = 
            '<div class="card card-glass mb-3" style="padding: 1.5rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border);">' +
            '  <h3 style="font-family: var(--font-display); font-weight: 700; font-size: 1.1rem; text-align: left;" class="mb-2">🧬 Skill Gap Analytics</h3>' +
            '  <p style="font-size: 0.75rem; color: var(--text-secondary); text-align: left;" class="mb-3">Required industry metrics vs. your performance mapped from gameplay telemetry.</p>' +
            '  ' + (skillGapsHtml ? skillGapsHtml : '<div style="font-size:0.8rem; color:var(--text-muted); text-align:center; padding: 1rem 0;">No gaps detected! You are job ready.</div>') +
            '</div>';

        // 4. Simulator Widget HTML
        var activeNormal = modifier === 'normal' ? 'btn-primary' : 'btn-secondary';
        var activePoor = modifier === 'poor' ? 'btn-danger' : 'btn-secondary';
        var activeExcellent = modifier === 'excellent' ? 'btn-emerald' : 'btn-secondary';
        
        var simulatorHtml = 
            '<div class="card card-glass mb-3" style="padding: 1.5rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border); text-align: left;">' +
            '  <h3 style="font-family: var(--font-display); font-weight: 700; font-size: 1.1rem;" class="mb-1">⚙️ Performance Simulator</h3>' +
            '  <p style="font-size: 0.75rem; color: var(--text-secondary);" class="mb-3">Simulate test scores to dynamically update your roadmap with revision or advanced modules.</p>' +
            '  <div style="display: flex; flex-direction: column; gap: 0.6rem;">' +
            '    <button class="btn ' + activeNormal + ' btn-sm" onclick="window.SV.pages.setRoadmapModifier(\'normal\')">Balanced Progress</button>' +
            '    <button class="btn ' + activePoor + ' btn-sm" onclick="window.SV.pages.setRoadmapModifier(\'poor\')">Simulate Struggling (Add Revision)</button>' +
            '    <button class="btn ' + activeExcellent + ' btn-sm" onclick="window.SV.pages.setRoadmapModifier(\'excellent\')">Simulate Excelling (Unlock Advanced)</button>' +
            '  </div>' +
            '</div>';

        // 5. Active Phase Milestones Details HTML
        var milestonesHtml = '';
        activePhaseObj.milestones.forEach(function (m) {
          // Goals list
          var goalsListHtml = '';
          m.weeklyGoals.forEach(function (g) {
            goalsListHtml += '<li style="display: flex; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.5rem;"><span style="color:var(--accent-emerald);">✓</span> <span style="font-size: 0.85rem; color: var(--text-secondary);">' + g + '</span></li>';
          });

          // Course recommendations
          var coursesHtml = '';
          if (m.courses && m.courses.length > 0) {
            m.courses.forEach(function (c) {
              var isEnrolled = SV.state.completedCourses.indexOf(c.id) !== -1;
              var btnText = isEnrolled ? 'Completed ✅' : 'Enroll / Learn 📚';
              var btnClass = isEnrolled ? 'btn-secondary disabled' : 'btn-primary';
              coursesHtml += 
                  '<div class="roadmap-course-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); border:1px solid var(--glass-border); padding: 0.75rem; border-radius: var(--radius-md); margin-top:0.5rem;">' +
                  '  <div style="display: flex; align-items: center; gap: 0.5rem; flex: 1; min-width: 0;">' +
                  '    <span style="font-size: 1.25rem;">' + c.providerEmoji + '</span>' +
                  '    <div style="text-align: left; flex: 1; min-width: 0;">' +
                  '      <div style="font-size: 0.8rem; font-weight: 600; color: #fff;">' + c.title + '</div>' +
                  '      <div style="font-size: 0.65rem; color: var(--text-muted);">' + c.provider + ' · ' + c.price + '</div>' +
                  '    </div>' +
                  '  </div>' +
                  '  <button class="btn ' + btnClass + ' btn-xs" style="font-size: 0.7rem; padding: 4px 8px; flex-shrink: 0; margin-left: 0.5rem;" onclick="window.SV.pages.roadmapEnroll(\'' + c.id + '\', \'' + c.title.replace(/'/g, "\\'") + '\')">' + btnText + '</button>' +
                  '</div>';
            });
          }

          // Projects
          var projectsHtml = '';
          if (m.projects && m.projects.length > 0) {
            m.projects.forEach(function (pr) {
              projectsHtml += 
                  '<div class="roadmap-project-item" style="background: rgba(236, 72, 153, 0.04); border: 1px dashed rgba(236, 72, 153, 0.2); padding: 0.75rem; border-radius: var(--radius-md); text-align: left; margin-top: 0.5rem;">' +
                  '  <div style="font-size: 0.8rem; font-weight: 700; color: var(--accent-pink);">🛠️ ' + pr.title + '</div>' +
                  '  <div style="font-size: 0.72rem; color: var(--text-secondary); line-height: 1.4; margin-top: 2px;">' + pr.desc + '</div>' +
                  '</div>';
            });
          }

          // Challenges
          var challengesHtml = '';
          if (m.challenges && m.challenges.length > 0) {
            m.challenges.forEach(function (ch) {
              challengesHtml += '<li style="display: flex; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.4rem;"><span style="color:var(--accent-purple);">⚔️</span> <span style="font-size:0.8rem; color: var(--text-secondary);">' + ch + '</span></li>';
            });
          }

          milestonesHtml += 
              '<div class="milestone-block" style="background: rgba(255,255,255,0.01); border: 1px solid var(--glass-border); padding: 1.25rem; border-radius: var(--radius-lg);">' +
              '  <h4 class="milestone-block-title" style="font-family: var(--font-display); font-size: 1.1rem; color: #fff; margin: 0 0 1rem 0; text-align: left; border-bottom: 1px dashed rgba(255,255,255,0.05); padding-bottom: 0.5rem;">' + m.title + '</h4>' +
              '  <div class="milestone-content-layout" style="display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 1.25rem;">' +
              '    <div class="milestone-main-col" style="display: flex; flex-direction: column; gap: 0.75rem;">' +
              '      <div class="milestone-sub-section" style="text-align: left;">' +
              '        <h5 style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.4rem; font-family: var(--font-mono);">Weekly Goals & Tasks</h5>' +
              '        <ul class="milestone-goals-list" style="list-style: none; padding: 0; margin: 0;">' + goalsListHtml + '</ul>' +
              '      </div>' +
              '      ' + (projectsHtml ? '<div class="milestone-sub-section" style="text-align: left;"><h5 style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.25rem; font-family: var(--font-mono);">Mini-Project</h5>' + projectsHtml + '</div>' : '') +
              '    </div>' +
              '    <div class="milestone-side-col" style="display: flex; flex-direction: column; gap: 0.75rem;">' +
              '      ' + (coursesHtml ? '<div class="milestone-sub-section" style="text-align: left;"><h5 style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.25rem; font-family: var(--font-mono);">Suggested Course</h5>' + coursesHtml + '</div>' : '') +
              '      ' + (challengesHtml ? '<div class="milestone-sub-section" style="text-align: left;"><h5 style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.4rem; font-family: var(--font-mono);">Practice Challenge</h5><ul class="milestone-challenges-list" style="list-style: none; padding: 0; margin: 0;">' + challengesHtml + '</ul></div>' : '') +
              '    </div>' +
              '  </div>' +
              '</div>';
        });

        var phaseDetailsCardHtml = 
            '<div class="card card-glass" style="padding: 2rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border); flex: 1; display: flex; flex-direction: column; gap: 1.5rem;">' +
            '  <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--glass-border); padding-bottom: 1rem;">' +
            '    <div style="text-align: left;">' +
            '      <h3 style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 800;">' + activePhaseObj.title + ' Timeline</h3>' +
            '      <p style="font-size: 0.8rem; color: var(--text-secondary);">Phase Status: ' + activePhaseObj.status.toUpperCase() + ' · ' + activePhaseObj.estTime + ' Est.</p>' +
            '    </div>' +
            '    <div class="progress-ring-wrap" style="width: 50px; height: 50px; flex-shrink:0;">' +
                     SV.utils.createCircleProgress(activePhaseObj.progressPct, 50, 'var(--accent-purple)') +
            '    </div>' +
            '  </div>' +
            '  <div class="milestones-container" style="display: flex; flex-direction: column; gap: 1.5rem; overflow-y: auto; max-height: 520px; padding-right: 0.5rem;">' +
                 milestonesHtml +
            '  </div>' +
            '</div>';

        // 6. AI Mentor Chat Widget HTML
        var chatMessagesHtml = '';
        roadmapChatHistory.forEach(function (msg) {
          var roleClass = msg.role === 'user' ? 'chat-msg-user' : 'chat-msg-bot';
          var alignStyle = msg.role === 'user' ? 'align-self: flex-end; background: var(--accent-purple); color: #fff;' : 'align-self: flex-start; background: rgba(255,255,255,0.06); color: #e0e0f0;';
          chatMessagesHtml += 
              '<div class="roadmap-chat-bubble ' + roleClass + '" style="' + alignStyle + ' padding: 0.6rem 0.85rem; border-radius: var(--radius-lg); font-size: 0.8rem; max-width: 85%; line-height:1.45; text-align:left;">' +
                 msg.text +
              '</div>';
        });

        var mentorCardHtml = 
            '<div class="card card-glass" style="padding: 1.5rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border); text-align: left; display: flex; flex-direction: column; height: 350px;">' +
            '  <h3 style="font-family: var(--font-display); font-weight: 700; font-size: 1.1rem; display: flex; align-items: center; gap: 0.5rem;" class="mb-1">🤖 AI Roadmap Mentor</h3>' +
            '  <p style="font-size: 0.72rem; color: var(--text-muted);" class="mb-2">Ask questions about your roadmap goals or milestones.</p>' +
            '  ' +
            '  <div id="roadmap-mentor-chat-messages" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 0.5rem; padding: 0.5rem; background: rgba(0,0,0,0.25); border-radius: var(--radius-md); margin-bottom: 0.5rem;">' +
                 (chatMessagesHtml ? chatMessagesHtml : '<div style="color:var(--text-muted); font-size:0.75rem; text-align:center; margin-top: auto; margin-bottom: auto; line-height:1.4;">Select a preset below or type a query to ask your AI Career Mentor.</div>') +
            '  </div>' +
            '  ' +
            '  <div class="roadmap-presets-row" style="display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.5rem;">' +
            '    <button class="btn btn-secondary btn-xs" style="font-size: 0.68rem; padding: 3px 6px;" onclick="window.SV.pages.askRoadmapMentor(\'How do I bridge the technical gap?\')">How to bridge gaps?</button>' +
            '    <button class="btn btn-secondary btn-xs" style="font-size: 0.68rem; padding: 3px 6px;" onclick="window.SV.pages.askRoadmapMentor(\'Explain the Week 2 project task.\')">Explain mini-project</button>' +
            '  </div>' +
            '  ' +
            '  <div style="display: flex; gap: 0.5rem; align-items:center;">' +
            '    <input type="text" id="roadmap-chat-input" placeholder="Ask about this step..." class="form-input" style="padding: 0.4rem 0.75rem; font-size: 0.8rem; flex: 1; height: 32px; background: rgba(0,0,0,0.3); border:1px solid var(--glass-border); color:#fff; border-radius: var(--radius-md);" onkeypress="if (event.key === \'Enter\') window.SV.pages.submitRoadmapQuestion()">' +
            '    <button class="btn btn-primary btn-sm" style="height: 32px; padding: 0 0.85rem;" onclick="window.SV.pages.submitRoadmapQuestion()">Send</button>' +
            '  </div>' +
            '</div>';

        // 7. Full Return Layout
        return '<div class="roadmap-page-v2" style="padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; width: 100%; box-sizing: border-box;">' +
            '  <div style="text-align: left; margin-bottom: 0.5rem;"><a onclick="SV.navigate(\'dashboard\')" style="color: var(--accent-purple); cursor: pointer; text-decoration: none; font-weight: 600; font-size: 0.95rem; display: inline-flex; align-items: center; gap: 0.35rem; transition: color 0.2s;" onmouseover="this.style.color=\'var(--accent-purple-light)\'" onmouseout="this.style.color=\'var(--accent-purple)\'">← Back to Dashboard</a></div>' +
            '  ' + headerHtml +
            '  ' + timelineWrapperHtml +
            '  ' +
            '  <div class="roadmap-body-grid" style="display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 1.5rem; width: 100%;">' +
            '     ' + phaseDetailsCardHtml +
            '     ' +
            '     <div style="display: flex; flex-direction: column; gap: 1.5rem;">' +
            '        ' + skillGapsCardHtml +
            '        ' + simulatorHtml +
            '        ' + mentorCardHtml +
            '     </div>' +
            '  </div>' +
            '</div>';
    };

    window.SV.pages.selectRoadmapPhase = function (phaseId) {
        activeRoadmapPhase = phaseId;
        SV.render();
    };

    window.SV.pages.setRoadmapModifier = function (modifier) {
        SV.state.roadmapPerformanceModifier = modifier;
        SV.saveState();
        SV.toast('Performance simulated: ' + modifier.toUpperCase() + ' mode.', 'info');
        SV.render();
    };

    window.SV.pages.askRoadmapMentor = function (question) {
        if (!roadmapChatHistory) {
            roadmapChatHistory = [];
        }
        roadmapChatHistory.push({ role: 'user', text: question });
        SV.render();
        
        var chatEl = document.getElementById('roadmap-mentor-chat-messages');
        if (chatEl) chatEl.scrollTop = chatEl.scrollHeight;

        setTimeout(function () {
            var replyText = '';
            var lowerQ = question.toLowerCase();
            
            var roadmap = SV.ai.generateRoadmap();
            var careerName = (roadmap && roadmap.targetCareer) ? roadmap.targetCareer.title : 'your recommended career';
            
            if (lowerQ.indexOf('gap') !== -1 || lowerQ.indexOf('bridge') !== -1) {
                replyText = 'To bridge the technical gap for ' + careerName + ', focus on completing the recommended courses in the active phase first. Mapped assignments will gradually increase your score.';
            } else if (lowerQ.indexOf('project') !== -1 || lowerQ.indexOf('calculator') !== -1 || lowerQ.indexOf('mvp') !== -1) {
                replyText = 'The mini-project is designed to test modular development and clean structure. Try to divide the requirements into simple files. Completing it awards +100 XP and updates your roadmap progress!';
            } else if (lowerQ.indexOf('revision') !== -1 || lowerQ.indexOf('struggle') !== -1) {
                replyText = 'Understood. The simulator has added prerequisite revision drills to reinforce your knowledge. Take your time to practice these and they will help raise your scores!';
            } else {
                replyText = 'I\'ve reviewed your Talent DNA profile and this step. You have solid aptitude, so focus on the practice challenges in the active phase first. Let me know if you need specific tips!';
            }
            
            roadmapChatHistory.push({ role: 'bot', text: replyText });
            SV.render();
            var chatEl2 = document.getElementById('roadmap-mentor-chat-messages');
            if (chatEl2) chatEl2.scrollTop = chatEl2.scrollHeight;
        }, 800);
    };

    window.SV.pages.submitRoadmapQuestion = function () {
        var inp = document.getElementById('roadmap-chat-input');
        if (inp && inp.value.trim() !== '') {
            var val = inp.value.trim();
            inp.value = '';
            window.SV.pages.askRoadmapMentor(val);
        }
    };

    window.SV.pages.roadmapEnroll = function (courseId, courseTitle) {
        SV.pages.enrollCourse(courseId, courseTitle);
        SV.render();
    };

    afterRender.roadmap = function () {
        var chatEl = document.getElementById('roadmap-mentor-chat-messages');
        if (chatEl) chatEl.scrollTop = chatEl.scrollHeight;
    };

    /* ==========================================================
       10. COURSES PAGE (Mockup 12 Layout)
       ========================================================== */
    var courseFilter = 'All';

    pages.courses = function () {
        var courses = SV.data.courses || [];
        var tabs = ['All', 'Courses', 'Certifications', 'Bootcamps', 'Training Programs'];

        var tabsHtml = '';
        for (var i = 0; i < tabs.length; i++) {
            var t = tabs[i];
            var activeClass = courseFilter === t ? 'active' : '';
            tabsHtml += '<button class="tab ' + activeClass + '" onclick="window.SV.pages.filterCourses(\'' + t + '\')">' + t + '</button>';
        }

        function getAgeDays(postedStr) {
            if (!postedStr) return 0;
            var str = postedStr.toLowerCase();
            var daysMatch = str.match(/(\d+)\s+day/);
            if (daysMatch) return parseInt(daysMatch[1], 10);
            var weeksMatch = str.match(/(\d+)\s+week/);
            if (weeksMatch) return parseInt(weeksMatch[1], 10) * 7;
            var monthsMatch = str.match(/(\d+)\s+month/);
            if (monthsMatch) return parseInt(monthsMatch[1], 10) * 30;
            var hoursMatch = str.match(/(\d+)\s+hour/);
            if (hoursMatch) return 0;
            var parsed = Date.parse(postedStr);
            if (!isNaN(parsed)) {
                return Math.ceil(Math.abs(Date.now() - parsed) / 86400000);
            }
            return 0;
        }

        // Filter: only show verified, fresh & non-scam, and match tab type
        var filtered = courses.filter(function (c) {
            if (c.isScam || (c.verificationScore !== undefined && c.verificationScore < 50)) return false;
            if (c.posted && getAgeDays(c.posted) > 60) return false;
            if (courseFilter === 'All') return true;
            if (courseFilter === 'Courses') return c.type === 'course';
            if (courseFilter === 'Certifications') return c.type === 'certification';
            if (courseFilter === 'Bootcamps') return c.type === 'bootcamp';
            if (courseFilter === 'Training Programs') return c.type === 'training';
            return true;
        });

        var listHtml = '';
        if (filtered.length === 0) {
            listHtml = '<div style="text-align:center; padding:3rem; color:var(--text-muted);">No verified listings found in this category.</div>';
        } else {
            filtered.forEach(function (c) {
                var mScore = SV.ai.matchOpportunity(c);
                var badgesHtml = '';
                var badges = c.trustBadges || [];
                badges.forEach(function (b) {
                    badgesHtml += '<span class="tag tag-emerald" style="margin-right:0.35rem; font-size:0.7rem; padding:2px 6px;">' + b + '</span>';
                });

                var sourceText = 'Source: Official Platform API';
                var statusText = 'Available';
                var linkText = 'Link Working ✓';

                listHtml += 
                    '<div class="opportunity-card" style="padding: 1.5rem; margin-bottom: 1rem; border: 1px solid var(--glass-border); border-radius: var(--radius-lg); background: var(--bg-surface); display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; transition: all 0.2s;" onmouseover="this.style.borderColor=\'var(--accent-purple)\'" onmouseout="this.style.borderColor=\'var(--glass-border)\'">' +
                    '  <div style="display: flex; align-items: center; gap: 1rem; flex: 1; min-width: 250px;">' +
                    '    <div class="course-provider-icon" style="font-size: 1.8rem; width: 48px; height: 48px; background: var(--bg-elevated); border-radius: 50%; display: flex; align-items: center; justify-content: center;">' + (c.providerEmoji || '📚') + '</div>' +
                    '    <div>' +
                    '      <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 4px;">' +
                    '        <h3 style="font-size: 1.05rem; font-weight: 700; margin: 0; color: #fff;">' + c.title + '</h3>' +
                    '        <span class="tag tag-purple" style="font-size: 0.7rem; font-weight: 700;">' + mScore + '% Match</span>' +
                    '        <span class="tag tag-cyan" style="font-size: 0.7rem; font-weight: 700;">🛡️ ' + (c.verificationScore || 90) + '/100 Verified</span>' +
                    '      </div>' +
                    '      <div class="text-muted" style="font-size: 0.8rem; margin-bottom: 6px;">' + c.provider + ' · ' + c.level + ' · ' + c.duration + ' · ' + c.price + ' · Rating: ⭐ ' + c.rating + '</div>' +
                    '      <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 6px; display:flex; gap:0.5rem; flex-wrap:wrap;">' +
                    '        <span style="color:var(--accent-emerald);">🏢 ' + sourceText + '</span> · ' +
                    '        <span style="color:var(--accent-emerald);">🔗 ' + linkText + '</span> · ' +
                    '        <span style="color:var(--accent-purple);">💼 ' + statusText + '</span>' +
                    '      </div>' +
                    '      <div style="display: flex; align-items: center; flex-wrap: wrap; margin-top: 4px;">' + badgesHtml + '</div>' +
                    '    </div>' +
                    '  </div>' +
                    '  <div style="display: flex; gap: 0.5rem; align-items: center;">' +
                    '    <button class="btn btn-secondary btn-sm" onclick="window.SV.pages.showWhyVerifiedModal(\'' + c.id + '\')">Why Verified? 🛡️</button>' +
                    '    <button class="btn btn-secondary btn-sm" style="color:#ef4444; border-color:rgba(239,68,68,0.25);" onclick="window.SV.pages.reportOpportunity(\'' + c.id + '\')">Report ⚠️</button>' +
                    '    <button class="btn btn-primary btn-sm" onclick="window.SV.pages.enrollCourse(\'' + c.id + '\', \'' + c.title.replace(/'/g, "\\'") + '\')">View Course</button>' +
                    '  </div>' +
                    '</div>';
            });
        }

        return '<div class="courses-page">' +
            '  <div class="universe-header">' +
            '    <h1>Verified Recommended Pathways 📚</h1>' +
            '    <p style="color: var(--text-secondary)">Accredited courses, certifications, and bootcamps verified by SkillVerse AI.</p>' +
            '  </div>' +
            '  <div class="tabs mb-3">' + tabsHtml + '</div>' +
            '  <div>' + listHtml + '</div>' +
            '</div>';
    };

    window.SV.pages.filterCourses = function (t) {
        courseFilter = t;
        SV.render();
    };

    window.SV.pages.enrollCourse = function (id, title) {
        SV.toast('Opening Course: ' + title, 'info');
        if (SV.state.completedCourses.indexOf(id) === -1) {
            SV.state.completedCourses.push(id);
            
            // Add a verified certificate for this course
            if (!SV.state.certificates) {
                SV.state.certificates = [];
            }
            
            var exists = SV.state.certificates.some(function (c) { return c.id === 'cert-' + id; });
            if (!exists) {
                var courses = SV.data.courses || [];
                var course = courses.find(function (c) { return c.id === id; });
                var provider = course ? course.provider : 'SkillVerse Academy';
                
                SV.state.certificates.push({
                    id: 'cert-' + id,
                    name: title,
                    issuer: provider,
                    date: new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
                });
            }

            SV.awardXP(100, 'Enrolling in: ' + title);
            SV.saveState();
        }
    };

    afterRender.courses = function () {};

    /* ==========================================================
       11. OPPORTUNITIES PAGE (Unified Internships, Freelance, Jobs Layout)
       ========================================================== */
    var oppTab = 'internship'; 

    pages.opportunities = function () {
        var opps = SV.data.opportunities || [];
        
        function getAgeDays(postedStr) {
            if (!postedStr) return 0;
            var str = postedStr.toLowerCase();
            var daysMatch = str.match(/(\d+)\s+day/);
            if (daysMatch) return parseInt(daysMatch[1], 10);
            var weeksMatch = str.match(/(\d+)\s+week/);
            if (weeksMatch) return parseInt(weeksMatch[1], 10) * 7;
            var monthsMatch = str.match(/(\d+)\s+month/);
            if (monthsMatch) return parseInt(monthsMatch[1], 10) * 30;
            var hoursMatch = str.match(/(\d+)\s+hour/);
            if (hoursMatch) return 0;
            var parsed = Date.parse(postedStr);
            if (!isNaN(parsed)) {
                return Math.ceil(Math.abs(Date.now() - parsed) / 86400000);
            }
            return 0;
        }

        // Filter: only show verified, fresh & non-scam, and match tab type
        var filtered = opps.filter(function (o) {
            if (o.isScam || (o.verificationScore !== undefined && o.verificationScore < 50)) return false;
            if (o.posted && getAgeDays(o.posted) > 60) return false;
            
            if (oppTab === 'internship') return o.type === 'internship';
            if (oppTab === 'job') return o.type === 'job';
            if (oppTab === 'freelance') return o.type === 'freelance';
            if (oppTab === 'scholarship') return o.type === 'scholarship';
            if (oppTab === 'hackathon') return o.type === 'hackathon' || o.type === 'competition';
            return true;
        });

        var listHtml = '';
        if (filtered.length === 0) {
            listHtml = '<div style="text-align:center; padding:3rem; color:var(--text-muted);" class="card">No verified listings found in this category.</div>';
        } else {
            filtered.forEach(function (o) {
                var mScore = SV.ai.matchOpportunity(o);
                var badgesHtml = '';
                var badges = o.trustBadges || [];
                badges.forEach(function (b) {
                    badgesHtml += '<span class="tag tag-emerald" style="margin-right:0.35rem; font-size:0.7rem; padding:2px 6px;">' + b + '</span>';
                });

                var skillsHtml = '';
                var oSkills = o.skills || [];
                oSkills.forEach(function (sk) {
                    skillsHtml += '<span class="tag tag-purple" style="margin-right:0.25rem; font-size:0.7rem;">' + sk + '</span>';
                });

                var sourceText = o.type === 'job' ? 'Official Career Page' : o.type === 'scholarship' ? 'Government Portal' : 'Verified Recruiter API';
                var statusText = 'Actively Hiring';
                var linkText = 'Link Active ✓';

                listHtml += 
                    '<div class="opportunity-card" style="padding: 1.5rem; margin-bottom: 1rem; border: 1px solid var(--glass-border); border-radius: var(--radius-lg); background: var(--bg-surface); display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; transition: all 0.2s;" onmouseover="this.style.borderColor=\'var(--accent-purple)\'" onmouseout="this.style.borderColor=\'var(--glass-border)\'">' +
                    '  <div style="display: flex; align-items: center; gap: 1rem; flex: 1; min-width: 250px;">' +
                    '    <div class="opp-logo" style="width: 48px; height: 48px; font-size: 1.8rem; background: var(--bg-elevated); border-radius: 50%; display: flex; align-items: center; justify-content: center;">' + (o.companyEmoji || '💼') + '</div>' +
                    '    <div>' +
                    '      <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 4px;">' +
                    '        <h3 style="font-size: 1.05rem; font-weight: 700; margin: 0; color: #fff;">' + o.title + '</h3>' +
                    '        <span class="tag tag-purple" style="font-size: 0.7rem; font-weight: 700;">' + mScore + '% Match</span>' +
                    '        <span class="tag tag-cyan" style="font-size: 0.7rem; font-weight: 700;">🛡️ ' + (o.verificationScore || 90) + '/100 Verified</span>' +
                    '      </div>' +
                    '      <p style="font-size: 0.8rem; color: var(--text-secondary); margin: 0 0 4px 0;">' + o.company + ' · ' + o.location + ' · Posted: ' + o.posted + '</p>' +
                    '      <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 6px; display:flex; gap:0.5rem; flex-wrap:wrap;">' +
                    '        <span style="color:var(--accent-emerald);">🏢 ' + sourceText + '</span> · ' +
                    '        <span style="color:var(--accent-emerald);">🔗 ' + linkText + '</span> · ' +
                    '        <span style="color:var(--accent-purple);">💼 ' + statusText + '</span>' +
                    '      </div>' +
                    '      <div style="display: flex; align-items: center; flex-wrap: wrap; margin-bottom: 6px;">' + badgesHtml + '</div>' +
                    '      <div class="skill-tags mt-1">' + skillsHtml + '</div>' +
                    '    </div>' +
                    '  </div>' +
                    '  <div style="text-align: right; display: flex; flex-direction: column; gap: 0.5rem; justify-content: center; align-items: flex-end;">' +
                    '    <div style="font-weight: 700; color: var(--accent-emerald); font-size: 1.05rem;">' + o.salary + '</div>' +
                    '    <div style="display: flex; gap: 0.4rem;">' +
                    '      <button class="btn btn-secondary btn-sm" onclick="window.SV.pages.showWhyVerifiedModal(\'' + o.id + '\')">Why Verified? 🛡️</button>' +
                    '      <button class="btn btn-secondary btn-sm" style="color:#ef4444; border-color:rgba(239,68,68,0.25);" onclick="window.SV.pages.reportOpportunity(\'' + o.id + '\')">Report ⚠️</button>' +
                    '      <button class="btn btn-primary btn-sm" onclick="SV.toast(\'Application submitted successfully!\', \'success\')">Apply Now</button>' +
                    '    </div>' +
                    '  </div>' +
                    '</div>';
            });
        }

        // Sidebar content based on current tab
        var sidebarHtml = '';
        if (oppTab === 'internship') {
            sidebarHtml = 
                '<div class="card card-glass w-full" style="padding: 2rem; border-radius: var(--radius-xl);">' +
                '  <h3>Explore Internships</h3>' +
                '  <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin: 1rem 0;">Get real-world industrial exposure by applying to internships selected for your Talent DNA. Filtered to 100% scam-free environments.</p>' +
                '  <button class="btn btn-primary btn-block btn-sm" onclick="SV.toast(\'Filtering opportunities...\', \'info\')">Filter List</button>' +
                '</div>';
        } else if (oppTab === 'freelance') {
            sidebarHtml = 
                '<div class="card card-glass w-full" style="padding: 2rem; border-radius: var(--radius-xl); display: flex; flex-direction: column; gap: 1.5rem;">' +
                '  <h3 style="text-align: center;">Top Freelance Gigs for You</h3>' +
                '  ' +
                '  <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem;">' +
                '    <div class="quick-access-item" style="padding: 0.75rem;" onclick="SV.toast(\'Fiverr Portal\', \'info\')">' +
                '      <div style="font-size: 1.5rem;">🟢</div>' +
                '      <div style="font-size: 0.75rem; font-weight: 600; margin-top: 5px;">Fiverr</div>' +
                '    </div>' +
                '    <div class="quick-access-item" style="padding: 0.75rem;" onclick="SV.toast(\'Upwork Portal\', \'info\')">' +
                '      <div style="font-size: 1.5rem;">🟢</div>' +
                '      <div style="font-size: 0.75rem; font-weight: 600; margin-top: 5px;">Upwork</div>' +
                '    </div>' +
                '    <div class="quick-access-item" style="padding: 0.75rem;" onclick="SV.toast(\'Behance Portal\', \'info\')">' +
                '      <div style="font-size: 1.5rem;">🔵</div>' +
                '      <div style="font-size: 0.75rem; font-weight: 600; margin-top: 5px;">Behance</div>' +
                '    </div>' +
                '  </div>' +
                '  <button class="btn btn-secondary btn-block btn-sm" onclick="SV.toast(\'Opening Freelance Dashboard\', \'info\')">View More Gigs</button>' +
                '</div>';
        } else if (oppTab === 'job') {
            var overallReadiness = SV.state.user ? 72 : 0;
            sidebarHtml = 
                '<div class="card card-glass w-full" style="padding: 2rem; border-radius: var(--radius-xl); display: flex; flex-direction: column; gap: 1.5rem; align-items: center; text-align: center;">' +
                '  <h3>Job Readiness Score</h3>' +
                '  ' + SV.utils.createCircleProgress(overallReadiness, 110, 'var(--accent-purple)') +
                '  ' +
                '  <div style="width: 100%; text-align: left; font-size: 0.85rem; display: flex; flex-direction: column; gap: 0.5rem;">' +
                '    <div>' +
                '      <div class="flex-between"><span>Portfolio</span><span>40%</span></div>' +
                '      <div style="height: 4px; background: var(--bg-elevated); border-radius: 2px; overflow: hidden; margin-top: 2px;"><div style="height: 100%; width: 40%; background: var(--accent-red);"></div></div>' +
                '    </div>' +
                '    <div>' +
                '      <div class="flex-between"><span>Communication</span><span>60%</span></div>' +
                '      <div style="height: 4px; background: var(--bg-elevated); border-radius: 2px; overflow: hidden; margin-top: 2px;"><div style="height: 100%; width: 60%; background: var(--accent-amber);"></div></div>' +
                '    </div>' +
                '    <div>' +
                '      <div class="flex-between"><span>Technical Skills</span><span>80%</span></div>' +
                '      <div style="height: 4px; background: var(--bg-elevated); border-radius: 2px; overflow: hidden; margin-top: 2px;"><div style="height: 100%; width: 80%; background: var(--accent-emerald);"></div></div>' +
                '    </div>' +
                '    <div>' +
                '      <div class="flex-between"><span>Experience</span><span>65%</span></div>' +
                '      <div style="height: 4px; background: var(--bg-elevated); border-radius: 2px; overflow: hidden; margin-top: 2px;"><div style="height: 100%; width: 65%; background: var(--accent-purple);"></div></div>' +
                '    </div>' +
                '  </div>' +
                '  <button class="btn btn-primary btn-block btn-sm" onclick="SV.toast(\'Generating Detailed Report...\', \'info\')">View Full Report</button>' +
                '</div>';
        } else if (oppTab === 'scholarship') {
            sidebarHtml = 
                '<div class="card card-glass w-full" style="padding: 2rem; border-radius: var(--radius-xl);">' +
                '  <h3>Scholarships Portal</h3>' +
                '  <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin: 1rem 0;">Explore fully verified scholarships, academic grants, and educational funding opportunities. Verified directly from university and government registries.</p>' +
                '  <button class="btn btn-primary btn-block btn-sm" onclick="SV.toast(\'Connecting to portal...\', \'info\')">Apply Support Guide</button>' +
                '</div>';
        } else if (oppTab === 'hackathon') {
            sidebarHtml = 
                '<div class="card card-glass w-full" style="padding: 2rem; border-radius: var(--radius-xl);">' +
                '  <h3>Hackathons & Competitions</h3>' +
                '  <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin: 1rem 0;">Accelerate your learning roadmap. Participate in verified hackathons with MLH/Devpost and Kaggle competitions. Boost your readiness score by 20% on completion!</p>' +
                '  <button class="btn btn-secondary btn-block btn-sm" onclick="SV.toast(\'Hackathon Tracker launched\', \'info\')">Launch Tracker</button>' +
                '</div>';
        }

        var headerTitle = 'Internships & Opportunities 💼';
        var headerSub = 'Apply to verified roles matching your Talent DNA.';
        if (oppTab === 'scholarship') {
            headerTitle = 'Verified Scholarships 🎓';
            headerSub = 'Apply to active academic funding and grants programs.';
        } else if (oppTab === 'hackathon') {
            headerTitle = 'Verified Hackathons & Competitions 🏆';
            headerSub = 'Test your skills in verified community competitions.';
        }

        return '<div class="opportunities-page-layout">' +
            '  ' +
            '  <!-- List Area -->' +
            '  <div class="opportunities-list-area">' +
            '    <div class="universe-header">' +
            '      <h1>' + headerTitle + '</h1>' +
            '      <p style="color: var(--text-secondary)">' + headerSub + '</p>' +
            '    </div>' +
            '    <div class="tabs mb-3" style="display:flex; flex-wrap:wrap; gap:0.5rem;">' +
            '      <button class="tab ' + (oppTab === 'internship' ? 'active' : '') + '" onclick="window.SV.pages.setOppTab(\'internship\')">Verified Internships</button>' +
            '      <button class="tab ' + (oppTab === 'job' ? 'active' : '') + '" onclick="window.SV.pages.setOppTab(\'job\')">Verified Jobs</button>' +
            '      <button class="tab ' + (oppTab === 'freelance' ? 'active' : '') + '" onclick="window.SV.pages.setOppTab(\'freelance\')">Verified Freelancing</button>' +
            '      <button class="tab ' + (oppTab === 'scholarship' ? 'active' : '') + '" onclick="window.SV.pages.setOppTab(\'scholarship\')">Verified Scholarships</button>' +
            '      <button class="tab ' + (oppTab === 'hackathon' ? 'active' : '') + '" onclick="window.SV.pages.setOppTab(\'hackathon\')">Verified Hackathons</button>' +
            '    </div>' +
            '    <div>' + listHtml + '</div>' +
            '  </div>' +
            '  ' +
            '  <!-- Sidebar Area -->' +
            '  <div class="opportunities-sidebar-area">' +
            '    ' + sidebarHtml +
            '  </div>' +
            '  ' +
            '</div>';
    };

    window.SV.pages.setOppTab = function (tab) {
        oppTab = tab;
        SV.render();
    };

    afterRender.opportunities = function () {};

    // Specific mapping pages to support direct sidebar navigation
    pages.internships = function () {
        oppTab = 'internship';
        return pages.opportunities();
    };
    pages.freelancing = function () {
        oppTab = 'freelance';
        return pages.opportunities();
    };
    pages.jobs = function () {
        oppTab = 'job';
        return pages.opportunities();
    };

    window.SV.pages.showWhyVerifiedModal = function (itemId) {
        var courses = SV.data.courses || [];
        var opps = SV.data.opportunities || [];
        var item = courses.find(function (x) { return x.id === itemId; }) || opps.find(function (x) { return x.id === itemId; });
        if (!item) {
            SV.toast('Opportunity details not found', 'warning');
            return;
        }

        var details = item.verificationDetails || { reasons: ['Accredited platform checks passed'], aiConfidence: 'High' };
        var reasonsHtml = '';
        var reasons = details.reasons || [];
        reasons.forEach(function (r) {
            reasonsHtml += '<li style="margin-bottom:0.75rem; display:flex; align-items:flex-start; gap:0.5rem; color:var(--text-secondary); font-size:0.9rem;">' +
                           '  <span style="color:var(--accent-emerald); font-weight:bold; font-size:1.1rem; line-height:1;">✓</span>' +
                           '  <span style="text-align:left;">' + r + '</span>' +
                           '</li>';
        });

        var confidenceColor = details.aiConfidence === 'High' ? 'var(--accent-emerald)' : 'var(--accent-amber)';

        var html = 
            '<div style="text-align: left; padding: 0.5rem 0;">' +
            '  <h2 style="font-family: var(--font-display); font-size:1.6rem; font-weight:800; margin-bottom:0.25rem; display:flex; align-items:center; gap:0.5rem;" class="text-gradient">' +
            '    🛡️ Verification Report' +
            '  </h2>' +
            '  <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:1.5rem; text-align:left;">AI Authenticity Analysis for: <strong>' + item.title + '</strong></p>' +
            '  ' +
            '  <div style="display:flex; justify-content:space-between; align-items:center; padding:1rem; border-radius:var(--radius-md); border:1px solid var(--glass-border); background:rgba(255,255,255,0.02); margin-bottom:1.5rem;">' +
            '    <div>' +
            '      <span style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; display:block;">Verification Score</span>' +
            '      <span style="font-size:2.2rem; font-weight:800; color:var(--accent-purple-light); font-family:var(--font-display);">' + item.verificationScore + '<span style="font-size:1.2rem; font-weight:500; color:var(--text-muted);">/100</span></span>' +
            '    </div>' +
            '    <div style="text-align:right;">' +
            '      <span style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; display:block;">AI Confidence</span>' +
            '      <span style="font-size:1.1rem; font-weight:700; color:' + confidenceColor + ';">' + details.aiConfidence + ' Confidence</span>' +
            '    </div>' +
            '  </div>' +
            '  ' +
            '  <h3 style="font-size:1rem; font-weight:700; color:#fff; margin-bottom:0.75rem; text-align:left;">Verification parameters audited:</h3>' +
            '  <ul style="list-style:none; padding:0; margin:0 0 1.5rem 0;">' + reasonsHtml + '</ul>' +
            '  ' +
            '  <div style="display:flex; justify-content:flex-end; gap:0.5rem; border-top:1px dashed var(--glass-border); padding-top:1rem;">' +
            '    <button class="btn btn-secondary btn-sm" onclick="SV.hideModal()">Close Report</button>' +
            '  </div>' +
            '</div>';
        
        SV.showModal(html);
    };

    window.SV.pages.reportOpportunity = function (itemId) {
        var html = 
            '<div style="text-align: left; padding: 0.5rem 0;">' +
            '  <h2 style="font-family: var(--font-display); font-size:1.6rem; font-weight:800; margin-bottom:0.25rem; display:flex; align-items:center; gap:0.5rem;" class="text-gradient">' +
            '    ⚠️ Report Listing' +
            '  </h2>' +
            '  <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:1.5rem; text-align:left;">Help keep the SkillVerse catalog clean and verified by reporting issues.</p>' +
            '  ' +
            '  <div class="form-group" style="margin-bottom: 1.5rem;">' +
            '    <label class="form-label" style="font-size:0.9rem; font-weight:600; color:#fff; display:block; margin-bottom:0.5rem;">Select Reason for Report:</label>' +
            '    <div style="display:flex; flex-direction:column; gap:0.75rem;">' +
            '      <label style="display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border-radius:var(--radius-md); border:1px solid var(--glass-border); background:rgba(255,255,255,0.02); cursor:pointer;">' +
            '        <input type="radio" name="report-reason" value="Job Closed" checked style="accent-color:var(--accent-purple);">' +
            '        <div>' +
            '          <div style="font-weight:600; color:#fff; font-size:0.9rem;">Job Closed / Course Unavailable</div>' +
            '          <div style="font-size:0.75rem; color:var(--text-muted);">The listing is no longer open or accessible.</div>' +
            '        </div>' +
            '      </label>' +
            '      <label style="display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border-radius:var(--radius-md); border:1px solid var(--glass-border); background:rgba(255,255,255,0.02); cursor:pointer;">' +
            '        <input type="radio" name="report-reason" value="Expired" style="accent-color:var(--accent-purple);">' +
            '        <div>' +
            '          <div style="font-weight:600; color:#fff; font-size:0.9rem;">Expired / Outdated</div>' +
            '          <div style="font-size:0.75rem; color:var(--text-muted);">The opportunity date or cohort has passed.</div>' +
            '        </div>' +
            '      </label>' +
            '      <label style="display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border-radius:var(--radius-md); border:1px solid var(--glass-border); background:rgba(255,255,255,0.02); cursor:pointer;">' +
            '        <input type="radio" name="report-reason" value="Suspected Scam" style="accent-color:var(--accent-purple);">' +
            '        <div>' +
            '          <div style="font-weight:600; color:var(--accent-red); font-size:0.9rem;">Suspected Scam / Phishing</div>' +
            '          <div style="font-size:0.75rem; color:var(--text-muted);">Suspicious requirements, fee requests, or incorrect company link.</div>' +
            '        </div>' +
            '      </label>' +
            '    </div>' +
            '  </div>' +
            '  ' +
            '  <div style="display:flex; justify-content:flex-end; gap:0.75rem; border-top:1px dashed var(--glass-border); padding-top:1rem;">' +
            '    <button class="btn btn-secondary btn-sm" onclick="SV.hideModal()">Cancel</button>' +
            '    <button class="btn btn-primary btn-sm" style="background:#ef4444; border-color:#ef4444; color:#fff;" onclick="window.SV.pages.submitReport(\'' + itemId + '\')">Submit Report</button>' +
            '  </div>' +
            '</div>';
        
        SV.showModal(html);
    };

    window.SV.pages.submitReport = function (itemId) {
        var selectedRadio = document.querySelector('input[name="report-reason"]:checked');
        var reason = selectedRadio ? selectedRadio.value : 'Job Closed';

        var courses = SV.data.courses || [];
        var opps = SV.data.opportunities || [];
        var item = courses.find(function (x) { return x.id === itemId; }) || opps.find(function (x) { return x.id === itemId; });

        if (!item) {
            SV.toast('Item not found', 'warning');
            SV.hideModal();
            return;
        }

        if (item.verificationScore === undefined) {
            item.verificationScore = 90;
        }
        item.reportCount = (item.reportCount || 0) + 1;
        item.verificationScore = Math.max(0, item.verificationScore - 15);

        if (item.reportCount >= 2) {
            item.isScam = true;
            SV.toast('Opportunity removed based on community feedback', 'info');
        } else {
            SV.toast('Report submitted successfully! Verification score decreased.', 'success');
        }

        SV.hideModal();
        SV.saveState();
        SV.render();
    };

    /* ==========================================================
       12. SKILL PASSPORT PROFILE PAGE (Mockup 15 Layout)
       ========================================================== */
    pages.passport = function () {
        var u = SV.state.user || { name: 'Alex Johnson' };
        var played = SV.getGamesPlayed();
        var overallScore = played === 0 ? 0 : (SV.getTotalSkillScore() || 0);

        var initials = 'AJ';
        if (u.name) {
            var parts = u.name.trim().split(/\s+/);
            if (parts.length >= 2) {
                initials = (parts[0][0] + parts[1][0]).toUpperCase();
            } else if (parts.length === 1 && parts[0].length > 0) {
                initials = parts[0].substring(0, 2).toUpperCase();
            }
        }

        var joinedDate = u.joinedAt ? new Date(u.joinedAt).toLocaleDateString(undefined, {month: 'long', year: 'numeric'}) : new Date().toLocaleDateString(undefined, {month: 'long', year: 'numeric'});
        var userRole = (SV.state.onboardingData && SV.state.onboardingData.role) || 'Explorer';

        var badgesHtml = '';
        var userBadges = SV.state.badges || [];
        if (userBadges.length === 0) {
            badgesHtml = '<span class="text-muted" style="font-style: italic; font-size: 0.8rem;">No badges earned yet. Complete challenges to earn badges!</span>';
        } else {
            for (var i = 0; i < userBadges.length; i++) {
                var b = userBadges[i];
                badgesHtml += '<span class="tag tag-purple" title="' + b.description + '">' + b.icon + ' ' + b.name + '</span>';
            }
        }

        var skillsCount = played === 0 ? ((SV.state.onboardingData && SV.state.onboardingData.skills) ? SV.state.onboardingData.skills.length : 0) : Object.keys((SV.ai.analyzeTalentDNA() || {}).scores || {}).length;
        var certificatesCount = (SV.state.certificates || []).length;
        var projectsCount = played;

        var passportId = 'SV-' + (u.name ? u.name.replace(/\s+/g, '').substring(0, 4).toUpperCase() : 'USER') + '-' + (SV.state.xp || 0) + '-' + userBadges.length;

        var integrityStatus = SV.state.integrityStatus || 'Verified';
        var statusClass = (integrityStatus === 'Verified' || integrityStatus === 'Verified Thinker') ? 'tag-emerald' : integrityStatus === 'Needs Review' ? 'tag-amber' : 'tag-red';

        return '<div class="passport-page">' +
            '  <div class="passport-card" style="max-width: 480px; width: 100%; padding: 2rem;">' +
            '    <div style="display: flex; gap: 1rem; align-items: center; text-align: left;" class="mb-3">' +
            '      <div class="passport-avatar" style="width: 65px; height: 65px; font-size: 1.5rem; margin: 0; display: flex; align-items: center; justify-content: center;">' + initials + '</div>' +
            '      <div style="flex: 1;">' +
            '        <div class="passport-name" style="font-size: 1.3rem;">' + u.name + '</div>' +
            '        <div style="font-size: 0.85rem; color: var(--accent-purple); font-weight: 600;">' + userRole + '</div>' +
            '        <div class="text-small" style="color: var(--text-muted)">Member since ' + joinedDate + '</div>' +
            '        <div class="passport-badge" style="font-size: 0.7rem; padding: 2px 8px; margin-top: 4px;">✓ Verified Badge</div>' +
            '      </div>' +
            '      <div style="text-align: right;">' +
            '        <div style="font-size: 0.75rem; color: var(--text-secondary);">Your Skill Passport</div>' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <div class="passport-stats" style="margin: 1.5rem 0; padding: 1.5rem 0;">' +
            '      <div class="reward-item">' +
            '        <div class="passport-stat-value">' + skillsCount + '</div>' +
            '        <div class="passport-stat-label">Skills</div>' +
            '      </div>' +
            '      <div class="reward-item">' +
            '        <div class="passport-stat-value">' + certificatesCount + '</div>' +
            '        <div class="passport-stat-label">Certificates</div>' +
            '      </div>' +
            '      <div class="reward-item">' +
            '        <div class="passport-stat-value">' + projectsCount + '</div>' +
            '        <div class="passport-stat-label">Projects</div>' +
            '      </div>' +
            '      <div class="reward-item">' +
            '        <div class="passport-stat-value">' + overallScore + '%</div>' +
            '        <div class="passport-stat-label">Score</div>' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <div style="text-align: left;" class="mb-3">' +
            '      <strong>Earned Badges:</strong>' +
            '      <div class="skill-tags mt-1">' + badgesHtml + '</div>' +
            '    </div>' +
            '    ' +
            '    <div style="text-align: left; background: rgba(139, 92, 246, 0.05); border: 1px solid var(--glass-border); padding: 1rem; border-radius: var(--radius-md);" class="mb-3">' +
            '      <div style="display: flex; align-items: center; justify-content: space-between;" class="mb-2">' +
            '        <span style="font-weight: 700; font-size: 0.85rem;">🛡️ Assessment Integrity</span>' +
            '        <span class="tag ' + statusClass + '" style="font-size: 0.7rem; padding: 2px 6px;">' + integrityStatus + '</span>' +
            '      </div>' +
            '      <div class="flex-between text-small mb-1">' +
            '        <span style="color: var(--text-secondary)">Cognitive Authenticity:</span>' +
            '        <span style="font-weight: 600;">' + (SV.state.authenticityScore || 100) + '%</span>' +
            '      </div>' +
            '      <div class="flex-between text-small">' +
            '        <span style="color: var(--text-secondary)">AI Dependency Score:</span>' +
            '        <span style="font-weight: 600;">' + (SV.state.aiDependencyScore || 0) + '%</span>' +
            '      </div>' +
            '      <div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 0.5rem; text-align: center; border-top: 1px dashed var(--glass-border); padding-top: 0.4rem;">' +
            '        Cognitive patterns verified via secure client sandboxing.' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <div class="passport-qr">' +
            '      <div style="display: grid; grid-template-columns: repeat(10, 1fr); width: 80px; height: 80px; gap: 1px; background: #000; padding: 5px; border-radius: 4px; margin: 0 auto;">' +
            '        <div style="background: #fff; grid-column: span 3; grid-row: span 3;"></div>' +
            '        <div style="background: #000;"></div>' +
            '        <div style="background: #fff;"></div>' +
            '        <div style="background: #fff; grid-column: span 3; grid-row: span 3;"></div>' +
            '        <div style="background: #000;"></div>' +
            '        <div style="background: #000;"></div>' +
            '        <div style="background: #000;"></div>' +
            '        <div style="background: #fff;"></div>' +
            '        <div style="background: #000;"></div>' +
            '        <div style="background: #000;"></div>' +
            '        <div style="background: #fff;"></div>' +
            '        <div style="background: #000;"></div>' +
            '        <div style="background: #fff;"></div>' +
            '        <div style="background: #fff; grid-column: span 3; grid-row: span 3;"></div>' +
            '        <div style="background: #000;"></div>' +
            '        <div style="background: #fff;"></div>' +
            '        <div style="background: #000;"></div>' +
            '        <div style="background: #000;"></div>' +
            '      </div>' +
            '    </div>' +
            '    <div class="text-center text-small text-muted mb-2">ID: ' + passportId + '</div>' +
            '    <button class="btn btn-primary btn-block mb-1" onclick="SV.toast(\'Passport saved (Simulation)\', \'success\')">Download Passport</button>' +
            '    <button class="btn btn-secondary btn-block" onclick="SV.logout()" style="background: rgba(239, 68, 68, 0.1); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.25); margin-top: 0.5rem; width: 100%;">Logout</button>' +
            '  </div>' +
            '</div>';
    };

    afterRender.passport = function () {};

    /* ==========================================================
       13. CERTIFICATES GALLERY PAGE (Mockup 17 Layout)
       ========================================================== */
    pages.certificates = function () {
        var certs = SV.state.certificates || [];
        var certHtml = '';

        if (certs.length === 0) {
            certHtml = '<div style="grid-column: span 3; text-align: center; padding: 3rem; background: var(--bg-surface); border: 1px dashed var(--glass-border); border-radius: var(--radius-lg); width: 100%;">' +
                '  <div style="font-size: 3rem; margin-bottom: 1rem;">🏆</div>' +
                '  <div style="font-size: 1.1rem; font-weight: 600; margin-bottom: 0.5rem;">No certificates earned yet</div>' +
                '  <p style="color: var(--text-secondary); font-size: 0.85rem; max-width: 400px; margin: 0 auto 1.5rem;">' +
                '    Enroll in and complete courses related to your Talent DNA to receive verified industry-grade certificates.' +
                '  </p>' +
                '  <button class="btn btn-primary btn-sm" onclick="SV.navigate(\'courses\')">Browse Courses</button>' +
                '</div>';
        } else {
            var colors = ['var(--accent-purple)', 'var(--accent-pink)', 'var(--accent-cyan)', 'var(--accent-emerald)', 'var(--accent-amber)'];
            for (var i = 0; i < certs.length; i++) {
                var c = certs[i];
                var color = colors[i % colors.length];
                certHtml += '<div class="cert-card" style="border: 2px solid ' + color + '; text-align: left; padding: 1.5rem;">' +
                    '  <div class="cert-icon" style="font-size: 2.5rem; margin-bottom: 10px;">🏆</div>' +
                    '  <div class="cert-name" style="font-size: 1.0rem; font-weight: 700; color: var(--text-primary); margin-bottom: 5px;">' + c.name + '</div>' +
                    '  <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 15px;">' + (c.issuer || 'SkillVerse Verified') + '</div>' +
                    '  <div class="cert-date" style="font-size: 0.75rem; color: var(--text-muted);">Issued ' + (c.date || new Date().toLocaleDateString(undefined, {month: 'long', year: 'numeric'})) + '</div>' +
                    '  <button class="btn btn-secondary btn-sm btn-block mt-3" onclick="SV.toast(\'Downloading ' + c.name.replace(/'/g, "\\'") + ' PDF...\', \'info\')">Download PDF</button>' +
                    '</div>';
            }
        }

        return '<div class="certificates-page">' +
            '  <div class="universe-header">' +
            '    <h1>Your Certificates 🏆</h1>' +
            '    <p style="color: var(--text-secondary)">Your verified achievement certificates.</p>' +
            '  </div>' +
            '  <div class="cert-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem;">' +
            '    ' + certHtml +
            '  </div>' +
            '</div>';
    };

    afterRender.certificates = function () {};

    /* ==========================================================
       14. AI CAREER MENTOR CHATBOT PAGE (Mockup 18 Layout)
       ========================================================== */
    pages.chatbot = function () {
        var chatHtml = '';
        var history = SV.state.chatHistory || [];

        for (var i = 0; i < history.length; i++) {
            var m = history[i];
            var botClass = m.role === 'bot' ? 'bot' : 'user';
            chatHtml += 
                '<div class="chat-message ' + botClass + '">' +
                '  <div class="chat-bubble">' + m.text + '</div>' +
                '</div>';
        }

        var suggestionsHtml = '';
        var suggestions = ['What skills should I learn to become a product designer?', 'How do I build a solid portfolio?', 'Vette my resume profile'];
        for (var i = 0; i < suggestions.length; i++) {
            suggestionsHtml += '<button class="chat-suggestion" onclick="window.SV.pages.sendChatMessage(\'' + suggestions[i] + '\')">' + suggestions[i] + '</button>';
        }

        return '<div class="chatbot-page" style="height: calc(100vh - 50px);">' +
            '  <div class="chat-header">' +
            '    <div class="chat-avatar">🤖</div>' +
            '    <div>' +
            '      <div class="chat-name">AI Career Mentor</div>' +
            '      <div class="chat-status">Your personal career guide</div>' +
            '    </div>' +
            '  </div>' +
            '  <div class="chat-messages" id="chat-messages-container">' +
            (chatHtml === '' ? '<div class="chat-message bot"><div class="chat-bubble">Hi Alex! How can I help you today?</div></div>' : chatHtml) +
            '    <div class="chat-message bot hidden" id="chat-typing-indicator">' +
            '      <div class="chat-bubble">' +
            '        <div class="chat-typing"><span></span><span></span><span></span></div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  <div class="chat-suggestions">' + suggestionsHtml + '</div>' +
            '  <div class="chat-input-area">' +
            '    <input type="text" class="chat-input" id="chat-input-field" placeholder="Type your message..." onkeypress="window.SV.pages.checkChatEnter(event)">' +
            '    <button class="chat-send-btn" onclick="window.SV.pages.submitChat()">➔</button>' +
            '  </div>' +
            '</div>';
    };

    window.SV.pages.checkChatEnter = function (event) {
        if (event.key === 'Enter') {
            window.SV.pages.submitChat();
        }
    };

    window.SV.pages.sendChatMessage = function (text) {
        if (!SV.state.chatHistory) SV.state.chatHistory = [];
        SV.state.chatHistory.push({ role: 'user', text: text, timestamp: new Date().toISOString() });
        SV.render();

        setTimeout(function () {
            var indicator = document.getElementById('chat-typing-indicator');
            if (indicator) indicator.classList.remove('hidden');
            window.SV.pages.scrollChat();

            setTimeout(function () {
                var res = SV.ai.chatResponse(text);
                SV.state.chatHistory.push({ role: 'bot', text: res.text, timestamp: new Date().toISOString() });
                SV.saveState();
                SV.render();
            }, 1000);
        }, 100);
    };

    window.SV.pages.submitChat = function () {
        var inp = document.getElementById('chat-input-field');
        if (inp && inp.value.trim() !== '') {
            var val = inp.value.trim();
            inp.value = '';
            window.SV.pages.sendChatMessage(val);
        }
    };

    window.SV.pages.scrollChat = function () {
        var el = document.getElementById('chat-messages-container');
        if (el) {
            el.scrollTop = el.scrollHeight;
        }
    };

    afterRender.chatbot = function () {
        window.SV.pages.scrollChat();
    };

    /* ==========================================================
       15. MOCK INTERVIEW SIMULATOR PAGE (Mockup 19 Layout)
       ========================================================== */
    var interviewState = {
        active: false,
        type: 'hr',
        currentRound: 0,
        questions: [],
        answers: [],
        scores: [],
        feedback: ''
    };

    pages.interview = function () {
        var html = '<div class="interview-page" style="display: flex; gap: 2rem; align-items: stretch; padding: 1.5rem; width:100%;">';

        if (!interviewState.active) {
            html += 
                '  <div style="flex: 1; display: flex; flex-direction: column; gap: 1.5rem; max-width: 800px; margin: 0 auto; width:100%;">' +
                '    <div class="universe-header" style="text-align: center; margin-bottom: 1rem;">' +
                '      <h1>AI Mock Interview Simulator 🎤</h1>' +
                '      <p style="color: var(--text-secondary)">Practice real-world scenarios. Our AI grades your communication, confidence, and relevance.</p>' +
                '    </div>' +
                '    ' +
                '    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">' +
                '      <div class="card" style="cursor: pointer; text-align: left; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem;" onclick="window.SV.pages.startInterview(\'hr\')">' +
                '        <div style="font-size: 2rem;">👤</div>' +
                '        <h3 style="font-family: var(--font-display); font-weight: 700; font-size: 1.15rem;">HR Interview</h3>' +
                '        <p style="font-size: 0.85rem; color: var(--text-secondary)">Test behavioral fit, career interest, team collaboration, and communication.</p>' +
                '      </div>' +
                '      <div class="card" style="cursor: pointer; text-align: left; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem;" onclick="window.SV.pages.startInterview(\'technical\')">' +
                '        <div style="font-size: 2rem;">💻</div>' +
                '        <h3 style="font-family: var(--font-display); font-weight: 700; font-size: 1.15rem;">Technical Interview</h3>' +
                '        <p style="font-size: 0.85rem; color: var(--text-secondary)">Challenge your engineering logic, web architecture, accessibility, and optimization skills.</p>' +
                '      </div>' +
                '      <div class="card" style="cursor: pointer; text-align: left; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem;" onclick="window.SV.pages.startInterview(\'freelance\')">' +
                '        <div style="font-size: 2rem;">🔗</div>' +
                '        <h3 style="font-family: var(--font-display); font-weight: 700; font-size: 1.15rem;">Freelance Interview</h3>' +
                '        <p style="font-size: 0.85rem; color: var(--text-secondary)">Negotiate project scope, handle silent clients, define pricing, and onboard clients.</p>' +
                '      </div>' +
                '      <div class="card" style="cursor: pointer; text-align: left; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem;" onclick="window.SV.pages.startInterview(\'startup\')">' +
                '        <div style="font-size: 2rem;">🚀</div>' +
                '        <h3 style="font-family: var(--font-display); font-weight: 700; font-size: 1.15rem;">Startup Pitch</h3>' +
                '        <p style="font-size: 0.85rem; color: var(--text-secondary)">Pitch your idea, explain go-to-market strategies, monetize, and handle competitors.</p>' +
                '      </div>' +
                '    </div>' +
                '  </div>';
        } else {
            var round = interviewState.currentRound;
            var qObj = interviewState.questions[round];
            var typeLabel = { hr: 'HR Fit', technical: 'Technical Design', freelance: 'Freelance Scope', startup: 'Startup Pitch' }[interviewState.type] || 'Interview';

            if (!qObj) {
                var sumConfidence = 0, sumComm = 0, sumProb = 0, sumRel = 0;
                interviewState.scores.forEach(function (s) {
                    sumConfidence += s.metrics.confidence;
                    sumComm += s.metrics.communication;
                    sumProb += s.metrics.problemSolving;
                    sumRel += s.metrics.relevance;
                });
                var roundsCount = interviewState.scores.length || 1;
                var avgConfidence = Math.round(sumConfidence / roundsCount);
                var avgComm = Math.round(sumComm / roundsCount);
                var avgProb = Math.round(sumProb / roundsCount);
                var avgRel = Math.round(sumRel / roundsCount);
                var overallScore = Math.round((avgConfidence + avgComm + avgProb + avgRel) / 4);

                html += 
                    '  <div class="interview-card" style="margin: 0 auto; max-width: 600px; text-align: center; width: 100%;">' +
                    '    <h2>Interview Complete 🎉</h2>' +
                    '    <p class="mt-1 mb-2" style="color: var(--text-secondary)">Evaluation metrics for your ' + typeLabel + ':</p>' +
                    '    <div style="display: flex; justify-content: center; margin: 1.5rem 0;">' +
                    '      ' + SV.utils.createCircleProgress(overallScore, 120, 'var(--accent-purple)') +
                    '    </div>' +
                    '    <div class="interview-results mb-3" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem; text-align: center;">' +
                    '      <div class="interview-metric" style="background:var(--bg-elevated); padding:0.75rem; border-radius:var(--radius-md);"><div class="metric-value" style="font-size:1.2rem; font-weight:800; color:var(--accent-purple);">' + avgConfidence + '%</div><div class="metric-label" style="font-size:0.7rem; color:var(--text-secondary);">Confidence</div></div>' +
                    '      <div class="interview-metric" style="background:var(--bg-elevated); padding:0.75rem; border-radius:var(--radius-md);"><div class="metric-value" style="font-size:1.2rem; font-weight:800; color:var(--accent-pink);">' + avgComm + '%</div><div class="metric-label" style="font-size:0.7rem; color:var(--text-secondary);">Communication</div></div>' +
                    '      <div class="interview-metric" style="background:var(--bg-elevated); padding:0.75rem; border-radius:var(--radius-md);"><div class="metric-value" style="font-size:1.2rem; font-weight:800; color:var(--accent-cyan);">' + avgProb + '%</div><div class="metric-label" style="font-size:0.7rem; color:var(--text-secondary);">Problem Solving</div></div>' +
                    '      <div class="interview-metric" style="background:var(--bg-elevated); padding:0.75rem; border-radius:var(--radius-md);"><div class="metric-value" style="font-size:1.2rem; font-weight:800; color:var(--accent-emerald);">' + avgRel + '%</div><div class="metric-label" style="font-size:0.7rem; color:var(--text-secondary);">Relevance</div></div>' +
                    '    </div>' +
                    '    <div class="narrative" style="padding: 1rem; background: var(--bg-elevated); border-radius: var(--radius-md); font-size: 0.85rem; line-height: 1.5; color: var(--text-secondary); text-align: left; margin-bottom: 1.5rem;">' +
                    '      <strong>AI Feedback & Improvement Tips:</strong><br>' +
                    '      ' + (interviewState.scores[roundsCount-1] ? interviewState.scores[roundsCount-1].feedback : 'Great progress! Practice regularly to improve structure and communication.') +
                    '    </div>' +
                    '    <button class="btn btn-primary btn-block" onclick="window.SV.pages.exitInterview()">Back to Simulator Hub</button>' +
                    '  </div>';
            } else {
                html += 
                    '  <!-- Left Column - Video Mentor Placeholder -->' +
                    '  <div style="flex: 1.2; background: #000; border-radius: var(--radius-lg); border: 1px solid var(--glass-border); display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 350px; position: relative; overflow: hidden; box-shadow: var(--shadow-glow);">' +
                    '    <!-- Avatar of mentor -->' +
                    '    <div style="width: 100px; height: 100px; border-radius: 50%; background: var(--gradient-hero); display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: 700; color: #fff;">👩‍🏫</div>' +
                    '    <div style="margin-top: 1rem; font-weight: 600; font-size: 1.1rem; color: #fff;">Interviewer (AI)</div>' +
                    '    <div class="tag tag-purple tag-sm" style="position: absolute; bottom: 1rem; right: 1rem;">🔴 Rec</div>' +
                    '  </div>' +
                    '  ' +
                    '  <!-- Right Column - Interview Panel -->' +
                    '  <div style="flex: 1;" class="interview-card">' +
                    '    <div class="interview-header" style="display:flex; justify-content:space-between; align-items:center;">' +
                    '      <span class="interview-round" style="font-weight:700;">' + typeLabel + ' — Round ' + (round + 1) + '</span>' +
                    '      <span class="tag tag-purple">' + qObj.category + '</span>' +
                    '    </div>' +
                    '    <div class="interview-question" style="font-size: 1.15rem; font-weight: 600; line-height: 1.5; margin: 1rem 0;">' + qObj.question + '</div>' +
                    '    <div style="background: rgba(139,92,246,0.05); padding: 0.75rem; border-radius: var(--radius-md); font-size: 0.8rem; color: var(--text-secondary); border-left: 3px solid var(--accent-purple); margin-bottom: 1rem;">' +
                    '      💡 <strong>Tip:</strong> ' + qObj.tips +
                    '    </div>' +
                    '    ' +
                    '    <div class="interview-answer-area">' +
                    '      <textarea class="form-input form-textarea" id="interview-text-area" placeholder="Type your response here in detail..." style="min-height: 140px; font-size: 0.9rem;"></textarea>' +
                    '    </div>' +
                    '    ' +
                    '    <div class="flex-between mt-2">' +
                    '      <button class="btn btn-ghost btn-sm" onclick="window.SV.pages.exitInterview()">Quit</button>' +
                    '      <button class="btn btn-primary btn-sm" onclick="window.SV.pages.submitAnswer()">Submit Response</button>' +
                    '    </div>' +
                    '  </div>';
            }
        }

        html += '</div>';
        return html;
    };

    window.SV.pages.startInterview = function (type) {
        interviewState.active = true;
        interviewState.type = type || 'hr';
        interviewState.currentRound = 0;
        interviewState.answers = [];
        interviewState.scores = [];
        interviewState.questions = [
            SV.ai.getInterviewQuestion(type, 1),
            SV.ai.getInterviewQuestion(type, 2),
            SV.ai.getInterviewQuestion(type, 3)
        ];
        SV.render();
    };

    window.SV.pages.submitAnswer = function () {
        var ta = document.getElementById('interview-text-area');
        if (ta && ta.value.trim().length >= 20) {
            var answer = ta.value.trim();
            var round = interviewState.currentRound;
            var q = interviewState.questions[round];

            var scoreResult = SV.ai.scoreInterview(answer, q.category);
            interviewState.answers.push(answer);
            interviewState.scores.push(scoreResult);

            interviewState.currentRound++;
            SV.render();
        } else {
            SV.toast('Please write a response of at least 20 characters.', 'warning');
        }
    };

    window.SV.pages.exitInterview = function () {
        interviewState.active = false;
        SV.render();
    };

    afterRender.interview = function () {};

    /* ==========================================================
       16. SETTINGS PAGE (Mockup 20 Layout)
       ========================================================== */
    pages.settings = function () {
        var u = SV.state.user || { name: 'Alex Johnson', email: 'alexjohnson@gmail.com' };
        var settings = SV.state.settings || { notifications: true, darkMode: true, sound: true, language: 'en' };
        var phoneVal = u.phone || '';
        var professionVal = (SV.state.onboardingData && SV.state.onboardingData.role) || '';

        return '<div class="settings-page" style="display: flex; gap: 2rem; align-items: stretch; width: 100%;">' +
            '  ' +
            '  <!-- Left Column (Menu Options) -->' +
            '  <div style="flex: 0.8; border-right: 1px solid var(--glass-border); padding-right: 2rem; display: flex; flex-direction: column; gap: 0.75rem;">' +
            '    <div style="font-weight: 700; font-size: 1.25rem;" class="mb-2">Profile Settings</div>' +
            '    <button class="sidebar-item active" style="margin: 0; border-radius: var(--radius-md);">👤 Profile Settings</button>' +
            '    <button class="sidebar-item" style="margin: 0; border-radius: var(--radius-md);" onclick="window.SV.avatar.navigate()">🎭 Customize Avatar</button>' +
            '    <button class="sidebar-item" style="margin: 0; border-radius: var(--radius-md);" onclick="window.SV.guild.navigate()">👥 Manage Guild</button>' +
            '    <button class="sidebar-item" style="margin: 0; border-radius: var(--radius-md);" onclick="SV.toast(\'Account settings (Simulation)\', \'info\')">🔑 Account Settings</button>' +
            '    <button class="sidebar-item" style="margin: 0; border-radius: var(--radius-md);" onclick="SV.toast(\'Notification preferences (Simulation)\', \'info\')">🔔 Notifications Settings</button>' +
            '    <button class="sidebar-item" style="margin: 0; border-radius: var(--radius-md);" onclick="SV.toast(\'Privacy settings (Simulation)\', \'info\')">🔒 Privacy Settings</button>' +
            '    <button class="sidebar-item" style="margin: 0; border-radius: var(--radius-md);" onclick="SV.toast(\'Language selection (Simulation)\', \'info\')">🌐 Language</button>' +
            '    <button class="sidebar-item" style="margin: 0; border-radius: var(--radius-md);" onclick="SV.toast(\'Help center (Simulation)\', \'info\')">ℹ️ Help & Support</button>' +
            '    <button class="sidebar-item" style="margin: 0; border-radius: var(--radius-md);" onclick="window.SV.pages.logoutApp()">➔ Logout</button>' +
            '  </div>' +
            '  ' +
            '  <!-- Right Column (Profile Edit Fields) -->' +
            '  <div style="flex: 2.2;" class="card">' +
            '    <h2 class="mb-3" style="font-family: var(--font-display); font-weight: 800; font-size: 1.5rem;">Profile Settings</h2>' +
            '    ' +
            '    <div class="form-group">' +
            '      <label class="form-label">Full Name</label>' +
            '      <input type="text" class="form-input" id="settings-name" value="' + u.name + '">' +
            '    </div>' +
            '    <div class="form-group">' +
            '      <label class="form-label">Email</label>' +
            '      <input type="email" class="form-input" id="settings-email" value="' + u.email + '">' +
            '    </div>' +
            '    <div class="form-group">' +
            '      <label class="form-label">Phone</label>' +
            '      <input type="text" class="form-input" id="settings-phone" value="' + phoneVal + '" placeholder="e.g. +1 555-0199">' +
            '    </div>' +
            '    <div class="form-group">' +
            '      <label class="form-label">Profession</label>' +
            '      <input type="text" class="form-input" id="settings-profession" value="' + professionVal + '" placeholder="e.g. UI/UX Designer">' +
            '    </div>' +
            '    ' +
            '    <div class="flex-between mt-3">' +
            '      <button class="btn btn-danger btn-sm" onclick="window.SV.pages.resetApp()">Reset Profile Data</button>' +
            '      <button class="btn btn-primary" onclick="window.SV.pages.saveSystemSettings()">Save Changes</button>' +
            '    </div>' +
            '  </div>' +
            '  ' +
            '</div>';
    };

    window.SV.pages.saveSystemSettings = function () {
        var nameInput = document.getElementById('settings-name').value || 'Alex';
        var emailInput = document.getElementById('settings-email').value || 'alex@gmail.com';
        var phoneInput = document.getElementById('settings-phone').value || '';
        var professionInput = document.getElementById('settings-profession').value || '';

        if (SV.state.user) {
            SV.state.user.name = nameInput;
            SV.state.user.email = emailInput;
            SV.state.user.phone = phoneInput;
        }

        if (!SV.state.onboardingData) {
            SV.state.onboardingData = {};
        }
        SV.state.onboardingData.role = professionInput;

        SV.saveState();
        SV.toast('System preferences successfully updated!', 'success');
        SV.render();
    };

    window.SV.pages.resetApp = function () {
        if (confirm('Are you absolutely sure you want to clear your verified Talent DNA, level, and game progress?')) {
            SV.resetState();
            SV.navigate('landing');
            SV.toast('All dashboard profile data reset.', 'info');
        }
    };

    window.SV.pages.logoutApp = function () {
        SV.logout();
    };

    afterRender.settings = function () {};

    /* ==========================================================
       17. RESUME BUILDER PAGE
       ========================================================== */
    var resumeClosure = {
        name: '',
        role: '',
        experience: '',
        education: '',
        skills: '',
        generated: null
    };

    pages.resume = function () {
        if (!resumeClosure.name && SV.state.onboardingData) {
            resumeClosure.name = SV.state.onboardingData.name || '';
            resumeClosure.role = SV.state.onboardingData.role || '';
            resumeClosure.education = SV.state.onboardingData.education || '';
            resumeClosure.skills = (SV.state.onboardingData.skills || []).join(', ');
        }

        var resultsHtml = '';
        if (resumeClosure.generated) {
            var g = resumeClosure.generated;
            resultsHtml = 
                '<div style="margin-top: 2rem; display: flex; flex-direction: column; gap: 1.5rem; width: 100%;">' +
                '  <div class="tabs" id="resume-tabs">' +
                '    <button class="tab active" onclick="window.SV.pages.switchResumeTab(\'tab-res\')">Resume Layout</button>' +
                '    <button class="tab" onclick="window.SV.pages.switchResumeTab(\'tab-li\')">LinkedIn Summary</button>' +
                '    <button class="tab" onclick="window.SV.pages.switchResumeTab(\'tab-bio\')">Portfolio Bio</button>' +
                '    <button class="tab" onclick="window.SV.pages.switchResumeTab(\'tab-cl\')">Cover Letter</button>' +
                '  </div>' +
                '  ' +
                '  <!-- Resume Sheet Preview -->' +
                '  <div id="tab-res" class="resume-tab-content card" style="background:#fff; color:#111; font-family:serif; padding:2.5rem; text-align:left; border-radius:var(--radius-md); box-shadow:var(--shadow-lg);">' +
                '    <div style="text-align:center; border-bottom:2px solid #333; padding-bottom:1rem; margin-bottom:1.5rem;">' +
                '      <h2 style="font-size:1.8rem; font-weight:bold; margin-bottom:0.25rem; color:#111;">' + g.name + '</h2>' +
                '      <div style="font-size:1rem; color:#555;">' + g.role + '</div>' +
                '      <div style="font-size:0.85rem; color:#666; margin-top:0.25rem;">Email: ' + (SV.state.user ? SV.state.user.email : 'alex@skillverse.ai') + ' | Web: skillverse.ai/portfolio/' + g.name.toLowerCase().replace(/\s+/g, '') + '</div>' +
                '    </div>' +
                '    ' +
                '    <div style="margin-bottom:1.5rem;">' +
                '      <h3 style="font-size:1.1rem; border-bottom:1px solid #ddd; padding-bottom:2px; font-weight:bold; text-transform:uppercase; color:#111; margin-bottom: 0.5rem;">Professional Summary</h3>' +
                '      <p style="font-size:0.9rem; margin-top:0.5rem; line-height:1.5; color:#222;">' + g.linkedinSummary + '</p>' +
                '    </div>' +
                '    ' +
                '    <div style="margin-bottom:1.5rem;">' +
                '      <h3 style="font-size:1.1rem; border-bottom:1px solid #ddd; padding-bottom:2px; font-weight:bold; text-transform:uppercase; color:#111; margin-bottom: 0.5rem;">Experience</h3>' +
                '      <div style="margin-top:0.5rem;">' +
                '        <div style="display:flex; justify-content:space-between; font-weight:bold; font-size:0.95rem; color:#111;">' +
                '          <span>Lead ' + g.role + '</span>' +
                '          <span>Present</span>' +
                '        </div>' +
                '        <div style="font-style:italic; font-size:0.85rem; color:#555; margin-bottom:0.4rem;">Self-Employed / Freelance | ' + g.experience + '</div>' +
                '        <ul style="font-size:0.9rem; padding-left:1.25rem; margin:0; line-height:1.5; color:#222;">' +
                '          <li>' + g.resumeBullets[0] + '</li>' +
                '          <li>' + g.resumeBullets[1] + '</li>' +
                '          <li>' + g.resumeBullets[2] + '</li>' +
                '        </ul>' +
                '      </div>' +
                '    </div>' +
                '    ' +
                '    <div style="margin-bottom:1.5rem;">' +
                '      <h3 style="font-size:1.1rem; border-bottom:1px solid #ddd; padding-bottom:2px; font-weight:bold; text-transform:uppercase; color:#111; margin-bottom: 0.5rem;">Education</h3>' +
                '      <div style="margin-top:0.5rem; display:flex; justify-content:space-between; font-size:0.9rem; color:#222;">' +
                '        <span style="font-weight:bold; color:#111;">' + g.education + '</span>' +
                '        <span>2020 - 2024</span>' +
                '      </div>' +
                '    </div>' +
                '    ' +
                '    <div>' +
                '      <h3 style="font-size:1.1rem; border-bottom:1px solid #ddd; padding-bottom:2px; font-weight:bold; text-transform:uppercase; color:#111; margin-bottom: 0.5rem;">Skills</h3>' +
                '      <p style="font-size:0.9rem; margin-top:0.5rem; color:#222;">' + g.skills + '</p>' +
                '    </div>' +
                '  </div>' +
                '  ' +
                '  <div id="tab-li" class="resume-tab-content card hidden" style="line-height:1.6;">' +
                '    <h3>LinkedIn Profile Summary</h3>' +
                '    <p class="text-secondary mt-1">' + g.linkedinSummary + '</p>' +
                '    <button class="btn btn-secondary btn-sm mt-2" onclick="window.SV.pages.copyTextToClipboard(\'' + g.linkedinSummary.replace(/'/g, "\\'").replace(/"/g, '\\"') + '\')">Copy to Clipboard 📋</button>' +
                '  </div>' +
                '  ' +
                '  <div id="tab-bio" class="resume-tab-content card hidden" style="line-height:1.6;">' +
                '    <h3>Portfolio Bio</h3>' +
                '    <p class="text-secondary mt-1">' + g.portfolioBio + '</p>' +
                '    <button class="btn btn-secondary btn-sm mt-2" onclick="window.SV.pages.copyTextToClipboard(\'' + g.portfolioBio.replace(/'/g, "\\'").replace(/"/g, '\\"') + '\')">Copy to Clipboard 📋</button>' +
                '  </div>' +
                '  ' +
                '  <div id="tab-cl" class="resume-tab-content card hidden" style="line-height:1.6; white-space:pre-wrap; font-family:monospace; font-size:0.9rem; padding:2rem;">' +
                g.coverLetter +
                '\n\n' +
                '    <button class="btn btn-secondary btn-sm mt-2" onclick="window.SV.pages.copyTextToClipboard(\'' + g.coverLetter.replace(/\n/g, '\\n').replace(/'/g, "\\'").replace(/"/g, '\\"') + '\')">Copy to Clipboard 📋</button>' +
                '  </div>' +
                '  ' +
                '  <div style="text-align:center;">' +
                '    <button class="btn btn-primary" onclick="window.SV.pages.printResume()">Export to PDF 🖨️</button>' +
                '  </div>' +
                '</div>';
        }

        return '<div class="resume-page" style="max-width:800px; margin:0 auto; padding:1.5rem; width:100%;">' +
            '  <div class="universe-header">' +
            '    <h1>AI Resume & Profile Builder 📄</h1>' +
            '    <p style="color:var(--text-secondary)">Build a premium resume and profiles mapped to your verified SkillVerse strengths.</p>' +
            '  </div>' +
            '  ' +
            '  <div class="card">' +
            '    <div class="form-group">' +
            '      <label class="form-label" for="res-name">Full Name</label>' +
            '      <input type="text" class="form-input" id="res-name" value="' + resumeClosure.name + '" oninput="window.SV.pages.updateResumeField(\'name\', this.value)">' +
            '    </div>' +
            '    <div class="form-group">' +
            '      <label class="form-label" for="res-role">Targeted Role</label>' +
            '      <input type="text" class="form-input" id="res-role" value="' + resumeClosure.role + '" oninput="window.SV.pages.updateResumeField(\'role\', this.value)">' +
            '    </div>' +
            '    <div class="form-group">' +
            '      <label class="form-label" for="res-exp">Experience Summary / Level</label>' +
            '      <input type="text" class="form-input" id="res-exp" placeholder="e.g. 2 years of design experience" value="' + resumeClosure.experience + '" oninput="window.SV.pages.updateResumeField(\'experience\', this.value)">' +
            '    </div>' +
            '    <div class="form-group">' +
            '      <label class="form-label" for="res-edu">Education Details</label>' +
            '      <input type="text" class="form-input" id="res-edu" value="' + resumeClosure.education + '" oninput="window.SV.pages.updateResumeField(\'education\', this.value)">' +
            '    </div>' +
            '    <div class="form-group">' +
            '      <label class="form-label" for="res-skills">Core Skills (Comma separated)</label>' +
            '      <input type="text" class="form-input" id="res-skills" value="' + resumeClosure.skills + '" oninput="window.SV.pages.updateResumeField(\'skills\', this.value)">' +
            '    </div>' +
            '    <button class="btn btn-primary btn-block" onclick="window.SV.pages.generateResume()">Generate AI Resume & Profiles</button>' +
            '  </div>' +
            '  ' + resultsHtml +
            '</div>';
    };

    window.SV.pages.updateResumeField = function (field, value) {
        resumeClosure[field] = value;
    };

    window.SV.pages.generateResume = function () {
        if (!resumeClosure.name || !resumeClosure.role || !resumeClosure.skills) {
            SV.toast('Please fill in Name, Target Role, and Skills to generate profiles.', 'warning');
            return;
        }

        SV.showLoading('Analyzing your Talent DNA & compiling resume templates...');
        setTimeout(function () {
            SV.hideLoading();
            var skillsArr = resumeClosure.skills.split(',').map(function (s) { return s.trim(); });
            resumeClosure.generated = SV.ai.generateResumeData({
                name: resumeClosure.name,
                role: resumeClosure.role,
                experience: resumeClosure.experience,
                education: resumeClosure.education,
                skills: skillsArr
            });
            SV.render();
            SV.toast('Resume and profiles generated!', 'success');
        }, 1000);
    };

    window.SV.pages.switchResumeTab = function (tabId) {
        var contents = document.querySelectorAll('.resume-tab-content');
        for (var i = 0; i < contents.length; i++) {
            contents[i].classList.add('hidden');
        }
        document.getElementById(tabId).classList.remove('hidden');

        var tabs = document.querySelectorAll('#resume-tabs .tab');
        for (var i = 0; i < tabs.length; i++) {
            tabs[i].classList.remove('active');
        }
        event.currentTarget.classList.add('active');
    };

    window.SV.pages.copyTextToClipboard = function (txt) {
        navigator.clipboard.writeText(txt);
        SV.toast('Copied to clipboard!', 'success');
    };

    window.SV.pages.printResume = function () {
        if (!resumeClosure.generated) return;
        var printContent = document.getElementById('tab-res').innerHTML;
        var win = window.open('', '_blank');
        win.document.write('<html><head><title>Resume - ' + resumeClosure.generated.name + '</title>');
        win.document.write('<style>body{font-family:serif;padding:2rem;color:#111;}h2,h3{margin:0;font-weight:bold;text-transform:uppercase;}h2{font-size:24px;text-align:center;}h3{font-size:16px;border-bottom:1px solid #333;padding-bottom:2px;margin-top:20px;margin-bottom:10px;}ul{padding-left:20px;margin-top:5px;}li{margin-bottom:5px;font-size:14px;}p{font-size:14px;line-height:1.5;margin:5px 0;}</style></head><body>');
        win.document.write(printContent);
        win.document.write('</body></html>');
        win.document.close();
        win.focus();
        setTimeout(function () {
            win.print();
            win.close();
        }, 500);
    };

    /* ==========================================================
       18. COMMUNITY LEARNING HUB PAGE
       ========================================================== */
    var communityClosure = {
        activeRoom: 'tech',
        chatHistory: {
            tech: [],
            design: [],
            business: []
        }
    };

    pages.community = function () {
        var room = communityClosure.activeRoom;
        
        var chatHtml = '';
        var msgs = communityClosure.chatHistory[room] || [];
        if (msgs.length === 0) {
            chatHtml = '<div style="text-align:center; color:var(--text-muted); font-size:0.9rem; padding:2rem; margin:auto 0;">No discussion history yet. Be the first to start the conversation!</div>';
        } else {
            msgs.forEach(function (m) {
                var isMe = m.user === 'You' ? 'user' : 'bot';
                chatHtml += 
                    '<div class="chat-message ' + isMe + '">' +
                    '  <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:2px;">' + m.user + ' · ' + (m.time || 'Now') + '</div>' +
                    '  <div class="chat-bubble">' + m.text + '</div>' +
                    '</div>';
            });
        }

        var leaderboardUsers = [
            { name: 'You', level: SV.state.level, xp: SV.state.xp, badgeIcon: '⭐' }
        ];
        leaderboardUsers.sort(function (a, b) { return b.xp - a.xp; });
        
        var leaderboardHtml = '';
        leaderboardUsers.forEach(function (u, i) {
            var rankClass = '#' + (i + 1);
            var highlight = u.name === 'You' ? 'background:rgba(139,92,246,0.15);' : '';
            leaderboardHtml += 
                '<tr style="border-bottom: 1px solid var(--glass-border); ' + highlight + '">' +
                '  <td style="padding:0.75rem; font-weight:bold; font-size:0.85rem;">' + rankClass + '</td>' +
                '  <td style="padding:0.75rem; font-size:0.85rem; font-weight:600;">' + u.badgeIcon + ' ' + u.name + '</td>' +
                '  <td style="padding:0.75rem; font-size:0.85rem; text-align:center;">Lvl ' + u.level + '</td>' +
                '  <td style="padding:0.75rem; font-size:0.85rem; text-align:right; font-weight:700; color:var(--accent-purple);">' + u.xp + ' XP</td>' +
                '</tr>';
        });

        // Load mentors dynamically from verified DB registry list
        var mentors = (SV.state.mentors || SV.data.mentors || []).filter(function (m) { return m.verified === true; });
        var mentorsHtml = '';
        if (mentors.length === 0) {
            mentorsHtml = '<div style="font-size:0.8rem; color:var(--text-muted); text-align:center; padding:1.5rem;">No verified industry mentors available in catalog yet.</div>';
        } else {
            mentors.forEach(function (m) {
                mentorsHtml += 
                    '<div class="card mb-1" style="padding:0.75rem; display:flex; align-items:center; gap:0.75rem; border-color:var(--glass-border); background:var(--bg-surface);">' +
                    '  <div style="font-size:1.5rem;">👨‍🏫</div>' +
                    '  <div style="flex:1;">' +
                    '    <div style="font-weight:600; font-size:0.85rem;">' + m.name + '</div>' +
                    '    <div style="font-size:0.75rem; color:var(--text-muted);">' + m.role + '</div>' +
                    '  </div>' +
                    '  <button class="btn btn-secondary btn-sm" style="padding:0.25rem 0.6rem; font-size:0.75rem;" onclick="SV.toast(\'Mentorship booking requested! We will email you slot details.\', \'success\')">Book Slot</button>' +
                    '</div>';
            });
        }

        return '<div class="community-page" style="display:flex; gap:1.5rem; align-items:stretch; padding:1rem; width: 100%;">' +
            '  ' +
            '  <!-- Left Panel: Chat Rooms & Mentors -->' +
            '  <div style="flex:1; display:flex; flex-direction:column; gap:1.5rem;">' +
            '    <div class="card" style="padding:1.25rem;">' +
            '      <h3 class="mb-2">Discussion Rooms</h3>' +
            '      <div style="display:flex; flex-direction:column; gap:0.5rem;">' +
            '        <button class="sidebar-item ' + (room === 'tech' ? 'active' : '') + '" style="margin:0; border-radius:var(--radius-md);" onclick="window.SV.pages.switchRoom(\'tech\')">💻 Tech Lounge</button>' +
            '        <button class="sidebar-item ' + (room === 'design' ? 'active' : '') + '" style="margin:0; border-radius:var(--radius-md);" onclick="window.SV.pages.switchRoom(\'design\')">🎨 Design Lounge</button>' +
            '        <button class="sidebar-item ' + (room === 'business' ? 'active' : '') + '" style="margin:0; border-radius:var(--radius-md);" onclick="window.SV.pages.switchRoom(\'business\')">📊 Business Lounge</button>' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <div class="card" style="padding:1.25rem;">' +
            '      <h3 class="mb-2">Career Mentors</h3>' +
            '      <div>' + mentorsHtml + '</div>' +
            '    </div>' +
            '  </div>' +
            '  ' +
            '  <!-- Middle Panel: Chat Feed -->' +
            '  <div style="flex:1.8; display:flex; flex-direction:column; background:var(--bg-surface); border:1px solid var(--glass-border); border-radius:var(--radius-lg); height:calc(100vh - 80px); overflow:hidden;">' +
            '    <div class="chat-header" style="background:rgba(255,255,255,0.02);">' +
            '      <div class="chat-avatar">' + (room === 'tech' ? '💻' : room === 'design' ? '🎨' : '📊') + '</div>' +
            '      <div>' +
            '        <div class="chat-name" style="text-transform:capitalize;">' + room + ' Discussion Room</div>' +
            '        <div class="chat-status">Live community chat</div>' +
            '      </div>' +
            '    </div>' +
            '    ' +
            '    <div class="chat-messages" id="community-messages" style="flex:1; overflow-y:auto; padding:1.25rem; display:flex; flex-direction:column; gap:0.75rem;">' +
            '      ' + chatHtml +
            '    </div>' +
            '    ' +
            '    <div class="chat-input-area" style="padding:0.75rem; border-top:1px solid var(--glass-border); display:flex; gap:0.5rem; background:rgba(0,0,0,0.2);">' +
            '      <input type="text" class="chat-input" id="community-input" placeholder="Say something in #' + room + '..." style="flex:1; padding:0.6rem 1rem; border-radius:var(--radius-md);" onkeypress="window.SV.pages.checkCommunityEnter(event)">' +
            '      <button class="chat-send-btn" style="width:40px; height:40px; border-radius:50%; border:none; background:var(--accent-purple); color:white; font-size:1.1rem; cursor:pointer; display:flex; align-items:center; justify-content:center;" onclick="window.SV.pages.submitCommunityMessage()">➔</button>' +
            '      <button class="btn btn-secondary btn-icon" style="border-radius:50%; border:none; cursor:pointer; width:40px; height:40px;" onclick="SV.toast(\'Feature coming soon (File attachments require Firebase Storage)\', \'info\')">📎</button>' +
            '    </div>' +
            '  </div>' +
            '  ' +
            '  <!-- Right Panel: Leaderboard -->' +
            '  <div style="flex:1.2; display:flex; flex-direction:column;">' +
            '    <div class="card" style="padding:1.25rem; flex:1; display:flex; flex-direction:column;">' +
            '      <h3 style="font-family:var(--font-display); font-weight:800; font-size:1.15rem;" class="mb-2">XP Leaderboard 🏆</h3>' +
            '      <div style="flex:1; overflow-y:auto;">' +
            '        <table style="width:100%; border-collapse:collapse;">' +
            '          <thead>' +
            '            <tr style="border-bottom:1px solid var(--glass-border); text-align:left; color:var(--text-muted); font-size:0.75rem;">' +
            '              <th style="padding:0.5rem;">Rank</th>' +
            '              <th style="padding:0.5rem;">User</th>' +
            '              <th style="padding:0.5rem; text-align:center;">Lvl</th>' +
            '              <th style="padding:0.5rem; text-align:right;">Score</th>' +
            '            </tr>' +
            '          </thead>' +
            '          <tbody>' + leaderboardHtml + '</tbody>' +
            '        </table>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  ' +
            '</div>';
    };

    window.SV.pages.switchRoom = function (room) {
        communityClosure.activeRoom = room;
        SV.render();
    };

    window.SV.pages.checkCommunityEnter = function (event) {
        if (event.key === 'Enter') {
            window.SV.pages.submitCommunityMessage();
        }
    };

    window.SV.pages.submitCommunityMessage = function () {
        var input = document.getElementById('community-input');
        if (input && input.value.trim() !== '') {
            var val = input.value.trim();
            var room = communityClosure.activeRoom;
            
            communityClosure.chatHistory[room].push({
                user: 'You',
                text: val,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
            input.value = '';
            SV.render();
            window.SV.pages.scrollCommunityChat();
        }
    };

    window.SV.pages.scrollCommunityChat = function () {
        var el = document.getElementById('community-messages');
        if (el) {
            el.scrollTop = el.scrollHeight;
        }
    };

    /* ==========================================================
       19. ADMIN PANEL DASHBOARD PAGE
       ========================================================== */
    var adminClosure = {
        activeTab: 'users',
        users: [],
        courses: [],
        jobs: [],
        mentors: []
    };

    pages.admin = function () {
        return '<div class="page" style="max-width: 600px; margin: 4rem auto;">' +
            '  <div class="card card-glass text-center" style="padding: 3rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border); box-shadow: var(--shadow-glow);">' +
            '    <span style="font-size: 4rem; display: block; margin-bottom: 1.5rem; animation: pulse 2s infinite;">🛡️</span>' +
            '    <h1 style="font-family: var(--font-display); font-size: 2rem; font-weight: 800; margin-bottom: 1rem;" class="text-gradient">Admin Portal Redirect</h1>' +
            '    <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 2rem; font-size: 0.95rem;">' +
            '      To guarantee data isolation and proper proctoring environment controls, the ' +
            '      <strong>SkillVerse AI Admin Control Center</strong> is hosted on a dedicated port.' +
            '    </p>' +
            '    <a href="http://localhost:8081/" target="_blank" class="btn btn-primary btn-lg btn-block" style="text-decoration: none; justify-content: center;">' +
            '      Launch Admin Panel (Port 8081) →' +
            '    </a>' +
            '    <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 1.5rem;">' +
            '      Link opens in a new browser tab. Make sure the admin server is running.' +
            '    </div>' +
            '  </div>' +
            '</div>';
    };

    window.SV.pages.switchAdminTab = function (tab) {
        adminClosure.activeTab = tab;
        SV.render();
    };

    window.SV.pages.adminToggleUser = function (userId) {
        var u = adminClosure.users.find(function (x) { return x.id === userId; });
        if (u) {
            u.status = u.status === 'Active' ? 'Blocked' : 'Active';
            SV.render();
            SV.toast('User ' + u.name + ' status updated to ' + u.status + '.', 'success');
        }
    };

    window.SV.pages.adminDeleteCourse = function (courseId) {
        adminClosure.courses = adminClosure.courses.filter(function (x) { return x.id !== courseId; });
        SV.render();
        SV.toast('Course removed from catalogue.', 'success');
    };

    window.SV.pages.adminDeleteJob = function (jobId) {
        adminClosure.jobs = adminClosure.jobs.filter(function (x) { return x.id !== jobId; });
        SV.render();
        SV.toast('Job listing removed successfully.', 'success');
    };

    window.SV.pages.adminToggleMentor = function (index) {
        var m = adminClosure.mentors[index];
        if (m) {
            m.verified = !m.verified;
            SV.render();
            SV.toast('Mentor verification updated successfully.', 'success');
        }
    };

    window.SV.pages.adminAddCourseModal = function () {
        var html = 
            '<h2>Add New Course</h2>' +
            '<div class="form-group mt-2">' +
            '  <label class="form-label" for="add-c-title">Course Title</label>' +
            '  <input type="text" class="form-input" id="add-c-title" placeholder="e.g. Advanced Machine Learning">' +
            '</div>' +
            '<div class="form-group">' +
            '  <label class="form-label" for="add-c-prov">Provider</label>' +
            '  <input type="text" class="form-input" id="add-c-prov" placeholder="e.g. Stanford University">' +
            '</div>' +
            '<div class="form-group">' +
            '  <label class="form-label" for="add-c-level">Level</label>' +
            '  <select class="form-input" id="add-c-level">' +
            '    <option value="Beginner">Beginner</option>' +
            '    <option value="Intermediate">Intermediate</option>' +
            '    <option value="Advanced">Advanced</option>' +
            '  </select>' +
            '</div>' +
            '<div class="flex mt-3" style="gap:1rem;">' +
            '  <button class="btn btn-primary" onclick="window.SV.pages.adminSaveCourse()">Save Course</button>' +
            '  <button class="btn btn-secondary" onclick="SV.hideModal()">Cancel</button>' +
            '</div>';
        SV.showModal(html);
    };

    window.SV.pages.adminSaveCourse = function () {
        var title = document.getElementById('add-c-title').value;
        var provider = document.getElementById('add-c-prov').value;
        var level = document.getElementById('add-c-level').value;

        if (title && provider) {
            adminClosure.courses.push({
                id: 'course-' + Date.now(),
                title: title,
                provider: provider,
                level: level
            });
            SV.hideModal();
            SV.render();
            SV.toast('New course added to catalogue!', 'success');
        } else {
            SV.toast('Please fill all fields', 'warning');
        }
    };

    window.SV.pages.adminAddJobModal = function () {
        var html = 
            '<h2>Post New Job Listing</h2>' +
            '<div class="form-group mt-2">' +
            '  <label class="form-label" for="add-j-title">Job Title</label>' +
            '  <input type="text" class="form-input" id="add-j-title" placeholder="e.g. Cloud Engineer Intern">' +
            '</div>' +
            '<div class="form-group">' +
            '  <label class="form-label" for="add-j-comp">Company</label>' +
            '  <input type="text" class="form-input" id="add-j-comp" placeholder="e.g. Google">' +
            '</div>' +
            '<div class="form-group">' +
            '  <label class="form-label" for="add-j-loc">Location</label>' +
            '  <input type="text" class="form-input" id="add-j-loc" placeholder="e.g. Remote / Bangalore">' +
            '</div>' +
            '<div class="flex mt-3" style="gap:1rem;">' +
            '  <button class="btn btn-primary" onclick="window.SV.pages.adminSaveJob()">Post Job</button>' +
            '  <button class="btn btn-secondary" onclick="SV.hideModal()">Cancel</button>' +
            '</div>';
        SV.showModal(html);
    };

    window.SV.pages.adminSaveJob = function () {
        var title = document.getElementById('add-j-title').value;
        var company = document.getElementById('add-j-comp').value;
        var location = document.getElementById('add-j-loc').value;

        if (title && company && location) {
            adminClosure.jobs.push({
                id: 'opp-' + Date.now(),
                title: title,
                company: company,
                location: location
            });
            SV.hideModal();
            SV.render();
            SV.toast('New job posting created successfully!', 'success');
        } else {
            SV.toast('Please fill all fields', 'warning');
        }
    };

    window.SV.pages.adminAddMentorModal = function () {
        var html = 
            '<h2>Register Industry Mentor</h2>' +
            '<div class="form-group mt-2">' +
            '  <label class="form-label" for="add-m-name">Mentor Name</label>' +
            '  <input type="text" class="form-input" id="add-m-name" placeholder="e.g. Dr. John Doe">' +
            '</div>' +
            '<div class="form-group">' +
            '  <label class="form-label" for="add-m-role">Designation & Company</label>' +
            '  <input type="text" class="form-input" id="add-m-role" placeholder="e.g. Director of Engineering at Netflix">' +
            '</div>' +
            '<div class="flex mt-3" style="gap:1rem;">' +
            '  <button class="btn btn-primary" onclick="window.SV.pages.adminSaveMentor()">Register</button>' +
            '  <button class="btn btn-secondary" onclick="SV.hideModal()">Cancel</button>' +
            '</div>';
        SV.showModal(html);
    };

    window.SV.pages.adminSaveMentor = function () {
        var name = document.getElementById('add-m-name').value;
        var role = document.getElementById('add-m-role').value;

        if (name && role) {
            adminClosure.mentors.push({
                name: name,
                role: role,
                verified: false
            });
            SV.hideModal();
            SV.render();
            SV.toast('Mentor registered successfully. Verification pending.', 'success');
        } else {
            SV.toast('Please fill all fields', 'warning');
        }
    };

    afterRender.settings = function () {};

    afterRender.community = function () {
        window.SV.pages.scrollCommunityChat();
    };

    pages.suspended = function () {
        return '<div class="page" style="max-width: 600px; margin: 4rem auto;">' +
            '  <div class="card card-glass text-center" style="padding: 3.5rem; border-radius: var(--radius-xl); border: 2px solid var(--accent-red); box-shadow: 0 0 40px rgba(239, 68, 68, 0.25);">' +
            '    <span style="font-size: 5rem; display: block; margin-bottom: 1.5rem; animation: warningShake 1.5s infinite;">🚫</span>' +
            '    <h1 style="font-family: var(--font-display); font-size: 2.2rem; font-weight: 900; margin-bottom: 1rem; color: var(--accent-red);">ACCESS SUSPENDED</h1>' +
            '    <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 2rem; font-size: 1rem;">' +
            '      Your SkillVerse AI assessment profile has been temporarily suspended by the administrator due to environment or proctor warnings.' +
            '    </p>' +
            '    <div style="background: rgba(239, 68, 68, 0.05); padding: 1.25rem; border-radius: var(--radius-md); font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-amber); border: 1px solid rgba(239,68,68,0.2);" class="mb-3">' +
            '      Status: BLOCKED BY ADMINISTRATOR' +
            '    </div>' +
            '    <p style="font-size: 0.85rem; color: var(--text-muted);">' +
            '      Please contact the system administrator to resolve this issue and unsuspend your assessment profile.' +
            '    </p>' +
            '  </div>' +
            '</div>';
    };

    /* ==========================================================
       20. CAREER WORLD MAP & MISSIONS PAGE (Option E - IMMERSIVE CAREER DISCOVERY)
       ========================================================== */
    var careerWorldClosure = {
        activeTab: 'map', // 'map', 'missions', 'guilds', 'events'
        selectedCity: null,
        joinedGuild: null,
        activeMissionId: null,
        // Simulation variables
        aiThreshold: 0.5,
        aiDataSplit: 80,
        aiEpochs: 20,
        creatorLayout: 'grid',
        creatorColor: '#8b5cf6',
        creatorContrast: 'AAA',
        techSelectedLogLine: null,
        startupPrice: 25,
        startupMarketing: 5000,
        eventXP: 0,
        eventLevel: 1
    };

    window.SV.pages.careerWorldData = careerWorldClosure;

    pages['career-world'] = function () {
        careerWorldClosure.activeMissionId = null;
        var activeTab = careerWorldClosure.activeTab;
        var mapActive = activeTab === 'map' ? 'active' : '';
        var missionsActive = activeTab === 'missions' ? 'active' : '';
        var guildsActive = activeTab === 'guilds' ? 'active' : '';
        var eventsActive = activeTab === 'events' ? 'active' : '';

        var html = '<div class="career-world-page">' +
            '  <!-- Header -->' +
            '  <div class="universe-header" style="margin-bottom: 2rem;">' +
            '    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; width: 100%;">' +
            '      <div>' +
            '        <span style="font-family:var(--font-mono); color:var(--accent-cyan); font-size:0.8rem; letter-spacing:2px; text-transform:uppercase;">Sector World Map</span>' +
            '        <h1 class="text-gradient" style="margin:0; font-size:2.5rem; font-family:var(--font-display); font-weight:900;">SkillVerse Career Universe</h1>' +
            '        <p style="color:var(--text-secondary); margin-top:0.25rem;">Navigate holographic cities, complete critical missions, join guilds, and map your potential.</p>' +
            '      </div>' +
            '      <div style="display:flex; gap:1rem; align-items:center; flex-wrap:wrap;">' +
            '        <button class="btn btn-primary" onclick="SV.navigate(\'worldExplore\')" style="padding: 0.75rem 1.25rem; font-weight:700; background: linear-gradient(135deg, var(--accent-purple), var(--accent-cyan)); border: none; box-shadow: 0 0 15px rgba(168, 85, 247, 0.4);">🌌 Enter 3D World</button>' +
            '        <div style="display:flex; gap:1rem; align-items:center; background:rgba(255,255,255,0.02); padding:0.75rem 1.25rem; border-radius:var(--radius-md); border:1px solid var(--glass-border);">' +
            '        <div style="text-align:right;">' +
            '          <span style="font-size:0.7rem; color:var(--text-muted); display:block; text-transform:uppercase;">Season 1 Pass</span>' +
            '          <span style="font-size:0.95rem; font-weight:700; color:var(--accent-purple-light);">Lvl ' + careerWorldClosure.eventLevel + ' Cadet</span>' +
            '        </div>' +
            '        <div style="width:40px; height:40px; border-radius:50%; background:var(--bg-elevated); display:flex; align-items:center; justify-content:center; font-size:1.4rem;">⚡</div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  ' +
            '  <!-- Tabs Navigation -->' +
            '  <div class="tabs" style="margin-bottom: 1.5rem; display:flex; gap:0.5rem; border-bottom:1px solid var(--glass-border); padding-bottom:0.5rem;">' +
            '    <button class="tab ' + mapActive + '" onclick="window.SV.pages.switchWorldTab(\'map\')">🗺️ Interactive Map</button>' +
            '    <button class="tab ' + missionsActive + '" onclick="window.SV.pages.switchWorldTab(\'missions\')">🎯 Mission Board</button>' +
            '    <button class="tab ' + guildsActive + '" onclick="window.SV.pages.switchWorldTab(\'guilds\')">👥 Guild HQ</button>' +
            '    <button class="tab ' + eventsActive + '" onclick="window.SV.pages.switchWorldTab(\'events\')">⚡ Season 1 Event</button>' +
            '  </div>' +
            '  ' +
            '  <div class="world-content-area">';

        if (activeTab === 'map') {
            var currentLvl = careerWorldClosure.eventLevel || 1;
            var cities = [
                { id: 'ai', name: 'AI City', icon: '🤖', desc: 'Artificial Intelligence, Neural Nets, Machine Learning, Data Analytics.', color: '#06b6d4', status: 'Active Quest', mentor: 'Dr. Ava Turing (AI Ethicist)', missionName: 'Neural Classifier Calibration' },
                { id: 'tech', name: 'Tech City', icon: '💻', desc: 'Software Engineering, Cybersecurity, Cloud Architecture, Databases.', color: '#10b981', status: 'Active Quest', mentor: 'Commander Neo (Security Ops)', missionName: 'Intrusion Packet Log Trace' },
                { id: 'creator', name: 'Creator City', icon: '🎨', desc: 'UI/UX Design, Visual Design, Branding, Filmmaking, Storytelling.', color: '#ec4899', status: 'Active Quest', mentor: 'Kenji Sato (Lead Experience Designer)', missionName: 'Landing Page Visual Audit' },
                { id: 'startup', name: 'Startup Valley', icon: '📊', desc: 'Entrepreneurship, Business Strategy, Product Management, Growth.', color: '#f59e0b', status: 'Active Quest', mentor: 'Sophia Vance (Venture Partner)', missionName: 'Startup Runway Manager' },
                { id: 'marketing', name: 'Marketing District', icon: '📢', desc: 'Branding, Sales, Digital Marketing, Ad Funnels, Viral Optimization.', color: '#f97316', status: currentLvl >= 3 ? 'Active Quest' : 'Level 3 Locked', mentor: 'Zara Vance (Brand Director)', missionName: 'Viral Campaign Launch' },
                { id: 'engineering', name: 'Engineering Zone', icon: '⚙️', desc: 'Robotics, Electronics, CAD Design, Smart Infrastructure.', color: '#14b8a6', status: currentLvl >= 4 ? 'Active Quest' : 'Level 4 Locked', mentor: 'Marcus Tesla (Hardware Architect)', missionName: 'Autopilot Nozzle Assembly' },
                { id: 'healthcare', name: 'Healthcare Hub', icon: '🧬', desc: 'Medicine, Biotechnology, Psychology, Bioinformatics.', color: '#ef4444', status: currentLvl >= 5 ? 'Active Quest' : 'Level 5 Locked', mentor: 'Dr. Clara Helix (Genomics Director)', missionName: 'DNA Sequence Splicer' }
            ];

            var selectedId = careerWorldClosure.selectedCity || 'ai';
            var selected = cities.find(function(c) { return c.id === selectedId; }) || cities[0];

            var citiesListHtml = '<div class="career-cities-grid">';
            cities.forEach(function(c) {
                var isSelected = c.id === selectedId ? 'border:2px solid ' + c.color + '; box-shadow: 0 0 20px ' + c.color + '33;' : 'border:1px solid var(--glass-border);';
                var statusClass = c.status.indexOf('Locked') !== -1 ? 'tag-gray' : 'tag-cyan';
                var statusIcon = c.status.indexOf('Locked') !== -1 ? '🔒' : '🎯';

                citiesListHtml += 
                    '  <div class="card card-hover" style="' + isSelected + ' padding:1.25rem; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between; background:var(--bg-surface); position:relative;" onclick="window.SV.pages.selectWorldCity(\'' + c.id + '\')">' +
                    '    <div>' +
                    '      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">' +
                    '        <span style="font-size:2rem;">' + c.icon + '</span>' +
                    '        <span class="tag ' + statusClass + '">' + statusIcon + ' ' + c.status + '</span>' +
                    '      </div>' +
                    '      <h3 style="font-size:1.2rem; font-weight:800; font-family:var(--font-display); color:#fff; margin-bottom:0.5rem;">' + c.name + '</h3>' +
                    '      <p style="font-size:0.8rem; color:var(--text-secondary); line-height:1.4;">' + c.desc + '</p>' +
                    '    </div>' +
                    '    <div style="margin-top:1.25rem; font-family:var(--font-mono); font-size:0.75rem; color:' + c.color + '; display:flex; align-items:center; gap:0.25rem;">' +
                    '      <span>EXPLORE SECTOR</span> ➔' +
                    '    </div>' +
                    '  </div>';
            });
            citiesListHtml += '</div>';

            var detailsPanelHtml = 
                '<div id="city-details-panel" class="card card-glass" style="padding:2rem; border: 1px solid var(--glass-border); display:flex; flex-direction:column; justify-content:space-between; background:rgba(255,255,255,0.02);">' +
                '  <div>' +
                '    <div style="font-size:3.5rem; text-align:center; margin-bottom:1rem;">' + selected.icon + '</div>' +
                '    <h2 style="font-family:var(--font-display); font-size:1.8rem; font-weight:900; color:#fff; text-align:center; margin-bottom:0.5rem;">' + selected.name + '</h2>' +
                '    <div style="display:flex; justify-content:center; margin-bottom:1.5rem;">' +
                '      <span class="tag tag-purple" style="font-size:0.75rem; border:1px solid ' + selected.color + '55; color:' + selected.color + ';">' + selected.status + '</span>' +
                '    </div>' +
                '    ' +
                '    <div style="border-top:1px dashed var(--glass-border); padding-top:1rem; margin-bottom:1.5rem;">' +
                '      <span style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; display:block; margin-bottom:0.25rem;">Sector Mentor</span>' +
                '      <strong style="color:#fff; font-size:0.95rem;">' + selected.mentor + '</strong>' +
                '    </div>' +
                '    ' +
                '    <p style="font-size:0.85rem; color:var(--text-secondary); line-height:1.6; margin-bottom:1.5rem;">' + selected.desc + ' Complete elite missions set by ' + selected.mentor.split(' (')[0] + ' to prove your skills and earn custom credentials.</p>' +
                '  </div>' +
                '  ' +
                '  <div>' +
                '    ' + (selected.status.indexOf('Locked') !== -1 
                        ? '      <button class="btn btn-secondary btn-block" disabled style="cursor:not-allowed;">🔒 Locked (Awaiting Level Requirement)</button>'
                        : '      <button class="btn btn-primary btn-block" onclick="window.SV.pages.launchWorldMission(\'' + selected.id + '\')">🎯 Launch Mission: ' + selected.missionName + '</button>') +
                '  </div>' +
                '</div>';

            html += 
                '  <div class="career-world-layout">' +
                '    ' + citiesListHtml +
                '    ' + detailsPanelHtml +
                '  </div>';
        }
        else if (activeTab === 'missions') {
            if (careerWorldClosure.activeMissionId) {
                var mId = careerWorldClosure.activeMissionId;
                var simulatorHtml = '';

                if (mId === 'ai') {
                    simulatorHtml = 
                        '<div class="card card-glass" style="padding:2rem; border-color:var(--accent-cyan);">' +
                        '  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; border-bottom:1px solid var(--glass-border); padding-bottom:1rem;">' +
                        '    <h2 style="font-family:var(--font-display); font-weight:800; font-size:1.6rem;" class="text-gradient">🤖 AI Model Classifier Calibration</h2>' +
                        '    <button class="btn btn-secondary btn-sm" onclick="window.SV.pages.cancelWorldMission()">Exit Simulation</button>' +
                        '  </div>' +
                        '  <p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:1.5rem;"><strong>Dr. Ava Turing:</strong> "Adjust the decision boundary threshold and training iterations. We need to classify support chats while preserving safety without choking throughput."</p>' +
                        '  ' +
                        '  <div style="display:flex; flex-wrap:wrap; gap:2rem; margin-bottom:2rem;">' +
                        '    <div style="flex:1; min-width:250px;">' +
                        '      <div class="form-group" style="margin-bottom:1.25rem;">' +
                        '        <label class="form-label" style="display:flex; justify-content:space-between;"><span>Confidence Threshold</span><span style="color:var(--accent-cyan);" id="val-threshold">' + careerWorldClosure.aiThreshold + '</span></label>' +
                        '        <input type="range" min="0.1" max="0.9" step="0.05" value="' + careerWorldClosure.aiThreshold + '" class="form-input" style="padding:0; accent-color:var(--accent-cyan);" oninput="window.SV.pages.updateAiSim(\'threshold\', this.value)">' +
                        '        <div style="display:flex; justify-content:space-between; font-size:0.7rem; color:var(--text-muted); margin-top:4px;"><span>More Permissive (Recall)</span><span style="text-align:right;">More Strict (Precision)</span></div>' +
                        '      </div>' +
                        '      ' +
                        '      <div class="form-group" style="margin-bottom:1.25rem;">' +
                        '        <label class="form-label" style="display:flex; justify-content:space-between;"><span>Training Epochs</span><span style="color:var(--accent-cyan);" id="val-epochs">' + careerWorldClosure.aiEpochs + '</span></label>' +
                        '        <input type="range" min="10" max="100" step="5" value="' + careerWorldClosure.aiEpochs + '" class="form-input" style="padding:0; accent-color:var(--accent-cyan);" oninput="window.SV.pages.updateAiSim(\'epochs\', this.value)">' +
                        '        <div style="display:flex; justify-content:space-between; font-size:0.7rem; color:var(--text-muted); margin-top:4px;"><span>Fast Train (Low cost)</span><span style="text-align:right;">High Epochs (Overfitting Risk)</span></div>' +
                        '      </div>' +
                        '      ' +
                        '      <div class="form-group">' +
                        '        <label class="form-label">Training Data Volume</label>' +
                        '        <select class="form-input" onchange="window.SV.pages.updateAiSim(\'split\', this.value)" style="background:var(--bg-elevated); color:#fff; border-color:var(--glass-border);">' +
                        '          <option value="80" ' + (careerWorldClosure.aiDataSplit == 80 ? 'selected' : '') + '>10,000 Records (Standard)</option>' +
                        '          <option value="90" ' + (careerWorldClosure.aiDataSplit == 90 ? 'selected' : '') + '>100,000 Records (Robust)</option>' +
                        '          <option value="95" ' + (careerWorldClosure.aiDataSplit == 95 ? 'selected' : '') + '>1,000,000 Records (Enterprise)</option>' +
                        '        </select>' +
                        '      </div>' +
                        '    </div>' +
                        '    ' +
                        '    <div style="flex:1; min-width:250px; background:rgba(0,0,0,0.2); border:1px solid var(--glass-border); border-radius:var(--radius-md); padding:1.5rem; display:flex; flex-direction:column; justify-content:center; align-items:center;" id="ai-sim-results">' +
                        '      <span style="font-size:3rem; margin-bottom:1rem;">📡</span>' +
                        '      <p style="color:var(--text-muted); font-size:0.85rem; text-align:center;">Configure parameters and click Run Simulation to analyze neural net accuracy.</p>' +
                        '    </div>' +
                        '  </div>' +
                        '  ' +
                        '  <div style="display:flex; justify-content:flex-end;">' +
                        '    <button class="btn btn-primary" onclick="window.SV.pages.runAiSimulation()">Run Model Simulation ⚡</button>' +
                        '  </div>' +
                        '</div>';
                } else if (mId === 'creator') {
                    simulatorHtml = 
                        '<div class="card card-glass" style="padding:2rem; border-color:var(--accent-pink);">' +
                        '  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; border-bottom:1px solid var(--glass-border); padding-bottom:1rem;">' +
                        '    <h2 style="font-family:var(--font-display); font-weight:800; font-size:1.6rem;" class="text-gradient">🎨 Landing Page Accessibility & Style Audit</h2>' +
                        '    <button class="btn btn-secondary btn-sm" onclick="window.SV.pages.cancelWorldMission()">Exit Simulation</button>' +
                        '  </div>' +
                        '  <p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:1.5rem;"><strong>Kenji Sato:</strong> "We need to design our landing page to be accessible while looking ultra-premium. Select the layout and color tokens to verify WCAG compliance."</p>' +
                        '  ' +
                        '  <div style="display:flex; flex-wrap:wrap; gap:2rem; margin-bottom:2rem;">' +
                        '    <div style="flex:1; min-width:250px;">' +
                        '      <div class="form-group" style="margin-bottom:1.25rem;">' +
                        '        <label class="form-label">Brand Palette Vibe</label>' +
                        '        <select class="form-input" id="creator-color-select" onchange="window.SV.pages.updateCreatorSim(\'color\', this.value)" style="background:var(--bg-elevated); color:#fff; border-color:var(--glass-border);">' +
                        '          <option value="#8b5cf6">Purple (#8b5cf6) - High Contrast</option>' +
                        '          <option value="#06b6d4">Cyan (#06b6d4) - Mid Contrast</option>' +
                        '          <option value="#1f2937">Dark Gray (#1f2937) - Low Contrast</option>' +
                        '        </select>' +
                        '      </div>' +
                        '      ' +
                        '      <div class="form-group" style="margin-bottom:1.25rem;">' +
                        '        <label class="form-label">Target Text Color</label>' +
                        '        <select class="form-input" id="creator-text-select" onchange="window.SV.pages.updateCreatorSim(\'contrast\', this.value)" style="background:var(--bg-elevated); color:#fff; border-color:var(--glass-border);">' +
                        '          <option value="AAA">Pure White (#ffffff) - Maximum Contrast</option>' +
                        '          <option value="AA">Mid-Gray (#9ca3af) - Standard Contrast</option>' +
                        '          <option value="Fail">Dark Blue (#1e1b4b) - Inaccessible Contrast</option>' +
                        '        </select>' +
                        '      </div>' +
                        '      ' +
                        '      <div class="form-group">' +
                        '        <label class="form-label">Layout Grid Structure</label>' +
                        '        <div style="display:flex; gap:0.5rem; margin-top:0.5rem;">' +
                        '          <button class="btn btn-secondary btn-sm ' + (careerWorldClosure.creatorLayout === 'grid' ? 'btn-primary' : '') + '" onclick="window.SV.pages.updateCreatorSim(\'layout\', \'grid\')">Grid</button>' +
                        '          <button class="btn btn-secondary btn-sm ' + (careerWorldClosure.creatorLayout === 'sidebar' ? 'btn-primary' : '') + '" onclick="window.SV.pages.updateCreatorSim(\'layout\', \'sidebar\')">Sidebar</button>' +
                        '          <button class="btn btn-secondary btn-sm ' + (careerWorldClosure.creatorLayout === 'columns' ? 'btn-primary' : '') + '" onclick="window.SV.pages.updateCreatorSim(\'layout\', \'columns\')">1-Col</button>' +
                        '        </div>' +
                        '      </div>' +
                        '    </div>' +
                        '    ' +
                        '    <div style="flex:1; min-width:250px; background:rgba(0,0,0,0.2); border:1px solid var(--glass-border); border-radius:var(--radius-md); padding:1.5rem; display:flex; flex-direction:column; justify-content:center; align-items:center;" id="creator-sim-results">' +
                        '      <span style="font-size:3rem; margin-bottom:1rem;">🎨</span>' +
                        '      <p style="color:var(--text-muted); font-size:0.85rem; text-align:center;">Choose styling tokens and click Run Simulation to perform visual accessibility check.</p>' +
                        '    </div>' +
                        '  </div>' +
                        '  ' +
                        '  <div style="display:flex; justify-content:flex-end;">' +
                        '    <button class="btn btn-primary" onclick="window.SV.pages.runCreatorSimulation()">Run Audit Check 🎨</button>' +
                        '  </div>' +
                        '</div>';
                } else if (mId === 'tech') {
                    simulatorHtml = 
                        '<div class="card card-glass" style="padding:2rem; border-color:var(--accent-emerald);">' +
                        '  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; border-bottom:1px solid var(--glass-border); padding-bottom:1rem;">' +
                        '    <h2 style="font-family:var(--font-display); font-weight:800; font-size:1.6rem;" class="text-gradient">💻 Cyber Intrusion Log Tracer</h2>' +
                        '    <button class="btn btn-secondary btn-sm" onclick="window.SV.pages.cancelWorldMission()">Exit Simulation</button>' +
                        '  </div>' +
                        '  <p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:1.5rem;"><strong>Commander Neo:</strong> "Our servers are experiencing suspicious request payloads. Trace the log lines below and identify the SQL injection attack attempt to update the firewall."</p>' +
                        '  ' +
                        '  <div style="margin-bottom:1.5rem;">' +
                        '    <label class="form-label" style="margin-bottom:0.5rem; display:block;">Web Server Request Logs:</label>' +
                        '    <div style="display:flex; flex-direction:column; gap:0.5rem;">' +
                        '      <label style="display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border-radius:var(--radius-md); border:1px solid var(--glass-border); background:rgba(255,255,255,0.02); cursor:pointer;">' +
                        '        <input type="radio" name="tech-log" value="1" ' + (careerWorldClosure.techSelectedLogLine === '1' ? 'checked' : '') + ' onchange="window.SV.pages.selectTechLog(\'1\')" style="accent-color:var(--accent-emerald);">' +
                        '        <div style="font-family:var(--font-mono); font-size:0.8rem; color:var(--text-secondary);">Line 1: <code>GET /api/v1/health - 200 OK - IP: 192.168.1.45</code></div>' +
                        '      </label>' +
                        '      <label style="display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border-radius:var(--radius-md); border:1px solid var(--glass-border); background:rgba(255,255,255,0.02); cursor:pointer;">' +
                        '        <input type="radio" name="tech-log" value="2" ' + (careerWorldClosure.techSelectedLogLine === '2' ? 'checked' : '') + ' onchange="window.SV.pages.selectTechLog(\'2\')" style="accent-color:var(--accent-emerald);">' +
                        '        <div style="font-family:var(--font-mono); font-size:0.8rem; color:var(--text-secondary);">Line 2: <code>POST /api/v1/auth/login - 401 Unauthorized - IP: 182.4.92.110</code></div>' +
                        '      </label>' +
                        '      <label style="display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border-radius:var(--radius-md); border:1px solid var(--glass-border); background:rgba(255,255,255,0.02); cursor:pointer;">' +
                        '        <input type="radio" name="tech-log" value="3" ' + (careerWorldClosure.techSelectedLogLine === '3' ? 'checked' : '') + ' onchange="window.SV.pages.selectTechLog(\'3\')" style="accent-color:var(--accent-emerald);">' +
                        '        <div style="font-family:var(--font-mono); font-size:0.8rem; color:var(--accent-red);">Line 3: <code>GET /api/v1/users?id=1\' OR \'1\'=\'1\' -- - 200 OK - IP: 45.9.112.5</code></div>' +
                        '      </label>' +
                        '      <label style="display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border-radius:var(--radius-md); border:1px solid var(--glass-border); background:rgba(255,255,255,0.02); cursor:pointer;">' +
                        '        <input type="radio" name="tech-log" value="4" ' + (careerWorldClosure.techSelectedLogLine === '4' ? 'checked' : '') + ' onchange="window.SV.pages.selectTechLog(\'4\')" style="accent-color:var(--accent-emerald);">' +
                        '        <div style="font-family:var(--font-mono); font-size:0.8rem; color:var(--text-secondary);">Line 4: <code>GET /assets/logo.png - 304 Not Modified - IP: 192.168.1.12</code></div>' +
                        '      </label>' +
                        '    </div>' +
                        '  </div>' +
                        '  ' +
                        '  <div id="tech-sim-results" style="margin-bottom:1.5rem; background:rgba(0,0,0,0.2); border:1px solid var(--glass-border); border-radius:var(--radius-md); padding:1rem; text-align:center; font-size:0.85rem; color:var(--text-secondary);">' +
                        '    Awaiting selection analysis...' +
                        '  </div>' +
                        '  ' +
                        '  <div style="display:flex; justify-content:flex-end;">' +
                        '    <button class="btn btn-primary" onclick="window.SV.pages.runTechSimulation()">Inspect & Block IP 🛡️</button>' +
                        '  </div>' +
                        '</div>';
                } else if (mId === 'startup') {
                    simulatorHtml = 
                        '<div class="card card-glass" style="padding:2rem; border-color:var(--accent-amber);">' +
                        '  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; border-bottom:1px solid var(--glass-border); padding-bottom:1rem;">' +
                        '    <h2 style="font-family:var(--font-display); font-weight:800; font-size:1.6rem;" class="text-gradient">📊 Startup Valley Runway Simulator</h2>' +
                        '    <button class="btn btn-secondary btn-sm" onclick="window.SV.pages.cancelWorldMission()">Exit Simulation</button>' +
                        '  </div>' +
                        '  <p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:1.5rem;"><strong>Sophia Vance:</strong> "You have $100,000 in cash reserves. Calibrate price per user seat and marketing budget to sustain the runway above 12 months."</p>' +
                        '  ' +
                        '  <div style="display:flex; flex-wrap:wrap; gap:2rem; margin-bottom:2rem;">' +
                        '    <div style="flex:1; min-width:250px;">' +
                        '      <div class="form-group" style="margin-bottom:1.25rem;">' +
                        '        <label class="form-label" style="display:flex; justify-content:space-between;"><span>Price Per User Seat ($)</span><span style="color:var(--accent-amber);" id="val-startup-price">$' + careerWorldClosure.startupPrice + '</span></label>' +
                        '        <input type="range" min="5" max="100" step="5" value="' + careerWorldClosure.startupPrice + '" class="form-input" style="padding:0; accent-color:var(--accent-amber);" oninput="window.SV.pages.updateStartupSim(\'price\', this.value)">' +
                        '        <div style="display:flex; justify-content:space-between; font-size:0.7rem; color:var(--text-muted); margin-top:4px;"><span>Low (High Adoption, Low revenue)</span><span style="text-align:right;">High (Low Adoption, High margin)</span></div>' +
                        '      </div>' +
                        '      ' +
                        '      <div class="form-group">' +
                        '        <label class="form-label" style="display:flex; justify-content:space-between;"><span>Monthly Marketing Burn ($)</span><span style="color:var(--accent-amber);" id="val-startup-marketing">$' + careerWorldClosure.startupMarketing + '</span></label>' +
                        '        <input type="range" min="1000" max="20000" step="1000" value="' + careerWorldClosure.startupMarketing + '" class="form-input" style="padding:0; accent-color:var(--accent-amber);" oninput="window.SV.pages.updateStartupSim(\'marketing\', this.value)">' +
                        '        <div style="display:flex; justify-content:space-between; font-size:0.7rem; color:var(--text-muted); margin-top:4px;"><span>Conservative Spend</span><span style="text-align:right;">Aggressive Scaling</span></div>' +
                        '      </div>' +
                        '    </div>' +
                        '    ' +
                        '    <div style="flex:1; min-width:250px; background:rgba(0,0,0,0.2); border:1px solid var(--glass-border); border-radius:var(--radius-md); padding:1.5rem; display:flex; flex-direction:column; justify-content:center; align-items:center;" id="startup-sim-results">' +
                        '      <span style="font-size:3rem; margin-bottom:1rem;">📉</span>' +
                        '      <p style="color:var(--text-muted); font-size:0.85rem; text-align:center;">Set business pricing model and click Run Simulation to project cash runway.</p>' +
                        '    </div>' +
                        '  </div>' +
                        '  ' +
                        '  <div style="display:flex; justify-content:flex-end;">' +
                        '    <button class="btn btn-primary" onclick="window.SV.pages.runStartupSimulation()">Run Runway Simulation ⚡</button>' +
                        '  </div>' +
                        '</div>';
                }

                html += simulatorHtml;
            } else {
                var missions = [
                    { id: 'ai', title: 'Neural Net Assistant Calibration', city: 'AI City', type: 'Calibration', reward: '200 XP · 50 Coins', desc: 'Fine-tune classification thresholds and epoch bounds to optimize user assistance workflows.' },
                    { id: 'tech', title: 'Intrusion Packet Log Trace', city: 'Tech City', type: 'Cybersecurity', reward: '200 XP · 50 Coins', desc: 'Inspect request log payloads to trace and isolate active SQL injection vulnerabilities.' },
                    { id: 'creator', title: 'Landing Page Visual Audit', city: 'Creator City', type: 'UI/UX Design', reward: '200 XP · 50 Coins', desc: 'Establish contrast tokens and responsive grids to align landing pages with WCAG accessibility guidelines.' },
                    { id: 'startup', title: 'Startup Runway Manager', city: 'Startup Valley', type: 'Business Pivot', reward: '200 XP · 50 Coins', desc: 'Calibrate pricing metrics and marketing expenses to balance long-term runway and conversion growth.' }
                ];

                var boardHtml = '<div style="display:grid; grid-template-columns:1fr; gap:1.25rem;">';
                missions.forEach(function(m) {
                    boardHtml += 
                        '  <div class="card card-hover" style="padding:1.5rem; border:1px solid var(--glass-border); background:var(--bg-surface); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">' +
                        '    <div style="flex:1;">' +
                        '      <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.5rem;">' +
                        '        <span class="tag tag-purple">' + m.city + '</span>' +
                        '        <span class="tag tag-cyan">' + m.type + '</span>' +
                        '      </div>' +
                        '      <h3 style="font-size:1.2rem; font-weight:800; color:#fff; margin-bottom:0.5rem;">' + m.title + '</h3>' +
                        '      <p style="font-size:0.85rem; color:var(--text-secondary); line-height:1.4;">' + m.desc + '</p>' +
                        '    </div>' +
                        '    <div style="text-align:right; display:flex; flex-direction:column; gap:0.75rem; align-items:flex-end;">' +
                        '      <span style="font-size:0.8rem; color:var(--accent-purple-light); font-family:var(--font-mono); font-weight:600;">🎁 ' + m.reward + '</span>' +
                        '      <button class="btn btn-primary btn-sm" onclick="window.SV.pages.launchWorldMission(\'' + m.id + '\')">Launch Mission 🚀</button>' +
                        '    </div>' +
                        '  </div>';
                });
                boardHtml += '</div>';

                html += 
                    '  <div style="max-width:800px; margin:0 auto;">' +
                    '    <h2 style="font-family:var(--font-display); font-size:1.6rem; font-weight:800; color:#fff; margin-bottom:1rem;">Active Sector Missions</h2>' +
                    '    ' + boardHtml +
                    '  </div>';
            }
        }
        else if (activeTab === 'guilds') {
            var guilds = [
                { id: 'ai', name: 'AI Explorers Guild', members: '3,420 members', focus: 'AI & Data Science', status: 'Join Guild' },
                { id: 'dev', name: 'Developer Assembly Guild', members: '6,710 members', focus: 'Software & Security', status: 'Join Guild' },
                { id: 'creator', name: 'Creative Studio Guild', members: '5,120 members', focus: 'Design & Visual Arts', status: 'Join Guild' },
                { id: 'startup', name: 'Founders Alliance Guild', members: '2,100 members', focus: 'Business & Startup Strategy', status: 'Join Guild' },
                { id: 'marketing', name: 'Growth Hackers Guild', members: '1,900 members', focus: 'Marketing & Conversion', status: 'Join Guild' }
            ];

            var listHtml = '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:1.25rem; margin-bottom:2rem;">';
            guilds.forEach(function(g) {
                var isJoined = careerWorldClosure.joinedGuild === g.id;
                var btnLabel = isJoined ? 'Joined ✓' : 'Join Guild';
                var btnClass = isJoined ? 'btn-secondary' : 'btn-primary';
                var borderStyle = isJoined ? 'border:2px solid var(--accent-purple); box-shadow:var(--shadow-glow);' : 'border:1px solid var(--glass-border);';

                listHtml += 
                    '  <div class="card" style="padding:1.5rem; background:var(--bg-surface); ' + borderStyle + ' display:flex; flex-direction:column; justify-content:space-between; gap:1.25rem;">' +
                    '    <div>' +
                    '      <div style="font-size:2rem; margin-bottom:0.5rem;">🏰</div>' +
                    '      <h3 style="font-size:1.15rem; font-weight:800; color:#fff; margin-bottom:0.25rem; font-family:var(--font-display);">' + g.name + '</h3>' +
                    '      <span style="font-size:0.75rem; color:var(--text-muted); font-family:var(--font-mono); display:block; margin-bottom:0.75rem;">' + g.members + '</span>' +
                    '      <p style="font-size:0.85rem; color:var(--text-secondary);">' + g.focus + ' specialization guild. Connect with peers and collaborate on team quests.</p>' +
                    '    </div>' +
                    '    <div>' +
                    '      <button class="btn ' + btnClass + ' btn-block btn-sm" onclick="window.SV.pages.joinWorldGuild(\'' + g.id + '\')">' + btnLabel + '</button>' +
                    '    </div>' +
                    '  </div>';
            });
            listHtml += '</div>';

            html += 
                '  <div style="max-width:1000px; margin:0 auto;">' +
                '    <div class="card card-glass mb-3" style="padding:1.5rem; border:1px solid var(--glass-border); background:rgba(255,255,255,0.01); display:flex; align-items:center; gap:1rem; flex-wrap:wrap;">' +
                '      <div style="font-size:2.5rem;">👑</div>' +
                '      <div>' +
                '        <h3 style="font-size:1.2rem; font-weight:700; color:#fff; margin-bottom:0.25rem;">Specialization Guild Alliances</h3>' +
                '        <p style="font-size:0.85rem; color:var(--text-secondary); max-width:700px;">Join an interest-aligned Specialization Guild to unlock peer-to-peer team quests, participate in community challenges, and climb the local guild leaderboards.</p>' +
                '      </div>' +
                '    </div>' +
                '    ' + listHtml +
                '  </div>';
        }
        else if (activeTab === 'events') {
            var items = [
                { lvl: 1, name: 'Cyber Visor Avatar', type: 'Cosmetic', unlocked: true },
                { lvl: 2, name: 'Double XP Token (30m)', type: 'Consumable', unlocked: careerWorldClosure.eventXP >= 200 },
                { lvl: 3, name: 'Model Calibrator Badge', type: 'Passport Credential', unlocked: careerWorldClosure.eventXP >= 400 },
                { lvl: 4, name: 'Startup Catalyst Badge', type: 'Passport Credential', unlocked: careerWorldClosure.eventXP >= 600 },
                { lvl: 5, name: 'Elite Internship Referral', type: 'Locked Perk', unlocked: careerWorldClosure.eventXP >= 800 }
            ];

            var passHtml = '<div style="display:flex; flex-direction:column; gap:0.75rem;">';
            items.forEach(function(item) {
                var checkedText = item.unlocked ? '✓ Unlocked' : '🔒 Locked';
                var colorText = item.unlocked ? 'color:var(--accent-emerald); font-weight:700;' : 'color:var(--text-muted);';
                var borderStyle = item.unlocked ? 'border:1px solid rgba(16,185,129,0.25); background:rgba(16,185,129,0.02);' : 'border:1px solid var(--glass-border);';

                passHtml += 
                    '  <div class="card" style="padding:1rem; display:flex; justify-content:space-between; align-items:center; gap:1rem; ' + borderStyle + '">' +
                    '    <div style="display:flex; align-items:center; gap:1rem;">' +
                    '      <div style="font-size:1.2rem; font-weight:800; font-family:var(--font-mono); color:var(--accent-cyan); width:40px; text-align:center;">LVL ' + item.lvl + '</div>' +
                    '      <div>' +
                    '        <h4 style="font-weight:700; color:#fff; font-size:0.95rem; margin:0;">' + item.name + '</h4>' +
                    '        <span style="font-size:0.75rem; color:var(--text-muted);">' + item.type + '</span>' +
                    '      </div>' +
                    '    </div>' +
                    '    <span style="font-size:0.85rem; ' + colorText + '">' + checkedText + '</span>' +
                    '  </div>';
            });
            passHtml += '</div>';

            html += 
                '  <div style="max-width:800px; margin:0 auto;">' +
                '    <div class="card card-glass" style="padding:2rem; border-color:var(--accent-purple); box-shadow:var(--shadow-glow); margin-bottom:2rem; text-align:center;">' +
                '      <span style="font-size:3.5rem; display:block; margin-bottom:0.5rem; animation:pulse 2s infinite;">⚡</span>' +
                '      <h2 style="font-family:var(--font-display); font-size:2rem; font-weight:900;" class="text-gradient">Season 1: AI Revolution Pass</h2>' +
                '      <p style="color:var(--text-secondary); max-width:600px; margin:0.5rem auto 1.5rem auto; font-size:0.9rem;">Participate in events and complete city missions during the season to earn Event XP. Level up your Season Pass to claim exclusive credentials, cosmetic gear, and recruitment referrals.</p>' +
                '      ' +
                '      <div style="background:var(--bg-void); height:12px; border-radius:6px; overflow:hidden; border:1px solid var(--glass-border); max-width:500px; margin:0 auto 0.5rem auto;">' +
                '        <div style="width:' + Math.min(100, Math.round((careerWorldClosure.eventXP / 800) * 100)) + '%; height:100%; background:linear-gradient(90deg, var(--accent-purple), var(--accent-cyan)); transition:width 0.4s;"></div>' +
                '      </div>' +
                '      <span style="font-size:0.8rem; color:var(--text-muted); font-family:var(--font-mono);">' + careerWorldClosure.eventXP + ' / 800 Event XP Mapped</span>' +
                '    </div>' +
                '    ' +
                '    <h3 style="font-family:var(--font-display); font-size:1.4rem; font-weight:800; color:#fff; margin-bottom:1rem;">Season Pass Levels</h3>' +
                '    ' + passHtml +
                '  </div>';
        }

        html += '  </div>' +
            '</div>';

        return html;
    };

    window.SV.pages.switchWorldTab = function (tab) {
        careerWorldClosure.activeTab = tab;
        careerWorldClosure.activeMissionId = null;
        SV.render();
    };

    window.SV.pages.selectWorldCity = function (cityId) {
        careerWorldClosure.selectedCity = cityId;
        SV.render();
        // Smooth scroll to the details panel in case it has wrapped below the cards grid
        setTimeout(function () {
            var el = document.getElementById('city-details-panel');
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }, 80);
    };

    window.SV.pages.launchWorldMission = function (missionId) {
        // Expose selected mission context in careerWorldClosure
        careerWorldClosure.activeMissionId = missionId;
        
        // Bypasses the text-based 2D slider simulation tabs and launches high-graphics 3D games directly!
        SV.navigate('worldExplore');
        
        setTimeout(function () {
            if (window.SV.minigames) {
                if (missionId === 'ai' || missionId === 'tech') {
                    // Launch 3D Cyber Fighter Jet Dodge & Runner Game
                    if (window.SV.minigames.runner) {
                        window.SV.minigames.runner.start();
                        if (window.SV.toast) SV.toast('Cyber Flight Simulation Initialized 🚀', 'info');
                    }
                } else {
                    // Launch 3D Space Ring Collector & Flight Game
                    if (window.SV.minigames.designlab) {
                        window.SV.minigames.designlab.start();
                        if (window.SV.toast) SV.toast('Design Collector Probe Initialized 🛰️', 'info');
                    }
                }
            }
        }, 300);
    };

    window.SV.pages.cancelWorldMission = function () {
        careerWorldClosure.activeMissionId = null;
        SV.render();
    };

    window.SV.pages.joinWorldGuild = function (guildId) {
        careerWorldClosure.joinedGuild = guildId;
        SV.toast('Welcome to the guild! Specialization questline active.', 'success');
        SV.render();
    };

    window.SV.pages.updateAiSim = function (field, val) {
        if (field === 'threshold') {
            careerWorldClosure.aiThreshold = parseFloat(val);
            var el = document.getElementById('val-threshold');
            if (el) el.textContent = val;
        } else if (field === 'epochs') {
            careerWorldClosure.aiEpochs = parseInt(val, 10);
            var el = document.getElementById('val-epochs');
            if (el) el.textContent = val;
        } else if (field === 'split') {
            careerWorldClosure.aiDataSplit = parseInt(val, 10);
        }
    };

    window.SV.pages.runAiSimulation = function () {
        var baseAcc = 75;
        var thresholdPenalty = Math.abs(careerWorldClosure.aiThreshold - 0.5) * 15;
        var epochsBonus = (careerWorldClosure.aiEpochs / 100) * 10;
        var splitBonus = careerWorldClosure.aiDataSplit === 95 ? 5 : careerWorldClosure.aiDataSplit === 90 ? 2 : 0;
        var acc = Math.round(baseAcc - thresholdPenalty + epochsBonus + splitBonus);
        acc = Math.max(60, Math.min(98, acc));

        var safety = Math.round(50 + (careerWorldClosure.aiThreshold * 45));
        var precision = acc;

        SV.state.gameProgress = SV.state.gameProgress || {};
        SV.state.gameProgress['mission-ai'] = {
            currentStage: 1,
            completed: true,
            totalScore: acc
        };
        SV.state.gameScores = SV.state.gameScores || {};
        SV.state.gameScores['mission-ai'] = {
            'Logical Thinking': precision,
            'Problem Solving': safety,
            'Programming Aptitude': Math.round((precision + safety) / 2)
        };

        if (careerWorldClosure.eventXP < 800) {
            careerWorldClosure.eventXP = Math.min(800, careerWorldClosure.eventXP + 200);
            careerWorldClosure.eventLevel = Math.min(5, Math.floor(careerWorldClosure.eventXP / 200) + 1);
        }

        SV.awardCoins(50, 'Completed AI Assistant Calibration');
        SV.awardBadge({
            id: 'model_calibrator',
            name: 'Model Calibrator',
            icon: '🤖',
            description: 'Calibrated a neural net classifier with high accuracy.'
        });

        if (SV.ai && SV.ai.analyzeTalentDNA) {
            SV.state.talentDNA = SV.ai.analyzeTalentDNA();
        }

        SV.saveState();

        var resEl = document.getElementById('ai-sim-results');
        if (resEl) {
            resEl.style.alignItems = 'flex-start';
            resEl.style.textAlign = 'left';
            resEl.innerHTML = 
                '<h3 style="color:var(--accent-cyan); font-weight:800; font-family:var(--font-display); font-size:1.2rem; margin-bottom:0.75rem;">📊 Calibration Completed</h3>' +
                '<div style="font-family:var(--font-mono); font-size:0.8rem; line-height:1.6; color:var(--text-secondary); width:100%;">' +
                '  <div>Accuracy: <strong style="color:#fff;">' + acc + '%</strong></div>' +
                '  <div>Precision Rating: <strong style="color:var(--accent-emerald);">' + precision + '/100</strong></div>' +
                '  <div>Safety Protocol: <strong style="color:var(--accent-purple-light);">' + safety + '/100</strong></div>' +
                '  <div style="margin-top:0.75rem; border-top:1px dashed var(--glass-border); padding-top:0.5rem; color:var(--accent-emerald); font-weight:700;">✓ DEPLOYMENT APPROVED!</div>' +
                '  <div style="margin-top:0.5rem; font-size:0.7rem; color:var(--text-muted);">Added +200 Event XP, +50 Coins, and model calibrator badge.</div>' +
                '</div>';
        }
        SV.toast('Simulation successful! Model deployed.', 'success');
    };

    window.SV.pages.updateCreatorSim = function (field, val) {
        if (field === 'layout') {
            careerWorldClosure.creatorLayout = val;
            SV.render();
        } else if (field === 'color') {
            careerWorldClosure.creatorColor = val;
        } else if (field === 'contrast') {
            careerWorldClosure.creatorContrast = val;
        }
    };

    window.SV.pages.runCreatorSimulation = function () {
        var isSuccess = careerWorldClosure.creatorColor !== '#1f2937' && careerWorldClosure.creatorContrast !== 'Fail';
        var score = isSuccess ? 92 : 45;

        SV.state.gameProgress = SV.state.gameProgress || {};
        SV.state.gameProgress['mission-creator'] = {
            currentStage: 1,
            completed: true,
            totalScore: score
        };
        SV.state.gameScores = SV.state.gameScores || {};
        SV.state.gameScores['mission-creator'] = {
            'UI/UX': score,
            'Design Thinking': isSuccess ? 95 : 50,
            'Creativity': isSuccess ? 90 : 60
        };

        if (isSuccess && careerWorldClosure.eventXP < 800) {
            careerWorldClosure.eventXP = Math.min(800, careerWorldClosure.eventXP + 200);
            careerWorldClosure.eventLevel = Math.min(5, Math.floor(careerWorldClosure.eventXP / 200) + 1);
        }

        if (isSuccess) {
            SV.awardCoins(50, 'Completed Visual Design Audit');
            SV.awardBadge({
                id: 'visual_auditor',
                name: 'Visual Auditor',
                icon: '🎨',
                description: 'Aligned a landing page with WCAG accessibility guidelines.'
            });
        }

        if (SV.ai && SV.ai.analyzeTalentDNA) {
            SV.state.talentDNA = SV.ai.analyzeTalentDNA();
        }

        SV.saveState();

        var resEl = document.getElementById('creator-sim-results');
        if (resEl) {
            resEl.style.alignItems = 'flex-start';
            resEl.style.textAlign = 'left';
            if (isSuccess) {
                resEl.innerHTML = 
                    '<h3 style="color:var(--accent-pink); font-weight:800; font-family:var(--font-display); font-size:1.2rem; margin-bottom:0.75rem;">🎨 Audit Passed</h3>' +
                    '<div style="font-family:var(--font-mono); font-size:0.8rem; line-height:1.6; color:var(--text-secondary); width:100%;">' +
                    '  <div>Contrast Check: <strong style="color:var(--accent-emerald);">4.8:1 (WCAG AA PASS)</strong></div>' +
                    '  <div>Grid Alignment: <strong style="color:#fff;">' + careerWorldClosure.creatorLayout.toUpperCase() + ' Grid</strong></div>' +
                    '  <div style="margin-top:0.75rem; border-top:1px dashed var(--glass-border); padding-top:0.5rem; color:var(--accent-emerald); font-weight:700;">✓ AESTHETICS REGISTERED!</div>' +
                    '  <div style="margin-top:0.5rem; font-size:0.7rem; color:var(--text-muted);">Added +200 Event XP, +50 Coins, and visual auditor badge.</div>' +
                    '</div>';
                SV.toast('Simulation successful! Visual compliance verified.', 'success');
            } else {
                resEl.innerHTML = 
                    '<h3 style="color:var(--accent-red); font-weight:800; font-family:var(--font-display); font-size:1.2rem; margin-bottom:0.75rem;">❌ Audit Failed</h3>' +
                    '<div style="font-family:var(--font-mono); font-size:0.8rem; line-height:1.6; color:var(--text-secondary); width:100%;">' +
                    '  <div>Contrast Ratio: <strong style="color:var(--accent-red);">1.8:1 (FAIL)</strong></div>' +
                    '  <p style="margin-top:0.5rem; color:var(--text-muted); font-size:0.75rem;">Text elements overlap or color contrast values are inaccessible to users. Adjust colors and run audit again.</p>' +
                    '</div>';
                SV.toast('Audit failed. Please increase text contrast.', 'warning');
            }
        }
    };

    window.SV.pages.selectTechLog = function (val) {
        careerWorldClosure.techSelectedLogLine = val;
    };

    window.SV.pages.runTechSimulation = function () {
        var resEl = document.getElementById('tech-sim-results');
        if (!careerWorldClosure.techSelectedLogLine) {
            SV.toast('Please select a log line to analyze.', 'warning');
            return;
        }

        var isCorrect = careerWorldClosure.techSelectedLogLine === '3';
        var score = isCorrect ? 95 : 40;

        SV.state.gameProgress = SV.state.gameProgress || {};
        SV.state.gameProgress['mission-tech'] = {
            currentStage: 1,
            completed: true,
            totalScore: score
        };
        SV.state.gameScores = SV.state.gameScores || {};
        SV.state.gameScores['mission-tech'] = {
            'Programming Aptitude': score,
            'Problem Solving': isCorrect ? 98 : 45,
            'Logical Thinking': isCorrect ? 92 : 50
        };

        if (isCorrect && careerWorldClosure.eventXP < 800) {
            careerWorldClosure.eventXP = Math.min(800, careerWorldClosure.eventXP + 200);
            careerWorldClosure.eventLevel = Math.min(5, Math.floor(careerWorldClosure.eventXP / 200) + 1);
        }

        if (isCorrect) {
            SV.awardCoins(50, 'Completed Security Log Audit');
            SV.awardBadge({
                id: 'log_tracer',
                name: 'Log Tracer',
                icon: '🛡️',
                description: 'Identified a threat vector and patched a firewall vulnerability.'
            });
        }

        if (SV.ai && SV.ai.analyzeTalentDNA) {
            SV.state.talentDNA = SV.ai.analyzeTalentDNA();
        }

        SV.saveState();

        if (resEl) {
            if (isCorrect) {
                resEl.style.color = 'var(--accent-emerald)';
                resEl.style.borderColor = 'var(--accent-emerald)';
                resEl.innerHTML = 
                    '<strong>✓ Security Log Verified:</strong> SQL Injection payload (<code>\' OR \'1\'=\'1\' --</code>) isolated. Attacking IP 45.9.112.5 has been blacklisted. Added +200 Event XP, +50 Coins, and log tracer badge.';
                SV.toast('Threat blocked successfully!', 'success');
            } else {
                resEl.style.color = 'var(--accent-red)';
                resEl.style.borderColor = 'var(--accent-red)';
                resEl.innerHTML = 
                    '<strong>❌ False Flag:</strong> Selected request is benign. The intrusion is still active on another IP address. Try inspecting other request logs.';
                SV.toast('Analysed line is benign. Intrusion ongoing.', 'warning');
            }
        }
    };

    window.SV.pages.updateStartupSim = function (field, val) {
        if (field === 'price') {
            careerWorldClosure.startupPrice = parseInt(val, 10);
            var el = document.getElementById('val-startup-price');
            if (el) el.textContent = '$' + val;
        } else if (field === 'marketing') {
            careerWorldClosure.startupMarketing = parseInt(val, 10);
            var el = document.getElementById('val-startup-marketing');
            if (el) el.textContent = '$' + val;
        }
    };

    window.SV.pages.runStartupSimulation = function () {
        var baseReserves = 100000;
        var conversionRate = 0.05;
        var cac = 15;
        var acquiredCustomers = Math.round(careerWorldClosure.startupMarketing / cac);
        
        var monthlyRevenue = acquiredCustomers * careerWorldClosure.startupPrice;
        var monthlySpend = careerWorldClosure.startupMarketing + 2000;
        var netBurn = monthlySpend - monthlyRevenue;

        var runway = 12;
        var isSuccess = false;

        if (netBurn <= 0) {
            runway = 99;
            isSuccess = true;
        } else {
            runway = Math.round(baseReserves / netBurn);
            isSuccess = runway >= 12;
        }

        var score = isSuccess ? 90 : 50;

        SV.state.gameProgress = SV.state.gameProgress || {};
        SV.state.gameProgress['mission-startup'] = {
            currentStage: 1,
            completed: true,
            totalScore: score
        };
        SV.state.gameScores = SV.state.gameScores || {};
        SV.state.gameScores['mission-startup'] = {
            'Leadership': score,
            'Problem Solving': isSuccess ? 92 : 55,
            'Logical Thinking': isSuccess ? 88 : 60
        };

        if (isSuccess && careerWorldClosure.eventXP < 800) {
            careerWorldClosure.eventXP = Math.min(800, careerWorldClosure.eventXP + 200);
            careerWorldClosure.eventLevel = Math.min(5, Math.floor(careerWorldClosure.eventXP / 200) + 1);
        }

        if (isSuccess) {
            SV.awardCoins(50, 'Completed Startup Runway Calibration');
            SV.awardBadge({
                id: 'venture_catalyst',
                name: 'Venture Catalyst',
                icon: '📈',
                description: 'Balanced prices and burn rates to secure a 12-month startup runway.'
            });
        }

        if (SV.ai && SV.ai.analyzeTalentDNA) {
            SV.state.talentDNA = SV.ai.analyzeTalentDNA();
        }

        SV.saveState();

        var resEl = document.getElementById('startup-sim-results');
        if (resEl) {
            resEl.style.alignItems = 'flex-start';
            resEl.style.textAlign = 'left';
            if (isSuccess) {
                var runwayText = runway === 99 ? 'Profitable (Infinite)' : runway + ' Months';
                resEl.innerHTML = 
                    '<h3 style="color:var(--accent-amber); font-weight:800; font-family:var(--font-display); font-size:1.2rem; margin-bottom:0.75rem;">📈 Simulation Succeeded</h3>' +
                    '<div style="font-family:var(--font-mono); font-size:0.8rem; line-height:1.6; color:var(--text-secondary); width:100%;">' +
                    '  <div>Projected Runway: <strong style="color:var(--accent-emerald);">' + runwayText + '</strong></div>' +
                    '  <div>Monthly Cash Burn: <strong style="color:#fff;">$' + Math.max(0, netBurn) + '</strong></div>' +
                    '  <div>Acquired Customers: <strong style="color:#fff;">' + acquiredCustomers + ' users</strong></div>' +
                    '  <div style="margin-top:0.75rem; border-top:1px dashed var(--glass-border); padding-top:0.5rem; color:var(--accent-emerald); font-weight:700;">✓ BUDGET COMPLIANT!</div>' +
                    '  <div style="margin-top:0.5rem; font-size:0.7rem; color:var(--text-muted);">Added +200 Event XP, +50 Coins, and venture catalyst badge.</div>' +
                    '</div>';
                SV.toast('Simulation successful! Product pricing is sustainable.', 'success');
            } else {
                resEl.innerHTML = 
                    '<h3 style="color:var(--accent-red); font-weight:800; font-family:var(--font-display); font-size:1.2rem; margin-bottom:0.75rem;">❌ Runway Deficit</h3>' +
                    '<div style="font-family:var(--font-mono); font-size:0.8rem; line-height:1.6; color:var(--text-secondary); width:100%;">' +
                    '  <div>Projected Runway: <strong style="color:var(--accent-red);">' + runway + ' Months</strong></div>' +
                    '  <div>Net Cash Burn: <strong style="color:var(--accent-red);">$' + netBurn + '/month</strong></div>' +
                    '  <p style="margin-top:0.5rem; color:var(--text-muted); font-size:0.75rem;">Burn rate is too aggressive relative to pricing and adoption rate. Increase pricing per seat or decrease marketing burn.</p>' +
                    '</div>';
                SV.toast('Runway deficit detected. Please balance the model.', 'warning');
            }
        }
    };

    afterRender['career-world'] = function () {};

    // Register pages to window.SV namespace
    window.SV.pages = pages;
    window.SV.pages.afterRender = afterRender;

    // Add dynamic proctor logs helper
    window.SV.getProctorLogs = function () {
        var logs = [];
        var progress = SV.state.gameProgress || {};
        var u = SV.state.user || { name: 'Student' };
        for (var gid in progress) {
            var p = progress[gid];
            if (p && p.integrity && p.integrity.violations) {
                var gmeta = SV.games.getGameMeta ? SV.games.getGameMeta(gid) : { title: gid };
                var gameTitle = gmeta ? gmeta.title : gid;
                p.integrity.violations.forEach(function (v) {
                    logs.push({
                        timestamp: new Date(v.timestamp).toLocaleTimeString(),
                        timestampMs: v.timestamp,
                        user: u.name,
                        game: gameTitle,
                        type: v.type,
                        severity: v.type === 'paste' || v.type === 'ai-typing' ? 'High' : v.type === 'tab-switch' ? 'Medium' : 'Critical',
                        details: v.reason || (v.type + ' violation warning ' + v.warningNumber + '/5')
                    });
                });
            }
        }
        logs.sort(function (a, b) { return b.timestampMs - a.timestampMs; });
        return logs;
    };

})();
