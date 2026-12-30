/**
 * SINGLE SOURCE OF TRUTH: aryanmishal.com Living Dossier
 * ---------------------------------------------------------------------------
 * Every section on the portfolio website is rendered dynamically from this
 * file via GET /api/dossier. Replace the placeholder copy below with your real
 * details when ready. No HTML or CSS edits required.
 *
 * Schema Overview:
 * - meta:         Site-level labels, version tag, and preview flags
 * - profile:      Identity, hero statement, bio, snapshot facts, socials
 * - experience:   Career timeline entries (expandable highlights & metrics)
 * - education:    Academic degrees, honors, thesis, and coursework
 * - projects:     Selected work with full case-study drawer payloads
 * - achievements: Awards, certifications, publications, and milestones
 * - capabilities: Skill domains with proficiency depth ('core' | 'proficient' | 'exploring')
 * - highlights:   Flexible module for anything else (speaking, OSS, interests, etc.)
 */

const portfolioData = {
  meta: {
    version: '2.0',
    dossierCode: 'Personal Dossier',
    designModeLabel: 'Design Preview · Content Ready',
    lastUpdated: '2026-12'
  },

  profile: {
    name: 'Aryan Mishal',
    monogram: 'AM',
    role: 'Role Title · Discipline Placeholder',
    domain: 'aryanmishal.com',
    location: 'Goa, India',
    timezone: 'IST · UTC+5:30',
    email: 'hello@aryanmishal.com',
    availability: 'Open to opportunities & collaborations',
    availabilityActive: true,
    headline: 'A living dossier for everything I build, learn, and lead.',
    tagline:
      'Minimalist, interactive resume alternative designed as a single shareable link. Structured to showcase career trajectory, academic depth, selected systems, and notable milestones.',
    about: [
      'This opening statement is reserved for your concise narrative: who you are, what drives your work, and the problems you care most about solving.',
      'Use a second short paragraph to highlight your working philosophy, cross-disciplinary strengths, or the direction you are heading next.'
    ],
    pillars: [
      {
        index: '01',
        title: 'Engineering & Craft',
        description: 'Placeholder pillar summarizing how you approach technical quality, systems thinking, or execution.'
      },
      {
        index: '02',
        title: 'Research & Learning',
        description: 'Placeholder pillar highlighting curiosity, academic foundations, or emerging fields you explore.'
      },
      {
        index: '03',
        title: 'Impact & Leadership',
        description: 'Placeholder pillar capturing collaboration, ownership, mentoring, or community contributions.'
      }
    ],
    snapshot: [
      { label: 'Focus', value: 'To Be Defined' },
      { label: 'Based In', value: 'Goa, India' },
      { label: 'Languages', value: 'English · More TBD' },
      { label: 'Status', value: 'Design System Live' }
    ],
    socials: [
      { label: 'GitHub', handle: '@username', url: 'https://github.com/your-username' },
      { label: 'LinkedIn', handle: '/in/handle', url: 'https://linkedin.com/in/your-handle' },
      { label: 'X / Twitter', handle: '@handle', url: 'https://x.com/your-handle' },
      { label: 'Email', handle: 'hello@aryanmishal.com', url: 'mailto:hello@aryanmishal.com' }
    ]
  },

  experience: [
    {
      id: 'exp-1',
      period: '2025 - Present',
      duration: 'Current Slot',
      role: 'Current / Most Recent Role',
      organization: 'Organization Name',
      location: 'Location / Remote',
      type: 'Full-Time',
      summary:
        'Concise two-line executive overview of your scope, mission, and the primary systems or initiatives you own in this role.',
      highlights: [
        'Quantified achievement placeholder, e.g. improved a core metric by X% or delivered a flagship launch on schedule.',
        'Cross-functional leadership placeholder, e.g. partnered across design, product, and engineering teams.',
        'Architecture or process placeholder, e.g. introduced scalable tooling, automation, or quality standards.'
      ],
      metrics: [
        { value: '00%', label: 'Impact Metric' },
        { value: '00+', label: 'Scale Metric' }
      ],
      tags: ['Domain A', 'Technology', 'Leadership']
    },
    {
      id: 'exp-2',
      period: '2023 - 2025',
      duration: '2 yrs',
      role: 'Previous Role Title',
      organization: 'Previous Organization',
      location: 'City, Country',
      type: 'Full-Time',
      summary:
        'Short description of what you built, improved, or led during this chapter of your career.',
      highlights: [
        'Key deliverable or product milestone placeholder.',
        'Technical depth, optimization, or user-outcome placeholder.',
        'Collaboration or ownership highlight placeholder.'
      ],
      metrics: [
        { value: '0.0×', label: 'Efficiency' },
        { value: '00k', label: 'Reach Slot' }
      ],
      tags: ['Systems', 'Product', 'Execution']
    },
    {
      id: 'exp-3',
      period: '2022 - 2023',
      duration: '1 yr',
      role: 'Internship / Early Career Role',
      organization: 'Organization Name',
      location: 'Hybrid',
      type: 'Internship',
      summary:
        'Foundational experience slot, ideal for internships, research assistantships, or early freelance engagements.',
      highlights: [
        'Core contribution placeholder showcasing fast ramp-up and measurable output.',
        'Foundational toolset or methodology learned and applied in production.'
      ],
      metrics: [],
      tags: ['Foundation', 'Research', 'Delivery']
    }
  ],

  education: [
    {
      id: 'edu-1',
      period: 'YYYY - YYYY',
      degree: 'Primary Degree Title',
      field: 'Major / Specialization Placeholder',
      institution: 'University or Institute Name',
      location: 'City, Country',
      score: 'GPA / Honors Slot',
      thesis: 'Reserved for thesis title, capstone project, or academic concentration summary.',
      coursework: ['Core Subject 01', 'Core Subject 02', 'Core Subject 03', 'Core Subject 04'],
      honors: ['Academic Distinction Slot', 'Club / Society Leadership Slot']
    },
    {
      id: 'edu-2',
      period: 'YYYY - YYYY',
      degree: 'Secondary / Prior Qualification',
      field: 'Track or Stream Placeholder',
      institution: 'School or College Name',
      location: 'City, Country',
      score: 'Grade / Percentile Slot',
      thesis: 'Optional slot for standout academic focus, olympiads, or foundational achievements.',
      coursework: ['Focus Area 01', 'Focus Area 02', 'Focus Area 03'],
      honors: ['Merit Award Slot']
    }
  ],

  projects: [
    {
      id: 'proj-01',
      code: 'Project 01',
      title: 'Flagship Case Study Slot',
      category: 'Systems',
      year: '2026',
      status: 'Placeholder',
      summary:
        'Primary showcase slot for your signature project, product, or architecture. Opens into a full interactive case study drawer.',
      problem:
        'Outline the core problem, user pain point, or technical constraint that motivated this work.',
      approach:
        'Summarize your key design decisions, architecture, trade-offs, and implementation strategy.',
      outcomes: [
        'Primary measurable outcome or adoption metric slot.',
        'Secondary qualitative, performance, or engineering highlight slot.',
        'Future roadmap or lesson learned slot.'
      ],
      metrics: [
        { value: '00ms', label: 'Latency Slot' },
        { value: '00k', label: 'Users Slot' },
        { value: '99.9%', label: 'Reliability Slot' }
      ],
      tech: ['Architecture', 'Frontend', 'Backend', 'Data'],
      liveUrl: '#',
      repoUrl: '#'
    },
    {
      id: 'proj-02',
      code: 'Project 02',
      title: 'Backend / Platform Slot',
      category: 'Backend',
      year: '2026',
      status: 'Placeholder',
      summary:
        'Dedicated card for an API platform, automation engine, developer tool, or distributed workflow.',
      problem:
        'Describe the bottleneck, manual workflow, or scalability gap this service addressed.',
      approach:
        'Explain the service boundaries, data model, validation layer, and reliability mechanisms.',
      outcomes: [
        'Throughput, uptime, or cost-reduction metric slot.',
        'Developer experience or maintainability outcome slot.'
      ],
      metrics: [
        { value: '00×', label: 'Speedup Slot' },
        { value: '00%', label: 'Time Saved' }
      ],
      tech: ['Node.js', 'APIs', 'Database', 'Cloud'],
      liveUrl: '#',
      repoUrl: '#'
    },
    {
      id: 'proj-03',
      code: 'Project 03',
      title: 'Interactive Interface Slot',
      category: 'Design',
      year: '2025',
      status: 'Placeholder',
      summary:
        'Showcase space for a design system, interactive web experience, mobile interface, or visualization.',
      problem:
        'Describe the usability challenge or creative ambition behind the interface.',
      approach:
        'Detail interaction choreography, accessibility standards, and component architecture.',
      outcomes: [
        'Usability, engagement, or design-system adoption metric slot.',
        'Performance and responsiveness benchmark slot.'
      ],
      metrics: [
        { value: '100', label: 'Lighthouse Slot' },
        { value: '60fps', label: 'Motion Target' }
      ],
      tech: ['UI Systems', 'Motion', 'Accessibility', 'Web'],
      liveUrl: '#',
      repoUrl: '#'
    },
    {
      id: 'proj-04',
      code: 'Project 04',
      title: 'Research / Experiment Slot',
      category: 'Research',
      year: '2025',
      status: 'Placeholder',
      summary:
        'Open slot for an AI experiment, academic publication companion, open-source package, or hackathon build.',
      problem:
        'State the hypothesis, research question, or exploratory challenge you set out to investigate.',
      approach:
        'Document the methodology, dataset or prototype setup, and evaluation criteria.',
      outcomes: [
        'Key finding, benchmark result, or recognition slot.',
        'Repository, demo, or publication citation slot.'
      ],
      metrics: [
        { value: '0.00', label: 'Score Slot' },
        { value: 'Open', label: 'License Slot' }
      ],
      tech: ['Prototype', 'Analysis', 'Open Source'],
      liveUrl: '#',
      repoUrl: '#'
    }
  ],

  achievements: [
    {
      id: 'ach-1',
      year: '2026',
      category: 'Awards',
      title: 'Major Award / Recognition Title',
      issuer: 'Issuing Organization or Event',
      detail: 'One-line context explaining the achievement, selectivity, or significance.'
    },
    {
      id: 'ach-2',
      year: '2025',
      category: 'Certifications',
      title: 'Credential / Certification Name',
      issuer: 'Certifying Body',
      detail: 'Credential ID, specialization focus, or completion distinction placeholder.'
    },
    {
      id: 'ach-3',
      year: '2025',
      category: 'Milestones',
      title: 'Publication, Talk, or Hackathon Finalist',
      issuer: 'Conference / Journal / Platform',
      detail: 'Brief summary of your contribution, ranking, or audience reach.'
    },
    {
      id: 'ach-4',
      year: '2024',
      category: 'Leadership',
      title: 'Community, Club, or Open-Source Role',
      issuer: 'Organization or Collective',
      detail: 'Summary of members led, initiatives shipped, or impact created.'
    },
    {
      id: 'ach-5',
      year: '2024',
      category: 'Awards',
      title: 'Academic or Competitive Distinction',
      issuer: 'Institution / Competition',
      detail: 'Rank, fellowship, scholarship, or honors placement slot.'
    }
  ],

  capabilities: [
    {
      id: 'cap-engineering',
      domain: 'Engineering',
      description: 'Core languages, frameworks, and architectural disciplines.',
      items: [
        { name: 'Skill Slot 01', level: 'core' },
        { name: 'Skill Slot 02', level: 'core' },
        { name: 'Skill Slot 03', level: 'proficient' },
        { name: 'Skill Slot 04', level: 'proficient' },
        { name: 'Skill Slot 05', level: 'exploring' }
      ]
    },
    {
      id: 'cap-systems',
      domain: 'Systems & Data',
      description: 'Infrastructure, storage, APIs, and cloud platforms.',
      items: [
        { name: 'Platform Slot 01', level: 'core' },
        { name: 'Platform Slot 02', level: 'proficient' },
        { name: 'Database Slot 01', level: 'core' },
        { name: 'Database Slot 02', level: 'proficient' },
        { name: 'DevOps Slot 01', level: 'exploring' }
      ]
    },
    {
      id: 'cap-design',
      domain: 'Product & Design',
      description: 'Design thinking, prototyping, communication, and execution.',
      items: [
        { name: 'Design Slot 01', level: 'proficient' },
        { name: 'Design Slot 02', level: 'proficient' },
        { name: 'Strategy Slot 01', level: 'core' },
        { name: 'Tooling Slot 01', level: 'proficient' }
      ]
    },
    {
      id: 'cap-leadership',
      domain: 'Leadership & Craft',
      description: 'Human skills, collaboration habits, and cross-functional strengths.',
      items: [
        { name: 'Strength Slot 01', level: 'core' },
        { name: 'Strength Slot 02', level: 'core' },
        { name: 'Strength Slot 03', level: 'proficient' },
        { name: 'Strength Slot 04', level: 'proficient' }
      ]
    }
  ],

  highlights: [
    {
      id: 'hl-1',
      tag: 'Writing / Notes',
      title: 'Essays, Ideas & Case Notes',
      description:
        'Flexible module for articles, technical write-ups, newsletters, or public notes you want recruiters and peers to explore.'
    },
    {
      id: 'hl-2',
      tag: 'Open Source',
      title: 'Packages, Tools & Contributions',
      description:
        'Showcase repositories, templates, datasets, or community tools you maintain or contribute to.'
    },
    {
      id: 'hl-3',
      tag: 'Speaking & Media',
      title: 'Talks, Panels & Interviews',
      description:
        'Highlight workshops, podcasts, guest lectures, or featured mentions with links when ready.'
    },
    {
      id: 'hl-4',
      tag: 'Beyond Work',
      title: 'Interests, Sports & Volunteering',
      description:
        'Add personal dimension: creative pursuits, causes, athletics, books, or anything else that completes your story.'
    }
  ]
};

module.exports = portfolioData;
