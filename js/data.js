/**
 * SkillVerse AI — Data Layer
 * Populates window.SV.data with all static game, career, course,
 * opportunity, badge, and category data used across the platform.
 */
(function () {
  'use strict';

  /* ──────────────────────────────────────────────
   * GAMES — 10 game world objects
   * ────────────────────────────────────────────── */
  const games = [
    {
      id: 'mansion',
      name: 'Horror Escape Mansion',
      emoji: '🏚️',
      tagline: 'Escape the haunted mansion… if you dare',
      description:
        'Navigate through a terrifying haunted mansion where every decision reveals your leadership, risk-taking, and problem-solving abilities.',
      theme: 'horror',
      color: '#dc2626',
      gradient: 'linear-gradient(135deg, #dc2626, #7f1d1d)',
      skills: ['Decision Making', 'Risk Taking', 'Leadership', 'Problem Solving'],
      difficulty: 'Medium',
      duration: '15-20 min',
      stages: 5,
      bestFor: ['Project Management', 'Leadership', 'Crisis Management'],
      playable: true,
      category: 'horror'
    },
    {
      id: 'detective',
      name: 'Detective Mystery',
      emoji: '🔍',
      tagline: 'Crack the case before time runs out',
      description:
        'Step into the shoes of a master detective. Analyze clues, interrogate suspects, and piece together the puzzle to solve a thrilling crime.',
      theme: 'mystery',
      color: '#d97706',
      gradient: 'linear-gradient(135deg, #d97706, #78350f)',
      skills: ['Analytical Thinking', 'Observation', 'Investigation', 'Deduction'],
      difficulty: 'Hard',
      duration: '20-25 min',
      stages: 5,
      bestFor: ['Cybersecurity', 'Data Analysis', 'Research', 'Law'],
      playable: true,
      category: 'mystery'
    },
    {
      id: 'startup',
      name: 'Startup Simulator',
      emoji: '🚀',
      tagline: 'Build the next unicorn from scratch',
      description:
        'Launch your own startup from a garage idea to IPO. Make tough business decisions, hire talent, pitch investors, and scale your vision.',
      theme: 'business',
      color: '#22c55e',
      gradient: 'linear-gradient(135deg, #22c55e, #14532d)',
      skills: ['Business Mindset', 'Entrepreneurship', 'Strategic Thinking', 'Financial Literacy'],
      difficulty: 'Hard',
      duration: '25-30 min',
      stages: 5,
      bestFor: ['Entrepreneurship', 'Product Management', 'Business Development'],
      playable: true,
      category: 'business'
    },
    {
      id: 'code-arena',
      name: 'Code Arena',
      emoji: '💻',
      tagline: 'Debug, deploy, dominate',
      description:
        'Enter the neon-lit arena where logic is your weapon. Solve algorithmic challenges, debug critical systems, and prove your programming prowess.',
      theme: 'cyber',
      color: '#06b6d4',
      gradient: 'linear-gradient(135deg, #06b6d4, #164e63)',
      skills: ['Logical Thinking', 'Programming Aptitude', 'Pattern Recognition', 'Sequential Reasoning'],
      difficulty: 'Hard',
      duration: '20-25 min',
      stages: 5,
      bestFor: ['Software Development', 'Data Science', 'AI/ML', 'DevOps'],
      playable: true,
      category: 'tech'
    },
    {
      id: 'creator-studio',
      name: 'Creator Studio',
      emoji: '🎬',
      tagline: 'Go viral or go home',
      description:
        'Build your content empire from zero. Choose your niche, grow an audience, and learn the art of storytelling that captivates millions.',
      theme: 'creative',
      color: '#ec4899',
      gradient: 'linear-gradient(135deg, #ec4899, #831843)',
      skills: ['Content Creation', 'Storytelling', 'Marketing', 'Audience Understanding'],
      difficulty: 'Medium',
      duration: '15-20 min',
      stages: 5,
      bestFor: ['YouTube', 'Content Creation', 'Social Media Marketing'],
      playable: false,
      category: 'creative'
    },
    {
      id: 'design-lab',
      name: 'Design Lab',
      emoji: '🎨',
      tagline: 'Pixels with purpose',
      description:
        'Unleash your inner designer in a creative playground. Tackle real-world design briefs, master visual hierarchy, and craft stunning interfaces.',
      theme: 'studio',
      color: '#a855f7',
      gradient: 'linear-gradient(135deg, #a855f7, #581c87)',
      skills: ['Creativity', 'Design Thinking', 'UI/UX', 'Visual Communication'],
      difficulty: 'Medium',
      duration: '15-20 min',
      stages: 5,
      bestFor: ['Graphic Design', 'UI/UX Design', 'Brand Identity'],
      playable: true,
      category: 'creative'
    },
    {
      id: 'marketing-wars',
      name: 'Marketing Wars',
      emoji: '📢',
      tagline: 'Win hearts, win markets',
      description:
        'Command multi-channel marketing campaigns in a competitive arena. Outmaneuver rival brands and capture consumer attention with genius strategies.',
      theme: 'marketing',
      color: '#f97316',
      gradient: 'linear-gradient(135deg, #f97316, #7c2d12)',
      skills: ['Advertising', 'Consumer Psychology', 'Branding', 'Campaign Strategy'],
      difficulty: 'Medium',
      duration: '15-20 min',
      stages: 5,
      bestFor: ['Digital Marketing', 'Brand Management', 'Advertising'],
      playable: false,
      category: 'business'
    },
    {
      id: 'negotiation-master',
      name: 'Negotiation Master',
      emoji: '🤝',
      tagline: 'Close the deal, every time',
      description:
        'Step into high-stakes boardroom negotiations. Read body language, craft persuasive arguments, and seal deals that define your career.',
      theme: 'boardroom',
      color: '#14b8a6',
      gradient: 'linear-gradient(135deg, #14b8a6, #134e4a)',
      skills: ['Communication', 'Sales', 'Leadership', 'Persuasion'],
      difficulty: 'Hard',
      duration: '20-25 min',
      stages: 5,
      bestFor: ['Sales', 'Business Development', 'Public Relations'],
      playable: false,
      category: 'business'
    },
    {
      id: 'freelancer-life',
      name: 'Freelancer Life',
      emoji: '🌍',
      tagline: 'Freedom comes with a price',
      description:
        'Navigate the thrilling chaos of freelance life. Juggle clients, manage deadlines, set your rates, and build a reputation that precedes you.',
      theme: 'freelance',
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #8b5cf6, #4c1d95)',
      skills: ['Client Communication', 'Time Management', 'Project Handling', 'Self-Discipline'],
      difficulty: 'Medium',
      duration: '15-20 min',
      stages: 5,
      bestFor: ['Freelancing', 'Consulting', 'Remote Work'],
      playable: false,
      category: 'business'
    },
    {
      id: 'innovation-lab',
      name: 'Innovation Lab',
      emoji: '💡',
      tagline: 'Invent the future',
      description:
        'Enter a cutting-edge R&D lab where breakthrough ideas are born. Prototype, test, iterate, and launch innovations that change the world.',
      theme: 'innovation',
      color: '#3b82f6',
      gradient: 'linear-gradient(135deg, #3b82f6, #1e3a8a)',
      skills: ['Creativity', 'Problem Solving', 'Product Thinking', 'Innovation'],
      difficulty: 'Hard',
      duration: '20-25 min',
      stages: 5,
      bestFor: ['Product Design', 'R&D', 'Innovation Management'],
      playable: false,
      category: 'tech'
    },
    {
      id: 'runner',
      name: 'Career-Verse Runner',
      emoji: '🏃',
      tagline: 'Run through the career-verse, switch lanes, and test your skills',
      description:
        'Embark on a fast-paced 3D neon endless runner. Dodge career obstacles, gather skill orbs, and solve real-time logic gates to discover your Talent DNA.',
      theme: 'cyber',
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
      skills: ['Logical Thinking', 'Creativity', 'Leadership', 'Communication', 'Reflexes'],
      difficulty: 'Medium',
      duration: '5-10 min',
      stages: 1,
      bestFor: ['Systems Thinking', 'Reflexes', 'Problem Solving'],
      playable: true,
      category: 'tech'
    }
  ];

  /* ──────────────────────────────────────────────
   * CAREERS — 24 career objects across 4 worlds
   * ────────────────────────────────────────────── */
  const careers = [
    // ── Tech World ──
    {
      id: 'software-dev',
      title: 'Software Developer',
      emoji: '👨‍💻',
      world: 'tech',
      description: 'Build the apps, platforms, and systems that power the modern world using code and creativity.',
      avgSalary: '$75,000 - $140,000',
      demand: 'Very High',
      skills: ['Programming Aptitude', 'Logical Thinking', 'Problem Solving', 'Sequential Reasoning'],
      relatedGames: ['code-arena', 'innovation-lab'],
      growth: '+25% by 2030'
    },
    {
      id: 'data-scientist',
      title: 'Data Scientist',
      emoji: '📊',
      world: 'tech',
      description: 'Transform raw data into actionable insights that drive strategic business decisions.',
      avgSalary: '$85,000 - $155,000',
      demand: 'Very High',
      skills: ['Analytical Thinking', 'Pattern Recognition', 'Logical Thinking', 'Problem Solving'],
      relatedGames: ['code-arena', 'detective'],
      growth: '+36% by 2030'
    },
    {
      id: 'cybersecurity-analyst',
      title: 'Cybersecurity Analyst',
      emoji: '🔒',
      world: 'tech',
      description: 'Protect organizations from cyber threats by identifying vulnerabilities and neutralizing attacks.',
      avgSalary: '$80,000 - $145,000',
      demand: 'Very High',
      skills: ['Analytical Thinking', 'Investigation', 'Risk Taking', 'Problem Solving'],
      relatedGames: ['detective', 'code-arena'],
      growth: '+33% by 2030'
    },
    {
      id: 'ai-ml-engineer',
      title: 'AI/ML Engineer',
      emoji: '🤖',
      world: 'tech',
      description: 'Design and train intelligent systems that learn, adapt, and make decisions autonomously.',
      avgSalary: '$95,000 - $175,000',
      demand: 'Very High',
      skills: ['Pattern Recognition', 'Logical Thinking', 'Innovation', 'Programming Aptitude'],
      relatedGames: ['code-arena', 'innovation-lab'],
      growth: '+40% by 2030'
    },
    {
      id: 'cloud-architect',
      title: 'Cloud Architect',
      emoji: '☁️',
      world: 'tech',
      description: 'Design and oversee scalable cloud infrastructure that keeps the digital world running.',
      avgSalary: '$110,000 - $180,000',
      demand: 'High',
      skills: ['Strategic Thinking', 'Logical Thinking', 'Problem Solving', 'Sequential Reasoning'],
      relatedGames: ['code-arena', 'startup'],
      growth: '+28% by 2030'
    },
    {
      id: 'devops-engineer',
      title: 'DevOps Engineer',
      emoji: '⚙️',
      world: 'tech',
      description: 'Bridge development and operations to automate deployments and keep systems rock-solid.',
      avgSalary: '$90,000 - $160,000',
      demand: 'High',
      skills: ['Sequential Reasoning', 'Problem Solving', 'Logical Thinking', 'Programming Aptitude'],
      relatedGames: ['code-arena', 'innovation-lab'],
      growth: '+21% by 2030'
    },

    // ── Creator World ──
    {
      id: 'uiux-designer',
      title: 'UI/UX Designer',
      emoji: '🎨',
      world: 'creator',
      description: 'Design beautiful, user-friendly digital experiences that people love to use.',
      avgSalary: '$65,000 - $120,000',
      demand: 'High',
      skills: ['Design Thinking', 'Creativity', 'UI/UX', 'Problem Solving'],
      relatedGames: ['design-lab', 'mansion'],
      growth: '+22% by 2030'
    },
    {
      id: 'graphic-designer',
      title: 'Graphic Designer',
      emoji: '🖌️',
      world: 'creator',
      description: 'Craft compelling visual identities, illustrations, and marketing materials that tell a brand\'s story.',
      avgSalary: '$45,000 - $90,000',
      demand: 'Medium',
      skills: ['Creativity', 'Visual Communication', 'Design Thinking', 'Branding'],
      relatedGames: ['design-lab', 'creator-studio'],
      growth: '+12% by 2030'
    },
    {
      id: 'content-creator',
      title: 'Content Creator',
      emoji: '📹',
      world: 'creator',
      description: 'Create engaging videos, blogs, and social content that builds audiences and drives culture.',
      avgSalary: '$40,000 - $110,000',
      demand: 'High',
      skills: ['Content Creation', 'Storytelling', 'Audience Understanding', 'Marketing'],
      relatedGames: ['creator-studio', 'marketing-wars'],
      growth: '+30% by 2030'
    },
    {
      id: 'video-editor',
      title: 'Video Editor',
      emoji: '🎞️',
      world: 'creator',
      description: 'Turn raw footage into polished visual stories for film, TV, ads, and the internet.',
      avgSalary: '$45,000 - $95,000',
      demand: 'Medium',
      skills: ['Creativity', 'Storytelling', 'Visual Communication', 'Content Creation'],
      relatedGames: ['creator-studio', 'design-lab'],
      growth: '+18% by 2030'
    },
    {
      id: 'social-media-manager',
      title: 'Social Media Manager',
      emoji: '📱',
      world: 'creator',
      description: 'Grow brands online through strategic content, community engagement, and viral campaigns.',
      avgSalary: '$50,000 - $95,000',
      demand: 'High',
      skills: ['Marketing', 'Audience Understanding', 'Content Creation', 'Campaign Strategy'],
      relatedGames: ['creator-studio', 'marketing-wars'],
      growth: '+20% by 2030'
    },
    {
      id: 'technical-writer',
      title: 'Technical Writer',
      emoji: '📝',
      world: 'creator',
      description: 'Translate complex technical concepts into clear, accessible documentation and guides.',
      avgSalary: '$55,000 - $100,000',
      demand: 'Medium',
      skills: ['Communication', 'Analytical Thinking', 'Content Creation', 'Observation'],
      relatedGames: ['detective', 'creator-studio'],
      growth: '+15% by 2030'
    },

    // ── Business World ──
    {
      id: 'product-manager',
      title: 'Product Manager',
      emoji: '📋',
      world: 'business',
      description: 'Own the product vision from idea to launch — coordinate teams, delight users, and drive growth.',
      avgSalary: '$90,000 - $160,000',
      demand: 'Very High',
      skills: ['Strategic Thinking', 'Leadership', 'Problem Solving', 'Business Mindset'],
      relatedGames: ['startup', 'mansion'],
      growth: '+22% by 2030'
    },
    {
      id: 'digital-marketer',
      title: 'Digital Marketer',
      emoji: '📈',
      world: 'business',
      description: 'Drive customer acquisition and brand growth through data-driven digital campaigns.',
      avgSalary: '$50,000 - $100,000',
      demand: 'High',
      skills: ['Marketing', 'Consumer Psychology', 'Campaign Strategy', 'Advertising'],
      relatedGames: ['marketing-wars', 'creator-studio'],
      growth: '+19% by 2030'
    },
    {
      id: 'business-analyst',
      title: 'Business Analyst',
      emoji: '🧮',
      world: 'business',
      description: 'Analyze processes, uncover inefficiencies, and recommend data-backed business improvements.',
      avgSalary: '$65,000 - $115,000',
      demand: 'High',
      skills: ['Analytical Thinking', 'Strategic Thinking', 'Deduction', 'Financial Literacy'],
      relatedGames: ['detective', 'startup'],
      growth: '+14% by 2030'
    },
    {
      id: 'management-consultant',
      title: 'Management Consultant',
      emoji: '💼',
      world: 'business',
      description: 'Advise top executives on strategy, operations, and organizational transformation.',
      avgSalary: '$85,000 - $165,000',
      demand: 'High',
      skills: ['Strategic Thinking', 'Leadership', 'Communication', 'Problem Solving'],
      relatedGames: ['negotiation-master', 'startup'],
      growth: '+16% by 2030'
    },
    {
      id: 'brand-strategist',
      title: 'Brand Strategist',
      emoji: '🏷️',
      world: 'business',
      description: 'Shape brand identity and perception through market research, positioning, and creative direction.',
      avgSalary: '$60,000 - $120,000',
      demand: 'Medium',
      skills: ['Branding', 'Consumer Psychology', 'Creativity', 'Marketing'],
      relatedGames: ['marketing-wars', 'design-lab'],
      growth: '+13% by 2030'
    },
    {
      id: 'startup-founder',
      title: 'Startup Founder',
      emoji: '🦄',
      world: 'business',
      description: 'Turn bold ideas into scalable businesses — raise funding, build teams, and disrupt industries.',
      avgSalary: '$0 - $500,000+',
      demand: 'Self-Created',
      skills: ['Entrepreneurship', 'Risk Taking', 'Leadership', 'Financial Literacy'],
      relatedGames: ['startup', 'negotiation-master'],
      growth: 'Unlimited'
    },

    // ── Freelancer World ──
    {
      id: 'freelance-developer',
      title: 'Freelance Developer',
      emoji: '🧑‍💻',
      world: 'freelancer',
      description: 'Build software for clients worldwide on your own terms — set your hours, choose your stack.',
      avgSalary: '$60,000 - $150,000',
      demand: 'Very High',
      skills: ['Programming Aptitude', 'Client Communication', 'Project Handling', 'Time Management'],
      relatedGames: ['code-arena', 'freelancer-life'],
      growth: '+28% by 2030'
    },
    {
      id: 'freelance-designer',
      title: 'Freelance Designer',
      emoji: '✏️',
      world: 'freelancer',
      description: 'Create stunning designs for diverse clients — branding, web, print — from anywhere in the world.',
      avgSalary: '$45,000 - $120,000',
      demand: 'High',
      skills: ['Creativity', 'Design Thinking', 'Client Communication', 'Visual Communication'],
      relatedGames: ['design-lab', 'freelancer-life'],
      growth: '+18% by 2030'
    },
    {
      id: 'copywriter',
      title: 'Copywriter',
      emoji: '✍️',
      world: 'freelancer',
      description: 'Write persuasive copy that sells — ads, landing pages, emails, and brand messaging.',
      avgSalary: '$40,000 - $95,000',
      demand: 'High',
      skills: ['Storytelling', 'Persuasion', 'Content Creation', 'Consumer Psychology'],
      relatedGames: ['creator-studio', 'marketing-wars'],
      growth: '+16% by 2030'
    },
    {
      id: 'virtual-assistant',
      title: 'Virtual Assistant',
      emoji: '🗂️',
      world: 'freelancer',
      description: 'Keep busy professionals organized — manage schedules, emails, and administrative tasks remotely.',
      avgSalary: '$30,000 - $60,000',
      demand: 'Medium',
      skills: ['Time Management', 'Communication', 'Project Handling', 'Self-Discipline'],
      relatedGames: ['freelancer-life', 'negotiation-master'],
      growth: '+25% by 2030'
    },
    {
      id: 'seo-specialist',
      title: 'SEO Specialist',
      emoji: '🔎',
      world: 'freelancer',
      description: 'Help businesses rank higher on search engines through technical and content optimization.',
      avgSalary: '$50,000 - $100,000',
      demand: 'High',
      skills: ['Analytical Thinking', 'Marketing', 'Content Creation', 'Strategic Thinking'],
      relatedGames: ['detective', 'marketing-wars'],
      growth: '+22% by 2030'
    },
    {
      id: 'online-tutor',
      title: 'Online Tutor',
      emoji: '🎓',
      world: 'freelancer',
      description: 'Teach students across the globe — share your expertise in any subject through live or recorded sessions.',
      avgSalary: '$35,000 - $85,000',
      demand: 'High',
      skills: ['Communication', 'Leadership', 'Content Creation', 'Audience Understanding'],
      relatedGames: ['creator-studio', 'freelancer-life'],
      growth: '+20% by 2030'
    }
  ];

  /* ──────────────────────────────────────────────
   * COURSES — 18 course objects
   * ────────────────────────────────────────────── */
  const courses = [
    // Design
    {
      id: 'google-ux',
      title: 'Google UX Design Professional Certificate',
      provider: 'Google',
      providerEmoji: '🔵',
      rating: 4.8,
      level: 'Beginner',
      duration: '6 months',
      price: 'Free',
      url: '#',
      skills: ['UI/UX', 'Design Thinking', 'Prototyping'],
      category: 'design'
    },
    {
      id: 'figma-masterclass',
      title: 'Figma UI/UX Design Masterclass',
      provider: 'Udemy',
      providerEmoji: '🟣',
      rating: 4.7,
      level: 'Beginner',
      duration: '24 hours',
      price: '$14.99',
      url: '#',
      skills: ['UI/UX', 'Visual Communication', 'Prototyping'],
      category: 'design'
    },
    {
      id: 'graphic-design-specialization',
      title: 'Graphic Design Specialization',
      provider: 'CalArts',
      providerEmoji: '🎓',
      rating: 4.6,
      level: 'Beginner',
      duration: '4 months',
      price: 'Free',
      url: '#',
      skills: ['Creativity', 'Visual Communication', 'Branding'],
      category: 'design'
    },

    // Coding
    {
      id: 'cs50',
      title: 'CS50: Introduction to Computer Science',
      provider: 'Harvard',
      providerEmoji: '🏛️',
      rating: 4.9,
      level: 'Beginner',
      duration: '12 weeks',
      price: 'Free',
      url: '#',
      skills: ['Programming Aptitude', 'Logical Thinking', 'Problem Solving'],
      category: 'coding'
    },
    {
      id: 'meta-frontend',
      title: 'Meta Front-End Developer Professional Certificate',
      provider: 'Meta',
      providerEmoji: '🔷',
      rating: 4.7,
      level: 'Beginner',
      duration: '7 months',
      price: 'Free',
      url: '#',
      skills: ['Programming Aptitude', 'UI/UX', 'Problem Solving'],
      category: 'coding'
    },
    {
      id: 'python-everybody',
      title: 'Python for Everybody Specialization',
      provider: 'University of Michigan',
      providerEmoji: '🟡',
      rating: 4.8,
      level: 'Beginner',
      duration: '8 months',
      price: 'Free',
      url: '#',
      skills: ['Programming Aptitude', 'Logical Thinking', 'Sequential Reasoning'],
      category: 'coding'
    },

    // Data
    {
      id: 'google-data-analytics',
      title: 'Google Data Analytics Professional Certificate',
      provider: 'Google',
      providerEmoji: '🔵',
      rating: 4.8,
      level: 'Beginner',
      duration: '6 months',
      price: 'Free',
      url: '#',
      skills: ['Analytical Thinking', 'Pattern Recognition', 'Problem Solving'],
      category: 'data'
    },
    {
      id: 'ibm-data-science',
      title: 'IBM Data Science Professional Certificate',
      provider: 'IBM',
      providerEmoji: '🔹',
      rating: 4.6,
      level: 'Beginner',
      duration: '5 months',
      price: 'Free',
      url: '#',
      skills: ['Analytical Thinking', 'Pattern Recognition', 'Programming Aptitude'],
      category: 'data'
    },
    {
      id: 'ml-stanford',
      title: 'Machine Learning Specialization',
      provider: 'Stanford',
      providerEmoji: '🏛️',
      rating: 4.9,
      level: 'Intermediate',
      duration: '3 months',
      price: 'Free',
      url: '#',
      skills: ['Pattern Recognition', 'Logical Thinking', 'Innovation'],
      category: 'data'
    },

    // Marketing
    {
      id: 'google-digital-marketing',
      title: 'Google Digital Marketing & E-commerce Certificate',
      provider: 'Google',
      providerEmoji: '🔵',
      rating: 4.8,
      level: 'Beginner',
      duration: '6 months',
      price: 'Free',
      url: '#',
      skills: ['Marketing', 'Campaign Strategy', 'Consumer Psychology'],
      category: 'marketing'
    },
    {
      id: 'meta-marketing',
      title: 'Meta Social Media Marketing Professional Certificate',
      provider: 'Meta',
      providerEmoji: '🔷',
      rating: 4.7,
      level: 'Beginner',
      duration: '5 months',
      price: 'Free',
      url: '#',
      skills: ['Marketing', 'Audience Understanding', 'Advertising'],
      category: 'marketing'
    },
    {
      id: 'hubspot-content',
      title: 'HubSpot Content Marketing Certification',
      provider: 'HubSpot',
      providerEmoji: '🟠',
      rating: 4.5,
      level: 'Beginner',
      duration: '6 hours',
      price: 'Free',
      url: '#',
      skills: ['Content Creation', 'Marketing', 'Storytelling'],
      category: 'marketing'
    },

    // Business
    {
      id: 'wharton-business',
      title: 'Business Foundations Specialization',
      provider: 'Wharton',
      providerEmoji: '🏛️',
      rating: 4.7,
      level: 'Beginner',
      duration: '4 months',
      price: 'Free',
      url: '#',
      skills: ['Business Mindset', 'Financial Literacy', 'Strategic Thinking'],
      category: 'business'
    },
    {
      id: 'google-pm',
      title: 'Google Project Management Professional Certificate',
      provider: 'Google',
      providerEmoji: '🔵',
      rating: 4.8,
      level: 'Beginner',
      duration: '6 months',
      price: 'Free',
      url: '#',
      skills: ['Leadership', 'Strategic Thinking', 'Project Handling'],
      category: 'business'
    },
    {
      id: 'entrepreneurship-wharton',
      title: 'Entrepreneurship Specialization',
      provider: 'Wharton',
      providerEmoji: '🏛️',
      rating: 4.6,
      level: 'Intermediate',
      duration: '4 months',
      price: 'Free',
      url: '#',
      skills: ['Entrepreneurship', 'Financial Literacy', 'Risk Taking'],
      category: 'business'
    },

    // Content
    {
      id: 'youtube-creator',
      title: 'YouTube Creator Academy',
      provider: 'YouTube',
      providerEmoji: '▶️',
      rating: 4.5,
      level: 'Beginner',
      duration: '4 weeks',
      price: 'Free',
      url: '#',
      skills: ['Content Creation', 'Storytelling', 'Audience Understanding'],
      category: 'content'
    },
    {
      id: 'copywriting-masterclass',
      title: 'The Complete Copywriting Masterclass',
      provider: 'Skillshare',
      providerEmoji: '🟢',
      rating: 4.6,
      level: 'Beginner',
      duration: '8 hours',
      price: '$13.99/mo',
      url: '#',
      skills: ['Storytelling', 'Persuasion', 'Content Creation'],
      category: 'content'
    },
    {
      id: 'cybersecurity-google',
      title: 'Google Cybersecurity Professional Certificate',
      provider: 'Google',
      providerEmoji: '🔵',
      rating: 4.8,
      level: 'Beginner',
      duration: '6 months',
      price: 'Free',
      url: '#',
      skills: ['Investigation', 'Analytical Thinking', 'Risk Taking'],
      category: 'coding'
    }
  ];

  /* ──────────────────────────────────────────────
   * OPPORTUNITIES — 14 opportunity objects
   * ────────────────────────────────────────────── */
  const opportunities = [
    {
      id: 'opp-1',
      title: 'UX Design Intern',
      company: 'Innovatech',
      companyEmoji: '🏢',
      type: 'internship',
      location: 'Remote',
      salary: '$800/month',
      skills: ['UI/UX', 'Design Thinking'],
      posted: '2 days ago'
    },
    {
      id: 'opp-2',
      title: 'Junior Frontend Developer',
      company: 'CodeCraft Studios',
      companyEmoji: '💻',
      type: 'job',
      location: 'Remote',
      salary: '$65,000/year',
      skills: ['Programming Aptitude', 'Problem Solving'],
      posted: '1 day ago'
    },
    {
      id: 'opp-3',
      title: 'Social Media Content Freelancer',
      company: 'BuzzHive Agency',
      companyEmoji: '🐝',
      type: 'freelance',
      location: 'Remote',
      salary: '$35/hour',
      skills: ['Content Creation', 'Marketing'],
      posted: '3 days ago'
    },
    {
      id: 'opp-4',
      title: 'Data Analytics Intern',
      company: 'DataStream Inc.',
      companyEmoji: '📊',
      type: 'internship',
      location: 'Hybrid — New York',
      salary: '$1,200/month',
      skills: ['Analytical Thinking', 'Pattern Recognition'],
      posted: '5 days ago'
    },
    {
      id: 'opp-5',
      title: 'Brand Strategist',
      company: 'NovaBrand Co.',
      companyEmoji: '🏷️',
      type: 'job',
      location: 'On-site — San Francisco',
      salary: '$75,000/year',
      skills: ['Branding', 'Consumer Psychology'],
      posted: '1 week ago'
    },
    {
      id: 'opp-6',
      title: 'Freelance Logo Designer',
      company: 'Various Clients',
      companyEmoji: '🎨',
      type: 'freelance',
      location: 'Remote',
      salary: '$50/hour',
      skills: ['Creativity', 'Visual Communication'],
      posted: '4 days ago'
    },
    {
      id: 'opp-7',
      title: 'Cybersecurity Analyst Intern',
      company: 'ShieldTech',
      companyEmoji: '🔒',
      type: 'internship',
      location: 'Remote',
      salary: '$1,500/month',
      skills: ['Investigation', 'Analytical Thinking'],
      posted: '2 days ago'
    },
    {
      id: 'opp-8',
      title: 'Digital Marketing Manager',
      company: 'GrowthPulse',
      companyEmoji: '📈',
      type: 'job',
      location: 'Remote',
      salary: '$85,000/year',
      skills: ['Campaign Strategy', 'Marketing'],
      posted: '6 days ago'
    },
    {
      id: 'opp-9',
      title: 'Freelance Copywriter',
      company: 'WordSmith Collective',
      companyEmoji: '✍️',
      type: 'freelance',
      location: 'Remote',
      salary: '$40/hour',
      skills: ['Storytelling', 'Persuasion'],
      posted: '3 days ago'
    },
    {
      id: 'opp-10',
      title: 'AI Research Intern',
      company: 'NeuralPath Labs',
      companyEmoji: '🤖',
      type: 'internship',
      location: 'On-site — Boston',
      salary: '$2,000/month',
      skills: ['Pattern Recognition', 'Innovation'],
      posted: '1 day ago'
    },
    {
      id: 'opp-11',
      title: 'Product Manager',
      company: 'LaunchPad Ventures',
      companyEmoji: '🚀',
      type: 'job',
      location: 'Hybrid — Austin',
      salary: '$110,000/year',
      skills: ['Strategic Thinking', 'Leadership'],
      posted: '4 days ago'
    },
    {
      id: 'opp-12',
      title: 'Freelance Video Editor',
      company: 'PixelMotion Studio',
      companyEmoji: '🎞️',
      type: 'freelance',
      location: 'Remote',
      salary: '$45/hour',
      skills: ['Creativity', 'Storytelling'],
      posted: '2 days ago'
    },
    {
      id: 'opp-13',
      title: 'Cloud Engineer',
      company: 'SkyScale Technologies',
      companyEmoji: '☁️',
      type: 'job',
      location: 'Remote',
      salary: '$120,000/year',
      skills: ['Logical Thinking', 'Problem Solving'],
      posted: '3 days ago'
    },
    {
      id: 'opp-14',
      title: 'SEO & Content Marketing Intern',
      company: 'RankRise Agency',
      companyEmoji: '🔎',
      type: 'internship',
      location: 'Remote',
      salary: '$600/month',
      skills: ['Marketing', 'Content Creation'],
      posted: '5 days ago'
    }
  ];

  /* ──────────────────────────────────────────────
   * BADGES — 10 badge objects
   * ────────────────────────────────────────────── */
  const badges = [
    // Per-game badges (playable games × 2)
    {
      id: 'problem-solver',
      name: 'Problem Solver',
      icon: '🧩',
      description: 'Completed the Horror Escape Mansion',
      game: 'mansion'
    },
    {
      id: 'fearless-leader',
      name: 'Fearless Leader',
      icon: '🦁',
      description: 'Made all bold choices in the Mansion',
      game: 'mansion'
    },
    {
      id: 'master-detective',
      name: 'Master Detective',
      icon: '🕵️',
      description: 'Solved the Detective Mystery',
      game: 'detective'
    },
    {
      id: 'eagle-eye',
      name: 'Eagle Eye',
      icon: '🦅',
      description: 'Found every hidden clue in the Mystery',
      game: 'detective'
    },
    {
      id: 'startup-mogul',
      name: 'Startup Mogul',
      icon: '💰',
      description: 'Completed the Startup Simulator',
      game: 'startup'
    },
    {
      id: 'pitch-perfect',
      name: 'Pitch Perfect',
      icon: '🎯',
      description: 'Aced the investor pitch in Startup Simulator',
      game: 'startup'
    },
    {
      id: 'code-ninja',
      name: 'Code Ninja',
      icon: '🥷',
      description: 'Completed the Code Arena',
      game: 'code-arena'
    },
    {
      id: 'bug-slayer',
      name: 'Bug Slayer',
      icon: '🐛',
      description: 'Fixed every bug in the Code Arena',
      game: 'code-arena'
    },

    // General badges
    {
      id: 'first-step',
      name: 'First Step',
      icon: '👣',
      description: 'Completed your first game',
      game: null
    },
    {
      id: 'skill-explorer',
      name: 'Skill Explorer',
      icon: '🧭',
      description: 'Played 3 or more different games',
      game: null
    }
  ];

  /* ──────────────────────────────────────────────
   * GAME CATEGORIES — filter chips
   * ────────────────────────────────────────────── */
  const gameCategories = ['All Games', 'Horror', 'Mystery', 'Business', 'Tech', 'Creative'];

  /* ──────────────────────────────────────────────
   * CAREER WORLDS — 4 world objects
   * ────────────────────────────────────────────── */
  const careerWorlds = [
    {
      id: 'tech',
      name: 'Tech World',
      emoji: '🖥️',
      color: '#06b6d4',
      gradient: 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(139,92,246,0.1))',
      description: 'Software, AI, cybersecurity, cloud, and more',
      careers: ['software-dev', 'data-scientist', 'cybersecurity-analyst', 'ai-ml-engineer', 'cloud-architect', 'devops-engineer']
    },
    {
      id: 'creator',
      name: 'Creator World',
      emoji: '🎨',
      color: '#ec4899',
      gradient: 'linear-gradient(135deg, rgba(236,72,153,0.2), rgba(168,85,247,0.1))',
      description: 'Design, content, video, and creative expression',
      careers: ['uiux-designer', 'graphic-designer', 'content-creator', 'video-editor', 'social-media-manager', 'technical-writer']
    },
    {
      id: 'business',
      name: 'Business World',
      emoji: '💼',
      color: '#22c55e',
      gradient: 'linear-gradient(135deg, rgba(34,197,94,0.2), rgba(249,115,22,0.1))',
      description: 'Strategy, marketing, leadership, and entrepreneurship',
      careers: ['product-manager', 'digital-marketer', 'business-analyst', 'management-consultant', 'brand-strategist', 'startup-founder']
    },
    {
      id: 'freelancer',
      name: 'Freelancer World',
      emoji: '🌍',
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.1))',
      description: 'Independence, flexibility, and global opportunity',
      careers: ['freelance-developer', 'freelance-designer', 'copywriter', 'virtual-assistant', 'seo-specialist', 'online-tutor']
    }
  ];

  /* ──────────────────────────────────────────────
   * EXPORT — attach to window.SV.data
   * ────────────────────────────────────────────── */
  window.SV = window.SV || {};
  window.SV.data = {
    games: games,
    careers: careers,
    courses: courses,
    opportunities: opportunities,
    badges: badges,
    gameCategories: gameCategories,
    careerWorlds: careerWorlds
  };
})();
