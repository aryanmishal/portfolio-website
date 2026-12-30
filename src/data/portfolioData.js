const portfolioData = {
  profile: {
    name: 'Aryan Mishal',
    role: 'Software Developer & Builder',
    domain: 'aryanmishal.com',
    location: 'Goa, India',
    availability: 'Open to interesting projects & collaborations',
    tagline:
      'Building clean, reliable web applications—from responsive interfaces to scalable backend APIs.',
    about: [
      'Replace this paragraph with a short introduction about yourself, what you enjoy building, and the kinds of problems you like solving.',
      'This site runs on a full-stack Node.js and Express backend with a modular frontend, ready to expand with a database, blog, or custom apps.'
    ],
    stats: [
      { label: 'Focus', value: 'Full-Stack Web' },
      { label: 'Stack', value: 'Node.js & Modern JS' },
      { label: 'Status', value: 'Live Framework' }
    ],
    skills: {
      Frontend: ['HTML5 & CSS3', 'JavaScript (ES6+)', 'React / Next.js', 'Responsive UI'],
      Backend: ['Node.js', 'Express.js', 'REST APIs', 'Authentication'],
      'Data & Tools': ['MySQL', 'PostgreSQL / Supabase', 'Git & GitHub', 'Hostinger Deployment']
    },
    socials: [
      { label: 'GitHub', url: 'https://github.com/your-username' },
      { label: 'LinkedIn', url: 'https://linkedin.com/in/your-handle' },
      { label: 'X / Twitter', url: 'https://x.com/your-handle' },
      { label: 'Email', url: 'mailto:hello@aryanmishal.com' }
    ]
  },
  projects: [
    {
      id: 'proj-1',
      title: 'Project Alpha (Placeholder)',
      category: 'Full-Stack',
      year: '2026',
      summary:
        'A full-stack web application showcasing authentication, RESTful API endpoints, and a responsive dashboard.',
      tech: ['Node.js', 'Express', 'MySQL', 'JavaScript'],
      liveUrl: '#',
      repoUrl: '#'
    },
    {
      id: 'proj-2',
      title: 'API Service Starter (Placeholder)',
      category: 'Backend',
      year: '2026',
      summary:
        'Modular backend service with request validation, structured error handling, and database-ready data models.',
      tech: ['Node.js', 'Express', 'REST API'],
      liveUrl: '#',
      repoUrl: '#'
    },
    {
      id: 'proj-3',
      title: 'Interactive UI Kit (Placeholder)',
      category: 'Frontend',
      year: '2025',
      summary:
        'Lightweight, accessible component library built with modern CSS custom properties and zero heavy dependencies.',
      tech: ['HTML5', 'CSS3', 'Vanilla JS'],
      liveUrl: '#',
      repoUrl: '#'
    },
    {
      id: 'proj-4',
      title: 'Personal Notes & Docs App (Placeholder)',
      category: 'Full-Stack',
      year: '2025',
      summary:
        'Fast markdown-friendly workspace with instant search, tagging, and cross-device sync.',
      tech: ['Node.js', 'Express', 'SQLite / MySQL'],
      liveUrl: '#',
      repoUrl: '#'
    }
  ]
};

module.exports = portfolioData;
