/* ============================================================
   SkillVerse AI — Core Application
   Router, State Management, Sidebar, Utilities
   ============================================================ */
(function () {
    'use strict';

    /* ----------------------------------------------------------
       DEFAULT STATE
    ---------------------------------------------------------- */
    const DEFAULT_STATE = {
        user: null,
        currentPage: 'landing',
        currentParams: {},
        isLoggedIn: false,
        onboardingComplete: false,
        onboardingData: {
            name: '',
            age: '',
            country: '',
            role: '',
            education: '',
            interests: [],
            careerGoals: '',
            skills: []
        },
        gameProgress: {},
        gameScores: {},
        talentDNA: null,
        xp: 0,
        coins: 100,
        badges: [],
        level: 1,
        streak: 0,
        lastLoginDate: null,
        chatHistory: [],
        interviewHistory: [],
        certificates: [],
        completedCourses: [],
        integrityScore: 100,
        authenticityScore: 100,
        aiDependencyScore: 0,
        integrityStatus: 'Verified',
        roadmapPerformanceModifier: 'normal',
        integrityHistory: {},
        settings: {
            notifications: true,
            darkMode: true,
            language: 'en',
            sound: true
        }
    };

    /* ----------------------------------------------------------
       NAVIGATION CONFIG
    ---------------------------------------------------------- */
    const SIDEBAR_PAGES = [
        'dashboard', 'universe', 'talent-dna', 'careers', 'career-world',
        'roadmap', 'courses', 'opportunities', 'internships', 'freelancing', 'jobs',
        'passport', 'certificates', 'chatbot', 'interview', 'resume', 'community', 'admin', 'settings'
    ];

    const NAV_ITEMS = [
        { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
        { id: 'career-world', icon: '🗺️', label: 'Career Cities' },
        { id: 'universe', icon: '🎮', label: 'Game Zone' },
        { id: 'talent-dna', icon: '🧬', label: 'Talent DNA' },
        { id: 'careers', icon: '🎯', label: 'Career Matches' },
        { id: 'roadmap', icon: '🗺️', label: 'Roadmap' },
        { id: 'courses', icon: '📚', label: 'Courses' },
        { id: 'resume', icon: '📄', label: 'Resume Builder' },
        { id: 'internships', icon: '💼', label: 'Internships' },
        { id: 'freelancing', icon: '🔗', label: 'Freelancing' },
        { id: 'jobs', icon: '👔', label: 'Jobs' },
        { id: 'interview', icon: '🎤', label: 'Mock Interview' },
        { id: 'community', icon: '👥', label: 'Community' },
        { id: 'passport', icon: '🎫', label: 'Skill Passport' },
        { id: 'certificates', icon: '🏆', label: 'Certificates' },
        { id: 'chatbot', icon: '🤖', label: 'AI Mentor' },
        { id: 'settings', icon: '⚙️', label: 'Settings' }
    ];

    /* ----------------------------------------------------------
       MAIN APPLICATION OBJECT
       ---------------------------------------------------------- */
    var existingSV = window.SV || {};
    var existingData = existingSV.data || {};
    var existingAi = existingSV.ai || {};
    var existingGames = existingSV.games || {};
    var existingPages = existingSV.pages || {};

    window.SV = {
        state: JSON.parse(JSON.stringify(DEFAULT_STATE)),

        /* Namespaces — populated by other script files */
        data: existingData,
        ai: existingAi,
        games: existingGames,
        pages: existingPages,

        /* ======================================================
           ROUTER
        ====================================================== */
        navigate(page, params) {
            if (SV.state.isSuspended && page !== 'suspended') {
                page = 'suspended';
                params = {};
            }
            params = params || {};
            SV.state.currentPage = page;
            SV.state.currentParams = params;
            SV.saveState();
            SV.render();
            var hash = '#' + page;
            if (params.gameId) {
                hash += '/' + params.gameId;
            }
            if (window.location.hash !== hash) {
                history.pushState(null, '', hash);
            }
        },

        /* ======================================================
           RENDER
        ====================================================== */
        render() {
            var main = document.getElementById('main-content');
            var sidebar = document.getElementById('sidebar');
            
            if (SV.state.isSuspended) {
                SV.state.currentPage = 'suspended';
            }
            var page = SV.state.currentPage;

            // Redirect to landing if trying to access auth-restricted pages while logged out
            var requiresAuth = (SIDEBAR_PAGES.indexOf(page) !== -1) || (page === 'game-play') || (page === 'onboarding');
            if (requiresAuth && !SV.state.isLoggedIn) {
                SV.state.currentPage = 'landing';
                page = 'landing';
                if (window.location.hash !== '#landing') {
                    history.replaceState(null, '', '#landing');
                }
            }

            // Sidebar and Mobile Header visibility
            var mobileHeader = document.getElementById('mobile-header');
            if (SIDEBAR_PAGES.indexOf(page) !== -1 && SV.state.isLoggedIn) {
                sidebar.classList.remove('hidden');
                main.classList.add('with-sidebar');
                if (mobileHeader) mobileHeader.classList.remove('hidden');
                SV.renderSidebar();
            } else {
                sidebar.classList.add('hidden');
                main.classList.remove('with-sidebar');
                if (mobileHeader) mobileHeader.classList.add('hidden');
            }
            sidebar.classList.remove('mobile-open');

            // Page transition
            main.style.opacity = '0';
            main.style.transform = 'translateY(10px)';

            setTimeout(function () {
                main.style.pointerEvents = 'auto';
                if (SV.pages[page]) {
                    try {
                        main.innerHTML = SV.pages[page]();
                    } catch (renderErr) {
                        console.error('[SV Render Error] Page "' + page + '":', renderErr);
                        main.innerHTML =
                            '<div class="page-error" style="padding: 2rem; text-align: center;">' +
                            '<h1>⚠️ Render Error</h1>' +
                            '<p style="color: var(--text-secondary); margin: 1rem 0;">Page "' + page + '" failed to render.</p>' +
                            '<pre style="text-align: left; background: rgba(255,0,0,0.1); padding: 1rem; border-radius: 8px; font-size: 0.8rem; overflow-x: auto; max-width: 100%; color: #f87171;">' + (renderErr.stack || renderErr.message || renderErr) + '</pre>' +
                            '<button class="btn btn-primary" onclick="SV.navigate(\'dashboard\')" style="margin-top: 1rem;">Back to Dashboard</button>' +
                            '</div>';
                    }
                    // After-render hooks for event binding
                    if (SV.pages.afterRender && SV.pages.afterRender[page]) {
                        setTimeout(function () {
                            SV.pages.afterRender[page]();
                        }, 50);
                    }
                } else {
                    main.innerHTML =
                        '<div class="page-error">' +
                        '<h1>🚧</h1>' +
                        '<p>This page is under construction</p>' +
                        '<button class="btn btn-primary" onclick="SV.navigate(\'dashboard\')">Back to Dashboard</button>' +
                        '</div>';
                }
                // Toggle 3D Engine canvas based on current page
                if (window.SV && SV.engine) {
                    if (page === 'career-world') {
                        if (typeof SV.engine.show === 'function') SV.engine.show(false); // background (z-index -1)
                    } else if (page === 'worldExplore') {
                        if (typeof SV.engine.show === 'function') SV.engine.show(true);  // interactive (z-index 1)
                    } else {
                        if (typeof SV.engine.hide === 'function') SV.engine.hide();
                    }
                }

                var controlsEl = document.getElementById('minigame-controls');
                if (controlsEl) {
                    controlsEl.style.display = (page === 'worldExplore') ? 'flex' : 'none';
                }

                main.style.opacity = '1';
                main.style.transform = 'translateY(0)';
                window.scrollTo(0, 0);
            }, 150);
        },

        /* ======================================================
           SIDEBAR
        ====================================================== */
        renderSidebar() {
            var nav = document.getElementById('sidebar-nav');
            var userEl = document.getElementById('sidebar-user');
            var statsEl = document.getElementById('sidebar-stats');
            var currentPage = SV.state.currentPage;

            // Stats bar
            statsEl.innerHTML =
                '<div class="stat-pill"><span class="stat-icon">⭐</span><span class="stat-val">' + SV.state.xp + ' XP</span></div>' +
                '<div class="stat-pill"><span class="stat-icon">🪙</span><span class="stat-val">' + SV.state.coins + '</span></div>' +
                '<div class="stat-pill"><span class="stat-icon">🔥</span><span class="stat-val">' + SV.state.streak + '</span></div>';

            // Nav items
            var html = '';
            for (var i = 0; i < NAV_ITEMS.length; i++) {
                var item = NAV_ITEMS[i];
                var active = currentPage === item.id ? ' active' : '';
                if (item.id === 'admin') {
                    html +=
                        '<a class="sidebar-item" href="http://localhost:8081/" target="_blank" id="nav-admin">' +
                        '<span class="sidebar-icon">' + item.icon + '</span>' +
                        '<span class="sidebar-label">' + item.label + '</span>' +
                        '</a>';
                } else {
                    html +=
                        '<a class="sidebar-item' + active + '" onclick="SV.navigate(\'' + item.id + '\')" id="nav-' + item.id + '">' +
                        '<span class="sidebar-icon">' + item.icon + '</span>' +
                        '<span class="sidebar-label">' + item.label + '</span>' +
                        (active ? '<span class="nav-indicator"></span>' : '') +
                        '</a>';
                }
            }
            nav.innerHTML = html;

            // User info
            var u = SV.state.user;
            if (u) {
                var initial = u.name ? u.name[0].toUpperCase() : 'U';
                userEl.innerHTML =
                    '<div style="display: flex; flex-direction: column; gap: 0.5rem; width: 100%;">' +
                    '  <div class="sidebar-user-info" onclick="SV.navigate(\'passport\')">' +
                    '    <div class="sidebar-avatar"><span>' + initial + '</span></div>' +
                    '    <div class="sidebar-user-details" style="flex: 1;">' +
                    '      <div class="sidebar-username">' + (u.name || 'User') + '</div>' +
                    '      <div class="sidebar-level">Level ' + SV.state.level + ' · ' + SV.state.xp + ' XP</div>' +
                    '    </div>' +
                    '  </div>' +
                    '  <button onclick="SV.logout()" class="sidebar-item logout-btn" id="nav-logout">' +
                    '    <span class="sidebar-icon">➔</span>' +
                    '    <span class="sidebar-label">Logout</span>' +
                    '  </button>' +
                    '</div>';
            }
        },

        /* ======================================================
           STATE PERSISTENCE
        ====================================================== */
        saveState() {
            try {
                localStorage.setItem('sv_state', JSON.stringify(SV.state));
                fetch('/api/state', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userState: SV.state,
                        courses: SV.data.courses,
                        opportunities: SV.data.opportunities,
                        mentors: SV.data.mentors
                    })
                }).catch(function(e) {
                    console.warn('SkillVerse: Failed to POST state to server', e);
                });
            } catch (e) {
                console.warn('SkillVerse: Could not save state', e);
            }
        },

        loadState() {
            try {
                var saved = localStorage.getItem('sv_state');
                if (saved) {
                    var parsed = JSON.parse(saved);
                    SV.state = SV.utils.deepMerge(
                        JSON.parse(JSON.stringify(DEFAULT_STATE)),
                        parsed
                    );
                }
            } catch (e) {
                console.warn('SkillVerse: Could not load state', e);
            }
        },

        resetState() {
            SV.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
            localStorage.removeItem('sv_state');
            fetch('/api/state', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userState: SV.state,
                    courses: SV.data.courses,
                    opportunities: SV.data.opportunities,
                    mentors: SV.data.mentors
                })
            }).catch(function(e) {});
        },

        /* ======================================================
           TOAST NOTIFICATIONS
        ====================================================== */
        toast(message, type, duration) {
            type = type || 'info';
            duration = duration || 3000;
            var container = document.getElementById('toast-container');
            var icons = {
                success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️',
                xp: '⭐', badge: '🏆', coins: '🪙', level: '🎉'
            };
            var toast = document.createElement('div');
            toast.className = 'toast toast-' + type;
            toast.innerHTML =
                '<span class="toast-icon">' + (icons[type] || icons.info) + '</span>' +
                '<span class="toast-msg">' + message + '</span>';
            container.appendChild(toast);

            requestAnimationFrame(function () {
                toast.classList.add('show');
            });

            setTimeout(function () {
                toast.classList.remove('show');
                setTimeout(function () {
                    if (toast.parentNode) toast.parentNode.removeChild(toast);
                }, 400);
            }, duration);
        },

        /* ======================================================
           REWARD SYSTEM
        ====================================================== */
        awardXP(amount, reason) {
            SV.state.xp += amount;
            var newLevel = Math.floor(SV.state.xp / 500) + 1;
            if (newLevel > SV.state.level) {
                SV.state.level = newLevel;
                SV.toast('Level Up! You\'re now Level ' + newLevel + '!', 'level', 4000);
            }
            SV.toast('+' + amount + ' XP — ' + reason, 'xp');
            SV.saveState();
        },

        awardCoins(amount, reason) {
            SV.state.coins += amount;
            SV.toast('+' + amount + ' Coins — ' + reason, 'coins');
            SV.saveState();
        },

        awardBadge(badge) {
            var found = false;
            for (var i = 0; i < SV.state.badges.length; i++) {
                if (SV.state.badges[i].id === badge.id) { found = true; break; }
            }
            if (!found) {
                SV.state.badges.push({
                    id: badge.id,
                    name: badge.name,
                    icon: badge.icon,
                    description: badge.description || '',
                    earnedAt: new Date().toISOString()
                });
                SV.toast('Badge Earned: ' + badge.name + ' ' + badge.icon, 'badge', 4000);
                SV.saveState();
            }
        },

        /* ======================================================
           AUTH
        ====================================================== */
        login(name, email) {
            SV.state.user = {
                name: name || 'Alex Johnson',
                email: email,
                joinedAt: new Date().toISOString()
            };
            SV.state.isLoggedIn = true;
            SV.state.lastLoginDate = new Date().toDateString();
            SV.state.streak = 1;

            // Auto-complete onboarding for the demo user
            if (email === 'alex@skillverse.ai') {
                SV.state.onboardingComplete = true;
                SV.state.onboardingData = {
                    name: SV.state.user.name,
                    age: '22',
                    country: 'India',
                    role: 'Student',
                    education: 'Undergraduate',
                    interests: ['Technology', 'Design'],
                    careerGoals: 'Build an AI startup and explore creative UX designs.',
                    skills: ['Figma', 'JavaScript', 'Python']
                };
            }

            SV.saveState();
        },

        logout() {
            SV.resetState();
            SV.navigate('landing');
            SV.toast('Logged out successfully', 'info');
        },

        /* ======================================================
           HELPERS
        ====================================================== */
        getGamesPlayed() {
            var count = 0;
            var keys = Object.keys(SV.state.gameProgress);
            for (var i = 0; i < keys.length; i++) {
                if (SV.state.gameProgress[keys[i]] && SV.state.gameProgress[keys[i]].completed) {
                    count++;
                }
            }
            return count;
        },

        getGamesInProgress() {
            var games = [];
            var keys = Object.keys(SV.state.gameProgress);
            for (var i = 0; i < keys.length; i++) {
                var prog = SV.state.gameProgress[keys[i]];
                if (prog && !prog.completed && prog.currentStage > 0) {
                    games.push(keys[i]);
                }
            }
            return games;
        },

        getTotalSkillScore() {
            if (!SV.state.gameScores) return 0;
            var total = 0;
            var count = 0;
            var games = Object.keys(SV.state.gameScores);
            for (var g = 0; g < games.length; g++) {
                var skills = SV.state.gameScores[games[g]];
                if (skills) {
                    var skeys = Object.keys(skills);
                    for (var s = 0; s < skeys.length; s++) {
                        total += skills[skeys[s]];
                        count++;
                    }
                }
            }
            return count > 0 ? Math.round(total / count) : 0;
        },

        showLoading(text) {
            var overlay = document.getElementById('loading-overlay');
            var loadingText = overlay.querySelector('.loading-text');
            if (loadingText) loadingText.textContent = text || 'Analyzing your potential...';
            overlay.classList.remove('hidden');
        },

        hideLoading() {
            document.getElementById('loading-overlay').classList.add('hidden');
        },

        showModal(html) {
            var overlay = document.getElementById('modal-overlay');
            var content = document.getElementById('modal-content');
            content.innerHTML = html;
            overlay.classList.remove('hidden');
        },

        hideModal() {
            document.getElementById('modal-overlay').classList.add('hidden');
        },

        /* ======================================================
           UTILITIES
        ====================================================== */
        utils: {
            deepMerge(target, source) {
                var output = Object.assign({}, target);
                if (SV.utils.isObject(target) && SV.utils.isObject(source)) {
                    var keys = Object.keys(source);
                    for (var i = 0; i < keys.length; i++) {
                        var key = keys[i];
                        if (SV.utils.isObject(source[key])) {
                            if (!(key in target)) {
                                Object.assign(output, { [key]: source[key] });
                            } else {
                                output[key] = SV.utils.deepMerge(target[key], source[key]);
                            }
                        } else {
                            Object.assign(output, { [key]: source[key] });
                        }
                    }
                }
                return output;
            },

            isObject(item) {
                return item && typeof item === 'object' && !Array.isArray(item);
            },

            formatDate(iso) {
                if (!iso) return 'N/A';
                var d = new Date(iso);
                var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                return months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
            },

            randomId() {
                return 'sv-' + Math.random().toString(36).substr(2, 9);
            },

            shuffleArray(arr) {
                var a = arr.slice();
                for (var i = a.length - 1; i > 0; i--) {
                    var j = Math.floor(Math.random() * (i + 1));
                    var t = a[i]; a[i] = a[j]; a[j] = t;
                }
                return a;
            },

            clamp(val, min, max) {
                return Math.min(Math.max(val, min), max);
            },

            lerp(start, end, t) {
                return start + (end - start) * t;
            },

            animateCounter(el, target, duration) {
                duration = duration || 1500;
                var start = 0;
                var startTime = null;
                function step(timestamp) {
                    if (!startTime) startTime = timestamp;
                    var progress = Math.min((timestamp - startTime) / duration, 1);
                    var eased = 1 - Math.pow(1 - progress, 3);
                    var current = Math.round(SV.utils.lerp(start, target, eased));
                    if (el) el.textContent = current;
                    if (progress < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
            },

            drawRadarChart(canvasId, labels, values, color) {
                var canvas = document.getElementById(canvasId);
                if (!canvas) return;
                var ctx = canvas.getContext('2d');
                var w = canvas.width;
                var h = canvas.height;
                var cx = w / 2;
                var cy = h / 2;
                var r = Math.min(cx, cy) - 40;
                var n = labels.length;
                var angleStep = (2 * Math.PI) / n;
                var startAngle = -Math.PI / 2;

                ctx.clearRect(0, 0, w, h);

                // Grid rings
                for (var ring = 1; ring <= 5; ring++) {
                    var rr = (r * ring) / 5;
                    ctx.beginPath();
                    for (var i = 0; i <= n; i++) {
                        var angle = startAngle + i * angleStep;
                        var x = cx + rr * Math.cos(angle);
                        var y = cy + rr * Math.sin(angle);
                        if (i === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.closePath();
                    ctx.strokeStyle = 'rgba(139, 92, 246, 0.15)';
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }

                // Axis lines
                for (var i = 0; i < n; i++) {
                    var angle = startAngle + i * angleStep;
                    ctx.beginPath();
                    ctx.moveTo(cx, cy);
                    ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
                    ctx.strokeStyle = 'rgba(139, 92, 246, 0.1)';
                    ctx.stroke();
                }

                // Data polygon
                ctx.beginPath();
                for (var i = 0; i <= n; i++) {
                    var idx = i % n;
                    var val = (values[idx] || 0) / 100;
                    var angle = startAngle + idx * angleStep;
                    var x = cx + r * val * Math.cos(angle);
                    var y = cy + r * val * Math.sin(angle);
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.fillStyle = (color || 'rgba(139, 92, 246,') + '0.25)';
                ctx.fill();
                ctx.strokeStyle = color || 'rgba(139, 92, 246, 1)';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Data points + labels
                for (var i = 0; i < n; i++) {
                    var val = (values[i] || 0) / 100;
                    var angle = startAngle + i * angleStep;
                    var px = cx + r * val * Math.cos(angle);
                    var py = cy + r * val * Math.sin(angle);

                    // Point
                    ctx.beginPath();
                    ctx.arc(px, py, 4, 0, Math.PI * 2);
                    ctx.fillStyle = color || '#8b5cf6';
                    ctx.fill();
                    ctx.strokeStyle = '#fff';
                    ctx.lineWidth = 2;
                    ctx.stroke();

                    // Label
                    var lx = cx + (r + 25) * Math.cos(angle);
                    var ly = cy + (r + 25) * Math.sin(angle);
                    ctx.fillStyle = '#a0a0c0';
                    ctx.font = '11px Inter, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(labels[i], lx, ly);

                    // Score
                    ctx.fillStyle = '#ffffff';
                    ctx.font = 'bold 12px Inter, sans-serif';
                    ctx.fillText(values[i] + '%', lx, ly + 14);
                }
            },

            createCircleProgress(percent, size, color) {
                size = size || 120;
                color = color || '#8b5cf6';
                var r = (size / 2) - 8;
                var circ = 2 * Math.PI * r;
                var offset = circ - (percent / 100) * circ;
                return '<svg width="' + size + '" height="' + size + '" class="circle-progress">' +
                    '<circle cx="' + (size/2) + '" cy="' + (size/2) + '" r="' + r + '" ' +
                    'fill="none" stroke="rgba(139,92,246,0.15)" stroke-width="6"/>' +
                    '<circle cx="' + (size/2) + '" cy="' + (size/2) + '" r="' + r + '" ' +
                    'fill="none" stroke="' + color + '" stroke-width="6" ' +
                    'stroke-dasharray="' + circ + '" stroke-dashoffset="' + offset + '" ' +
                    'stroke-linecap="round" transform="rotate(-90 ' + (size/2) + ' ' + (size/2) + ')" ' +
                    'class="circle-progress-bar"/>' +
                    '<text x="' + (size/2) + '" y="' + (size/2) + '" text-anchor="middle" ' +
                    'dominant-baseline="central" fill="white" font-size="' + (size * 0.22) + '" ' +
                    'font-family="Outfit, sans-serif" font-weight="700">' + percent + '%</text>' +
                    '</svg>';
            }
        },

        /* ======================================================
           INITIALIZATION
        ====================================================== */
        init() {
            SV.loadState();

            // Fetch shared state from local server API on startup
            fetch('/api/state')
                .then(function(r) { return r.json(); })
                .then(function(data) {
                    if (data && data.userState) {
                        // Merge fields carefully to avoid overwrite discrepancies
                        SV.state = SV.utils.deepMerge(SV.state, data.userState);
                        if (data.courses) SV.data.courses = data.courses;
                        if (data.opportunities) SV.data.opportunities = data.opportunities;
                        if (data.mentors) SV.data.mentors = data.mentors;
                        
                        if (SV.state.isSuspended && SV.state.currentPage !== 'suspended') {
                            SV.navigate('suspended');
                        }
                        SV.render();
                    }
                })
                .catch(function(e) {
                    console.warn('SkillVerse: Could not sync state with server', e);
                });

            // Poll for administrator updates (suspension, custom catalogues) every 3 seconds
            setInterval(function () {
                if (SV.state.isLoggedIn) {
                    fetch('/api/state')
                        .then(function(r) { return r.json(); })
                        .then(function(data) {
                            if (data && data.userState) {
                                var wasSuspended = !!SV.state.isSuspended;
                                var isNowSuspended = !!data.userState.isSuspended;
                                
                                SV.state.isSuspended = isNowSuspended;
                                
                                if (data.courses) SV.data.courses = data.courses;
                                if (data.opportunities) SV.data.opportunities = data.opportunities;
                                if (data.mentors) SV.data.mentors = data.mentors;
                                
                                if (isNowSuspended && !wasSuspended) {
                                    SV.navigate('suspended');
                                    SV.toast('Your account has been suspended by the administrator.', 'danger', 5000);
                                } else if (!isNowSuspended && wasSuspended) {
                                    SV.navigate('dashboard');
                                    SV.toast('Your account has been unsuspended. Welcome back!', 'success', 5000);
                                }
                            }
                        })
                        .catch(function(e) {});
                }
            }, 3000);

            // Handle daily streak
            var today = new Date().toDateString();
            if (SV.state.isLoggedIn && SV.state.lastLoginDate !== today) {
                var yesterday = new Date(Date.now() - 86400000).toDateString();
                if (SV.state.lastLoginDate === yesterday) {
                    SV.state.streak++;
                    SV.toast('🔥 ' + SV.state.streak + '-day streak! Keep it up!', 'xp', 3000);
                } else if (SV.state.lastLoginDate) {
                    SV.state.streak = 1;
                }
                SV.state.lastLoginDate = today;
                SV.saveState();
            }

            // Hash-based routing
            window.addEventListener('hashchange', function () {
                var hashStr = window.location.hash.replace('#', '') || 'landing';
                var parts = hashStr.split('/');
                var page = parts[0];
                var params = {};
                if (parts[1]) {
                    params.gameId = parts[1];
                }
                if (page !== SV.state.currentPage || JSON.stringify(params) !== JSON.stringify(SV.state.currentParams)) {
                    SV.state.currentPage = page;
                    SV.state.currentParams = params;
                    SV.render();
                }
            });

            // Modal close on overlay click
            document.getElementById('modal-overlay').addEventListener('click', function (e) {
                if (e.target.id === 'modal-overlay') SV.hideModal();
            });

            // Sidebar toggle
            document.getElementById('sidebar-toggle').addEventListener('click', function () {
                document.getElementById('sidebar').classList.toggle('collapsed');
            });

            // Mobile menu toggle
            var mobileMenuToggle = document.getElementById('mobile-menu-toggle');
            if (mobileMenuToggle) {
                mobileMenuToggle.addEventListener('click', function (e) {
                    e.stopPropagation();
                    document.getElementById('sidebar').classList.toggle('mobile-open');
                });
            }

            // Close sidebar when clicking outside on mobile
            document.addEventListener('click', function (e) {
                var sidebar = document.getElementById('sidebar');
                if (window.innerWidth <= 768 && sidebar && sidebar.classList.contains('mobile-open')) {
                    if (!sidebar.contains(e.target) && e.target.id !== 'mobile-menu-toggle') {
                        sidebar.classList.remove('mobile-open');
                    }
                }
            });

            // Determine initial page
            if (window.location.hash) {
                var hashStr = window.location.hash.replace('#', '') || 'landing';
                var parts = hashStr.split('/');
                SV.state.currentPage = parts[0];
                if (parts[1]) {
                    SV.state.currentParams = { gameId: parts[1] };
                }
            } else if (SV.state.isLoggedIn && SV.state.onboardingComplete) {
                SV.state.currentPage = 'dashboard';
            } else {
                SV.state.currentPage = 'landing';
            }

            SV.render();
            console.log('%c🎮 SkillVerse AI Initialized', 'color: #8b5cf6; font-size: 16px; font-weight: bold;');
        }
    };

    // Restore any existing properties/namespaces loaded from scripts prior to app.js
    for (var key in existingSV) {
        if (existingSV.hasOwnProperty(key) && !window.SV.hasOwnProperty(key)) {
            window.SV[key] = existingSV[key];
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            SV.init();
        });
    } else {
        SV.init();
    }
})();
