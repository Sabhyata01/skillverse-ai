/* ═══════════════════════════════════════════════════════════════════════════
   SkillVerse AI — Game Engine (games.js)
   4 Fully Playable Game Worlds · 20 Stages · Skill-Based Scoring
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  window.SV = window.SV || {};

  /* ─── Timer state ─────────────────────────────────────────────────────── */
  let _timerInterval = null;
  let _timerSeconds = 300; // 5 minutes per stage

  /* ─── Integrity Engine State ────────────────────────────────────────── */
  let _integrityState = {
    active: false,
    score: 100,
    authenticity: 100,
    aiDependency: 0,
    warnings: 0,
    maxWarnings: 5,
    violations: [],
    typingStartTime: null,
    keystrokeCount: 0,
    pasteAttempts: 0,
    tabSwitches: 0,
    secureModeAccepted: false,
    disqualified: false
  };

  /* Integrity event handlers (stored for cleanup) */
  let _integrityHandlers = {
    blur: null,
    visibility: null,
    paste: null
  };

  /* ─── Game Data Registry ──────────────────────────────────────────────── */
  const GAMES = {

    /* ====================================================================
       GAME 1 — Horror Escape Mansion
       ==================================================================== */
    mansion: {
      id: 'mansion',
      title: 'Horror Escape Mansion',
      themeClass: 'game-mansion',
      atmosphere: 'fog',
      skills: ['Decision Making', 'Risk Taking', 'Leadership', 'Problem Solving'],
      badge: { id: 'mansion-survivor', name: 'Mansion Survivor', icon: '🏚️', description: 'Escaped the Horror Mansion alive' },
      stages: [
        /* Stage 0 — The Entrance */
        {
          title: 'The Entrance',
          skill: 'Decision Making',
          type: 'choice',
          narrative: "You wake up on a cold stone floor. Dust swirls in the pale moonlight bleeding through cracked windows. Before you stands the entrance hall of an abandoned mansion — its grandeur rotted into decay. Three doors line the far wall: one is scratched with deep claw marks, another flickers with faint amber light beneath it, and the third is utterly, unnervingly silent. Your heart pounds. Which door do you choose?",
          choices: [
            { text: 'Open the scratched door — something fought to get out... or in', scores: { 'Risk Taking': 90, 'Decision Making': 70, 'Leadership': 65, 'Problem Solving': 60 } },
            { text: 'Choose the door with light — where there\'s light, there\'s hope', scores: { 'Risk Taking': 60, 'Decision Making': 90, 'Leadership': 70, 'Problem Solving': 65 } },
            { text: 'Try the silent door — silence can mean safety', scores: { 'Risk Taking': 75, 'Decision Making': 75, 'Leadership': 60, 'Problem Solving': 70 } },
            { text: 'Search the entrance hall thoroughly first', scores: { 'Problem Solving': 92, 'Decision Making': 85, 'Risk Taking': 60, 'Leadership': 65 } }
          ],
          feedback: [
            'Bold move! Facing danger head-on shows raw courage.',
            'Smart thinking — following the light reveals a careful decision-maker.',
            'Interesting... the silent path often hides the deepest secrets.',
            'Methodical! True problem-solvers gather intel before committing.'
          ]
        },
        /* Stage 1 — The Library */
        {
          title: 'The Library',
          skill: 'Problem Solving',
          type: 'text',
          narrative: "You enter a vast library. Thousands of ancient books line towering shelves that vanish into darkness above. Dust motes dance like tiny ghosts. Carved into the stone wall above the fireplace, glowing faintly with an otherworldly light, is a riddle:\n\n\"I have cities but no houses, forests but no trees, water but no fish. What am I?\"",
          answer: ['map', 'a map', 'maps'],
          correctScores: { 'Problem Solving': 93, 'Decision Making': 80, 'Risk Taking': 65, 'Leadership': 70 },
          partialKeywords: ['atlas', 'globe', 'paper', 'chart', 'drawing', 'picture'],
          partialScores: { 'Problem Solving': 72, 'Decision Making': 70, 'Risk Taking': 60, 'Leadership': 62 },
          wrongScores: { 'Problem Solving': 60, 'Decision Making': 62, 'Risk Taking': 60, 'Leadership': 60 },
          feedback: {
            correct: '🎯 Brilliant! The answer is a MAP. Your mind cuts through confusion like a blade.',
            partial: '🔍 Close! You\'re thinking in the right direction. The answer was a MAP.',
            wrong: '💀 The riddle\'s answer was a MAP. The mansion tests you...'
          }
        },
        /* Stage 2 — Creativity Room */
        {
          title: 'Creativity Room',
          skill: 'Creativity',
          type: 'creativity',
          narrative: "Design a poster for a horror movie to distract the entities in this wing. Select tools on the left to add elements onto the canvas, and click Submit Design when complete.",
          choices: [
            { text: 'Custom Poster Design', scores: { 'Creativity': 95, 'Problem Solving': 80, 'Risk Taking': 75, 'Decision Making': 80 } }
          ],
          feedback: [
            '🎨 Magnificent design! The entities are completely mesmerized by your artistic expression.'
          ]
        },
        /* Stage 3 — The Escape Route */
        {
          title: 'The Escape Route',
          skill: 'Leadership',
          type: 'choice',
          narrative: "In the basement, you discover three other trapped souls — a terrified teenager, a calm elderly professor, and a defiant young woman. Together, you survey three possible escape routes:\n\n🕳️ A narrow tunnel behind the furnace — safe but agonisingly slow.\n🪟 A window on the 3rd floor — risky, but you can see the moonlit ground below.\n🚪 The main entrance — but something large and heavy is breathing behind it.\n\nThree pairs of eyes look at you. They're waiting for you to decide.",
          choices: [
            { text: 'Lead everyone through the tunnel — slow and steady survives', scores: { 'Leadership': 88, 'Risk Taking': 62, 'Decision Making': 78, 'Problem Solving': 72 } },
            { text: 'Climb out the window — speed is survival', scores: { 'Risk Taking': 90, 'Problem Solving': 74, 'Decision Making': 72, 'Leadership': 68 } },
            { text: 'Confront whatever guards the main door — together', scores: { 'Leadership': 92, 'Risk Taking': 88, 'Decision Making': 80, 'Problem Solving': 70 } },
            { text: 'Split up to increase everyone\'s odds', scores: { 'Decision Making': 82, 'Leadership': 60, 'Risk Taking': 78, 'Problem Solving': 68 } }
          ],
          feedback: [
            'A true shepherd — keeping the flock together through darkness.',
            'Adrenaline-fueled! Sometimes the fastest path is the smartest.',
            'Warrior leader! You face monsters WITH your team.',
            'Strategic, but dividing forces is a gamble...'
          ]
        },
        /* Stage 4 — The Final Door */
        {
          title: 'The Final Door',
          skill: 'Moral Dilemma',
          type: 'choice',
          narrative: "The exit gleams ahead — moonlight, fresh air, freedom. But as you run toward it, you hear a desperate voice. Behind a rusted iron gate, another person is trapped. Their eyes plead with you.\n\nThe mansion groans. Walls are shifting. You have seconds.\n\n⏰ Free them and risk being trapped forever.\n⏰ Or save yourself.",
          choices: [
            { text: 'Free them — even if it costs me everything', scores: { 'Leadership': 95, 'Risk Taking': 82, 'Decision Making': 78, 'Problem Solving': 70 } },
            { text: 'Try to find a way to do BOTH — there\'s always a way', scores: { 'Problem Solving': 92, 'Decision Making': 88, 'Leadership': 80, 'Risk Taking': 75 } },
            { text: 'Promise to come back with help — survive first', scores: { 'Decision Making': 72, 'Leadership': 62, 'Risk Taking': 65, 'Problem Solving': 68 } },
            { text: 'Focus on my own escape — I can\'t help anyone if I\'m trapped', scores: { 'Risk Taking': 60, 'Decision Making': 80, 'Leadership': 60, 'Problem Solving': 65 } }
          ],
          feedback: [
            '🌟 Selfless heroism. The highest form of leadership.',
            '🧠 The problem-solver\'s creed: refuse impossible choices!',
            '🤔 Pragmatic, but promises in a burning house are fragile.',
            '😐 Survival instinct is strong... but the weight of that choice lingers.'
          ]
        }
      ]
    },

    /* ====================================================================
       GAME 2 — Detective Mystery
       ==================================================================== */
    detective: {
      id: 'detective',
      title: 'Detective Mystery',
      themeClass: 'game-detective',
      atmosphere: 'rain',
      skills: ['Analytical Thinking', 'Observation', 'Investigation', 'Deduction'],
      badge: { id: 'master-detective', name: 'Master Detective', icon: '🔍', description: 'Solved the Art Gallery Mystery' },
      stages: [
        /* Stage 0 — Crime Scene */
        {
          title: 'Crime Scene',
          skill: 'Observation',
          type: 'choice',
          narrative: "Rain hammers the windows of the Vermeer Art Gallery. Inside, a renowned art dealer lies unconscious on the marble floor, a trickle of blood at his temple. A Monet worth ₹2 crores is missing from a shattered display case. Glass crunches under your shoes.\n\nYou flash your badge. The gallery is your crime scene now. Where do you look first?",
          choices: [
            { text: 'Examine the broken display case for tool marks and glass patterns', scores: { 'Observation': 88, 'Investigation': 72, 'Analytical Thinking': 75, 'Deduction': 68 } },
            { text: 'Pull up the security camera footage immediately', scores: { 'Analytical Thinking': 92, 'Investigation': 82, 'Observation': 70, 'Deduction': 75 } },
            { text: 'Interview the security guard who found the victim', scores: { 'Investigation': 88, 'Deduction': 74, 'Observation': 65, 'Analytical Thinking': 70 } },
            { text: 'Dust the entrance door for fingerprints', scores: { 'Observation': 82, 'Analytical Thinking': 78, 'Investigation': 72, 'Deduction': 68 } }
          ],
          feedback: [
            'Physical evidence first — you think like a forensic expert.',
            'Technology is your weapon. Smart detectives use every tool available.',
            'People are clues too. Reading witnesses is an art form.',
            'Methodical! The point of entry tells a story.'
          ]
        },
        /* Stage 1 — Evidence Analysis */
        {
          title: 'Evidence Analysis',
          skill: 'Analytical Thinking',
          type: 'choice',
          narrative: "Your forensics team has recovered three key pieces of evidence:\n\n📋 A torn receipt from a café — timestamped 3:47 PM\n👟 A muddy footprint — size 10, distinctive tread pattern\n🧵 A strand of red fabric — caught on the broken glass\n\nThe victim was attacked between 3:30 and 4:00 PM. Each clue leads down a different investigative path. Time is limited. Which clue do you prioritise?",
          choices: [
            { text: 'The receipt — timestamps create timelines, timelines crack cases', scores: { 'Analytical Thinking': 90, 'Deduction': 82, 'Investigation': 75, 'Observation': 70 } },
            { text: 'The footprint — it\'s physical, traceable, undeniable', scores: { 'Observation': 88, 'Investigation': 80, 'Analytical Thinking': 74, 'Deduction': 72 } },
            { text: 'The red fabric — it tells us what the suspect was wearing', scores: { 'Observation': 85, 'Deduction': 78, 'Analytical Thinking': 72, 'Investigation': 74 } },
            { text: 'Cross-reference ALL three — individual clues lie, patterns don\'t', scores: { 'Analytical Thinking': 93, 'Deduction': 88, 'Investigation': 82, 'Observation': 80 } }
          ],
          feedback: [
            'Timeline analysis — the backbone of every strong case.',
            'Hard evidence lover! Footprints don\'t lie.',
            'Textile analysis can narrow suspects fast. Good instinct.',
            'Holistic thinking! The best detectives see the constellation, not just the stars.'
          ]
        },
        /* Stage 2 — Witness Interrogation */
        {
          title: 'Witness Interrogation',
          skill: 'Deduction',
          type: 'choice',
          narrative: "Three people were in the building during the attack:\n\n😰 The Assistant (Priya) — fidgeting, avoiding eye contact, keeps checking her phone.\n😌 The Client (Mr. Kapoor) — eerily calm, claims he was in the restroom the entire time.\n🧹 The Janitor (Ramu) — overly cooperative, volunteering information nobody asked for.\n\nTheir stories have cracks. What\'s your opening move?",
          choices: [
            { text: '"Priya, who were you texting at 3:45 PM?" — Press the nervous one', scores: { 'Deduction': 86, 'Investigation': 80, 'Observation': 78, 'Analytical Thinking': 72 } },
            { text: '"Mr. Kapoor, which restroom? There are three." — Trap the calm one', scores: { 'Deduction': 90, 'Analytical Thinking': 85, 'Investigation': 78, 'Observation': 75 } },
            { text: '"Ramu, why are you so eager to help?" — Challenge the cooperative one', scores: { 'Observation': 88, 'Deduction': 82, 'Investigation': 76, 'Analytical Thinking': 74 } },
            { text: 'Ask all three the SAME question and compare answers', scores: { 'Analytical Thinking': 92, 'Deduction': 88, 'Investigation': 84, 'Observation': 82 } }
          ],
          feedback: [
            'Pressure reveals truth. Nervous people crack first.',
            'Detail traps! If he hesitates, he\'s lying.',
            'Over-cooperation is a red flag. Excellent read.',
            'The comparison method — a masterclass in interrogation technique.'
          ]
        },
        /* Stage 3 — The Pattern */
        {
          title: 'The Pattern',
          skill: 'Investigation',
          type: 'text',
          narrative: "Late at night, hunched over case files, you make a chilling discovery. This is the THIRD art theft this month. The pattern emerges:\n\n🌧️ All on rainy days\n💎 All high-value items (₹1 crore+)\n🕐 All between 3:00 - 5:00 PM\n🏢 All galleries with the SAME security company\n\nYour partner asks: \"What\'s your theory?\" Type your theory below.",
          answer: ['inside job', 'inside', 'security', 'insider', 'planned', 'security company', 'guard'],
          correctScores: { 'Investigation': 93, 'Deduction': 88, 'Analytical Thinking': 85, 'Observation': 78 },
          partialKeywords: ['pattern', 'schedule', 'rain', 'timing', 'same', 'company', 'connected', 'link', 'related'],
          partialScores: { 'Investigation': 78, 'Deduction': 74, 'Analytical Thinking': 72, 'Observation': 70 },
          wrongScores: { 'Investigation': 62, 'Deduction': 60, 'Analytical Thinking': 62, 'Observation': 60 },
          feedback: {
            correct: '🎯 Exactly! The security company is the common thread. Inside job!',
            partial: '🔍 You\'re onto something! The pattern points to an inside connection.',
            wrong: '💡 The answer was an inside job — same security company across all thefts.'
          }
        },
        /* Stage 4 — The Verdict */
        {
          title: 'The Verdict',
          skill: 'Deduction',
          type: 'choice',
          narrative: "It\'s time to close the case. The evidence is laid out on your desk. The rain still hasn\'t stopped.\n\nAll signs point to an organized operation. But who in this gallery pulled the strings?\n\nPresent your final case.",
          choices: [
            { text: 'The assistant Priya — she knew the schedule, had gallery access, and was texting coordinates', scores: { 'Deduction': 90, 'Investigation': 82, 'Analytical Thinking': 78, 'Observation': 75 } },
            { text: 'The client Mr. Kapoor — too calm, his "restroom" alibi was rehearsed, likely the buyer', scores: { 'Analytical Thinking': 88, 'Deduction': 85, 'Observation': 80, 'Investigation': 78 } },
            { text: 'An outside ring with insider help — the security company is compromised', scores: { 'Investigation': 92, 'Analytical Thinking': 90, 'Deduction': 85, 'Observation': 82 } },
            { text: 'The janitor Ramu — master keys, knowledge of blind spots, "helpfulness" was deflection', scores: { 'Observation': 88, 'Deduction': 84, 'Investigation': 80, 'Analytical Thinking': 76 } }
          ],
          feedback: [
            '📱 The phone records will seal it. Solid deduction, detective.',
            '🎭 The mask of calm hides guilt. Your instincts are sharp.',
            '🕸️ You see the web, not just the spider. This is the full picture.',
            '🔑 The keys to the kingdom — sometimes the most unassuming suspect is the mastermind.'
          ]
        }
      ]
    },

    /* ====================================================================
       GAME 3 — Startup Simulator
       ==================================================================== */
    startup: {
      id: 'startup',
      title: 'Startup Simulator',
      themeClass: 'game-startup',
      atmosphere: 'none',
      skills: ['Business Mindset', 'Entrepreneurship', 'Strategic Thinking', 'Financial Literacy'],
      badge: { id: 'startup-ceo', name: 'Startup CEO', icon: '🚀', description: 'Built a startup from zero to funding' },
      stages: [
        /* Stage 0 — The Idea */
        {
          title: 'The Idea',
          skill: 'Entrepreneurship',
          type: 'choice',
          narrative: "Congratulations! You\'ve just won ₹10,00,000 in a startup competition. The money is burning a hole in your pocket and four opportunities are calling your name:\n\n🤖 An AI-powered tutoring platform\n🍕 A hyper-local food delivery service\n📱 A social media marketing agency\n🌿 An eco-friendly products marketplace\n\nEach path leads somewhere different. Your entrepreneurial journey starts NOW.",
          choices: [
            { text: 'AI Tutoring Platform — the future of education is personalised', scores: { 'Entrepreneurship': 88, 'Strategic Thinking': 85, 'Business Mindset': 78, 'Financial Literacy': 72 } },
            { text: 'Local Food Delivery — solve a daily problem, earn daily revenue', scores: { 'Business Mindset': 90, 'Financial Literacy': 85, 'Entrepreneurship': 75, 'Strategic Thinking': 72 } },
            { text: 'Social Media Agency — low overhead, quick cash flow', scores: { 'Financial Literacy': 88, 'Entrepreneurship': 80, 'Business Mindset': 82, 'Strategic Thinking': 74 } },
            { text: 'Eco-Friendly Marketplace — profit WITH purpose', scores: { 'Strategic Thinking': 90, 'Entrepreneurship': 85, 'Business Mindset': 78, 'Financial Literacy': 70 } }
          ],
          feedback: [
            '🧠 Tech visionary! High risk, astronomical reward potential.',
            '🍽️ Practical genius — solving real problems builds real businesses.',
            '💰 Lean operator! Cash flow first is a sign of business maturity.',
            '🌍 Purpose-driven entrepreneur — the world needs more of you.'
          ]
        },
        /* Stage 1 — Budget Allocation */
        {
          title: 'Budget Allocation',
          skill: 'Financial Literacy',
          type: 'choice',
          narrative: "Time to allocate your ₹10,00,000. Every rupee counts. Your CFO (that\'s you) needs to decide:\n\nHow do you split the budget across Product Development, Marketing, and Operations?\n\nRemember: spend too much on product and nobody knows you exist. Spend too much on marketing and your product fails. Get it right and you\'re unstoppable.",
          choices: [
            { text: '60% Product · 20% Marketing · 20% Ops — \"Build it and they will come\"', scores: { 'Business Mindset': 78, 'Financial Literacy': 72, 'Entrepreneurship': 80, 'Strategic Thinking': 75 } },
            { text: '30% Product · 50% Marketing · 20% Ops — \"Growth at all costs\"', scores: { 'Entrepreneurship': 85, 'Strategic Thinking': 78, 'Financial Literacy': 70, 'Business Mindset': 74 } },
            { text: '40% Product · 30% Marketing · 30% Ops — \"Balanced and sustainable\"', scores: { 'Financial Literacy': 92, 'Strategic Thinking': 88, 'Business Mindset': 85, 'Entrepreneurship': 78 } },
            { text: '20% Product · 20% Marketing · 60% Saved — \"War chest for when it matters\"', scores: { 'Financial Literacy': 82, 'Business Mindset': 70, 'Strategic Thinking': 74, 'Entrepreneurship': 65 } }
          ],
          feedback: [
            '🔨 Product-first mentality — great products DO attract users, but marketing amplifies.',
            '📣 Growth hacker! Aggressive, but be careful not to outrun your product.',
            '⚖️ The balanced approach — investors LOVE sustainable thinking.',
            '🏦 Conservative play. Smart in uncertain markets, but don\'t sit on cash too long.'
          ]
        },
        /* Stage 2 — Launch Day */
        {
          title: 'Launch Day Crisis',
          skill: 'Strategic Thinking',
          type: 'choice',
          narrative: "🚀 LAUNCH DAY! Your first 100 users arrive within hours. The metrics roll in:\n\n📊 30% report bugs and crashes\n😍 20% absolutely love it and share on social\n😐 50% sign up, look around, and leave\n\nYour co-founder is panicking. Your investors are watching. The internet doesn\'t give second chances. What\'s your FIRST move?",
          choices: [
            { text: 'All hands on deck — fix every bug within 24 hours', scores: { 'Strategic Thinking': 82, 'Business Mindset': 78, 'Entrepreneurship': 75, 'Financial Literacy': 70 } },
            { text: 'Double down on the 20% who love it — turn fans into evangelists', scores: { 'Entrepreneurship': 90, 'Strategic Thinking': 85, 'Business Mindset': 82, 'Financial Literacy': 74 } },
            { text: 'Survey the 50% neutral users — find out what\'s missing', scores: { 'Strategic Thinking': 88, 'Business Mindset': 85, 'Entrepreneurship': 78, 'Financial Literacy': 76 } },
            { text: 'Pull the product offline, fix everything, and relaunch in a week', scores: { 'Business Mindset': 72, 'Financial Literacy': 68, 'Strategic Thinking': 70, 'Entrepreneurship': 62 } }
          ],
          feedback: [
            '🛠️ Speed matters! But don\'t lose sight of the big picture while firefighting.',
            '🔥 Legendary move — your fans ARE your marketing department.',
            '📋 Data-driven! Understanding the silent majority is gold.',
            '⏸️ Risky — momentum is hard to rebuild, but quality matters.'
          ]
        },
        /* Stage 3 — The Pivot */
        {
          title: 'The Pivot',
          skill: 'Business Mindset',
          type: 'choice',
          narrative: "Three months in. Revenue is flat at ₹25,000/month. Your burn rate is ₹80,000/month. You have 4 months of runway left.\n\nThen the nightmare: a well-funded competitor launches an almost identical product... with better UI and a celebrity endorsement.\n\n😰 Your team is demoralised. Your bank account is shrinking. Clock is ticking.\n\nWhat do you do?",
          choices: [
            { text: 'Pivot — find a niche the competitor can\'t serve', scores: { 'Strategic Thinking': 92, 'Entrepreneurship': 88, 'Business Mindset': 85, 'Financial Literacy': 78 } },
            { text: 'Double down — outwork them with superior service', scores: { 'Entrepreneurship': 85, 'Business Mindset': 82, 'Strategic Thinking': 76, 'Financial Literacy': 70 } },
            { text: 'Seek emergency funding — survive first, compete later', scores: { 'Financial Literacy': 88, 'Business Mindset': 80, 'Entrepreneurship': 75, 'Strategic Thinking': 74 } },
            { text: 'Approach the competitor about a merger — if you can\'t beat them...', scores: { 'Business Mindset': 90, 'Strategic Thinking': 86, 'Financial Literacy': 82, 'Entrepreneurship': 72 } }
          ],
          feedback: [
            '🔄 The pivot — most successful startups pivoted at least once. Instagram started as Burbn!',
            '💪 Grit! Sometimes brute force and passion outrun money.',
            '💸 Runway extension — smart survival move if you can get the terms right.',
            '🤝 Strategic maturity! Ego kills more startups than competition.'
          ]
        },
        /* Stage 4 — Investor Pitch */
        {
          title: 'The Investor Pitch',
          skill: 'Entrepreneurship',
          type: 'choice',
          narrative: "You\'ve earned a pitch slot at India\'s biggest VC firm. The partners sit across a mahogany table, coffee going cold. After your presentation, the lead investor leans forward:\n\n\"Impressive. But tell me honestly — why should we write a ₹1 crore cheque to YOU and not your competitor?\"\n\nThe room goes silent. This is your moment.",
          choices: [
            { text: '"Our technology is 10x better — here\'s the data to prove it"', scores: { 'Business Mindset': 82, 'Entrepreneurship': 78, 'Strategic Thinking': 80, 'Financial Literacy': 74 } },
            { text: '"Our team has been through fire together — we\'re unbreakable"', scores: { 'Entrepreneurship': 90, 'Business Mindset': 85, 'Strategic Thinking': 78, 'Financial Literacy': 72 } },
            { text: '"Our growth metrics: 40% month-over-month, 85% retention"', scores: { 'Financial Literacy': 92, 'Business Mindset': 88, 'Strategic Thinking': 82, 'Entrepreneurship': 80 } },
            { text: '"We\'re solving a problem our competitor doesn\'t even see yet"', scores: { 'Strategic Thinking': 93, 'Entrepreneurship': 90, 'Business Mindset': 82, 'Financial Literacy': 75 } }
          ],
          feedback: [
            '🔬 Tech differentiator — strong if the data backs it up.',
            '🤝 Team-first pitch — investors bet on people, not just products.',
            '📈 Numbers talk! Data-driven pitches inspire confidence.',
            '🔮 Visionary! The best founders see around corners. That\'s fundable.'
          ]
        }
      ]
    },

    /* ====================================================================
       GAME 4 — Code Arena
       ==================================================================== */
    'code-arena': {
      id: 'code-arena',
      title: 'Code Arena',
      themeClass: 'game-code-arena',
      atmosphere: 'matrix',
      skills: ['Logical Thinking', 'Programming Aptitude', 'Pattern Recognition', 'Sequential Reasoning'],
      badge: { id: 'code-master', name: 'Code Master', icon: '💻', description: 'Conquered the Code Arena challenges' },
      stages: [
        /* Stage 0 — The Path */
        {
          title: 'The Path',
          skill: 'Logical Thinking',
          type: 'text',
          narrative: "⬛⬛⬛⬛\n⬛⬜⬜🏁\n⬛⬜⬜⬜\n🤖⬜⬜⬜\n\nA robot 🤖 needs to reach the treasure 🏁 in the grid above. The robot can ONLY move RIGHT (→) or UP (↑).\n\nHow many unique paths can the robot take to reach the treasure in a 3×3 grid?",
          answer: ['6', 'six'],
          correctScores: { 'Logical Thinking': 94, 'Programming Aptitude': 88, 'Pattern Recognition': 82, 'Sequential Reasoning': 85 },
          partialKeywords: ['5', '7', '8', '4', 'five', 'seven', 'eight', 'four'],
          partialScores: { 'Logical Thinking': 72, 'Programming Aptitude': 68, 'Pattern Recognition': 65, 'Sequential Reasoning': 70 },
          wrongScores: { 'Logical Thinking': 60, 'Programming Aptitude': 60, 'Pattern Recognition': 60, 'Sequential Reasoning': 60 },
          feedback: {
            correct: '🎯 Correct! 6 unique paths. You think in algorithms!',
            partial: '🔢 Close! The answer is 6 — it\'s a combinatorics problem (C(4,2) = 6).',
            wrong: '💡 The answer is 6. Think of it as choosing 2 UPs from 4 total moves: C(4,2) = 6.'
          }
        },
        /* Stage 1 — The Sequence */
        {
          title: 'The Sequence',
          skill: 'Pattern Recognition',
          type: 'text',
          narrative: "The terminal flashes a sequence of numbers:\n\n```\n2 → 6 → 12 → 20 → 30 → ?\n```\n\n🔍 Look at the differences between consecutive numbers.\n🔍 Look at the differences of the differences.\n\nWhat comes next?",
          answer: ['42', 'forty two', 'forty-two'],
          correctScores: { 'Pattern Recognition': 95, 'Logical Thinking': 90, 'Sequential Reasoning': 85, 'Programming Aptitude': 82 },
          partialKeywords: ['40', '44', '36', '38', 'forty', 'thirty'],
          partialScores: { 'Pattern Recognition': 70, 'Logical Thinking': 68, 'Sequential Reasoning': 65, 'Programming Aptitude': 62 },
          wrongScores: { 'Pattern Recognition': 60, 'Logical Thinking': 60, 'Sequential Reasoning': 60, 'Programming Aptitude': 60 },
          feedback: {
            correct: '🎯 42! Differences: 4,6,8,10,12 — increasing by 2 each time. Beautiful pattern recognition!',
            partial: '🔢 Close! The answer is 42. Differences: 4,6,8,10 → next diff is 12 → 30+12=42.',
            wrong: '💡 The answer is 42. The differences between numbers are 4,6,8,10,12 — each grows by 2.'
          }
        },
        /* Stage 2 — The Sort */
        {
          title: 'The Sort',
          skill: 'Programming Aptitude',
          type: 'choice',
          narrative: "You have a row of boxes:\n\n```\n[ 5 ] [ 2 ] [ 8 ] [ 1 ] [ 9 ]\n```\n\nYou need to sort them in ascending order: [1] [2] [5] [8] [9]\n\n⚠️ Rule: You can ONLY swap two boxes that are RIGHT NEXT TO each other.\n\nWhat is the MINIMUM number of swaps needed?",
          choices: [
            { text: '4 swaps', scores: { 'Programming Aptitude': 72, 'Logical Thinking': 70, 'Pattern Recognition': 68, 'Sequential Reasoning': 70 } },
            { text: '5 swaps — bubble sort style', scores: { 'Programming Aptitude': 93, 'Logical Thinking': 90, 'Sequential Reasoning': 88, 'Pattern Recognition': 82 } },
            { text: '6 swaps', scores: { 'Programming Aptitude': 68, 'Logical Thinking': 65, 'Pattern Recognition': 64, 'Sequential Reasoning': 66 } },
            { text: '3 swaps', scores: { 'Programming Aptitude': 65, 'Logical Thinking': 62, 'Pattern Recognition': 60, 'Sequential Reasoning': 64 } }
          ],
          feedback: [
            'Close! Let\'s trace it — the answer is 5 swaps.',
            '🎯 Correct! You understand algorithmic complexity.',
            'A bit too many — the minimum is actually 5.',
            'Too optimistic — with adjacent swaps only, you need at least 5.'
          ]
        },
        /* Stage 3 — The Debug */
        {
          title: 'The Debug',
          skill: 'Sequential Reasoning',
          type: 'choice',
          narrative: "☕ A smart coffee machine runs these steps in order:\n\n```\nStep 1 → Heat water to 96°C\nStep 2 → Grind coffee beans\nStep 3 → Pour hot water through grounds\nStep 4 → Add milk (optional)\nStep 5 → Dispense into cup\n```\n\n🐛 BUG REPORT: \"The coffee is coming out ice cold!\"\n\nWhich step is most likely the source of the bug?",
          choices: [
            { text: 'Step 1 — Heat water (the heater is broken)', scores: { 'Sequential Reasoning': 94, 'Logical Thinking': 90, 'Programming Aptitude': 85, 'Pattern Recognition': 78 } },
            { text: 'Step 2 — Grind beans (grinding produces cold air?)', scores: { 'Sequential Reasoning': 62, 'Logical Thinking': 60, 'Programming Aptitude': 62, 'Pattern Recognition': 60 } },
            { text: 'Step 3 — Pour water (maybe it\'s not pouring the heated water)', scores: { 'Sequential Reasoning': 80, 'Logical Thinking': 78, 'Programming Aptitude': 76, 'Pattern Recognition': 72 } },
            { text: 'Step 4 — Add milk (cold milk is cooling it down)', scores: { 'Sequential Reasoning': 68, 'Logical Thinking': 66, 'Programming Aptitude': 65, 'Pattern Recognition': 64 } }
          ],
          feedback: [
            '🎯 Exactly! If the water never heats up, everything downstream is cold. Root cause analysis!',
            '🤔 Grinding doesn\'t affect temperature — think about what DOES control heat.',
            '🔍 Possible but less likely — Step 1 is the root cause in most scenarios.',
            '🥛 Milk alone wouldn\'t make coffee ICE cold. Think upstream!'
          ]
        },
        /* Stage 4 — The Cipher */
        {
          title: 'The Cipher',
          skill: 'Logical Thinking',
          type: 'text',
          narrative: "The terminal displays a final challenge. A coded message blinks on screen:\n\n```\n╔═══════════════════════════════╗\n║  CIPHER KEY: A=1, B=2, C=3   ║\n║  ... continuing to Z=26      ║\n╠═══════════════════════════════╣\n║  DECODE: 8-5-12-12-15        ║\n╚═══════════════════════════════╝\n```\n\nWhat does the coded message say?",
          answer: ['hello', 'HELLO', 'Hello'],
          correctScores: { 'Logical Thinking': 93, 'Pattern Recognition': 90, 'Programming Aptitude': 85, 'Sequential Reasoning': 82 },
          partialKeywords: ['hell', 'helo', 'hallo', 'helo'],
          partialScores: { 'Logical Thinking': 74, 'Pattern Recognition': 72, 'Programming Aptitude': 68, 'Sequential Reasoning': 70 },
          wrongScores: { 'Logical Thinking': 60, 'Pattern Recognition': 60, 'Programming Aptitude': 60, 'Sequential Reasoning': 60 },
          feedback: {
            correct: '🎯 HELLO! You cracked the cipher. Legendary codebreaker status!',
            partial: '🔡 Almost! The decoded message is HELLO (H=8, E=5, L=12, L=12, O=15).',
            wrong: '💡 The answer is HELLO — H(8), E(5), L(12), L(12), O(15). Classic substitution cipher!'
          }
        }
      ]
    },
    runner: {
      id: 'runner',
      title: 'Career-Verse Runner',
      themeClass: 'game-runner',
      atmosphere: 'matrix',
      skills: ['Logical Thinking', 'Creativity', 'Leadership', 'Communication', 'Reflexes'],
      badge: { id: 'runner-champion', name: 'Career-Verse Champion', icon: '🏃', description: 'Conquered the Career-Verse Runner' },
      stages: []
    },
    'design-lab': {
      id: 'design-lab',
      title: 'Design Lab',
      themeClass: 'game-design-lab',
      atmosphere: 'studio',
      skills: ['Creativity', 'Design Thinking', 'UI/UX', 'Visual Communication'],
      badge: { id: 'design-master', name: 'Design Master', icon: '🎨', description: 'Conquered the Design Lab briefs' },
      stages: [
        /* Stage 0 — The Grid */
        {
          title: 'The Grid Layout',
          skill: 'UI/UX',
          type: 'choice',
          narrative: "You are designing the landing page hero section for a premium wellness mobile app. To maximize visual hierarchy and conversions, where is the most effective placement for the primary Call-To-Action (CTA) button?",
          choices: [
            { text: 'Centered directly below a bold, benefit-driven heading', scores: { 'UI/UX': 95, 'Design Thinking': 85, 'Creativity': 75, 'Visual Communication': 80 } },
            { text: 'In the bottom-left corner of the viewport', scores: { 'UI/UX': 60, 'Design Thinking': 62, 'Creativity': 60, 'Visual Communication': 62 } },
            { text: 'Inside the footer to keep the hero section clean', scores: { 'UI/UX': 55, 'Design Thinking': 58, 'Creativity': 55, 'Visual Communication': 58 } },
            { text: 'Floating in the top-right navigation bar only', scores: { 'UI/UX': 70, 'Design Thinking': 70, 'Creativity': 65, 'Visual Communication': 70 } }
          ],
          feedback: [
            '🎯 Spot on! A centered CTA below the header creates a clear F-pattern visual reading flow.',
            '🤔 Too low! Users shouldn\'t search for action items in obscure corners.',
            '😅 Out of sight! Placing it in the footer forces users to scroll all the way down.',
            '🔍 Good as a secondary CTA, but the primary hero section needs a strong central focus.'
          ]
        },
        /* Stage 1 — Contrast compliance */
        {
          title: 'Contrast Compliance',
          skill: 'Visual Communication',
          type: 'text',
          narrative: "You are audit checking text contrast compliance for web accessibility under WCAG 2.1 guidelines. For normal body text, what is the minimum required contrast ratio to meet Level AA compliance?",
          answer: ['4.5:1', '4.5', '4.5 to 1'],
          correctScores: { 'Visual Communication': 96, 'UI/UX': 90, 'Design Thinking': 80, 'Creativity': 70 },
          partialKeywords: ['3:1', '3', '7:1', '7'],
          partialScores: { 'Visual Communication': 68, 'UI/UX': 65, 'Design Thinking': 60, 'Creativity': 60 },
          wrongScores: { 'Visual Communication': 60, 'UI/UX': 60, 'Design Thinking': 60, 'Creativity': 60 },
          feedback: {
            correct: '🎯 Correct! The minimum contrast ratio is 4.5:1. Essential for readability and accessibility!',
            partial: '🔍 Close! The ratio for large text is 3:1, but for normal body text, Level AA requires 4.5:1.',
            wrong: '💡 The correct answer is 4.5:1. Accessible design ensures everyone can read your interfaces.'
          }
        },
        /* Stage 2 — Logo Mockup Canvas */
        {
          title: 'Logo Mockup Canvas',
          skill: 'Creativity',
          type: 'creativity',
          narrative: "Design a logo icon mockup for a clean, futuristic bio-tech startup. Select shapes and tools on the left to paint your design, and click Submit when complete.",
          choices: [
            { text: 'Custom Logo Design', scores: { 'Creativity': 96, 'Design Thinking': 88, 'UI/UX': 82, 'Visual Communication': 85 } }
          ],
          feedback: [
            '🎨 Outstanding mock! The visual combination of biological green and cyber neon speaks high-tech innovation.'
          ]
        },
        /* Stage 3 — Typography pairings */
        {
          title: 'Typography Pairing',
          skill: 'Design Thinking',
          type: 'choice',
          narrative: "You are setting the branding styles for a high-traffic tech publication site. Which typography font pairing delivers the best combination of modern aesthetic appeal and long-read comfort?",
          choices: [
            { text: 'Outfit (Sans-Serif) for headings & Inter (Sans-Serif) for body', scores: { 'Design Thinking': 94, 'UI/UX': 88, 'Visual Communication': 92, 'Creativity': 80 } },
            { text: 'Impact (Display) for headings & Comic Sans for body text', scores: { 'Design Thinking': 30, 'UI/UX': 30, 'Visual Communication': 30, 'Creativity': 50 } },
            { text: 'Courier New (Monospace) for headings & Arial (Sans-Serif) for body', scores: { 'Design Thinking': 68, 'UI/UX': 66, 'Visual Communication': 70, 'Creativity': 65 } },
            { text: 'Georgia (Serif) for headings & Playfair Display (Serif) for body text', scores: { 'Design Thinking': 74, 'UI/UX': 72, 'Visual Communication': 72, 'Creativity': 70 } }
          ],
          feedback: [
            '🎯 Perfect selection! Geometric headings combined with a highly legible sans-serif body font.',
            '💀 Design disaster! Impact and Comic Sans should never be paired for professional reading comfort.',
            '⚙️ Very industrial and dry. Better suited for code editors than article readers.',
            '📚 Double serif fonts can feel crowded and slow down reading speed online.'
          ]
        },
        /* Stage 4 — User Friction */
        {
          title: 'User Friction',
          skill: 'Design Thinking',
          type: 'choice',
          narrative: "Analytics reports a steep 70% drop-off at the final payment details page of your shopping portal. User feedback calls it 'confusing and slow'. What is your immediate design sprint priority?",
          choices: [
            { text: 'Reduce form fields, integrate express checkout APIs, and add progress bars', scores: { 'Design Thinking': 95, 'UI/UX': 96, 'Visual Communication': 88, 'Creativity': 82 } },
            { text: 'Add an extensive 20-question FAQ list right above the payment form', scores: { 'Design Thinking': 64, 'UI/UX': 60, 'Visual Communication': 62, 'Creativity': 60 } },
            { text: 'Make the Buy/Pay button double in size and flash in glowing red', scores: { 'Design Thinking': 50, 'UI/UX': 52, 'Visual Communication': 55, 'Creativity': 62 } },
            { text: 'Completely redesign the home page banner instead', scores: { 'Design Thinking': 40, 'UI/UX': 40, 'Visual Communication': 40, 'Creativity': 40 } }
          ],
          feedback: [
            '🎯 Exactly! Reducing cognitive load and friction is the number one UX solution for checkout drop-offs.',
            '🤔 Reading 20 FAQs adds MORE friction. Keep pages simple.',
            '🚨 Flashy buttons don\'t fix confusing checkouts — they just look aggressive.',
            '🤷 Redesigning the home page does not solve the problem at the payment gate!'
          ]
        }
      ]
    }
  };

  /* ─── Engine Utilities ────────────────────────────────────────────────── */
  const engine = {

    stopRunnerGame: null,

    initRunnerGame: function () {
      var canvas = document.getElementById('runner-canvas');
      if (!canvas) return;
      var ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = 800;
      canvas.height = 500;

      var animationFrameId = null;
      var score = 0;
      var distance = 0;
      var hearts = 3;
      var gameSpeed = 0.015;
      var state = 'playing'; // 'playing', 'forking', 'puzzling', 'gameover'

      var currentLane = 1;
      var targetLane = 1;
      var playerX = 400;
      var playerYOffset = 0;
      var playerVy = 0;
      var isJumping = false;
      var gravity = 0.8;
      var jumpStrength = 15;

      var particles = [];
      var pointPops = [];
      var gameObjects = [];
      var lastSpawnDistance = 0;

      var stats = {
        blue: 0,
        pink: 0,
        gold: 0,
        green: 0,
        dodged: 0
      };

      var lastForkDistance = 0;
      var lastPuzzleDistance = 0;

      var puzzleOverlay = document.getElementById('puzzle-gate-overlay');
      var forkOverlay = document.getElementById('career-fork-overlay');
      var heartsEl = document.getElementById('runner-hearts');
      var distanceEl = document.getElementById('runner-distance');
      var scoreEl = document.getElementById('runner-score');

      function updateHUD() {
        if (heartsEl) heartsEl.textContent = '❤️'.repeat(Math.max(0, hearts));
        if (distanceEl) distanceEl.textContent = Math.round(distance) + 'm';
        if (scoreEl) scoreEl.textContent = score;
      }
      updateHUD();

      function handleKeyDown(e) {
        if (state !== 'playing') return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          if (targetLane > 0) targetLane--;
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          if (targetLane < 2) targetLane++;
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
          if (!isJumping) {
            isJumping = true;
            playerVy = -jumpStrength;
          }
        }
      }
      window.addEventListener('keydown', handleKeyDown);

      var touchStartX = 0;
      var touchStartY = 0;
      function handleTouchStart(e) {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      }
      function handleTouchEnd(e) {
        if (state !== 'playing') return;
        var diffX = e.changedTouches[0].screenX - touchStartX;
        var diffY = e.changedTouches[0].screenY - touchStartY;
        if (Math.abs(diffX) > Math.abs(diffY)) {
          if (diffX > 50 && targetLane < 2) targetLane++;
          else if (diffX < -50 && targetLane > 0) targetLane--;
        } else {
          if (diffY < -50 && !isJumping) {
            isJumping = true;
            playerVy = -jumpStrength;
          }
        }
      }
      canvas.addEventListener('touchstart', handleTouchStart);
      canvas.addEventListener('touchend', handleTouchEnd);

      function spawnObjects() {
        if (state !== 'playing') return;
        var distToNextFork = (lastForkDistance + 150) - distance;
        var distToNextPuzzle = (lastPuzzleDistance + 300) - distance;
        if (Math.abs(distToNextFork) < 30 || Math.abs(distToNextPuzzle) < 30) {
          return;
        }

        var lanesAvailable = [0, 1, 2];
        var numItems = Math.random() < 0.4 ? 2 : 1;
        lanesAvailable.sort(function () { return Math.random() - 0.5; });

        for (var i = 0; i < Math.min(numItems, lanesAvailable.length); i++) {
          var lane = lanesAvailable[i];
          var typeRand = Math.random();

          if (typeRand < 0.4) {
            var obsType = Math.random() < 0.5 ? 'low_barrier' : 'tall_barrier';
            gameObjects.push({
              id: Math.random(),
              type: 'obstacle',
              obsType: obsType,
              lane: lane,
              z: 1.0,
              width: obsType === 'low_barrier' ? 0.8 : 0.4,
              height: obsType === 'low_barrier' ? 0.3 : 1.2
            });
          } else {
            var orbTypes = [
              { color: 'blue', trait: 'Logical Thinking', rgb: '59,130,246' },
              { color: 'pink', trait: 'Creativity', rgb: '236,72,153' },
              { color: 'gold', trait: 'Leadership', rgb: '234,179,8' },
              { color: 'green', trait: 'Communication', rgb: '34,197,94' }
            ];
            var selectedOrb = orbTypes[Math.floor(Math.random() * orbTypes.length)];
            gameObjects.push({
              id: Math.random(),
              type: 'orb',
              color: selectedOrb.color,
              trait: selectedOrb.trait,
              rgb: selectedOrb.rgb,
              lane: lane,
              z: 1.0,
              yFloat: Math.random() * 0.2
            });
          }
        }
      }

      function addPointPop(x, y, text, color) {
        pointPops.push({
          x: x,
          y: y,
          text: text,
          color: color,
          alpha: 1.0,
          vy: -1.5
        });
      }

      function addParticles(x, y, color, count) {
        count = count || 5;
        for (var i = 0; i < count; i++) {
          particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            size: Math.random() * 3 + 2,
            color: color,
            alpha: 1.0,
            life: 1.0,
            decay: Math.random() * 0.05 + 0.02
          });
        }
      }

      var puzzleSequence = [];
      var playerSequence = [];
      var puzzleTimerInterval = null;
      var puzzleTimeLeft = 5;
      var currentMathPuzzle = null;
      var activePuzzleType = 'simon';

      function triggerPuzzleGate() {
        state = 'puzzling';
        playerSequence = [];
        puzzleTimeLeft = 5;

        var instrEl = document.querySelector('#puzzle-gate-overlay p');
        var titleEl = document.querySelector('#puzzle-gate-overlay h3');
        var displayDiv = document.getElementById('puzzle-sequence-display');
        
        if (titleEl) titleEl.textContent = '🔒 SYSTEM OVERRIDE GATES';
        if (displayDiv) {
          displayDiv.style.display = 'flex';
          displayDiv.innerHTML = '';
        }

        activePuzzleType = Math.random() < 0.5 ? 'simon' : 'math';

        if (activePuzzleType === 'simon') {
          if (instrEl) instrEl.textContent = 'Match the glowing neon security sequence to continue!';
          var colors = ['blue', 'pink', 'gold', 'green'];
          puzzleSequence = [];
          for (var i = 0; i < 4; i++) {
            puzzleSequence.push(colors[Math.floor(Math.random() * colors.length)]);
          }

          var buttons = document.querySelectorAll('.btn-simon');
          buttons.forEach(function (btn) {
            var color = btn.getAttribute('data-color');
            btn.textContent = color.toUpperCase();
          });

          if (puzzleOverlay) puzzleOverlay.style.display = 'flex';

          var seqIndex = 0;
          function flashNext() {
            if (state !== 'puzzling') return;
            if (seqIndex < puzzleSequence.length) {
              var color = puzzleSequence[seqIndex];
              var indicator = document.createElement('span');
              indicator.style.width = '16px';
              indicator.style.height = '16px';
              indicator.style.borderRadius = '50%';
              indicator.style.margin = '0 4px';
              indicator.style.display = 'inline-block';
              indicator.style.transition = '0.3s';
              indicator.style.background = 'rgba(255,255,255,0.1)';
              indicator.style.border = '1px solid rgba(255,255,255,0.2)';
              indicator.id = 'puzzle-ind-' + seqIndex;
              if (displayDiv) displayDiv.appendChild(indicator);

              var btn = document.querySelector('.btn-simon[data-color="' + color + '"]');
              if (btn) {
                btn.classList.add('active');
                (function (b) {
                  setTimeout(function () { b.classList.remove('active'); }, 400);
                })(btn);
              }

              (function (c, idx) {
                setTimeout(function () {
                  var ind = document.getElementById('puzzle-ind-' + idx);
                  if (ind) {
                    var colorsMap = { blue: '#3b82f6', pink: '#ec4899', gold: '#eab308', green: '#22c55e' };
                    ind.style.background = colorsMap[c];
                    ind.style.boxShadow = '0 0 10px ' + colorsMap[c];
                  }
                }, 200);
              })(color, seqIndex);

              seqIndex++;
              setTimeout(flashNext, 600);
            } else {
              enablePuzzleInputs();
            }
          }
          setTimeout(flashNext, 500);
        } else {
          var MATH_PUZZLES = [
            {
              question: "Solve the logical sequence: 2, 4, 8, [?]",
              options: ["10", "12", "14", "16"],
              answer: "16"
            },
            {
              question: "Find the next term: A, C, F, J, [?]",
              options: ["M", "N", "O", "P"],
              answer: "O"
            },
            {
              question: "Solve the sequence: 1, 1, 2, 3, 5, [?]",
              options: ["6", "7", "8", "9"],
              answer: "8"
            },
            {
              question: "Calculate binary: 1010 AND 1100 = [?]",
              options: ["1000", "1110", "0110", "1111"],
              answer: "1000"
            },
            {
              question: "Solve the equation: 12 + 6 / 2 = [?]",
              options: ["9", "15", "18", "16"],
              answer: "15"
            }
          ];
          currentMathPuzzle = MATH_PUZZLES[Math.floor(Math.random() * MATH_PUZZLES.length)];
          if (titleEl) titleEl.textContent = '🔒 LOGIC LOCK GATE';
          if (instrEl) instrEl.textContent = currentMathPuzzle.question;

          var buttons = document.querySelectorAll('.btn-simon');
          buttons.forEach(function (btn, idx) {
            var opt = currentMathPuzzle.options[idx];
            btn.textContent = opt;
            btn.onclick = function (e) {
              if (state !== 'puzzling') return;
              btn.classList.add('active');
              setTimeout(function () { btn.classList.remove('active'); }, 200);
              if (opt === currentMathPuzzle.answer) {
                clearInterval(puzzleTimerInterval);
                solvePuzzle();
              } else {
                clearInterval(puzzleTimerInterval);
                failPuzzle("Logic Lock Failed — Incorrect Answer!");
              }
            };
          });

          if (puzzleOverlay) puzzleOverlay.style.display = 'flex';

          var timerEl = document.getElementById('puzzle-timer');
          if (puzzleTimerInterval) clearInterval(puzzleTimerInterval);
          puzzleTimerInterval = setInterval(function () {
            if (state !== 'puzzling') {
              clearInterval(puzzleTimerInterval);
              return;
            }
            puzzleTimeLeft--;
            if (timerEl) timerEl.textContent = 'TIME LEFT: ' + puzzleTimeLeft + 's';
            if (puzzleTimeLeft <= 0) {
              clearInterval(puzzleTimerInterval);
              failPuzzle("Time Out!");
            }
          }, 1000);
        }
      }

      function enablePuzzleInputs() {
        var buttons = document.querySelectorAll('.btn-simon');
        buttons.forEach(function (btn) {
          btn.onclick = function (e) {
            if (state !== 'puzzling') return;
            var color = btn.getAttribute('data-color');
            handlePuzzleInput(color);
          };
        });

        var timerEl = document.getElementById('puzzle-timer');
        if (puzzleTimerInterval) clearInterval(puzzleTimerInterval);
        puzzleTimerInterval = setInterval(function () {
          if (state !== 'puzzling') {
            clearInterval(puzzleTimerInterval);
            return;
          }
          puzzleTimeLeft--;
          if (timerEl) timerEl.textContent = 'TIME LEFT: ' + puzzleTimeLeft + 's';
          if (puzzleTimeLeft <= 0) {
            clearInterval(puzzleTimerInterval);
            failPuzzle("Time Out!");
          }
        }, 1000);
      }

      function handlePuzzleInput(color) {
        var expected = puzzleSequence[playerSequence.length];
        playerSequence.push(color);

        var btn = document.querySelector('.btn-simon[data-color="' + color + '"]');
        if (btn) {
          btn.classList.add('active');
          setTimeout(function () { btn.classList.remove('active'); }, 200);
        }

        if (color !== expected) {
          failPuzzle("Access Denied — Incorrect Sequence!");
          return;
        }

        var ind = document.getElementById('puzzle-ind-' + (playerSequence.length - 1));
        if (ind) {
          ind.style.border = '2px solid #22c55e';
        }

        if (playerSequence.length === puzzleSequence.length) {
          clearInterval(puzzleTimerInterval);
          solvePuzzle();
        }
      }

      function solvePuzzle() {
        score += 50;
        stats.dodged += 3;
        addPointPop(canvas.width / 2, canvas.height / 2 - 50, "+50 SOLVED", "#22c55e");
        SV.toast("🔓 GATES BYPASSED! +50 pts", "success");
        if (puzzleOverlay) puzzleOverlay.style.display = 'none';
        state = 'playing';
      }

      function failPuzzle(msg) {
        hearts--;
        updateHUD();
        SV.toast("💥 " + msg + " -1 Heart", "error");
        triggerScreenFlash();
        if (puzzleOverlay) puzzleOverlay.style.display = 'none';
        state = 'playing';
        if (hearts <= 0) {
          endGame();
        }
      }

      function triggerScreenFlash() {
        canvas.style.boxShadow = '0 0 40px rgba(239, 68, 68, 0.6)';
        setTimeout(function () {
          canvas.style.boxShadow = '0 0 30px rgba(168, 85, 247, 0.2)';
        }, 200);
      }

      var currentFork = null;
      var FORK_OPTIONS = [
        {
          question: "SPECIALIZATION INBOUND: Choose your career route!",
          left: { label: "System Architect", trait: "Logical Thinking", val: 20 },
          right: { label: "UI/UX Creative", trait: "Creativity", val: 20 }
        },
        {
          question: "DECISION FORK: Choose your focus world!",
          left: { label: "Team Product Lead", trait: "Leadership", val: 20 },
          right: { label: "Brand Evangelist", trait: "Communication", val: 20 }
        },
        {
          question: "CORE PATH CHOICE: Pick your expertise!",
          left: { label: "Algorithm Researcher", trait: "Logical Thinking", val: 20 },
          right: { label: "Creative Director", trait: "Creativity", val: 20 }
        },
        {
          question: "ORGANIZATIONAL ROAD: Select your focus!",
          left: { label: "Scrum Master", trait: "Leadership", val: 20 },
          right: { label: "PR Communications", trait: "Communication", val: 20 }
        },
        {
          question: "MARKETING BATTLE: A viral trend starts overnight. Your strategy?",
          left: { label: "Write engaging content posts", trait: "Communication", val: 20 },
          right: { label: "Analyze trending keywords & metrics", trait: "Logical Thinking", val: 20 }
        },
        {
          question: "BUSINESS ROADBLOCK: Profit margins drop by 10%. Your pivot?",
          left: { label: "Cut operational overhead costs", trait: "Leadership", val: 20 },
          right: { label: "Redesign core features & UX", trait: "Creativity", val: 20 }
        },
        {
          question: "PR EMERGENCIES: A customer complains publicly on Twitter. Action?",
          left: { label: "Respond transparently & apologize", trait: "Communication", val: 20 },
          right: { label: "Consult terms & compliance first", trait: "Logical Thinking", val: 20 }
        }
      ];

      function triggerCareerFork() {
        state = 'forking';
        currentFork = FORK_OPTIONS[Math.floor(Math.random() * FORK_OPTIONS.length)];

        if (forkOverlay) forkOverlay.style.display = 'flex';
        var qEl = document.getElementById('fork-question');
        if (qEl) qEl.textContent = currentFork.question;

        var leftBtn = document.getElementById('fork-btn-left');
        var rightBtn = document.getElementById('fork-btn-right');

        if (leftBtn) {
          leftBtn.textContent = currentFork.left.label + ' (' + currentFork.left.trait + ')';
          leftBtn.onclick = function () { selectForkOption('left'); };
        }
        if (rightBtn) {
          rightBtn.textContent = currentFork.right.label + ' (' + currentFork.right.trait + ')';
          rightBtn.onclick = function () { selectForkOption('right'); };
        }
      }

      function handleForkKey(e) {
        if (state !== 'forking') return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          selectForkOption('left');
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          selectForkOption('right');
        }
      }
      window.addEventListener('keydown', handleForkKey);

      function selectForkOption(direction) {
        var option = direction === 'left' ? currentFork.left : currentFork.right;
        var colorMap = { 'Logical Thinking': 'blue', 'Creativity': 'pink', 'Leadership': 'gold', 'Communication': 'green' };
        var colorKey = colorMap[option.trait];

        stats[colorKey] += option.val;
        score += 30;

        SV.toast("🚀 Pathway Selected: " + option.label + "! +" + option.val + " " + option.trait, "success");
        addPointPop(canvas.width / 2, canvas.height / 2 - 50, "+" + option.val + " " + option.trait, '#c084fc');

        if (forkOverlay) forkOverlay.style.display = 'none';
        state = 'playing';
      }

      function update() {
        if (state === 'playing') {
          gameSpeed = 0.015 + (distance / 20000);
          distance += gameSpeed * 120;
          updateHUD();

          var laneXMap = [160, 400, 640];
          playerX += (laneXMap[targetLane] - playerX) * 0.2;

          if (isJumping) {
            playerVy += gravity;
            playerYOffset += playerVy;
            if (playerYOffset >= 0) {
              playerYOffset = 0;
              isJumping = false;
              playerVy = 0;
            }
          }

          if (distance - lastForkDistance >= 150) {
            lastForkDistance = distance;
            triggerCareerFork();
            return;
          }

          if (distance - lastPuzzleDistance >= 300) {
            lastPuzzleDistance = distance;
            triggerPuzzleGate();
            return;
          }

          if (distance - lastSpawnDistance >= 35) {
            lastSpawnDistance = distance;
            spawnObjects();
          }

          for (var i = gameObjects.length - 1; i >= 0; i--) {
            var obj = gameObjects[i];
            obj.z -= gameSpeed;

            if (obj.z <= 0.1 && obj.z >= -0.05) {
              if (obj.lane === targetLane) {
                if (obj.type === 'orb') {
                  stats[obj.color]++;
                  score += 15;
                  addPointPop(playerX, canvas.height * 0.82 + playerYOffset - 30, "+15 " + obj.color.toUpperCase(), 'rgb(' + obj.rgb + ')');
                  addParticles(playerX, canvas.height * 0.85 + playerYOffset, 'rgb(' + obj.rgb + ')', 8);
                  gameObjects.splice(i, 1);
                  updateHUD();
                } else if (obj.type === 'obstacle') {
                  var hit = false;
                  if (obj.obsType === 'low_barrier' && !isJumping) {
                    hit = true;
                  } else if (obj.obsType === 'tall_barrier') {
                    hit = true;
                  }

                  if (hit) {
                    hearts--;
                    updateHUD();
                    gameObjects.splice(i, 1);
                    triggerScreenFlash();
                    SV.toast("💥 Collision! -1 Heart", "error");

                    if (hearts <= 0) {
                      endGame();
                      return;
                    }
                  }
                }
              }
            }

            if (obj && obj.z < -0.1) {
              if (obj.type === 'obstacle') {
                stats.dodged++;
              }
              gameObjects.splice(i, 1);
            }
          }
        }

        for (var i = particles.length - 1; i >= 0; i--) {
          var p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
          }
        }

        for (var i = pointPops.length - 1; i >= 0; i--) {
          var p = pointPops[i];
          p.y += p.vy;
          p.alpha -= 0.02;
          if (p.alpha <= 0) {
            pointPops.splice(i, 1);
          }
        }
      }

      function draw() {
        ctx.fillStyle = '#05050a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = 'rgba(168, 85, 247, 0.05)';
        ctx.lineWidth = 1;
        for (var i = 0; i < canvas.width; i += 40) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, canvas.height * 0.35);
          ctx.stroke();
        }

        ctx.fillStyle = 'rgba(168, 85, 247, 0.02)';
        var scanY = (Date.now() / 40) % (canvas.height * 0.35);
        ctx.fillRect(0, scanY, canvas.width, 3);

        var grad = ctx.createLinearGradient(0, canvas.height * 0.35, 0, canvas.height * 0.37);
        grad.addColorStop(0, '#a855f7');
        grad.addColorStop(1, 'rgba(5, 5, 10, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, canvas.height * 0.35, canvas.width, 10);

        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height * 0.35);
        ctx.lineTo(canvas.width, canvas.height * 0.35);
        ctx.stroke();

        var horizonY = canvas.height * 0.35;
        var bottomY = canvas.height * 0.95;
        var cx = canvas.width / 2;

        var wHorizon = 60;
        var wBottom = 750;

        ctx.fillStyle = '#080812';
        ctx.beginPath();
        ctx.moveTo(cx - wHorizon / 2, horizonY);
        ctx.lineTo(cx + wHorizon / 2, horizonY);
        ctx.lineTo(cx + wBottom / 2, bottomY);
        ctx.lineTo(cx - wBottom / 2, bottomY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(168, 85, 247, 0.3)';
        ctx.lineWidth = 3;
        ctx.stroke();

        var lanes = [-1.5, -0.5, 0.5, 1.5];
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.2)';
        ctx.lineWidth = 2;
        lanes.forEach(function (L) {
          ctx.beginPath();
          ctx.moveTo(cx + L * wHorizon / 3, horizonY);
          ctx.lineTo(cx + L * wBottom / 3, bottomY);
          ctx.stroke();
        });

        ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
        ctx.lineWidth = 4;
        var speedPhase = (distance * 0.1) % 1;
        for (var i = 0; i < 6; i++) {
          var zLine = i / 5 - speedPhase * 0.2;
          if (zLine < 0 || zLine > 1) continue;
          var yL = horizonY + zLine * (bottomY - horizonY);
          var wL = wHorizon + zLine * (wBottom - wHorizon);

          ctx.beginPath();
          ctx.moveTo(cx - wL / 2, yL);
          ctx.lineTo(cx + wL / 2, yL);
          ctx.stroke();
        }

        gameObjects.sort(function (a, b) { return b.z - a.z; });

        gameObjects.forEach(function (obj) {
          var z = obj.z;
          var y = horizonY + (1 - z) * (bottomY - horizonY);
          var wProj = wHorizon + (1 - z) * (wBottom - wHorizon);
          var scale = 0.15 + (1 - z) * 0.85;

          var laneOffset = obj.lane - 1;
          var x = cx + laneOffset * (wProj / 3);

          if (obj.type === 'orb') {
            var radius = 15 * scale;
            var yOrb = y - 30 * scale - (Math.sin(Date.now() / 150 + obj.yFloat * 10) * 8 * scale);

            ctx.shadowBlur = 15;
            ctx.shadowColor = obj.color === 'blue' ? '#3b82f6' : obj.color === 'pink' ? '#ec4899' : obj.color === 'gold' ? '#eab308' : '#22c55e';

            ctx.fillStyle = obj.color === 'blue' ? 'rgba(59,130,246,0.3)' : obj.color === 'pink' ? 'rgba(236,72,153,0.3)' : obj.color === 'gold' ? 'rgba(234,179,8,0.3)' : 'rgba(34,197,94,0.3)';
            ctx.beginPath();
            ctx.arc(x, yOrb, radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = obj.color === 'blue' ? '#3b82f6' : obj.color === 'pink' ? '#ec4899' : obj.color === 'gold' ? '#eab308' : '#22c55e';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(x, yOrb, radius, 0, Math.PI * 2);
            ctx.stroke();

            ctx.shadowBlur = 0;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(x, yOrb, radius * 0.4, 0, Math.PI * 2);
            ctx.fill();
          } else if (obj.type === 'obstacle') {
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#ef4444';
            ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;

            if (obj.obsType === 'low_barrier') {
              var barW = (wProj / 3) * obj.width;
              var barH = 20 * scale;
              ctx.fillRect(x - barW / 2, y - barH, barW, barH);
              ctx.strokeRect(x - barW / 2, y - barH, barW, barH);
            } else {
              var barW = 25 * scale;
              var barH = 90 * scale;
              ctx.fillRect(x - barW / 2, y - barH, barW, barH);
              ctx.strokeRect(x - barW / 2, y - barH, barW, barH);
            }
            ctx.shadowBlur = 0;
          }
        });

        particles.forEach(function (p) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1.0;

        var playerY = bottomY - 30 + playerYOffset;

        ctx.shadowBlur = 25;
        ctx.shadowColor = '#a855f7';
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.ellipse(playerX, playerY, 20, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(playerX, playerY, 20, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        if (state === 'playing') {
          addParticles(playerX, playerY + 8, 'rgba(168, 85, 247, 0.7)', 1);
        }

        pointPops.forEach(function (p) {
          ctx.fillStyle = p.color;
          ctx.font = 'bold 14px var(--font-sans)';
          ctx.textAlign = 'center';
          ctx.globalAlpha = p.alpha;
          ctx.fillText(p.text, p.x, p.y);
        });
        ctx.globalAlpha = 1.0;
      }

      function gameLoop() {
        if (state !== 'gameover') {
          update();
          draw();
        }
        animationFrameId = requestAnimationFrame(gameLoop);
      }

      function endGame() {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
        }
        clearInterval(puzzleTimerInterval);
        state = 'gameover';

        var traits = {
          'Logical Thinking': Math.min(100, 60 + (stats.blue * 5)),
          'Creativity': Math.min(100, 60 + (stats.pink * 5)),
          'Leadership': Math.min(100, 60 + (stats.gold * 5)),
          'Communication': Math.min(100, 60 + (stats.green * 5)),
          'Reflexes': Math.min(100, 60 + Math.round(stats.dodged * 1.5))
        };

        SV.games.saveRunnerScores(traits);

        var container = document.getElementById('runner-container');
        if (container) {
          container.style.flexDirection = 'column';

          var avgScore = Math.round((traits['Logical Thinking'] + traits['Creativity'] + traits['Leadership'] + traits['Communication'] + traits['Reflexes']) / 5);
          var xpAward = Math.min(300, Math.max(150, Math.round(150 + (avgScore - 60) * (150 / 35))));
          var coinAward = Math.min(100, Math.max(50, Math.round(50 + (avgScore - 60) * (50 / 35))));
          var grade = avgScore >= 90 ? 'S' : avgScore >= 80 ? 'A' : avgScore >= 70 ? 'B' : 'C';
          var gradeColors = { S: '#FFD700', A: '#00E676', B: '#29B6F6', C: '#FF9800' };

          var skillBars = '';
          for (var s in traits) {
            var pct = traits[s];
            skillBars += '<div class="result-skill-row" style="margin-bottom: 0.75rem; display: flex; align-items: center;">' +
              '<span class="result-skill-name" style="width: 150px; font-weight:600;">' + s + '</span>' +
              '<div class="result-skill-bar-track" style="flex:1; height:8px; background:var(--bg-elevated); border-radius:4px; overflow:hidden; margin:0 1rem; position:relative;">' +
              '<div class="result-skill-bar-fill" style="height:100%; background:var(--accent-purple); width: ' + pct + '%; transition: width 1s ease;"></div>' +
              '</div>' +
              '<span class="result-skill-value" style="font-family:var(--font-mono); font-weight:700;">' + pct + '</span>' +
              '</div>';
          }

          container.innerHTML =
            '<div class="game-content" style="max-width: 600px; width: 90%; margin: 0 auto; padding: 2rem 0; text-align: center;">' +
            '  <div class="game-completion">' +
            '    <div class="completion-header">' +
            '      <div class="completion-badge-icon animate-badge" style="font-size: 4rem; margin-bottom: 0.5rem;">🏃</div>' +
            '      <h2 class="completion-title" style="font-family:var(--font-display); font-size:2rem; font-weight:800; background:linear-gradient(90deg,#a855f7,#ec4899); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">Runner Complete!</h2>' +
            '      <p class="completion-subtitle" style="color:var(--text-secondary); margin-bottom:1.5rem;">Career-Verse Endless Challenge</p>' +
            '    </div>' +
            '    <div class="completion-grade" style="color:' + gradeColors[grade] + '; font-size: 1.5rem; font-weight: 800; margin-bottom:1.5rem;">' +
            '      <span class="grade-label" style="font-size: 1rem; display:block; color:var(--text-secondary);">GRADE</span>' +
            '      <span class="grade-value" style="font-size: 3rem;">' + grade + '</span>' +
            '    </div>' +
            '    <div class="completion-rewards" style="display:flex; justify-content:center; gap:1.5rem; margin-bottom: 2rem;">' +
            '      <div class="reward-item" style="background:rgba(168,85,247,0.1); border:1px solid rgba(168,85,247,0.3); padding:0.5rem 1rem; border-radius:var(--radius-md);">' +
            '        <span class="reward-icon">⭐</span>' +
            '        <span class="reward-value">+' + xpAward + ' XP</span>' +
            '      </div>' +
            '      <div class="reward-item" style="background:rgba(234,179,8,0.1); border:1px solid rgba(234,179,8,0.3); padding:0.5rem 1rem; border-radius:var(--radius-md);">' +
            '        <span class="reward-icon">🪙</span>' +
            '        <span class="reward-value">+' + coinAward + ' Coins</span>' +
            '      </div>' +
            '      <div class="reward-item" style="background:rgba(236,72,153,0.1); border:1px solid rgba(236,72,153,0.3); padding:0.5rem 1rem; border-radius:var(--radius-md);">' +
            '        <span class="reward-icon">🏆</span>' +
            '        <span class="reward-value">Runner Champion</span>' +
            '      </div>' +
            '    </div>' +
            '    <div class="completion-skills" style="background:rgba(255,255,255,0.02); border:1px solid var(--glass-border); padding:1.5rem; border-radius:var(--radius-lg); text-align:left; margin-bottom: 2rem;">' +
            '      <h3 style="margin-bottom:1rem; border-bottom:1px solid var(--glass-border); padding-bottom:0.5rem; font-weight:700;">Your Skill Scores</h3>' +
            '      ' + skillBars +
            '    </div>' +
            '    <button class="btn btn-primary" onclick="SV.navigate(\'universe\')" style="padding:0.75rem 2rem; border-radius:var(--radius-full); font-weight:700;">Continue to Game Zone</button>' +
            '  </div>' +
            '</div>';

          SV.awardXP(xpAward, 'Completed Career-Verse Runner');
          SV.awardCoins(coinAward, 'Completed Career-Verse Runner');
          var gameMeta = GAMES['runner'];
          if (gameMeta && gameMeta.badge) {
            SV.awardBadge(gameMeta.badge);
          }
        }
      }

      gameLoop();

      engine.stopRunnerGame = function () {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
        }
        clearInterval(puzzleTimerInterval);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keydown', handleForkKey);
        canvas.removeEventListener('touchstart', handleTouchStart);
        canvas.removeEventListener('touchend', handleTouchEnd);
      };
    },

    /** Initialise (or return existing) progress state for a game */
    initProgress: function (gameId) {
      SV.state.gameProgress = SV.state.gameProgress || {};
      if (!SV.state.gameProgress[gameId]) {
        SV.state.gameProgress[gameId] = {
          currentStage: 0,
          completed: false,
          stageResults: {},
          totalScore: 0,
          integrity: {
            score: 100,
            authenticity: 100,
            aiDependency: 0,
            warnings: 0,
            violations: [],
            disqualified: false
          }
        };
      }
      // Ensure integrity sub-object exists for older saves
      if (!SV.state.gameProgress[gameId].integrity) {
        SV.state.gameProgress[gameId].integrity = {
          score: 100, authenticity: 100, aiDependency: 0,
          warnings: 0, violations: [], disqualified: false
        };
      }
      return SV.state.gameProgress[gameId];
    },

    /** Get the game data object */
    getGame: function (gameId) {
      return GAMES[gameId] || null;
    },

    /* ── Stage Renderers ────────────────────────────────────────────────── */

    /** Render a multiple-choice stage */
    renderChoiceStage: function (game, stage, stageIndex) {
      let html = '<div class="game-narrative">' + engine.formatNarrative(stage.narrative) + '</div>';
      html += '<div class="game-choices" id="game-choices">';
      var labels = ['A', 'B', 'C', 'D', 'E'];
      stage.choices.forEach(function (c, i) {
        html += '<button class="game-choice" data-index="' + i + '" id="choice-' + i + '">' +
          '<span class="choice-label">' + labels[i] + '</span>' +
          '<span class="choice-text">' + c.text + '</span>' +
          '</button>';
      });
      html += '</div>';
      return html;
    },

    /** Render a text-input stage */
    renderTextStage: function (game, stage, stageIndex) {
      let html = '<div class="game-narrative">' + engine.formatNarrative(stage.narrative) + '</div>';
      html += '<div class="game-input-area" id="game-input-area">' +
        '<input type="text" class="game-input" id="game-input" placeholder="Type your answer..." autocomplete="off" spellcheck="false" />' +
        '<button class="game-submit-btn" id="game-submit-btn">Submit Answer ⏎</button>' +
        '</div>';
      return html;
    },

    /** Render a specific stage */
    renderStage: function (gameId, stageIndex) {
      var game = GAMES[gameId];
      if (!game || !game.stages[stageIndex]) return '<p>Stage not found.</p>';
      var stage = game.stages[stageIndex];
      if (stage.type === 'text') {
        return engine.renderTextStage(game, stage, stageIndex);
      }
      if (stage.type === 'creativity') {
        return window.SV.games.renderCreativityStage(game, stage, stageIndex);
      }
      return engine.renderChoiceStage(game, stage, stageIndex);
    },

    /** Format narrative text — convert newlines to HTML */
    formatNarrative: function (text) {
      return text
        .replace(/```([\s\S]*?)```/g, '<pre class="game-code-block">$1</pre>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>');
    },

    /* ── Atmospheric Effects ────────────────────────────────────────────── */

    spawnAtmosphere: function (type) {
      var container = document.querySelector('.atmosphere-layer');
      if (!container) return;
      container.innerHTML = '';

      if (type === 'fog') {
        for (var i = 0; i < 20; i++) {
          var fog = document.createElement('div');
          fog.className = 'fog-particle';
          fog.style.left = (Math.random() * 100) + '%';
          fog.style.top = (Math.random() * 100) + '%';
          fog.style.animationDelay = (Math.random() * 8) + 's';
          fog.style.animationDuration = (8 + Math.random() * 12) + 's';
          fog.style.opacity = (0.1 + Math.random() * 0.3);
          fog.style.width = (80 + Math.random() * 200) + 'px';
          fog.style.height = (40 + Math.random() * 100) + 'px';
          container.appendChild(fog);
        }
      } else if (type === 'rain') {
        for (var j = 0; j < 30; j++) {
          var drop = document.createElement('div');
          drop.className = 'rain-drop';
          drop.style.left = (Math.random() * 100) + '%';
          drop.style.animationDelay = (Math.random() * 2) + 's';
          drop.style.animationDuration = (0.4 + Math.random() * 0.6) + 's';
          container.appendChild(drop);
        }
      } else if (type === 'matrix') {
        var chars = 'ァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパ0123456789ABCDEF';
        for (var k = 0; k < 18; k++) {
          var col = document.createElement('div');
          col.className = 'matrix-column';
          col.style.left = (Math.random() * 100) + '%';
          col.style.animationDelay = (Math.random() * 5) + 's';
          col.style.animationDuration = (3 + Math.random() * 7) + 's';
          var str = '';
          for (var m = 0; m < 20; m++) {
            str += chars.charAt(Math.floor(Math.random() * chars.length)) + '<br>';
          }
          col.innerHTML = str;
          container.appendChild(col);
        }
      }
    },

    /* ── Timer ──────────────────────────────────────────────────────────── */

    startTimer: function () {
      engine.stopTimer();
      _timerSeconds = 300;
      engine.updateTimerDisplay();
      _timerInterval = setInterval(function () {
        _timerSeconds--;
        engine.updateTimerDisplay();
        if (_timerSeconds <= 0) {
          engine.stopTimer();
          engine.onTimerExpired();
        }
      }, 1000);
    },

    stopTimer: function () {
      if (_timerInterval) {
        clearInterval(_timerInterval);
        _timerInterval = null;
      }
    },

    updateTimerDisplay: function () {
      var el = document.getElementById('game-timer');
      if (!el) return;
      var m = Math.floor(_timerSeconds / 60);
      var s = _timerSeconds % 60;
      el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      if (_timerSeconds <= 30) {
        el.classList.add('timer-danger');
      } else if (_timerSeconds <= 60) {
        el.classList.add('timer-warning');
      }
    },

    onTimerExpired: function () {
      SV.toast('⏰ Time\'s up! Moving to the next stage...', 'warning', 2000);
      // Auto-advance with partial score
      var gameId = engine._currentGameId;
      if (!gameId) return;
      var progress = SV.state.gameProgress[gameId];
      var game = GAMES[gameId];
      if (!progress || !game) return;
      var stage = game.stages[progress.currentStage];
      if (!stage) return;

      // Give partial scores (minimum scores)
      var partialScores = {};
      game.skills.forEach(function (skill) {
        partialScores[skill] = 60;
      });
      progress.stageResults[progress.currentStage] = { choice: 'timeout', scores: partialScores };
      engine.advanceStage(gameId);
    },

    _currentGameId: null,

    /* ── Choice / Submit Handlers ───────────────────────────────────────── */

    handleChoice: function (gameId, stageIndex, choiceIndex) {
      var game = GAMES[gameId];
      var stage = game.stages[stageIndex];
      var choice = stage.choices[choiceIndex];
      if (!choice) return;

      // Disable all choices
      var btns = document.querySelectorAll('.game-choice');
      btns.forEach(function (btn, idx) {
        btn.disabled = true;
        btn.classList.add('disabled');
        if (idx === choiceIndex) {
          btn.classList.add('selected');
        }
      });

      // Store result
      var progress = SV.state.gameProgress[gameId];
      progress.stageResults[stageIndex] = {
        choice: choiceIndex,
        scores: choice.scores
      };

      // Feedback
      var feedback = stage.feedback[choiceIndex] || 'Interesting choice!';
      engine.showStageFeedback(feedback, choice.scores);

      // Advance after delay
      setTimeout(function () {
        engine.advanceStage(gameId);
      }, 2500);
    },

    handleTextSubmit: function (gameId, stageIndex) {
      var game = GAMES[gameId];
      var stage = game.stages[stageIndex];
      var input = document.getElementById('game-input');
      var btn = document.getElementById('game-submit-btn');
      if (!input || !btn) return;

      var answer = input.value.trim().toLowerCase();
      if (!answer) {
        SV.toast('Please type an answer!', 'warning', 1500);
        return;
      }

      // ─── Typing Speed Analysis ─────────────────────────────────
      if (_integrityState.active && _integrityState.typingStartTime) {
        var elapsed = (Date.now() - _integrityState.typingStartTime) / 1000; // seconds
        var charCount = answer.length;
        var cpm = (charCount / elapsed) * 60; // characters per minute

        if (charCount > 20 && elapsed < 3) {
          // Superhuman speed — flag as AI-generated
          engine.triggerIntegrityViolation(gameId, 'ai-typing',
            'Superhuman typing speed detected (' + Math.round(cpm) + ' CPM)');
        } else if (cpm > 1000) {
          // Very fast typing — log suspicion
          engine.triggerIntegrityViolation(gameId, 'fast-typing',
            'Unusually fast typing speed (' + Math.round(cpm) + ' CPM)');
        }
      }
      // ─── End Typing Speed Analysis ─────────────────────────────

      btn.disabled = true;
      btn.textContent = 'Submitted ✓';
      btn.classList.add('submitted');
      input.disabled = true;

      var progress = SV.state.gameProgress[gameId];
      var scores, feedbackMsg;

      // Check correct answers
      var isCorrect = stage.answer.some(function (a) {
        return answer === a.toLowerCase();
      });

      if (isCorrect) {
        scores = stage.correctScores;
        feedbackMsg = stage.feedback.correct;
        input.classList.add('correct');
      } else {
        // Check partial credit
        var isPartial = stage.partialKeywords && stage.partialKeywords.some(function (kw) {
          return answer.indexOf(kw.toLowerCase()) !== -1;
        });
        if (isPartial) {
          scores = stage.partialScores;
          feedbackMsg = stage.feedback.partial;
          input.classList.add('partial');
        } else {
          scores = stage.wrongScores;
          feedbackMsg = stage.feedback.wrong;
          input.classList.add('wrong');
        }
      }

      progress.stageResults[stageIndex] = {
        choice: answer,
        scores: scores
      };

      engine.showStageFeedback(feedbackMsg, scores);

      setTimeout(function () {
        engine.advanceStage(gameId);
      }, 2500);
    },

    /** Show floating feedback panel */
    showStageFeedback: function (message, scores) {
      var existing = document.getElementById('stage-feedback');
      if (existing) existing.remove();

      var topSkill = '';
      var topVal = 0;
      for (var s in scores) {
        if (scores[s] > topVal) {
          topVal = scores[s];
          topSkill = s;
        }
      }

      var el = document.createElement('div');
      el.id = 'stage-feedback';
      el.className = 'stage-feedback animate-in';
      el.innerHTML = '<div class="feedback-message">' + message + '</div>' +
        '<div class="feedback-skill">Top Skill: <strong>' + topSkill + '</strong> — ' + topVal + ' pts</div>';

      var area = document.querySelector('.game-area') || document.querySelector('.game-page');
      if (area) area.appendChild(el);

      setTimeout(function () {
        if (el.parentNode) {
          el.classList.add('animate-out');
          setTimeout(function () { if (el.parentNode) el.remove(); }, 500);
        }
      }, 2200);
    },

    /* ── Stage Progression ──────────────────────────────────────────────── */

    advanceStage: function (gameId) {
      engine.stopTimer();
      var progress = SV.state.gameProgress[gameId];
      progress.currentStage++;
      progress.showMap = true;

      if (progress.currentStage >= 5) {
        engine.completeGame(gameId);
      } else {
        SV.saveState();
        SV.navigate('game-play', { gameId: gameId });
      }
    },

    /** Re-render only the game content area and restart timer */
    _renderCurrentStage: function (gameId) {
      var game = GAMES[gameId];
      var progress = SV.state.gameProgress[gameId];
      var stage = game.stages[progress.currentStage];

      // Update stage info in HUD
      var stageInfo = document.querySelector('.game-stage-info');
      if (stageInfo) {
        stageInfo.textContent = 'Stage ' + (progress.currentStage + 1) + ' of 5 — ' + stage.title;
      }

      // Update game content
      var contentEl = document.querySelector('.game-content');
      if (contentEl) {
        contentEl.style.opacity = '0';
        contentEl.style.transform = 'translateY(20px)';

        setTimeout(function () {
          contentEl.innerHTML = '<h2 class="stage-title">' + stage.title + '</h2>' +
            '<span class="stage-skill-badge">' + stage.skill + '</span>' +
            engine.renderStage(gameId, progress.currentStage);

          // Rebind events
          engine.bindStageEvents(gameId, progress.currentStage);

          // Animate in
          contentEl.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
          contentEl.style.opacity = '1';
          contentEl.style.transform = 'translateY(0)';

          // Restart timer
          engine.startTimer();
        }, 400);
      }
    },

    /* ── Game Completion ─────────────────────────────────────────────────── */

    completeGame: function (gameId) {
      engine.stopTimer();
      var game = GAMES[gameId];
      var progress = SV.state.gameProgress[gameId];
      progress.completed = true;

      // ─── Finalize integrity scores ─────────────────────────────
      if (progress.integrity) {
        progress.integrity.score = _integrityState.score;
        progress.integrity.authenticity = _integrityState.authenticity;
        progress.integrity.aiDependency = _integrityState.aiDependency;
        progress.integrity.warnings = _integrityState.warnings;
        progress.integrity.violations = _integrityState.violations;
      }
      engine.deactivateIntegrity();
      // ─── End integrity finalization ────────────────────────────

      // Aggregate skill scores — average across all stages
      var skillTotals = {};
      var skillCounts = {};
      game.skills.forEach(function (s) {
        skillTotals[s] = 0;
        skillCounts[s] = 0;
      });

      for (var si in progress.stageResults) {
        var res = progress.stageResults[si];
        if (res && res.scores) {
          for (var sk in res.scores) {
            if (skillTotals.hasOwnProperty(sk)) {
              skillTotals[sk] += res.scores[sk];
              skillCounts[sk]++;
            }
          }
        }
      }

      var finalScores = {};
      var totalScore = 0;
      var count = 0;
      for (var skill in skillTotals) {
        var avg = skillCounts[skill] > 0 ? Math.round(skillTotals[skill] / skillCounts[skill]) : 60;
        finalScores[skill] = avg;
        totalScore += avg;
        count++;
      }

      progress.totalScore = count > 0 ? Math.round(totalScore / count) : 60;

      // Store in gameScores
      SV.state.gameScores = SV.state.gameScores || {};
      SV.state.gameScores[gameId] = finalScores;

      // Calculate rewards
      var avgScore = progress.totalScore;
      var xpAward = Math.round(150 + (avgScore - 60) * (150 / 35)); // 150-300 based on score
      xpAward = Math.min(300, Math.max(150, xpAward));
      var coinAward = Math.round(50 + (avgScore - 60) * (50 / 35)); // 50-100
      coinAward = Math.min(100, Math.max(50, coinAward));

      // Award rewards
      SV.awardXP(xpAward, 'Completed ' + game.title);
      SV.awardCoins(coinAward, 'Completed ' + game.title);
      SV.awardBadge(game.badge);

      // ─── Update global integrity averages ─────────────────────
      engine.updateGlobalIntegrity();
      // ─── End global integrity update ──────────────────────────

      SV.saveState();

      // Show completion screen
      engine.showCompletionScreen(gameId, finalScores, xpAward, coinAward, avgScore);
    },

    showCompletionScreen: function (gameId, scores, xp, coins, avgScore) {
      var game = GAMES[gameId];
      var contentEl = document.querySelector('.game-content');
      if (!contentEl) return;

      var grade = avgScore >= 90 ? 'S' : avgScore >= 80 ? 'A' : avgScore >= 70 ? 'B' : 'C';
      var gradeColors = { S: '#FFD700', A: '#00E676', B: '#29B6F6', C: '#FF9800' };

      var skillBars = '';
      for (var s in scores) {
        var pct = scores[s];
        skillBars += '<div class="result-skill-row">' +
          '<span class="result-skill-name">' + s + '</span>' +
          '<div class="result-skill-bar-track">' +
          '<div class="result-skill-bar-fill" data-width="' + pct + '" style="width: 0%"></div>' +
          '</div>' +
          '<span class="result-skill-value">' + pct + '</span>' +
          '</div>';
      }

      contentEl.style.opacity = '0';

      setTimeout(function () {
        contentEl.innerHTML =
          '<div class="game-completion">' +
          '<div class="completion-header">' +
          '<div class="completion-badge-icon animate-badge">' + game.badge.icon + '</div>' +
          '<h2 class="completion-title">Mission Complete!</h2>' +
          '<p class="completion-subtitle">' + game.title + '</p>' +
          '</div>' +

          '<div class="completion-grade" style="color:' + gradeColors[grade] + '">' +
          '<span class="grade-label">Grade</span>' +
          '<span class="grade-value">' + grade + '</span>' +
          '</div>' +

          '<div class="completion-rewards">' +
          '<div class="reward-item animate-reward" style="animation-delay:0.3s">' +
          '<span class="reward-icon">⭐</span>' +
          '<span class="reward-value">+' + xp + ' XP</span>' +
          '</div>' +
          '<div class="reward-item animate-reward" style="animation-delay:0.5s">' +
          '<span class="reward-icon">🪙</span>' +
          '<span class="reward-value">+' + coins + ' Coins</span>' +
          '</div>' +
          '<div class="reward-item animate-reward" style="animation-delay:0.7s">' +
          '<span class="reward-icon">' + game.badge.icon + '</span>' +
          '<span class="reward-value">' + game.badge.name + '</span>' +
          '</div>' +
          '</div>' +

          '<div class="completion-skills">' +
          '<h3>Your Skill Scores</h3>' +
          skillBars +
          '</div>' +

          '<div class="completion-skills" style="margin-top: 1rem;">' +
          '<h3>Assessment Integrity</h3>' +
          '<div style="display: flex; gap: 1rem; margin-top: 0.75rem;">' +
          '  <div class="disqualified-score-item">' +
          '    <div class="disqualified-score-label">Integrity</div>' +
          '    <div class="disqualified-score-value ' + (_integrityState.score >= 70 ? 'score-good' : _integrityState.score >= 40 ? 'score-ok' : 'score-bad') + '">' + _integrityState.score + '%</div>' +
          '  </div>' +
          '  <div class="disqualified-score-item">' +
          '    <div class="disqualified-score-label">Authenticity</div>' +
          '    <div class="disqualified-score-value ' + (_integrityState.authenticity >= 70 ? 'score-good' : _integrityState.authenticity >= 40 ? 'score-ok' : 'score-bad') + '">' + _integrityState.authenticity + '%</div>' +
          '  </div>' +
          '  <div class="disqualified-score-item">' +
          '    <div class="disqualified-score-label">AI Dependency</div>' +
          '    <div class="disqualified-score-value ' + (_integrityState.aiDependency <= 30 ? 'score-good' : _integrityState.aiDependency <= 60 ? 'score-ok' : 'score-bad') + '">' + _integrityState.aiDependency + '%</div>' +
          '  </div>' +
          '</div>' +
          '</div>' +

          '<div class="completion-actions">' +
          '<button class="btn-play-again" onclick="SV.games.start(\'' + gameId + '\', true)">🔄 Play Again</button>' +
          '<button class="btn-back-universe" onclick="SV.navigate(\'universe\')">🌌 Back to Universe</button>' +
          '</div>' +
          '</div>';

        contentEl.style.transition = 'opacity 0.6s ease';
        contentEl.style.opacity = '1';

        // Animate skill bars after a short delay
        setTimeout(function () {
          var fills = document.querySelectorAll('.result-skill-bar-fill');
          fills.forEach(function (fill) {
            var w = fill.getAttribute('data-width');
            fill.style.transition = 'width 1.2s cubic-bezier(0.22, 1, 0.36, 1)';
            fill.style.width = w + '%';
          });
        }, 600);
      }, 300);
    },

    /* ── Event Binding ──────────────────────────────────────────────────── */

    bindStageEvents: function (gameId, stageIndex) {
      var game = GAMES[gameId];
      var stage = game.stages[stageIndex];

      if (stage.type === 'choice') {
        var choices = document.querySelectorAll('.game-choice');
        choices.forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (btn.disabled) return;
            var idx = parseInt(btn.getAttribute('data-index'), 10);
            engine.handleChoice(gameId, stageIndex, idx);
          });
        });
      } else if (stage.type === 'text') {
        var submitBtn = document.getElementById('game-submit-btn');
        var inputEl = document.getElementById('game-input');

        if (submitBtn) {
          submitBtn.addEventListener('click', function () {
            engine.handleTextSubmit(gameId, stageIndex);
          });
        }
        if (inputEl) {
          inputEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              engine.handleTextSubmit(gameId, stageIndex);
            }
          });

          // ─── Integrity: Track typing start time ─────────────
          if (_integrityState.active) {
            _integrityState.typingStartTime = null;
            _integrityState.keystrokeCount = 0;
            inputEl.addEventListener('keydown', function (e) {
              if (!_integrityState.typingStartTime && e.key.length === 1) {
                _integrityState.typingStartTime = Date.now();
              }
              if (e.key.length === 1) {
                _integrityState.keystrokeCount++;
              }
            });

            // ─── Integrity: Block paste ───────────────────────
            inputEl.addEventListener('paste', function (e) {
              e.preventDefault();
              _integrityState.pasteAttempts++;
              inputEl.classList.add('paste-blocked-flash');
              setTimeout(function () { inputEl.classList.remove('paste-blocked-flash'); }, 600);
              engine.triggerIntegrityViolation(gameId, 'paste',
                'Copy-paste detected — Paste attempt #' + _integrityState.pasteAttempts);
            });
          }

          // Auto-focus with slight delay for transition
          setTimeout(function () { inputEl.focus(); }, 500);
        }
      } else if (stage.type === 'creativity') {
        var submitDesignBtn = document.getElementById('game-submit-design-btn');
        if (submitDesignBtn) {
          submitDesignBtn.addEventListener('click', function () {
            submitDesignBtn.disabled = true;
            submitDesignBtn.textContent = 'Design Submitted ✓';
            var progress = SV.state.gameProgress[gameId];
            progress.stageResults[stageIndex] = {
              choice: 'Custom Poster Design',
              scores: stage.choices[0].scores
            };
            engine.showStageFeedback(stage.feedback[0], stage.choices[0].scores);
            setTimeout(function () {
              engine.advanceStage(gameId);
            }, 2500);
          });
        }
      }
    },

    /* ── Integrity Engine Methods ────────────────────────────────────────── */

    /** Activate integrity monitoring for a game session */
    activateIntegrity: function (gameId) {
      _integrityState.active = true;
      _integrityState.score = 100;
      _integrityState.authenticity = 100;
      _integrityState.aiDependency = 0;
      _integrityState.warnings = 0;
      _integrityState.violations = [];
      _integrityState.pasteAttempts = 0;
      _integrityState.tabSwitches = 0;
      _integrityState.disqualified = false;
      _integrityState.typingStartTime = null;
      _integrityState.keystrokeCount = 0;

      // Tab switch detection
      _integrityHandlers.blur = function () {
        if (!_integrityState.active || _integrityState.disqualified) return;
        engine.triggerIntegrityViolation(gameId, 'tab-switch',
          'Assessment window left — Tab switch #' + (_integrityState.tabSwitches + 1));
        _integrityState.tabSwitches++;
      };

      _integrityHandlers.visibility = function () {
        if (document.hidden && _integrityState.active && !_integrityState.disqualified) {
          engine.stopTimer(); // Pause timer while away
        }
      };

      window.addEventListener('blur', _integrityHandlers.blur);
      document.addEventListener('visibilitychange', _integrityHandlers.visibility);
    },

    /** Deactivate integrity monitoring */
    deactivateIntegrity: function () {
      _integrityState.active = false;
      if (_integrityHandlers.blur) {
        window.removeEventListener('blur', _integrityHandlers.blur);
      }
      if (_integrityHandlers.visibility) {
        document.removeEventListener('visibilitychange', _integrityHandlers.visibility);
      }
      _integrityHandlers.blur = null;
      _integrityHandlers.visibility = null;
    },

    /** Trigger an integrity violation */
    triggerIntegrityViolation: function (gameId, type, reason) {
      if (!_integrityState.active || _integrityState.disqualified) return;

      _integrityState.warnings++;
      var penalty = 20; // 20% per violation
      _integrityState.score = Math.max(0, _integrityState.score - penalty);

      // Adjust authenticity and AI dependency based on violation type
      if (type === 'paste' || type === 'ai-typing' || type === 'fast-typing') {
        _integrityState.authenticity = Math.max(0, _integrityState.authenticity - 25);
        _integrityState.aiDependency = Math.min(100, _integrityState.aiDependency + 20);
      } else if (type === 'tab-switch') {
        _integrityState.authenticity = Math.max(0, _integrityState.authenticity - 15);
        _integrityState.aiDependency = Math.min(100, _integrityState.aiDependency + 10);
      }

      _integrityState.violations.push({
        type: type,
        reason: reason,
        timestamp: Date.now(),
        warningNumber: _integrityState.warnings
      });

      // Update progress state
      var progress = SV.state.gameProgress[gameId];
      if (progress && progress.integrity) {
        progress.integrity.score = _integrityState.score;
        progress.integrity.authenticity = _integrityState.authenticity;
        progress.integrity.aiDependency = _integrityState.aiDependency;
        progress.integrity.warnings = _integrityState.warnings;
        progress.integrity.violations = _integrityState.violations;
        SV.saveState();
      }

      // Update HUD badge
      engine.updateIntegrityHUD();

      // Check for disqualification
      if (_integrityState.warnings >= _integrityState.maxWarnings) {
        engine.disqualifyPlayer(gameId);
        return;
      }

      // Show warning overlay
      engine.showWarningOverlay(gameId, _integrityState.warnings, reason);
    },

    /** Show the warning overlay modal */
    showWarningOverlay: function (gameId, warningNum, reason) {
      engine.stopTimer(); // Pause game timer

      // Remove any existing overlay
      var existing = document.getElementById('integrity-warning');
      if (existing) existing.remove();

      var level = 'warning-level-' + Math.min(warningNum, 5);
      var penaltyText = '-20% Integrity Score (Current: ' + _integrityState.score + '%)';

      var overlay = document.createElement('div');
      overlay.id = 'integrity-warning';
      overlay.className = 'integrity-warning-overlay';
      overlay.innerHTML =
        '<div class="integrity-warning-card ' + level + '">' +
        '  <span class="warning-icon">⚠️</span>' +
        '  <div class="warning-title">Integrity Violation</div>' +
        '  <div class="warning-count">' +
        '    <span class="current">' + warningNum + '</span>' +
        '    <span class="total"> / ' + _integrityState.maxWarnings + '</span>' +
        '  </div>' +
        '  <div class="warning-reason">' + reason + '</div>' +
        '  <div class="warning-penalty">' + penaltyText + '</div>' +
        '  <button class="warning-resume-btn" id="warning-resume-btn">' +
        '    Resume Assessment →' +
        '  </button>' +
        '</div>';

      document.body.appendChild(overlay);

      document.getElementById('warning-resume-btn').addEventListener('click', function () {
        overlay.remove();
        // Resume timer if still playing
        if (_integrityState.active && !_integrityState.disqualified) {
          engine.startTimer();
        }
      });
    },

    /** Disqualify the player */
    disqualifyPlayer: function (gameId) {
      _integrityState.disqualified = true;
      engine.stopTimer();
      engine.deactivateIntegrity();

      // Update progress
      var progress = SV.state.gameProgress[gameId];
      if (progress && progress.integrity) {
        progress.integrity.disqualified = true;
        progress.integrity.score = _integrityState.score;
        progress.integrity.authenticity = _integrityState.authenticity;
        progress.integrity.aiDependency = _integrityState.aiDependency;
      }

      // Set 24h cooldown
      SV.state.integrityHistory = SV.state.integrityHistory || {};
      SV.state.integrityHistory[gameId] = {
        disqualifiedAt: Date.now(),
        cooldownUntil: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
        violations: _integrityState.violations
      };

      // Update global integrity
      engine.updateGlobalIntegrity();
      SV.saveState();

      // Remove any existing warning overlay
      var existingWarning = document.getElementById('integrity-warning');
      if (existingWarning) existingWarning.remove();

      // Show disqualification screen
      var overlay = document.createElement('div');
      overlay.id = 'disqualified-screen';
      overlay.className = 'disqualified-overlay';

      var cooldownHours = 24;
      var cooldownMins = 0;

      overlay.innerHTML =
        '<div class="disqualified-card">' +
        '  <span class="disqualified-icon">🚫</span>' +
        '  <div class="disqualified-title">Disqualified</div>' +
        '  <div class="disqualified-reason">' +
        '    You have received ' + _integrityState.maxWarnings + ' integrity violations during this assessment. ' +
        '    Your scores for this game have been invalidated.<br><br>' +
        '    To ensure fair assessment, a 24-hour cooldown has been applied.' +
        '  </div>' +
        '  <div class="disqualified-scores">' +
        '    <div class="disqualified-score-item">' +
        '      <div class="disqualified-score-label">Integrity</div>' +
        '      <div class="disqualified-score-value score-bad">' + _integrityState.score + '%</div>' +
        '    </div>' +
        '    <div class="disqualified-score-item">' +
        '      <div class="disqualified-score-label">Authenticity</div>' +
        '      <div class="disqualified-score-value score-bad">' + _integrityState.authenticity + '%</div>' +
        '    </div>' +
        '    <div class="disqualified-score-item">' +
        '      <div class="disqualified-score-label">AI Dependency</div>' +
        '      <div class="disqualified-score-value score-bad">' + _integrityState.aiDependency + '%</div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="disqualified-cooldown">' +
        '    <div class="disqualified-cooldown-label">Retake Available In</div>' +
        '    <div class="disqualified-cooldown-timer">' + cooldownHours + 'h ' + cooldownMins + 'm</div>' +
        '  </div>' +
        '  <button class="btn btn-secondary" onclick="document.getElementById(\'disqualified-screen\').remove(); SV.navigate(\'universe\');">Return to Universe</button>' +
        '</div>';

      document.body.appendChild(overlay);
    },

    /** Update the in-game integrity HUD badge */
    updateIntegrityHUD: function () {
      var el = document.getElementById('integrity-hud-badge');
      if (!el) return;

      var score = _integrityState.score;
      var statusClass = score >= 70 ? '' : score >= 40 ? 'caution' : 'danger';
      var statusIcon = score >= 70 ? '🛡️' : score >= 40 ? '⚠️' : '🔴';

      el.className = 'integrity-hud ' + statusClass;
      el.innerHTML =
        '<span class="integrity-hud-icon">' + statusIcon + '</span>' +
        '<span class="integrity-hud-label">Integrity</span>' +
        '<span class="integrity-hud-value">' + score + '%</span>';
    },

    /** Update global integrity scores across all games */
    updateGlobalIntegrity: function () {
      var totalIntegrity = 0;
      var totalAuthenticity = 0;
      var totalDependency = 0;
      var count = 0;

      var progress = SV.state.gameProgress || {};
      for (var gid in progress) {
        if (progress[gid] && progress[gid].integrity && progress[gid].completed) {
          totalIntegrity += progress[gid].integrity.score;
          totalAuthenticity += progress[gid].integrity.authenticity;
          totalDependency += progress[gid].integrity.aiDependency;
          count++;
        }
      }

      if (count > 0) {
        SV.state.integrityScore = Math.round(totalIntegrity / count);
        SV.state.authenticityScore = Math.round(totalAuthenticity / count);
        SV.state.aiDependencyScore = Math.round(totalDependency / count);
      }

      // Determine status
      if (SV.state.integrityScore >= 70 && SV.state.aiDependencyScore <= 30) {
        SV.state.integrityStatus = 'Verified';
      } else if (SV.state.integrityScore >= 40) {
        SV.state.integrityStatus = 'Needs Review';
      } else {
        SV.state.integrityStatus = 'Flagged';
      }
    },

    /** Render the Secure Mode Setup panel HTML */
    renderSecureSetup: function (gameId) {
      return '<div class="secure-setup-overlay" id="secure-setup-overlay">' +
        '<div class="secure-setup-card">' +
        '  <span class="secure-setup-icon">🔐</span>' +
        '  <div class="secure-setup-title">Secure Assessment Mode</div>' +
        '  <div class="secure-setup-desc">' +
        '    This assessment is monitored for authenticity. Your cognitive patterns, ' +
        '    response timing, and interaction behavior are analyzed to verify genuine human reasoning.' +
        '  </div>' +
        '  <div class="secure-radar-wrap">' +
        '    <div class="secure-radar-sweep"></div>' +
        '    <div class="secure-radar-dot"></div>' +
        '    <div class="secure-radar-ring"></div>' +
        '    <div class="secure-radar-ring"></div>' +
        '  </div>' +
        '  <div class="secure-setup-status" id="secure-status">🟢 Environment Calibration Complete</div>' +
        '  <div class="secure-terms">' +
        '    <ul>' +
        '      <li>Tab switching will be monitored and flagged</li>' +
        '      <li>Copy-paste into answer fields is blocked</li>' +
        '      <li>Typing speed and patterns will be analyzed</li>' +
        '      <li>5 violations will result in disqualification</li>' +
        '      <li>Disqualification triggers a 24-hour cooldown</li>' +
        '    </ul>' +
        '  </div>' +
              '  <div style="display: flex; gap: 1rem; justify-content: center; margin-top: 1.5rem; width: 100%;">' +
        '    <button class="btn btn-secondary" id="secure-cancel-btn" style="flex: 1; justify-content: center; padding: 0.85rem 1.5rem; border-radius: var(--radius-full); font-weight: 700;">← Go Back</button>' +
        '    <button class="secure-accept-btn" id="secure-accept-btn" style="flex: 1; justify-content: center;">Start Assessment</button>' +
        '  </div>' +
        '</div>' +
        '</div>';
    }
  };

  /* ─── Public API ──────────────────────────────────────────────────────── */
  window.SV.games = {

    renderCreativityStage: function (game, stage, stageIndex) {
      let html = '<div class="game-narrative">' + engine.formatNarrative(stage.narrative) + '</div>';
      html += 
        '<div style="display: flex; gap: 1.5rem; justify-content: center; align-items: stretch; margin-top: 1.5rem;">' +
        '  <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); display: flex; flex-direction: column; gap: 0.75rem; border: 1px solid var(--glass-border); width: 130px;">' +
        '    <button class="btn btn-secondary btn-sm" onclick="window.SV.games.setCanvasElement(\'text\')">📝 Text</button>' +
        '    <button class="btn btn-secondary btn-sm" onclick="window.SV.games.setCanvasElement(\'image\')">🖼️ Image</button>' +
        '    <button class="btn btn-secondary btn-sm" onclick="window.SV.games.setCanvasElement(\'shape\')">📐 Shape</button>' +
        '    <button class="btn btn-secondary btn-sm" onclick="window.SV.games.setCanvasElement(\'sticker\')">👻 Sticker</button>' +
        '    <button class="btn btn-secondary btn-sm" onclick="window.SV.games.setCanvasElement(\'bg\')">🎨 BG</button>' +
        '  </div>' +
        '  <div id="poster-canvas" style="flex: 1; min-height: 280px; background: #07070f; border: 2px dashed var(--accent-purple); border-radius: var(--radius-lg); position: relative; overflow: hidden; display: flex; justify-content: center; align-items: center; box-shadow: var(--shadow-glow);">' +
        '    <div id="canvas-text" style="color: #ef4444; font-family: var(--font-display); font-size: 2rem; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; text-shadow: 0 0 10px red; transition: 0.3s; z-index: 2;">NIGHT OF SHADOWS</div>' +
        '    <div id="canvas-sticker" style="position: absolute; font-size: 4rem; z-index: 1; opacity: 0; transform: scale(0.5); transition: 0.5s;">🦇</div>' +
        '    <div id="canvas-shape" style="position: absolute; border: 2px solid var(--accent-pink); width: 80px; height: 80px; border-radius: 50%; opacity: 0; transition: 0.5s;"></div>' +
        '    <div id="canvas-image" style="position: absolute; inset: 0; background: url(\'images/spooky_mansion_hero.png\') no-repeat center; background-size: cover; opacity: 0; transition: 0.5s; z-index: 0;"></div>' +
        '    <div id="canvas-bg" style="position: absolute; inset: 0; background: radial-gradient(circle, rgba(139,92,246,0.1) 0%, rgba(0,0,0,0.9) 100%); z-index: -1;"></div>' +
        '  </div>' +
        '</div>' +
        '<div class="mt-3 flex-center">' +
        '  <button class="btn btn-primary btn-lg" id="game-submit-design-btn">Submit Design</button>' +
        '</div>';
      return html;
    },

    setCanvasElement: function (type) {
      if (type === 'text') {
        var val = prompt("Enter custom title for the poster:", "Night of Shadows");
        if (val) {
          var el = document.getElementById('canvas-text');
          if (el) el.textContent = val;
          SV.toast('Poster title updated', 'success');
        }
      } else if (type === 'sticker') {
        var el = document.getElementById('canvas-sticker');
        if (el) {
          el.style.opacity = '0.7';
          el.style.transform = 'scale(1.3) rotate(' + (Math.random()*30 - 15) + 'deg)';
          SV.toast('Ghost sticker placed!', 'success');
        }
      } else if (type === 'image') {
        var el = document.getElementById('canvas-image');
        if (el) {
          el.style.opacity = '0.35';
          SV.toast('Mansion graphic loaded as backdrop', 'success');
        }
      } else if (type === 'shape') {
        var el = document.getElementById('canvas-shape');
        if (el) {
          el.style.opacity = '0.5';
          el.style.transform = 'scale(1.5)';
          SV.toast('Magical seal shape drawn', 'success');
        }
      } else if (type === 'bg') {
        var el = document.getElementById('canvas-bg');
        if (el) {
          var colors = [
            'radial-gradient(circle, rgba(239,68,68,0.2) 0%, rgba(0,0,0,0.95) 100%)',
            'radial-gradient(circle, rgba(16,185,129,0.2) 0%, rgba(0,0,0,0.95) 100%)',
            'radial-gradient(circle, rgba(6,182,212,0.2) 0%, rgba(0,0,0,0.95) 100%)',
            'radial-gradient(circle, rgba(139,92,246,0.2) 0%, rgba(0,0,0,0.95) 100%)'
          ];
          el.style.background = colors[Math.floor(Math.random()*colors.length)];
          SV.toast('Atmosphere tint modified', 'success');
        }
      }
    },

    /**
     * Start (or restart) a game and return the full page HTML.
     * @param {string} gameId  — e.g. 'mansion', 'detective', 'startup', 'code-arena'
     * @param {boolean} [reset] — if true, reset progress
     * @returns {string} HTML string for the game page
     */
    start: function (gameId, reset) {
      var game = GAMES[gameId];
      if (!game) return '<div class="game-page"><h1>Game not found.</h1></div>';

      if (gameId === 'runner') {
        if (reset) {
          SV.state.gameProgress[gameId] = null;
        }
        var progress = engine.initProgress(gameId);
        engine._currentGameId = gameId;
        _integrityState.secureModeAccepted = false;

        var xp = (SV.state && SV.state.xp) || 0;
        return '<div class="game-page game-runner" style="height: 100vh; overflow: hidden; display: flex; flex-direction: column; position: relative; background: #05050a; font-family: var(--font-sans);">' +
          '  <div class="game-hud" style="position: absolute; top: 0; left: 0; right: 0; z-index: 10; display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; background: rgba(5,5,10,0.85); backdrop-filter: blur(10px); border-bottom: 1px solid rgba(255,255,255,0.05);">' +
          '    <div class="game-hud-left" style="display: flex; align-items: center; gap: 1rem;">' +
          '      <button class="game-back-btn" id="game-back-btn" style="background: none; border: none; color: #fff; font-size: 1rem; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-weight: 600;">← Back</button>' +
          '      <span class="game-title" style="font-size: 1.25rem; font-weight: 800; background: linear-gradient(90deg, #a855f7, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">Career-Verse Runner</span>' +
          '    </div>' +
          '    <div class="game-hud-right" style="display: flex; align-items: center; gap: 1.5rem;">' +
          '      <div style="color: #64748b; font-size: 0.875rem;">Hearts: <span id="runner-hearts" style="color: #ef4444; font-weight: 700;">❤️❤️❤️</span></div>' +
          '      <div style="color: #64748b; font-size: 0.875rem;">Distance: <span id="runner-distance" style="color: #3b82f6; font-weight: 700; font-family: var(--font-mono);">0m</span></div>' +
          '      <span class="game-xp-display" style="background: rgba(168,85,247,0.15); border: 1px solid rgba(168,85,247,0.3); padding: 0.25rem 0.75rem; border-radius: var(--radius-full); font-size: 0.875rem; font-weight: 600; color: #c084fc;">⭐ <span id="runner-score">0</span> pts</span>' +
          '    </div>' +
          '  </div>' +
          '  <div id="runner-container" style="flex: 1; display: flex; align-items: center; justify-content: center; position: relative; margin-top: 60px;">' +
          '    <canvas id="runner-canvas" style="display: block; max-width: 100%; max-height: calc(100vh - 60px); background: #030307; box-shadow: 0 10px 30px rgba(0,0,0,0.5); border-radius: var(--radius-lg);"></canvas>' +
          '    <!-- Simon Says Puzzle Gate Overlay -->' +
          '    <div id="puzzle-gate-overlay" style="display: none; position: absolute; inset: 0; background: rgba(5,5,10,0.9); z-index: 20; align-items: center; justify-content: center; flex-direction: column;">' +
          '      <div class="card card-glass" style="max-width: 400px; width: 90%; padding: 2rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border); text-align: center; box-shadow: var(--shadow-glow);">' +
          '        <h3 style="margin-bottom: 0.5rem; color: #f43f5e; font-weight: 800; font-size: 1.5rem;">🔒 SYSTEM OVERRIDE GATES</h3>' +
          '        <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 1.5rem;">Match the glowing neon security sequence to continue!</p>' +
          '        <div id="puzzle-sequence-display" style="display: flex; justify-content: center; gap: 0.5rem; margin-bottom: 1.5rem; font-size: 1.25rem; min-height: 24px;"></div>' +
          '        <div id="puzzle-buttons-grid" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.5rem;">' +
          '          <button class="btn btn-simon" data-color="blue" style="background: rgba(59,130,246,0.1); border: 2px solid #3b82f6; color: #3b82f6; height: 60px; font-weight: 700; border-radius: var(--radius-md); transition: 0.2s;">BLUE</button>' +
          '          <button class="btn btn-simon" data-color="pink" style="background: rgba(236,72,153,0.1); border: 2px solid #ec4899; color: #ec4899; height: 60px; font-weight: 700; border-radius: var(--radius-md); transition: 0.2s;">PINK</button>' +
          '          <button class="btn btn-simon" data-color="gold" style="background: rgba(234,179,8,0.1); border: 2px solid #eab308; color: #eab308; height: 60px; font-weight: 700; border-radius: var(--radius-md); transition: 0.2s;">GOLD</button>' +
          '          <button class="btn btn-simon" data-color="green" style="background: rgba(34,197,94,0.1); border: 2px solid #22c55e; color: #22c55e; height: 60px; font-weight: 700; border-radius: var(--radius-md); transition: 0.2s;">GREEN</button>' +
          '        </div>' +
          '        <div id="puzzle-timer" style="font-family: var(--font-mono); color: #f43f5e; font-weight: 700; font-size: 1.25rem;">TIME LEFT: 5s</div>' +
          '      </div>' +
          '    </div>' +
          '    <!-- Career Fork Overlay -->' +
          '    <div id="career-fork-overlay" style="display: none; position: absolute; inset: 0; background: rgba(5,5,10,0.85); z-index: 20; align-items: center; justify-content: center; flex-direction: column;">' +
          '      <div class="card card-glass" style="max-width: 500px; width: 90%; padding: 2rem; border-radius: var(--radius-xl); border: 1px solid var(--glass-border); text-align: center; box-shadow: var(--shadow-glow);">' +
          '        <h3 id="fork-question" style="margin-bottom: 0.5rem; color: #a855f7; font-weight: 800; font-size: 1.5rem;">CAREER FORK DETECTED</h3>' +
          '        <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 1.5rem;">Choose your specialization! Select a pathway using Left/Right arrows or click below.</p>' +
          '        <div style="display: flex; gap: 1rem; width: 100%;">' +
          '          <button id="fork-btn-left" class="btn" style="flex: 1; padding: 1rem; background: rgba(168,85,247,0.1); border: 2px solid #a855f7; color: #fff; font-weight: 700; border-radius: var(--radius-md); font-size: 0.95rem; line-height: 1.3;">Option A</button>' +
          '          <button id="fork-btn-right" class="btn" style="flex: 1; padding: 1rem; background: rgba(236,72,153,0.1); border: 2px solid #ec4899; color: #fff; font-weight: 700; border-radius: var(--radius-md); font-size: 0.95rem; line-height: 1.3;">Option B</button>' +
          '        </div>' +
          '      </div>' +
          '    </div>' +
          '  </div>' +
          '</div>';
      }

      // Initialise or reset progress
      if (reset) {
        SV.state.gameProgress[gameId] = null;
      }
      var progress = engine.initProgress(gameId);
      engine._currentGameId = gameId;
      _integrityState.secureModeAccepted = false; // Reset for new game session

      // If already completed and not resetting, go to stage 0 for replay
      if (progress.completed && !reset) {
        SV.state.gameProgress[gameId] = null;
        progress = engine.initProgress(gameId);
      }

      if (progress.showMap === undefined) {
        progress.showMap = true;
      }

      var xp = (SV.state && SV.state.xp) || 0;

      if (progress.showMap && !progress.completed) {
        var completedCount = progress.currentStage;
        var roomNames = {
          mansion: ['Decision Room', 'Logic Room', 'Creativity Room', 'Communication Room', 'Leadership Room', 'Entrepreneurship Room'],
          detective: ['Crime Scene', 'Evidence Analysis', 'Witness Interrogation', 'The Pattern', 'Suspect Confrontation', 'Courtroom Verdict'],
          startup: ['Capital Raise', 'Product Launch', 'Marketing Campaign', 'Pitch Deck', 'Exit Offer', 'IPO Listing'],
          'code-arena': ['Syntax Debugging', 'Logic Loops', 'Algorithm Optimization', 'DB Schema Design', 'Security Patching', 'Production Launch'],
          'design-lab': ['Layout Grid', 'Color Contrast', 'Logo Mockup', 'Typography Pairing', 'Checkout Friction', 'Client Handoff']
        }[gameId] || ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4', 'Stage 5', 'Stage 6'];

        var roomsHtml = '';
        for (var i = 0; i < 6; i++) {
          var isCompleted = i < progress.currentStage;
          var isActive = i === progress.currentStage;
          var isLocked = i > progress.currentStage;
          
          var stateClass = isCompleted ? 'completed' : isActive ? 'active' : 'locked';
          var statusIcon = isCompleted ? '✅' : isActive ? '▶' : '🔒';
          var activeBorder = isActive ? 'border-color: var(--accent-purple); box-shadow: var(--shadow-glow);' : '';
          
          roomsHtml += 
            '<div class="role-card map-room-card ' + stateClass + '" data-index="' + i + '" style="cursor: ' + (isActive ? 'pointer' : 'default') + '; position: relative; border: 1px solid var(--glass-border); padding: 1.5rem; text-align: center; border-radius: var(--radius-md); transition: 0.3s; background: ' + (isActive ? 'rgba(139,92,246,0.1)' : 'var(--bg-surface)') + '; ' + activeBorder + '">' +
            '  <div style="font-size: 1.25rem; font-weight: 700; color: var(--accent-purple)">Room ' + (i+1) + '</div>' +
            '  <h3 style="margin: 0.5rem 0 0.25rem;">' + roomNames[i] + '</h3>' +
            '  <div style="font-size: 1.5rem; margin-top: 0.5rem;">' + statusIcon + '</div>' +
            '</div>';
        }

        return '<div class="game-page ' + game.themeClass + '">' +
          '  <div class="game-hud">' +
          '    <div class="game-hud-left">' +
          '      <button class="game-back-btn" id="game-back-btn">← Back</button>' +
          '      <span class="game-title">' + game.title + ' Map</span>' +
          '    </div>' +
          '    <div class="game-hud-right">' +
          '      <span class="game-xp-display">⭐ ' + xp + ' XP</span>' +
          '    </div>' +
          '  </div>' +
          '  <div class="atmosphere-layer"></div>' +
          '  <div class="game-area" style="padding-top: 6rem; flex-direction: column; display: flex; align-items: center; justify-content: center; min-height: 100vh;">' +
          '    <h1 class="text-center mb-1">' + game.title + '</h1>' +
          '    <p class="text-center text-secondary mb-3">Explore the rooms and unlock your potential.</p>' +
          '    <div class="map-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; max-width: 800px; width: 100%; margin-bottom: 2rem;">' +
                 roomsHtml +
          '    </div>' +
          '    <div class="card card-glass w-full" style="max-width: 800px; display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem;">' +
          '      <div>' +
          '        <div style="font-weight: 600;">Your Progress</div>' +
          '        <div style="font-size: 0.8rem; color: var(--text-secondary);">' + completedCount + '/6 Rooms Completed</div>' +
          '      </div>' +
          '      <div style="flex: 1; margin: 0 1.5rem; height: 8px; background: var(--bg-elevated); border-radius: 4px; overflow: hidden;">' +
          '        <div style="height: 100%; width: ' + (completedCount / 6 * 100) + '%; background: var(--accent-purple);"></div>' +
          '      </div>' +
          '      <button class="btn btn-secondary btn-sm" onclick="SV.toast(\'Showing completed room logs...\', \'info\')">View Room History</button>' +
          '    </div>' +
          '  </div>' +
          '</div>';
      }

      var stage = game.stages[progress.currentStage];
      var html =
        '<div class="game-page ' + game.themeClass + '">' +
        '  <div class="game-hud">' +
        '    <div class="game-hud-left">' +
        '      <button class="game-back-btn" id="game-back-btn">← Back</button>' +
        '      <span class="game-title">' + game.title + '</span>' +
        '      <span class="game-stage-info">Stage ' + (progress.currentStage + 1) + ' of 5 — ' + stage.title + '</span>' +
        '    </div>' +
        '    <div class="game-hud-right">' +
        '      <div class="integrity-hud" id="integrity-hud-badge">' +
        '        <span class="integrity-hud-icon">🛡️</span>' +
        '        <span class="integrity-hud-label">Integrity</span>' +
        '        <span class="integrity-hud-value">100%</span>' +
        '      </div>' +
        '      <span class="game-timer" id="game-timer">05:00</span>' +
        '      <span class="game-xp-display">⭐ ' + xp + ' XP</span>' +
        '    </div>' +
        '  </div>' +
        '  <div class="game-progress-bar">' +
        '    <div class="game-progress-fill" style="width: ' + ((progress.currentStage) / 5 * 100) + '%"></div>' +
        '    <div class="game-progress-steps">';
      for (var i = 0; i < 5; i++) {
        var cls = i < progress.currentStage ? 'step completed' : i === progress.currentStage ? 'step active' : 'step';
        html += '      <span class="' + cls + '">' + (i + 1) + '</span>';
      }
      html += '    </div></div>' +
        '  <div class="atmosphere-layer"></div>' +
        '  <div class="game-area">' +
        '    <div class="game-content">' +
        '      <h2 class="stage-title">' + stage.title + '</h2>' +
        '      <span class="stage-skill-badge">' + stage.skill + '</span>' +
               engine.renderStage(gameId, progress.currentStage) +
        '    </div>' +
        '  </div>' +
        '</div>';
      return html;
    },

    /**
     * Called after the game HTML is inserted into DOM.
     * Binds events, starts timers, spawns atmospheric effects.
     * @param {string} gameId
     */
    afterStart: function (gameId) {
      var game = GAMES[gameId];
      if (!game) return;
      var progress = engine.initProgress(gameId);

      // Back button
      var backBtn = document.getElementById('game-back-btn');
      if (backBtn) {
        backBtn.addEventListener('click', function () {
          engine.stopTimer();
          engine.deactivateIntegrity();
          if (engine.stopRunnerGame) {
            engine.stopRunnerGame();
          }
          SV.navigate('universe');
        });
      }

      if (gameId === 'runner') {
        engine.initRunnerGame();
        return;
      }

      // Bind map room clicks if map is active
      if (progress.showMap && !progress.completed) {
        var activeCard = document.querySelector('.map-room-card.active');
        if (activeCard) {
          activeCard.addEventListener('click', function () {
            progress.showMap = false;
            SV.saveState();
            SV.render();
          });
        }
      }

      // Bind stage events
      engine.bindStageEvents(gameId, progress.currentStage);

      // ─── Secure Mode Integration ───────────────────────────────
      // Show secure setup on first stage entry (not on map view)
      if (!progress.showMap && !progress.completed && progress.currentStage === 0 && !_integrityState.secureModeAccepted) {
        // Check for cooldown
        var history = SV.state.integrityHistory && SV.state.integrityHistory[gameId];
        if (history && history.cooldownUntil && Date.now() < history.cooldownUntil) {
          var remaining = history.cooldownUntil - Date.now();
          var hours = Math.floor(remaining / 3600000);
          var mins = Math.floor((remaining % 3600000) / 60000);
          engine.stopTimer();
          // Show cooldown message
          var gameArea = document.querySelector('.game-area') || document.querySelector('.game-content');
          if (gameArea) {
            gameArea.innerHTML =
              '<div style="text-align: center; padding: 4rem 2rem;">' +
              '  <span style="font-size: 3rem; display: block; margin-bottom: 1rem;">🕒</span>' +
              '  <h2 style="color: var(--accent-amber);">Cooldown Active</h2>' +
              '  <p style="color: var(--text-secondary); max-width: 400px; margin: 1rem auto;">You were disqualified from this assessment. Please wait for the cooldown to expire before retaking.</p>' +
              '  <div style="font-family: var(--font-mono); font-size: 1.5rem; font-weight: 700; color: var(--accent-amber); margin: 1.5rem 0;">' + hours + 'h ' + mins + 'm remaining</div>' +
              '  <button class="btn btn-secondary" onclick="SV.navigate(\'universe\')">Return to Universe</button>' +
              '</div>';
          }
          return;
        }

        // Inject secure setup panel
        var setupHtml = engine.renderSecureSetup(gameId);
        document.body.insertAdjacentHTML('beforeend', setupHtml);

        var acceptBtn = document.getElementById('secure-accept-btn');
        if (acceptBtn) {
          acceptBtn.addEventListener('click', function () {
            _integrityState.secureModeAccepted = true;
            var overlay = document.getElementById('secure-setup-overlay');
            if (overlay) overlay.remove();
            // Activate integrity monitoring
            engine.activateIntegrity(gameId);
            // Start game timer
            engine.startTimer();
            SV.toast('🛡️ Secure Assessment Mode Active', 'success', 2000);
          });
        }
        
        var cancelBtn = document.getElementById('secure-cancel-btn');
        if (cancelBtn) {
          cancelBtn.addEventListener('click', function () {
            var overlay = document.getElementById('secure-setup-overlay');
            if (overlay) overlay.remove();
            progress.showMap = true;
            SV.saveState();
            SV.render();
          });
        }
        return; // Don't start timer yet; wait for acceptance
      }

      // If secure mode was already accepted (returning from map on subsequent stages), just activate
      if (!progress.showMap && !progress.completed && _integrityState.secureModeAccepted && !_integrityState.active) {
        engine.activateIntegrity(gameId);
      }
      // ─── End Secure Mode Integration ───────────────────────────

      // Start timer only during active stage play
      if (!progress.showMap && !progress.completed) {
        engine.startTimer();
      } else {
        engine.stopTimer();
      }

      // Spawn atmosphere
      engine.spawnAtmosphere(game.atmosphere);
    },

    /** Expose engine for advanced usage */
    engine: engine,

    /** Get list of all available game IDs */
    getGameIds: function () {
      return Object.keys(GAMES);
    },

    /** Get game metadata (for cards, etc.) */
    getGameMeta: function (gameId) {
      var g = GAMES[gameId];
      if (!g) return null;
      return {
        id: g.id,
        title: g.title,
        themeClass: g.themeClass,
        skills: g.skills,
        badge: g.badge,
        stageCount: g.stages.length
      };
    },

    /** Get all game metadata */
    getAllMeta: function () {
      var result = [];
      for (var id in GAMES) {
        result.push(SV.games.getGameMeta(id));
      }
      return result;
    },

    /** Check if a game is completed */
    isCompleted: function (gameId) {
      return SV.state.gameProgress &&
        SV.state.gameProgress[gameId] &&
        SV.state.gameProgress[gameId].completed;
    },

    /** Get completion percentage across all games */
    getOverallProgress: function () {
      var ids = Object.keys(GAMES);
      var completed = 0;
      ids.forEach(function (id) {
        if (SV.games.isCompleted(id)) completed++;
      });
      return Math.round((completed / ids.length) * 100);
    },

    saveRunnerScores: function (scores) {
      SV.state.gameProgress = SV.state.gameProgress || {};
      SV.state.gameProgress['runner'] = {
        currentStage: 1,
        completed: true,
        totalScore: Math.round((scores['Logical Thinking'] + scores['Creativity'] + scores['Leadership'] + scores['Communication'] + scores['Reflexes']) / 5),
        integrity: {
          score: 100,
          authenticity: 100,
          aiDependency: 0,
          warnings: 0,
          violations: [],
          disqualified: false
        }
      };

      SV.state.gameScores = SV.state.gameScores || {};
      SV.state.gameScores['runner'] = scores;

      // Recalculate Talent DNA
      if (SV.ai && SV.ai.analyzeTalentDNA) {
        SV.state.talentDNA = SV.ai.analyzeTalentDNA();
      }

      SV.saveState();
    },

    /** Clean up (stop timers, etc.) — call on page navigation */
    cleanup: function () {
      engine.stopTimer();
      engine.deactivateIntegrity();
      _integrityState.secureModeAccepted = false;
      engine._currentGameId = null;
      // Remove any lingering overlays
      var overlays = ['secure-setup-overlay', 'integrity-warning', 'disqualified-screen'];
      overlays.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.remove();
      });
    }
  };

})();
