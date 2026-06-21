/**
 * SkillVerse AI — AI Engine
 * Populates window.SV.ai with all intelligence functions:
 *   analyzeTalentDNA, matchCareers, chatResponse,
 *   getInterviewQuestion, scoreInterview, getSkillGaps, generateRoadmap.
 */
(function () {
  'use strict';

  /* ================================================================
   *  HELPERS
   * ================================================================ */

  /** Safe accessor for SV.state — never throws if state is missing. */
  function state() {
    return (window.SV && window.SV.state) || {};
  }

  /** Safe accessor for SV.data */
  function data() {
    return (window.SV && window.SV.data) || {};
  }

  /** Clamp a number between min and max. */
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  /** Simple deterministic-ish hash for variety in responses. */
  function simpleHash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  }

  /* ================================================================
   *  PERSONALITY TYPE MAPPING
   * ================================================================ */

  var PERSONALITY_RULES = [
    {
      test: function (s) {
        return (avg(s, ['Creativity', 'Design Thinking', 'Visual Communication', 'UI/UX']) >= 70);
      },
      label: 'Creative Visionary'
    },
    {
      test: function (s) {
        return (avg(s, ['Analytical Thinking', 'Logical Thinking', 'Pattern Recognition', 'Deduction']) >= 70);
      },
      label: 'Analytical Mastermind'
    },
    {
      test: function (s) {
        return (avg(s, ['Leadership', 'Business Mindset', 'Strategic Thinking']) >= 70);
      },
      label: 'Born Leader'
    },
    {
      test: function (s) {
        return (avg(s, ['Communication', 'Sales', 'Persuasion', 'Client Communication']) >= 70);
      },
      label: 'Natural Communicator'
    },
    {
      test: function (s) {
        return (avg(s, ['Risk Taking', 'Entrepreneurship']) >= 70);
      },
      label: 'Fearless Pioneer'
    },
    {
      test: function (s) {
        return (avg(s, ['Problem Solving', 'Logical Thinking', 'Sequential Reasoning']) >= 70);
      },
      label: 'Problem Solving Wizard'
    }
  ];

  /** Average of given skill keys; missing skills treated as 0. */
  function avg(skillMap, keys) {
    var total = 0, count = 0;
    keys.forEach(function (k) {
      if (skillMap[k] !== undefined) { total += skillMap[k]; count++; }
    });
    return count === 0 ? 0 : total / count;
  }

  /* ================================================================
   *  HIDDEN TALENT MAP
   * ================================================================ */
  var HIDDEN_TALENT_MAP = {
    'Decision Making': 'Strategic Consulting',
    'Risk Taking': 'Venture Capital',
    'Leadership': 'Public Speaking',
    'Problem Solving': 'Systems Architecture',
    'Analytical Thinking': 'Data Forensics',
    'Observation': 'User Research',
    'Investigation': 'Investigative Journalism',
    'Deduction': 'Policy Analysis',
    'Business Mindset': 'Corporate Strategy',
    'Entrepreneurship': 'Social Entrepreneurship',
    'Strategic Thinking': 'Game Theory',
    'Financial Literacy': 'Investment Banking',
    'Logical Thinking': 'Competitive Programming',
    'Programming Aptitude': 'Open-Source Leadership',
    'Pattern Recognition': 'Machine Learning Research',
    'Sequential Reasoning': 'Robotics Engineering',
    'Content Creation': 'Podcasting',
    'Storytelling': 'Screenwriting',
    'Marketing': 'Growth Hacking',
    'Audience Understanding': 'Community Building',
    'Creativity': 'Art Direction',
    'Design Thinking': 'Service Design',
    'UI/UX': 'Interaction Design',
    'Visual Communication': 'Motion Graphics',
    'Advertising': 'Media Buying',
    'Consumer Psychology': 'Behavioral Economics',
    'Branding': 'Brand Storytelling',
    'Campaign Strategy': 'Political Campaigning',
    'Communication': 'Public Speaking',
    'Sales': 'Enterprise Sales',
    'Persuasion': 'Negotiation',
    'Client Communication': 'Account Management',
    'Time Management': 'Operations Management',
    'Project Handling': 'Program Management',
    'Self-Discipline': 'Executive Coaching',
    'Innovation': 'Futurism',
    'Product Thinking': 'Product Strategy'
  };

  /* ================================================================
   *  INTERVIEW QUESTION POOL
   * ================================================================ */
  var INTERVIEW_POOLS = {
    hr: [
      { question: 'Tell me about yourself and why you are interested in this career path.', category: 'Behavioral', tips: 'Keep it under 2 minutes. Focus on your journey, achievements, and how it aligns with the role.' },
      { question: 'How do you handle working under tight deadlines and high pressure?', category: 'Behavioral', tips: 'Share a specific project. Detail how you organized tasks and managed stress.' },
      { question: 'What is your greatest professional strength, and how has it helped you succeed?', category: 'Communication', tips: 'Relate your strength to concrete results. Highlight its applicability to the position.' },
      { question: 'Describe a conflict you had with a team member and how you resolved it.', category: 'Leadership', tips: 'Focus on your active listening, collaboration, and how you reached a mutually beneficial solution.' },
      { question: 'Where do you see yourself in five years, and how does this role fit that plan?', category: 'Behavioral', tips: 'Show ambition but also commit to learning and contributing to the team in this role.' }
    ],
    technical: [
      { question: 'Can you explain the difference between client-side and server-side rendering, and when to use each?', category: 'Technical Thinking', tips: 'Discuss SEO, load times, server load, and framework options like Next.js.' },
      { question: 'How do you ensure your application or design is accessible (a11y) to all users?', category: 'Technical Thinking', tips: 'Mention WCAG guidelines, semantic HTML, screen readers, contrast ratios, and keyboard navigation.' },
      { question: 'Describe a complex debugging problem you solved. Walk me through your diagnostics.', category: 'Problem Solving', tips: 'Focus on your methodical process: isolation, hypothesis testing, tools used, and final resolution.' },
      { question: 'How would you design a scalable system to handle real-time notifications for millions of users?', category: 'Technical Thinking', tips: 'Talk about WebSockets, message queues (like RabbitMQ or Kafka), push services, and horizontal scaling.' },
      { question: 'What is your process for optimizing frontend asset loading and performance?', category: 'Problem Solving', tips: 'Discuss image compression, code splitting, lazy loading, CDNs, and reducing bundle sizes.' }
    ],
    freelance: [
      { question: 'A client demands a sudden scope change without wanting to pay extra. How do you handle this?', category: 'Communication', tips: 'Be professional but firm. Refer to the contract, offer options, and explain the impact on timelines.' },
      { question: 'How do you estimate project timelines and price your services for a new client?', category: 'Problem Solving', tips: 'Break tasks into milestones. Account for buffer time, and base pricing on value or hourly complexity.' },
      { question: 'Describe your client onboarding process. How do you align expectations?', category: 'Communication', tips: 'Explain how you run kickoff meetings, define clear deliverables, establish check-ins, and use contracts.' },
      { question: 'How do you handle a client who goes silent or delays feedback on a milestone?', category: 'Behavioral', tips: 'Show persistence and structure. Mention follow-up cadences, clear dependencies, and payment term clauses.' },
      { question: 'What strategies do you use to market yourself and find a continuous pipeline of freelance work?', category: 'Creativity', tips: 'Discuss portfolio curation, content marketing, active networking, and utilizing platforms or cold outreach.' }
    ],
    startup: [
      { question: 'Pitch your startup idea in 60 seconds. What problem are you solving and for whom?', category: 'Creativity', tips: 'State the problem clearly, describe your unique solution, identify the market, and share your vision.' },
      { question: 'What is your go-to-market (GTM) strategy for acquiring your first 1,000 active users?', category: 'Creativity', tips: 'Mention specific channels: organic content, product-led growth, influencer collaborations, or targeted ads.' },
      { question: 'How do you validate demand for your product before writing code or spending capital?', category: 'Problem Solving', tips: 'Discuss landing page tests, user interviews, MVPs, pre-sales, or concierge services.' },
      { question: 'If a major competitor launches a similar feature overnight, how does your startup pivot?', category: 'Leadership', tips: 'Focus on your core differentiator, user loyalty, nimbleness, and doubling down on customer feedback.' },
      { question: 'How do you plan to monetize your product, and what are your unit economics?', category: 'Technical Thinking', tips: 'Explain your business model (SaaS, freemium, transactional), customer acquisition cost (CAC), and lifetime value (LTV).' }
    ]
  };

  /* ================================================================
   *  CHATBOT RESPONSE TEMPLATES
   * ================================================================ */

  var CHAT_INTENTS = [
    {
      keywords: ['hi', 'hello', 'hey', 'howdy', 'sup', 'greetings', 'good morning', 'good evening'],
      response: function () {
        var dna = state().talentDNA;
        if (dna && dna.personality) {
          return {
            text: "Hey there, " + dna.personality + "! 👋 I'm Sage, your AI career companion. I've been analyzing your game results and I have some exciting insights to share. What would you like to explore?",
            suggestions: ['Show my career matches', 'What skills should I learn?', 'Recommend courses', 'Tell me about my strengths']
          };
        }
        return {
          text: "Hello! 👋 I'm Sage, your AI career companion at SkillVerse. I help you discover your ideal career path based on your unique talents. Play some games first, and I'll analyze your hidden strengths!",
          suggestions: ['Which game should I play?', 'How does this work?', 'What careers can you help with?']
        };
      }
    },
    {
      keywords: ['career', 'job', 'what should i', 'profession', 'future', 'path', 'work as'],
      response: function () {
        var dna = state().talentDNA;
        if (dna && dna.topInterests && dna.topInterests.length > 0) {
          return {
            text: "Based on your Talent DNA, you'd thrive in careers like **" + dna.topInterests.slice(0, 3).join(', ') + "**! 🎯\n\nYour " + dna.personality + " profile means you excel at connecting ideas and leading with creativity. I'd recommend exploring your full career matches in the Career Map section.",
            suggestions: ['Show career matches', 'What about salaries?', 'How to get started?', 'What skills do I need?']
          };
        }
        return {
          text: "Great question! 🌟 To give you personalized career advice, I need to understand your strengths first. Play a few games in the Game Arena — each one reveals different aspects of your talent profile. Then I can match you with careers that fit like a glove!",
          suggestions: ['Take me to games', 'What games are available?', 'How does matching work?']
        };
      }
    },
    {
      keywords: ['skill', 'learn', 'improve', 'develop', 'strengthen', 'get better'],
      response: function () {
        var dna = state().talentDNA;
        if (dna && dna.skills) {
          var sorted = Object.keys(dna.skills).sort(function (a, b) { return dna.skills[b] - dna.skills[a]; });
          var top = sorted.slice(0, 3);
          var weak = sorted.slice(-2);
          return {
            text: "Here's your skill snapshot! 📊\n\n**Your Strengths:** " + top.map(function (s) { return s + ' (' + dna.skills[s] + '%)'; }).join(', ') + "\n\n**Room to Grow:** " + weak.map(function (s) { return s + ' (' + dna.skills[s] + '%)'; }).join(', ') + "\n\nI'd suggest focusing on " + weak[0] + " next — it could unlock new career paths for you!",
            suggestions: ['Find courses for ' + weak[0], 'Show skill gaps', 'How to improve fast?', 'Generate my roadmap']
          };
        }
        return {
          text: "I'd love to analyze your skills! 🔍 Play some games first so I can map your abilities. Each game tests different skills like problem-solving, creativity, leadership, and more.",
          suggestions: ['Start playing games', 'What skills do games test?', 'Show all skills']
        };
      }
    },
    {
      keywords: ['course', 'study', 'certificate', 'certification', 'training', 'learn', 'what should i learn', 'recommend learning'],
      response: function () {
        var courses = (data().courses || []).filter(function (c) { return !c.isScam && c.verificationScore >= 50; });
        var recs = courses.slice(0, 3);

        var dna = state().talentDNA;
        if (dna && dna.skills) {
          var sorted = Object.keys(dna.skills).sort(function (a, b) { return dna.skills[a] - dna.skills[b]; });
          var weakSkills = sorted.slice(0, 3);
          recs = courses.filter(function (c) {
            return c.skills.some(function (s) { return weakSkills.indexOf(s) !== -1; });
          }).slice(0, 3);
          if (recs.length === 0) recs = courses.slice(0, 3);
        }

        return {
          text: "Here are some top verified learning pathways recommended for you! 📚\n\n" + recs.map(function (c, i) {
            var mScore = matchOpportunity(c);
            return (i + 1) + '. **' + c.title + '** by *' + c.provider + '*\n' +
                   '   🛡️ Verification Score: **' + c.verificationScore + '/100** | 🎯 Match Score: **' + mScore + '%**\n' +
                   '   ⏱️ ' + c.duration + ' · ' + c.level + ' · ' + c.price + ' · Rating: ⭐ ' + c.rating;
          }).join('\n\n') + "\n\nHead over to the Learning Hub / Courses in the sidebar for the full catalog!",
          suggestions: ['Show all courses', 'Free courses only', 'Show my skill gaps', 'Recommend internships']
        };
      }
    },
    {
      keywords: ['internship', 'gig', 'freelance', 'placement', 'hiring', 'vacancy', 'job', 'work', 'career'],
      response: function () {
        var opps = (data().opportunities || []).filter(function (o) { return !o.isScam && o.verificationScore >= 50; });
        var recs = opps.slice(0, 3);
        
        var onboarding = state().onboardingData || {};
        var userRole = (onboarding.role || 'Student').toLowerCase();
        if (userRole === 'creator') {
          recs = opps.filter(function (o) { return o.category === 'design' || o.category === 'creative'; }).slice(0, 3);
        } else if (userRole === 'builder') {
          recs = opps.filter(function (o) { return o.category === 'coding' || o.category === 'tech' || o.category === 'data'; }).slice(0, 3);
        } else if (userRole === 'startup') {
          recs = opps.filter(function (o) { return o.category === 'business' || o.category === 'marketing'; }).slice(0, 3);
        }
        if (recs.length === 0) recs = opps.slice(0, 3);

        return {
          text: "Here are some premium verified opportunities matching your Talent DNA! 💼\n\n" + recs.map(function (o, i) {
            var mScore = matchOpportunity(o);
            return (i + 1) + '. **' + o.title + '** at *' + o.company + '*\n' +
                   '   🛡️ Verification Score: **' + o.verificationScore + '/100** | 🎯 Match Score: **' + mScore + '%**\n' +
                   '   📍 ' + o.location + ' · 💰 ' + o.salary + ' · Posted: ' + o.posted;
          }).join('\n\n') + "\n\nNavigate to Internships, Freelancing, or Jobs in the sidebar to review and apply!",
          suggestions: ['Show internships', 'Show jobs', 'Recommend courses', 'Review my skills']
        };
      }
    },
    {
      keywords: ['salary', 'money', 'earn', 'pay', 'income', 'compensation'],
      response: function () {
        var dna = state().talentDNA;
        if (dna && dna.topInterests && dna.topInterests.length > 0) {
          var careers = data().careers || [];
          var match = careers.find(function (c) {
            return dna.topInterests.some(function (interest) {
              return c.title.toLowerCase().indexOf(interest.toLowerCase()) !== -1 ||
                     interest.toLowerCase().indexOf(c.title.toLowerCase()) !== -1;
            });
          });
          if (match) {
            return {
              text: "💰 Let's talk numbers! For **" + match.title + "**, the average salary range is **" + match.avgSalary + "** with demand rated as **" + match.demand + "**.\n\nGrowth outlook: " + match.growth + "\n\nSalaries vary based on location, experience, and specialization. Building a strong portfolio and gaining certifications can significantly boost your earning potential!",
              suggestions: ['How to increase salary?', 'Compare other careers', 'Show highest-paying careers', 'Build my portfolio']
            };
          }
        }
        return {
          text: "💰 Salary insights depend on your career path! Here are some hot fields:\n\n• **AI/ML Engineer**: $95K - $175K\n• **Cloud Architect**: $110K - $180K\n• **Product Manager**: $90K - $160K\n• **Cybersecurity Analyst**: $80K - $145K\n\nPlay games to discover which high-paying career fits your strengths!",
          suggestions: ['Show all careers', 'Play a game first', 'What affects salary?']
        };
      }
    },
    {
      keywords: ['resume', 'portfolio', 'cv'],
      response: function () {
        return {
          text: "Building a standout portfolio? Here are my top tips! 📄\n\n1. **Lead with projects** — Employers want to see what you've built, not just what you know\n2. **Quantify impact** — Use numbers: \"Increased engagement by 40%\" beats \"Improved engagement\"\n3. **Show your process** — Include case studies with your thinking, not just final results\n4. **Keep it fresh** — Update regularly with your latest and best work\n5. **Tailor it** — Customize for each application to highlight relevant experience\n\nPro tip: Your SkillVerse Talent DNA report makes a great addition to your portfolio! 🎯",
          suggestions: ['Show my Talent DNA', 'What projects should I build?', 'Review my skills', 'Interview prep tips']
        };
      }
    },
    {
      keywords: ['interview', 'prepare', 'practice'],
      response: function () {
        return {
          text: "Let's get you interview-ready! 🎤\n\n**Key Strategies:**\n1. 🌟 **STAR Method** — Structure answers as Situation → Task → Action → Result\n2. 🔍 **Research** — Know the company's mission, products, and recent news\n3. 💪 **Practice** — Use our Mock Interview feature to build confidence\n4. ❓ **Ask Questions** — Prepare 3-5 thoughtful questions for your interviewer\n5. 🎯 **Be Specific** — Use concrete examples, not generic statements\n\nWant to try a mock interview right now?",
          suggestions: ['Start mock interview', 'Common interview questions', 'Technical interview tips', 'Behavioral question practice']
        };
      }
    },
    {
      keywords: ['confused', "don't know", 'help', 'lost', 'stuck', 'overwhelmed', 'not sure'],
      response: function () {
        return {
          text: "Hey, it's totally okay to feel unsure — that's exactly why SkillVerse exists! 💜\n\nHere's a simple path to clarity:\n\n1. **Play 2-3 games** → They'll reveal strengths you might not know you have\n2. **Check your Talent DNA** → See your unique skill profile\n3. **Explore career matches** → Discover paths that fit YOU\n4. **Follow a roadmap** → Get step-by-step guidance\n\nYou don't need to have it all figured out. Every expert was once a beginner. Let's start exploring!",
          suggestions: ['Play my first game', 'How does this work?', 'Show career worlds', 'Talk to me about options']
        };
      }
    },
    {
      keywords: ['game', 'play', 'arena', 'which game'],
      response: function () {
        var scores = state().gameScores || {};
        var played = Object.keys(scores);
        var allGames = data().games || [];
        var playable = allGames.filter(function (g) { return g.playable; });
        var unplayed = playable.filter(function (g) { return played.indexOf(g.id) === -1; });

        if (unplayed.length > 0) {
          var next = unplayed[0];
          return {
            text: "🎮 I'd recommend trying **" + next.name + "** " + next.emoji + " next!\n\n" + next.description + "\n\n**Difficulty:** " + next.difficulty + " | **Duration:** " + next.duration + "\n**Skills tested:** " + next.skills.join(', ') + "\n\nYou've completed " + played.length + "/" + playable.length + " games so far. Each game unlocks new insights about your career DNA!",
            suggestions: ['Play ' + next.name, 'Show all games', 'View my results', 'What skills will I discover?']
          };
        }

        if (played.length > 0) {
          return {
            text: "🏆 Amazing — you've completed all available games! Your Talent DNA is fully mapped. Check out your comprehensive results and career matches!",
            suggestions: ['View Talent DNA', 'Show career matches', 'Generate roadmap', 'Start mock interview']
          };
        }

        return {
          text: "🎮 Welcome to the Game Arena! Here are the games available:\n\n" + playable.map(function (g) {
            return g.emoji + ' **' + g.name + '** — ' + g.tagline;
          }).join('\n') + "\n\nEach game takes 15-25 minutes and reveals different career-related strengths. I'd suggest starting with **" + playable[0].name + "**!",
          suggestions: ['Play ' + playable[0].name, 'Tell me more about each game', 'How do games help?']
        };
      }
    }
  ];

  /* ================================================================
   *  CATEGORY KEYWORDS — for interview scoring
   * ================================================================ */
  var CATEGORY_KEYWORDS = {
    'Behavioral': ['experience', 'team', 'challenge', 'situation', 'learned', 'result', 'outcome', 'approach', 'handled', 'resolved', 'achieved', 'collaborated', 'adapted', 'overcame', 'contributed'],
    'Technical Thinking': ['system', 'architecture', 'scale', 'database', 'algorithm', 'optimize', 'performance', 'design', 'implement', 'solution', 'cache', 'api', 'infrastructure', 'deploy', 'monitor'],
    'Problem Solving': ['analyze', 'root cause', 'solution', 'debug', 'investigate', 'prioritize', 'framework', 'methodology', 'approach', 'strategy', 'resolve', 'identify', 'evaluate', 'assess', 'mitigate'],
    'Leadership': ['team', 'lead', 'mentor', 'guide', 'delegate', 'motivate', 'vision', 'inspire', 'culture', 'empower', 'accountability', 'trust', 'feedback', 'growth', 'support'],
    'Communication': ['explain', 'stakeholder', 'present', 'listen', 'empathy', 'collaborate', 'clarity', 'audience', 'feedback', 'align', 'persuade', 'articulate', 'negotiate', 'consensus', 'rapport'],
    'Creativity': ['idea', 'innovate', 'create', 'design', 'imagine', 'experiment', 'prototype', 'iterate', 'novel', 'unique', 'vision', 'inspiration', 'brainstorm', 'explore', 'invent']
  };

  /* ================================================================
   *  1. analyzeTalentDNA()
   * ================================================================ */
  function analyzeTalentDNA() {
    var scores = state().gameScores || {};
    var gameIds = Object.keys(scores);

    // Default empty result
    if (gameIds.length === 0) {
      var emptyDNA = {
        skills: {},
        scores: {}, // alias for compatibility with pages.js
        personality: 'Undiscovered',
        personalityType: 'Undiscovered', // alias for compatibility with pages.js
        topInterests: [],
        hiddenTalent: null,
        overallScore: 0,
        gamesAnalyzed: 0,
        verification: {
          status: 'Verified',
          integrityScore: 100,
          authenticityScore: 100,
          aiDependencyScore: 0,
          gamesVerified: 0
        }
      };
      if (window.SV && window.SV.state) window.SV.state.talentDNA = emptyDNA;
      return emptyDNA;
    }

    // Aggregate skills across all games
    var aggregated = {};
    var skillCounts = {};

    gameIds.forEach(function (gid) {
      var gameSkills = scores[gid];
      if (!gameSkills || typeof gameSkills !== 'object') return;
      Object.keys(gameSkills).forEach(function (skill) {
        if (!aggregated[skill]) {
          aggregated[skill] = 0;
          skillCounts[skill] = 0;
        }
        aggregated[skill] += gameSkills[skill];
        skillCounts[skill]++;
      });
    });

    // Average per skill
    var skills = {};
    Object.keys(aggregated).forEach(function (skill) {
      skills[skill] = clamp(Math.round(aggregated[skill] / skillCounts[skill]), 0, 100);
    });

    // Overall score
    var vals = Object.values(skills);
    var overallScore = vals.length > 0
      ? Math.round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length)
      : 0;

    // Personality type
    var personality = 'Versatile Innovator'; // default balanced
    for (var i = 0; i < PERSONALITY_RULES.length; i++) {
      if (PERSONALITY_RULES[i].test(skills)) {
        personality = PERSONALITY_RULES[i].label;
        break;
      }
    }

    // Top 3 skill names → map to career interests
    var sortedSkills = Object.keys(skills).sort(function (a, b) { return skills[b] - skills[a]; });
    var top3 = sortedSkills.slice(0, 3);

    // Map top skills to career interest labels
    var SKILL_TO_INTEREST = {
      'Decision Making': 'Project Management',
      'Risk Taking': 'Entrepreneurship',
      'Leadership': 'Management Consulting',
      'Problem Solving': 'Software Development',
      'Analytical Thinking': 'Data Science',
      'Observation': 'User Research',
      'Investigation': 'Cybersecurity',
      'Deduction': 'Business Analysis',
      'Business Mindset': 'Entrepreneurship',
      'Entrepreneurship': 'Startup Founder',
      'Strategic Thinking': 'Product Management',
      'Financial Literacy': 'Investment Banking',
      'Logical Thinking': 'Software Development',
      'Programming Aptitude': 'Software Development',
      'Pattern Recognition': 'AI/ML Engineering',
      'Sequential Reasoning': 'DevOps Engineering',
      'Content Creation': 'Content Creator',
      'Storytelling': 'Copywriting',
      'Marketing': 'Digital Marketing',
      'Audience Understanding': 'Social Media Management',
      'Creativity': 'UI/UX Design',
      'Design Thinking': 'UI/UX Design',
      'UI/UX': 'UI/UX Design',
      'Visual Communication': 'Graphic Design',
      'Advertising': 'Digital Marketing',
      'Consumer Psychology': 'Brand Strategy',
      'Branding': 'Brand Strategy',
      'Campaign Strategy': 'Digital Marketing',
      'Communication': 'Public Relations',
      'Sales': 'Business Development',
      'Persuasion': 'Sales',
      'Client Communication': 'Freelancing',
      'Time Management': 'Freelancing',
      'Project Handling': 'Project Management',
      'Self-Discipline': 'Remote Work',
      'Innovation': 'Product Design',
      'Product Thinking': 'Product Management',
      'Reflexes': 'QA Engineering'
    };

    var topInterests = [];
    var seen = {};
    top3.forEach(function (skill) {
      var interest = SKILL_TO_INTEREST[skill] || skill;
      if (!seen[interest]) {
        topInterests.push(interest);
        seen[interest] = true;
      }
    });

    // Hidden talent — highest skill NOT in top 3
    var hiddenTalent = null;
    for (var j = 3; j < sortedSkills.length; j++) {
      if (HIDDEN_TALENT_MAP[sortedSkills[j]]) {
        hiddenTalent = HIDDEN_TALENT_MAP[sortedSkills[j]];
        break;
      }
    }
    if (!hiddenTalent && sortedSkills.length > 3) {
      hiddenTalent = HIDDEN_TALENT_MAP[sortedSkills[3]] || 'Creative Problem Solving';
    }

    // Compute integrity verification status
    var intScore = 100;
    var authScore = 100;
    var aiDepScore = 0;
    var verifiedStatus = 'Verified';
    var integrityCount = 0;

    if (window.SV && window.SV.state && window.SV.state.gameProgress) {
      var gp = window.SV.state.gameProgress;
      var tI = 0, tA = 0, tD = 0;
      for (var gid in gp) {
        if (gp[gid] && gp[gid].integrity && gp[gid].completed) {
          tI += gp[gid].integrity.score;
          tA += gp[gid].integrity.authenticity;
          tD += gp[gid].integrity.aiDependency;
          integrityCount++;
        }
      }
      if (integrityCount > 0) {
        intScore = Math.round(tI / integrityCount);
        authScore = Math.round(tA / integrityCount);
        aiDepScore = Math.round(tD / integrityCount);
      }
    }

    if (intScore >= 70 && aiDepScore <= 30) {
      verifiedStatus = 'Verified Thinker';
    } else if (intScore >= 40) {
      verifiedStatus = 'Needs Review';
    } else {
      verifiedStatus = 'Flagged';
    }

    var result = {
      skills: skills,
      scores: skills, // alias for compatibility with pages.js
      personality: personality,
      personalityType: personality, // alias for compatibility with pages.js
      topInterests: topInterests,
      hiddenTalent: hiddenTalent,
      overallScore: overallScore,
      gamesAnalyzed: gameIds.length,
      verification: {
        status: verifiedStatus,
        integrityScore: intScore,
        authenticityScore: authScore,
        aiDependencyScore: aiDepScore,
        gamesVerified: integrityCount
      }
    };

    // Persist to state
    if (window.SV && window.SV.state) {
      window.SV.state.talentDNA = result;
    }

    return result;
  }

  /* ================================================================
   *  2. matchCareers()
   * ================================================================ */
  function matchCareers() {
    var dna = state().talentDNA;
    if (!dna || !dna.skills || Object.keys(dna.skills).length === 0) {
      // No data yet — return empty with encouragement
      return [];
    }

    var careers = data().careers || [];
    var userSkills = dna.skills;

    var scored = careers.map(function (career) {
      var totalMatch = 0;
      var matchedSkillNames = [];
      var maxPossible = career.skills.length * 100;

      career.skills.forEach(function (reqSkill) {
        // Direct match
        if (userSkills[reqSkill] !== undefined) {
          totalMatch += userSkills[reqSkill];
          if (userSkills[reqSkill] >= 60) {
            matchedSkillNames.push('Strong ' + reqSkill);
          }
        } else {
          // Partial / fuzzy match — check if any user skill contains the career skill words
          var bestPartial = 0;
          Object.keys(userSkills).forEach(function (us) {
            var overlap = reqSkill.toLowerCase().split(' ').filter(function (w) {
              return us.toLowerCase().indexOf(w) !== -1;
            }).length;
            if (overlap > 0) {
              bestPartial = Math.max(bestPartial, userSkills[us] * 0.5);
            }
          });
          totalMatch += bestPartial;
        }
      });

      // Raw percentage
      var rawPercent = maxPossible > 0 ? (totalMatch / maxPossible) * 100 : 0;

      // Scale to 70-98 range for meaningful display
      var matchPercent = Math.round(clamp(70 + (rawPercent / 100) * 28, 70, 98));

      // Build reasons (top 3 matched skills)
      var reasons = matchedSkillNames.slice(0, 3);
      if (reasons.length === 0) {
        reasons = career.skills.slice(0, 2).map(function (s) { return 'Potential in ' + s; });
      }

      return {
        career: career,
        matchPercent: matchPercent,
        reasons: reasons
      };
    });

    // Sort descending by match percent
    scored.sort(function (a, b) { return b.matchPercent - a.matchPercent; });

    return scored.slice(0, 8);
  }

  /* ================================================================
   *  2b. matchOpportunity(opp)
   * ================================================================ */
  function matchOpportunity(opp) {
    if (!opp) return 0;
    
    var user = state().user;
    if (!user) return 0;

    var onboarding = state().onboardingData || {};
    var userRole = (onboarding.role || 'Student').toLowerCase();
    var userSkills = onboarding.skills || [];
    var userInterests = onboarding.interests || [];

    var dna = state().talentDNA;
    if (dna && dna.skills) {
      userSkills = Object.keys(dna.skills);
    }

    var score = 50; // base score

    var oppCategory = (opp.category || '').toLowerCase();

    if (userRole === 'creator') {
      if (oppCategory === 'design' || oppCategory === 'creative') score += 25;
      else if (oppCategory === 'coding' || oppCategory === 'tech') score -= 15;
    } else if (userRole === 'builder') {
      if (oppCategory === 'coding' || oppCategory === 'tech' || oppCategory === 'data') score += 25;
      else if (oppCategory === 'design') score -= 10;
    } else if (userRole === 'startup') {
      if (oppCategory === 'business' || oppCategory === 'marketing') score += 25;
    }

    var oppSkills = opp.skills || [];
    var matchCount = 0;
    oppSkills.forEach(function (s) {
      if (userSkills.some(function (us) { return us.toLowerCase().indexOf(s.toLowerCase()) !== -1 || s.toLowerCase().indexOf(us.toLowerCase()) !== -1; })) {
        matchCount++;
      }
    });

    if (oppSkills.length > 0) {
      var ratio = matchCount / oppSkills.length;
      score += Math.round(ratio * 25);
    }

    var interestMatch = 0;
    userInterests.forEach(function (interest) {
      if (opp.title.toLowerCase().indexOf(interest.toLowerCase()) !== -1 ||
          (opp.description && opp.description.toLowerCase().indexOf(interest.toLowerCase()) !== -1)) {
        interestMatch++;
      }
    });
    if (interestMatch > 0) {
      score += 10;
    }

    return clamp(score, 40, 100);
  }

  /* ================================================================
   *  3. chatResponse(message)
   * ================================================================ */
  function chatResponse(message) {
    if (!message || typeof message !== 'string') {
      return {
        text: "I didn't catch that. Could you try again? 😊",
        suggestions: ['Help me get started', 'Show my results', 'Recommend a game']
      };
    }

    var lower = message.toLowerCase().trim();

    // Check each intent
    for (var i = 0; i < CHAT_INTENTS.length; i++) {
      var intent = CHAT_INTENTS[i];
      var matched = intent.keywords.some(function (kw) {
        return lower.indexOf(kw) !== -1;
      });
      if (matched) {
        return intent.response();
      }
    }

    // Default fallback
    var dna = state().talentDNA;
    if (dna && dna.gamesAnalyzed > 0) {
      return {
        text: "Interesting question! 🤔 While I'm best at career guidance, here's what I can help with:\n\n• 🎯 **Career matching** based on your Talent DNA\n• 📚 **Course recommendations** to boost your skills\n• 🗺️ **Roadmap generation** for your dream career\n• 🎤 **Mock interviews** to build confidence\n\nWhat would you like to explore?",
        suggestions: ['Show career matches', 'Recommend courses', 'Generate roadmap', 'Mock interview']
      };
    }

    return {
      text: "Great to hear from you! 😊 I'm Sage, your AI career guide. I can help you discover your perfect career path!\n\nStart by playing games in the **Game Arena** — they're fun and reveal your hidden talents. Then I'll give you personalized career advice, course recommendations, and more!",
      suggestions: ['Play a game', 'How does it work?', 'Show career worlds', 'What can you do?']
    };
  }

  /* ================================================================
   *  4. getInterviewQuestion(round)
   * ================================================================ */
  function getInterviewQuestion(type, round) {
    if (typeof type === 'number' || !isNaN(type)) {
      round = parseInt(type, 10);
      type = 'hr';
    }
    type = type || 'hr';
    type = type.toLowerCase();
    if (!INTERVIEW_POOLS[type]) type = 'hr';

    var roundNum = parseInt(round, 10) || 1;
    roundNum = clamp(roundNum, 1, 5);

    var pool = INTERVIEW_POOLS[type];
    var q = pool[(roundNum - 1) % pool.length];

    return {
      question: q.question,
      category: q.category,
      tips: q.tips
    };
  }

  /* ================================================================
   *  5. scoreInterview(answer, questionCategory)
   * ================================================================ */
  function scoreInterview(answer, questionCategory) {
    if (!answer || typeof answer !== 'string' || answer.trim().length === 0) {
      return {
        overall: 20,
        metrics: {
          confidence: 15,
          communication: 20,
          problemSolving: 20,
          relevance: 25
        },
        feedback: "It looks like you didn't provide an answer. Don't worry — take your time and try to share a specific example from your experience. Even a brief response is a great start! 💪"
      };
    }

    var text = answer.trim();
    var words = text.split(/\s+/);
    var wordCount = words.length;
    var lower = text.toLowerCase();

    // ── Length Score (0-100) ──
    var lengthScore;
    if (wordCount < 15) lengthScore = 30;
    else if (wordCount < 30) lengthScore = 50;
    else if (wordCount < 60) lengthScore = 70;
    else if (wordCount < 120) lengthScore = 85;
    else if (wordCount < 200) lengthScore = 95;
    else lengthScore = 90; // Slightly lower for very verbose answers

    // ── Keyword relevance (0-100) ──
    var categoryKws = CATEGORY_KEYWORDS[questionCategory] || CATEGORY_KEYWORDS['Behavioral'];
    var kwMatches = 0;
    categoryKws.forEach(function (kw) {
      if (lower.indexOf(kw) !== -1) kwMatches++;
    });
    var keywordScore = clamp(Math.round((kwMatches / categoryKws.length) * 100 * 2), 0, 100);

    // ── Structure bonus ──
    var structureBonus = 0;
    if (lower.indexOf('first') !== -1 || lower.indexOf('then') !== -1 || lower.indexOf('finally') !== -1) structureBonus += 8;
    if (lower.indexOf('for example') !== -1 || lower.indexOf('specifically') !== -1) structureBonus += 7;
    if (lower.indexOf('result') !== -1 || lower.indexOf('outcome') !== -1 || lower.indexOf('impact') !== -1) structureBonus += 10;

    // ── Compute metrics ──
    var confidence = clamp(Math.round(lengthScore * 0.6 + keywordScore * 0.3 + structureBonus), 0, 100);
    var communication = clamp(Math.round(lengthScore * 0.5 + structureBonus * 2 + keywordScore * 0.2), 0, 100);
    var problemSolving = clamp(Math.round(keywordScore * 0.6 + lengthScore * 0.3 + structureBonus), 0, 100);
    var relevance = clamp(Math.round(keywordScore * 0.7 + lengthScore * 0.2 + structureBonus * 0.5), 0, 100);

    var overall = Math.round((confidence + communication + problemSolving + relevance) / 4);

    // ── Generate feedback ──
    var feedback;
    if (overall >= 85) {
      feedback = "Excellent response! 🌟 You demonstrated strong " + questionCategory.toLowerCase() + " skills with specific examples and clear reasoning. Your structured approach would impress interviewers.";
    } else if (overall >= 70) {
      feedback = "Good response! 👍 You showed solid " + questionCategory.toLowerCase() + " ability. To take it to the next level, try adding more specific metrics or outcomes to quantify your impact.";
    } else if (overall >= 55) {
      feedback = "Decent start! 💡 You're on the right track. Try using the STAR method (Situation, Task, Action, Result) to structure your answer more clearly and include concrete examples.";
    } else {
      feedback = "Keep practicing! 💪 Try to be more specific — share a real example from your experience. Explain what you did, why you did it, and what the result was. You've got this!";
    }

    return {
      overall: overall,
      metrics: {
        confidence: confidence,
        communication: communication,
        problemSolving: problemSolving,
        relevance: relevance
      },
      feedback: feedback
    };
  }

  /* ================================================================
   *  6. getSkillGaps()
   * ================================================================ */
  function getSkillGaps() {
    var dna = state().talentDNA;
    if (!dna || !dna.skills || Object.keys(dna.skills).length === 0) {
      return [];
    }

    // Get top matched career
    var matches = matchCareers();
    if (matches.length === 0) return [];

    var topCareer = matches[0].career;
    var userSkills = dna.skills;
    var courses = data().courses || [];
    var gaps = [];

    topCareer.skills.forEach(function (reqSkill) {
      var current = userSkills[reqSkill] || 0;
      var needed = 80; // Target threshold

      if (current < 70) {
        // Find a relevant course
        var matchedCourse = courses.find(function (c) {
          return c.skills.some(function (cs) {
            return cs.toLowerCase() === reqSkill.toLowerCase();
          });
        });

        gaps.push({
          skill: reqSkill,
          current: current,
          needed: needed,
          gap: needed - current,
          course: matchedCourse ? matchedCourse.title : 'Explore courses in Learning Hub'
        });
      }
    });

    // Sort by largest gap first
    gaps.sort(function (a, b) { return b.gap - a.gap; });

    return gaps;
  }

  /* ================================================================
   *  7. generateRoadmap()
   * ================================================================ */
  function generateRoadmap() {
    var dna = state().talentDNA;
    var matches = matchCareers();

    // Default roadmap when no data (locked state fallback)
    if (!dna || matches.length === 0) {
      return null;
    }

    var topCareer = matches[0].career;
    var matchPercent = matches[0].matchPercent;
    var gamesPlayed = dna.gamesAnalyzed || 0;
    var courses = data().courses || [];
    var performanceModifier = state().roadmapPerformanceModifier || 'normal';

    // Find relevant courses
    var relevantCourses = courses.filter(function (c) {
      return c.skills.some(function (cs) {
        return topCareer.skills.some(function (ts) {
          return cs.toLowerCase() === ts.toLowerCase();
        });
      });
    });

    // Generate skill gaps
    var skillsGap = getSkillGaps();

    // Determine status of each of the 5 phases based on learning progress
    var completedCoursesCount = state().completedCourses ? state().completedCourses.length : 0;
    
    function getPhaseStatus(phaseId) {
      if (phaseId === 'foundation') {
        return completedCoursesCount >= 1 ? 'completed' : 'active';
      }
      if (phaseId === 'intermediate') {
        if (completedCoursesCount >= 3) return 'completed';
        if (completedCoursesCount >= 1) return 'active';
        return 'locked';
      }
      if (phaseId === 'advanced') {
        if (completedCoursesCount >= 4) return 'completed';
        if (completedCoursesCount >= 3) return 'active';
        return 'locked';
      }
      if (phaseId === 'projects') {
        if (completedCoursesCount >= 5) return 'completed';
        if (completedCoursesCount >= 4) return 'active';
        return 'locked';
      }
      if (phaseId === 'career-prep') {
        if (completedCoursesCount >= 6) return 'completed';
        if (completedCoursesCount >= 5) return 'active';
        return 'locked';
      }
      return 'locked';
    }

    function getPhaseProgress(phaseId, status) {
      if (status === 'completed') return 100;
      if (status === 'locked') return 0;
      if (phaseId === 'foundation') return 50;
      if (phaseId === 'intermediate') return 35;
      if (phaseId === 'advanced') return 20;
      if (phaseId === 'projects') return 15;
      if (phaseId === 'career-prep') return 10;
      return 0;
    }

    var rationale = "Based on your high aptitude in " + (dna.strengths ? dna.strengths.slice(0, 2).join(' and ') : 'problem solving') + 
                    " mapped during assessments, and your interest in " + ((state().onboardingData && state().onboardingData.interests) ? state().onboardingData.interests.join('/') : 'Technology') + 
                    ", you show a " + matchPercent + "% match for " + topCareer.title + ".";

    var world = topCareer.world || 'tech';
    var timeline = [];

    var phasesList = [
      { id: 'foundation', title: 'Foundation', estTime: '2 weeks' },
      { id: 'intermediate', title: 'Intermediate', estTime: '4 weeks' },
      { id: 'advanced', title: 'Advanced', estTime: '4 weeks' },
      { id: 'projects', title: 'Projects', estTime: '6 weeks' },
      { id: 'career-prep', title: 'Career Prep', estTime: '2 weeks' }
    ];

    phasesList.forEach(function (p) {
      var status = getPhaseStatus(p.id);
      var progressPct = getPhaseProgress(p.id, status);
      var milestones = [];

      if (world === 'tech' || world === 'coding') {
        if (p.id === 'foundation') {
          milestones.push({
            title: 'Week 1: Tech Ecosystem & Setup',
            weeklyGoals: ['Set up development sandbox and IDE environments', 'Learn basic execution flow and sequence commands'],
            courses: relevantCourses.slice(0, 1),
            projects: [{ title: 'IDE Config Script', desc: 'Write a basic script to configure dev workspace.' }],
            challenges: ['Write a sequential command set with no logic errors.']
          });
          milestones.push({
            title: 'Week 2: Basic Programming Logic',
            weeklyGoals: ['Understand conditional statements and basic control flow', 'Implement functions and loop commands'],
            courses: relevantCourses.slice(0, 1),
            projects: [{ title: 'Mini Calculator', desc: 'Create a command-line tool executing basic arithmetic.' }],
            challenges: ['Solve 5 loops and conditional logic challenges.']
          });
        } else if (p.id === 'intermediate') {
          milestones.push({
            title: 'Week 3-4: Data Structures & DBs',
            weeklyGoals: ['Learn arrays, stacks, queues, and key-value mapping', 'Write clean database schemas and query SQL tables'],
            courses: relevantCourses.slice(1, 2),
            projects: [{ title: 'Task Manager DB', desc: 'Build a relational database mapping student tasks.' }],
            challenges: ['Optimize 3 slow database query loops.']
          });
          milestones.push({
            title: 'Week 5-6: OOP & API Engineering',
            weeklyGoals: ['Implement classes, inheritance, and encapsulation principles', 'Build server endpoints and RESTful API structures'],
            courses: relevantCourses.slice(1, 2),
            projects: [{ title: 'Student Management API', desc: 'Build a backend system with full CRUD functionality.' }],
            challenges: ['Fix 2 encapsulation vulnerability violations in a mockup code base.']
          });
        } else if (p.id === 'advanced') {
          milestones.push({
            title: 'Week 7-8: Specialized Architectures',
            weeklyGoals: ['Explore AI algorithms, machine learning vectors, or network security check protocols', 'Analyze model patterns and datasets'],
            courses: relevantCourses.slice(2, 3),
            projects: [{ title: 'Prediction Engine Mock', desc: 'Implement linear regression vectors matching user scores.' }],
            challenges: ['Write a feature parser extracting cognitive metrics.']
          });
          milestones.push({
            title: 'Week 9-10: Cloud Deployments & Scale',
            weeklyGoals: ['Configure web server routers, Docker containers, and load balancing', 'Implement performance monitoring scripts'],
            courses: relevantCourses.slice(2, 3),
            projects: [{ title: 'Dockerized Microservice', desc: 'Package your student API inside a lightweight container.' }],
            challenges: ['Solve a load-balancing simulation handling 10k requests.']
          });
        } else if (p.id === 'projects') {
          milestones.push({
            title: 'Week 11-13: Full-Stack Project',
            weeklyGoals: ['Unify frontend landing templates with backend API data endpoints', 'Apply responsive media overrides and clean error boundary alerts'],
            courses: relevantCourses.slice(0, 1),
            projects: [{ title: 'SkillVerse Portal Clone', desc: 'Build a fully responsive interactive dashboard from scratch.' }],
            challenges: ['Resolve 5 console bugs on tab switching or focus loss.']
          });
          milestones.push({
            title: 'Week 14: Portfolio Case Study',
            weeklyGoals: ['Write detailed readme markdown documenting system design architecture', 'Deploy site to live static hosting (e.g. GitHub Pages)'],
            courses: [],
            projects: [{ title: 'Open-Source Portfolio Site', desc: 'A hub displaying all your verified assessments and codes.' }],
            challenges: ['Write clean documentation mapping all code functions.']
          });
        } else if (p.id === 'career-prep') {
          milestones.push({
            title: 'Week 15: Mock Technical Interviews',
            weeklyGoals: ['Practice data structure algorithms, time-complexity (Big O) checking', 'Simulate whiteboard design rounds with AI Mentor'],
            courses: [],
            projects: [],
            challenges: ['Complete 3 technical mock interview rounds with score > 80%.']
          });
          milestones.push({
            title: 'Week 16: Resume Review & Apply',
            weeklyGoals: ['Sync your verified Skill Passport with hiring databases', 'Apply to junior developers or data science interns listings'],
            courses: [],
            projects: [],
            challenges: ['Generate an AI resume PDF and submit 3 applications.']
          });
        }
      } else if (world === 'creator' || world === 'design') {
        if (p.id === 'foundation') {
          milestones.push({
            title: 'Week 1: Elements of Visual Design',
            weeklyGoals: ['Understand layout hierarchy, focal points, and typography selection', 'Learn coordinate spacing and alignment grids'],
            courses: relevantCourses.slice(0, 1),
            projects: [{ title: 'Visual Typographic Poster', desc: 'Design an advertisement poster applying grid alignment.' }],
            challenges: ['Identify 3 spacing mistakes in a sample interface mockup.']
          });
          milestones.push({
            title: 'Week 2: Color Systems & Branding',
            weeklyGoals: ['Learn RGB, CMYK, HSL color models and contrast ratios', 'Establish branding styles, logos, and color palettes'],
            courses: relevantCourses.slice(0, 1),
            projects: [{ title: 'Brand Identity Package', desc: 'Create a logo, custom color swatch, and typography guidelines.' }],
            challenges: ['Select matching contrasting hex codes for a dark-mode website UI.']
          });
        } else if (p.id === 'intermediate') {
          milestones.push({
            title: 'Week 3-4: Figma Layouts & Componentry',
            weeklyGoals: ['Create responsive auto-layouts, frames, and design tokens', 'Build reusable button inputs, card headers, and navigation bars'],
            courses: relevantCourses.slice(1, 2),
            projects: [{ title: 'Responsive Landing Mockup', desc: 'Design a high-fidelity desktop and mobile landing page.' }],
            challenges: ['Convert a static image layout into an autolayout component in Figma.']
          });
          milestones.push({
            title: 'Week 5-6: User Flows & Prototyping',
            weeklyGoals: ['Map user journey paths, wireframes, and design flow maps', 'Connect interactions (on click, hover overlays) for prototypes'],
            courses: relevantCourses.slice(1, 2),
            projects: [{ title: 'Interactive Mobile Prototype', desc: 'Design a 5-screen interactive app prototype with transitions.' }],
            challenges: ['Implement a smooth drawer navigation slider interaction flow.']
          });
        } else if (p.id === 'advanced') {
          milestones.push({
            title: 'Week 7-8: Advanced Design Systems',
            weeklyGoals: ['Learn variables, variables mapping, and interactive states', 'Implement dark and light mode stylesheets using variables'],
            courses: relevantCourses.slice(2, 3),
            projects: [{ title: 'Enterprise UI System', desc: 'Build a robust UI kit containing inputs, alerts, lists, and grids.' }],
            challenges: ['Create a toggle switch component with hover, focus, and disabled states.']
          });
          milestones.push({
            title: 'Week 9-10: Design Research & Testing',
            weeklyGoals: ['Conduct mock usability tests with users or classmates', 'Perform accessibility checks (WCAG color contrast ratios)'],
            courses: relevantCourses.slice(2, 3),
            projects: [{ title: 'Accessibility Compliance Report', desc: 'Analyze a landing page design and document contrast gaps.' }],
            challenges: ['Fix 3 accessibility visual warnings on a website header.']
          });
        } else if (p.id === 'projects') {
          milestones.push({
            title: 'Week 11-13: Case Study Development',
            weeklyGoals: ['Document visual iterations, wireframe flows, and user testing logs', 'Write a clean design case study describing problem-solving pivots'],
            courses: relevantCourses.slice(0, 1),
            projects: [{ title: 'E-Commerce Redesign Case Study', desc: 'Write a comprehensive UX case study resolving checkout dropoffs.' }],
            challenges: ['Design a clean case study page layout with image carousel sliders.']
          });
          milestones.push({
            title: 'Week 14: Portfolio Presentation',
            weeklyGoals: ['Create your custom portfolio website or Behance project post', 'Record a 3-minute video walkthrough explaining design choices'],
            courses: [],
            projects: [{ title: 'Live Portfolio Presentation', desc: 'A hub presenting your verified case studies and Figma prototypes.' }],
            challenges: ['Publish your portfolio link online.']
          });
        } else if (p.id === 'career-prep') {
          milestones.push({
            title: 'Week 15: Portfolio Reviews & Pitches',
            weeklyGoals: ['Practice design review interviews, explaining design trade-offs', 'Answer situational HR questions with AI Mentor'],
            courses: [],
            projects: [],
            challenges: ['Complete 3 mock portfolio presentations with AI ratings > 85%.']
          });
          milestones.push({
            title: 'Week 16: Job Applications',
            weeklyGoals: ['Link your verified Skill Passport with top digital agencies listings', 'Submit applications for UI/UX Designer or Graphic Creator roles'],
            courses: [],
            projects: [],
            challenges: ['Export your verified resume PDF and send 3 applications.']
          });
        }
      } else {
        if (p.id === 'foundation') {
          milestones.push({
            title: 'Week 1: Lean Startup & Ideation',
            weeklyGoals: ['Create lean business canvases for startup concepts', 'Identify target customer profiles and value propositions'],
            courses: relevantCourses.slice(0, 1),
            projects: [{ title: 'Lean Startup Canvas', desc: 'Write a 1-page business plan details outlining costs.' }],
            challenges: ['Verify 3 customer pain point hypotheses.']
          });
          milestones.push({
            title: 'Week 2: Market Competitor Research',
            weeklyGoals: ['Perform SWOT audits and competitor pricing analysis', 'Identify market sizing (TAM, SAM, SOM) projections'],
            courses: relevantCourses.slice(0, 1),
            projects: [{ title: 'SWOT Analysis Report', desc: 'Assess strengths and risks for a tech market startup idea.' }],
            challenges: ['Identify top 2 competitors and explain their pricing models.']
          });
        } else if (p.id === 'intermediate') {
          milestones.push({
            title: 'Week 3-4: Unit Economics & Modeling',
            weeklyGoals: ['Calculate Customer Acquisition Cost (CAC) and Lifetime Value (LTV)', 'Project startup financial runways and break-even points'],
            courses: relevantCourses.slice(1, 2),
            projects: [{ title: '3-Year Financial Model', desc: 'Build an Excel spreadsheet estimating revenue and expenses.' }],
            challenges: ['Solve a cashflow scenario preventing startup bankruptcy.']
          });
          milestones.push({
            title: 'Week 5-6: Product-Market Fit & MVP',
            weeklyGoals: ['Define Minimum Viable Product (MVP) core functional feature lists', 'Build simple low-code mockups or landing pages to collect emails'],
            courses: relevantCourses.slice(1, 2),
            projects: [{ title: 'MVP Landing Page', desc: 'Create a website detailing product features with email sign-ups.' }],
            challenges: ['Capture 50 target customer emails using digital marketing hooks.']
          });
        } else if (p.id === 'advanced') {
          milestones.push({
            title: 'Week 7-8: Growth Hacking & Ads',
            weeklyGoals: ['Configure search engine marketing (SEM) campaigns and social ads', 'Implement SEO content keywords and audience retention hooks'],
            courses: relevantCourses.slice(2, 3),
            projects: [{ title: 'Startup Marketing Blueprint', desc: 'Outline paid and organic distribution channels for launch.' }],
            challenges: ['Optimize a Google Ads campaign budget to lower CPC.']
          });
          milestones.push({
            title: 'Week 9-10: Pitching & Fundraising',
            weeklyGoals: ['Structure a 10-slide startup investor pitch deck', 'Learn cap table dilution, pre-seed valuations, and deal terms'],
            courses: relevantCourses.slice(2, 3),
            projects: [{ title: 'Investor Pitch Deck', desc: 'Design slides presenting market size, MVP, and financials.' }],
            challenges: ['Present a mock elevator pitch under 2 minutes.']
          });
        } else if (p.id === 'projects') {
          milestones.push({
            title: 'Week 11-13: Startup Simulator',
            weeklyGoals: ['Manage simulated startup runways, team hiring, and pivots', 'Resolve micro-decision scenarios and risk allocations'],
            courses: relevantCourses.slice(0, 1),
            projects: [{ title: 'Startup Launch Simulation', desc: 'Successfully run a simulated startup runway for 12 months.' }],
            challenges: ['Achieve profitability in the startup simulation game stage.']
          });
          milestones.push({
            title: 'Week 14: Pitch Video Case Study',
            weeklyGoals: ['Record a 5-minute video pitch presenting your business case', 'Prepare an investor-ready executive summary report'],
            courses: [],
            projects: [{ title: 'Startup Executive Hub', desc: 'A webpage hosting your pitch video, deck, and financials.' }],
            challenges: ['Get a review score > 85% on your investor summary deck.']
          });
        } else if (p.id === 'career-prep') {
          milestones.push({
            title: 'Week 15: Mock Pitch Panels',
            weeklyGoals: ['Practice answering tough investor questions about CAC, LTV, churn', 'Prepare communication answers for situational interviews'],
            courses: [],
            projects: [],
            challenges: ['Complete 3 mock fundraising rounds with AI feedback > 80%.']
          });
          milestones.push({
            title: 'Week 16: Launch & Apply',
            weeklyGoals: ['Link your Skill Passport with venture studios or accelerator networks', 'Submit applications to junior business analysts or startup founder roles'],
            courses: [],
            projects: [],
            challenges: ['Export your resume PDF and apply to 3 accelerator programs.']
          });
        }
      }

      milestones.forEach(function (m) {
        if (performanceModifier === 'poor') {
          m.weeklyGoals.unshift('Revision Task: Re-review basic prerequisite concepts and core foundations.');
          m.challenges.push('Remedial Practice: Complete extra practice logic flashcards and debugging drills.');
        } else if (performanceModifier === 'excellent') {
          m.weeklyGoals.push('Advanced Expansion: Deep dive into industry-leading research papers and scalability patterns.');
          m.challenges.push('Elite Challenge: Design a micro-service architecture for load scale (+50 Bonus XP).');
        }
      });

      timeline.push({
        id: p.id,
        title: p.title,
        status: status,
        progressPct: progressPct,
        estTime: p.estTime,
        milestones: milestones
      });
    });

    return {
      targetCareer: topCareer,
      matchPercent: matchPercent,
      rationale: rationale,
      skillsGap: skillsGap,
      timeline: timeline,
      performanceModifier: performanceModifier
    };
  }

  function generateResumeData(input) {
    var name = input.name || 'Alex Johnson';
    var role = input.role || 'UI/UX Designer';
    var exp = input.experience || '2+ years of design experience';
    var edu = input.education || 'B.Des in Interaction Design';
    var skills = input.skills || ['Figma', 'Wireframing', 'User Research'];

    var skillsList = Array.isArray(skills) ? skills.join(', ') : skills;

    // Generate LinkedIn Summary
    var linkedinSummary = "Passionate " + role + " specialized in crafting intuitive, human-centered digital experiences. With a background in " + edu + " and hands-on expertise in " + exp + ", I focus on bridging user needs with business goals. Skilled in " + skillsList + ". Always eager to solve complex design challenges and collaborate with cross-functional teams to build products that scale.";

    // Generate Portfolio Bio
    var portfolioBio = "Hey, I'm " + name + "! 👋 I'm a " + role + " who loves turning complex problems into simple, beautiful, and functional designs. Currently focusing on user-centered products. Let's create something amazing together!";

    // Generate Cover Letter
    var coverLetter = "Dear Hiring Team,\n\nI am writing to express my strong interest in the " + role + " position. With my background in " + edu + " and professional experience in " + exp + ", I am confident in my ability to deliver immediate value to your product team.\n\nThroughout my journey, I have honed my skills in " + skillsList + ", enabling me to take concepts from initial user research down to high-fidelity interactive prototypes. I admire your team's commitment to innovation and would love to contribute my creativity and problem-solving skills to your upcoming projects.\n\nThank you for your time and consideration. I look forward to the opportunity to discuss how my skills align with your needs.\n\nSincerely,\n" + name;

    // Generate Resume Bullet Points
    var resumeBullets = [
      "Designed and prototyped responsive web and mobile interfaces, increasing user task completion rates by 25%.",
      "Collaborated with developers and product managers to define design systems, ensuring brand consistency across platforms.",
      "Conducted 15+ user research sessions and usability tests to identify pain points and iterate on design solutions."
    ];

    return {
      name: name,
      role: role,
      experience: exp,
      education: edu,
      skills: skillsList,
      linkedinSummary: linkedinSummary,
      portfolioBio: portfolioBio,
      coverLetter: coverLetter,
      resumeBullets: resumeBullets
    };
  }

  /* ================================================================
   *  EXPORT — attach to window.SV.ai
   * ================================================================ */
  window.SV = window.SV || {};
  window.SV.ai = {
    analyzeTalentDNA: analyzeTalentDNA,
    matchCareers: matchCareers,
    matchOpportunity: matchOpportunity,
    chatResponse: chatResponse,
    getInterviewQuestion: getInterviewQuestion,
    scoreInterview: scoreInterview,
    getSkillGaps: getSkillGaps,
    generateRoadmap: generateRoadmap,
    generateResumeData: generateResumeData
  };
})();
