export const OFFERINGS = [
  {
    num: '01',
    name: 'Campus Training',
    studentsGet:
      '240 hours of branch-specific technical training, 60% hands-on labs, and structured interview preparation.',
    collegeGets:
      'Higher placement readiness, weekly cohort visibility for placement cells, and stronger recruiter conversion.',
  },
  {
    num: '02',
    name: 'Corporate Training',
    studentsGet:
      'Applied upskilling across AI, cloud, data, and software engineering built around live project delivery.',
    collegeGets:
      'Direct alignment between emerging enterprise engineering standards and campus curricula.',
  },
  {
    num: '03',
    name: 'Admissions, Placements & Institutional Transformation',
    studentsGet:
      'Guided pathways from enrolment through company-specific hiring drives and offer conversion.',
    collegeGets:
      'Stronger admissions performance, industry engagement, and measurable institutional outcomes.',
  },
  {
    num: '04',
    name: 'EdTech Platforms',
    studentsGet:
      'One connected journey across digital coursework, skill diagnostics, AI spoken fluency, and mock interviews.',
    collegeGets:
      'Five integrated GrayMatter Technologies platforms unifying ERP, LMS, employability, and placements.',
  },
];

export const PROOF_OUTCOMES = [
  {
    figure: '100K+',
    label: 'Students',
    context: 'Students trained and assessed across engineering and degree campuses.',
  },
  {
    figure: '400+',
    label: 'Hiring companies',
    context: 'Hiring companies covered across structured campus placement drives.',
  },
  {
    figure: '60+',
    label: 'College partners',
    context: 'Partner colleges and training-and-placement networks across India.',
  },
  {
    figure: '200+',
    label: 'Subject-matter experts',
    context: 'Subject-matter experts delivering branch-specific, practice-first instruction.',
  },
];

export const PLATFORMS = [
  {
    id: 'campusezee',
    name: 'CampusEZee',
    category: 'Education ERP',
    summary: 'Unified institutional operations from admissions to alumni.',
    forWho: 'Principals, registrars, and administration teams',
    problem:
      'Fragmented spreadsheets and disconnected department tools slow down admissions, examinations, and campus services.',
    capabilities: [
      'Admissions, fee workflows, and academic records in one system',
      'Examinations, student services, and placement cell tracking',
      'Library, hostel, and transport administration',
    ],
    image: '/images/edtech-platform.jpg',
    preview: '/images/previews/campusezee.png',
    href: 'https://40-192-122-25.sslip.io/',
  },
  {
    id: 'edvanta',
    name: 'Edvanta',
    category: 'Learning Management System',
    summary: 'Structured digital learning, assessments, and progress tracking.',
    forWho: 'Faculty, academic deans, and student cohorts',
    problem:
      'Course delivery without continuous assessment visibility leaves faculty blind to falling comprehension until exams.',
    capabilities: [
      'Course management and structured academic content delivery',
      'Continuous learner progress and attendance tracking',
      'Integrated digital assessments and learning administration',
    ],
    image: '/images/campus-collab.jpg',
    href: null,
  },
  {
    id: 'competenzee',
    name: 'CompetenZee',
    category: 'Skills Intelligence & Employability',
    summary: 'Skill diagnostics, competency-gap mapping, and readiness scores.',
    forWho: 'Training & placement officers and department heads',
    problem:
      'Colleges discover skill gaps too late—after recruiters reject students in first-round technical assessments.',
    capabilities: [
      'Diagnostic skill assessments benchmarked to industry roles',
      'Individual and cohort competency-gap identification',
      'Live weekly job-readiness tracking before drive day',
    ],
    image: '/images/edtech-platform.jpg',
    preview: '/images/previews/competenzee.png',
    href: 'https://www.competenzee.com/',
  },
  {
    id: 'fluenzee',
    name: 'FluenZee',
    category: 'Communication Intelligence',
    summary: 'AI-powered spoken communication practice and fluency scoring.',
    forWho: 'Students preparing for HR rounds and client-facing roles',
    problem:
      'Technically capable graduates miss offers when spoken clarity, confidence, and structured expression fall short.',
    capabilities: [
      'AI-powered spoken communication drills and simulations',
      'Automated feedback on fluency, clarity, and articulation',
      'Structured confidence building ahead of group discussions',
    ],
    image: '/images/placement-mentorship.jpg',
    href: 'https://fluenzee.co.in/',
  },
  {
    id: 'placeeazee',
    name: 'PlaceeaZee',
    category: 'Career & Placement Technology',
    summary: 'Resume intelligence, AI mock interviews, and drive preparation.',
    forWho: 'Final-year cohorts and placement cell coordinators',
    problem:
      'Generic mock interviews fail to match the specific assessment patterns of product and enterprise recruiters.',
    capabilities: [
      'Automated resume intelligence and role alignment',
      'AI interview simulations and group discussion practice',
      'Structured company-specific placement preparation',
    ],
    image: '/images/architecture-campus.jpg',
    preview: '/images/previews/placeeazee.png',
    href: 'https://www.placeeazee.com/',
  },
];

export const METHOD_PHASES = [
  {
    stage: '01',
    name: 'Employability Reset',
    hours: 50,
    outcome: 'Aptitude, reasoning, communication, and core programming.',
  },
  {
    stage: '02',
    name: 'Technical Depth',
    hours: 60,
    outcome: 'Branch-specific technical fundamentals across 9 engineering tracks.',
  },
  {
    stage: '03',
    name: 'Specialisation',
    hours: 80,
    outcome: 'Career-focused tracks, industry simulators, and practical builds.',
  },
  {
    stage: '04',
    name: 'Interview Mastery',
    hours: 30,
    outcome: 'Technical interviews, HR rounds, group discussions, and resumes.',
  },
  {
    stage: '05',
    name: 'Offer Conversion',
    hours: 20,
    outcome: 'Capstone showcase and live placement-drive support.',
  },
];

export const SYLLABUS_TRACKS = [
  {
    id: 'product',
    label: 'Product-Based Track',
    purpose: 'Prepare students for product-company software engineering and platform roles.',
    stack: 'React · Node · Java · Spring · Python · SQL · AWS · Docker · Git · TensorFlow · LangChain',
    recruiters: 'Intel · Qualcomm · Texas Instruments · NXP · Adobe · Zoho · Freshworks · NVIDIA',
    modules: [
      {
        name: 'DSA & Competitive Coding',
        hours: 55,
        after: 'Solve medium-to-hard algorithmic problems under timed coding-round constraints.',
        topics: 'Complexity, arrays, strings, recursion, dynamic programming, trees, graphs, heaps, and tries.',
      },
      {
        name: 'System Design',
        hours: 35,
        after: 'Design scalable services with clear trade-offs across caching, queues, and storage.',
        topics: 'Scalability, load balancing, caching, queues, databases, HLD, and LLD.',
      },
      {
        name: 'Advanced Full-Stack',
        hours: 50,
        after: 'Ship authenticated, tested web applications using modern frontend and API stacks.',
        topics: 'React, Node, REST, GraphQL, authentication, testing, and deployment.',
      },
      {
        name: 'Cloud & DevOps',
        hours: 30,
        after: 'Containerise services and automate build-and-deploy pipelines on AWS.',
        topics: 'AWS, Docker, containerisation, and CI/CD.',
      },
      {
        name: 'Generative & Agentic AI',
        hours: 35,
        after: 'Build LLM-backed workflows with structured prompt and tool orchestration.',
        topics: 'LLM fundamentals, prompt engineering, agent design, and LangChain.',
      },
      {
        name: 'Product Capstone',
        hours: 35,
        after: 'Defend a production-grade product build through code reviews and live demos.',
        topics: 'End-to-end product engineering, code reviews, demonstrations, and portfolio.',
      },
    ],
  },
  {
    id: 'service',
    label: 'Service-Based Track',
    purpose: 'Prepare students for high-volume IT services and enterprise engineering recruitment.',
    stack: 'Java · Python · SQL · Spring · HTML/CSS/JS · Git · HackerRank · DBMS · OS · Networks',
    recruiters: 'TCS · Infosys · Wipro · Cognizant · Accenture · Capgemini · HCL · LTTS · Tata Elxsi',
    modules: [
      {
        name: 'Aptitude & Reasoning',
        hours: 45,
        after: 'Clear quantitative, logical, and verbal screening tests with speed and accuracy.',
        topics: 'Quantitative aptitude, logical puzzles, data interpretation, and verbal reasoning.',
      },
      {
        name: 'Programming Foundations',
        hours: 50,
        after: 'Write clean, bug-free solutions in C, Java, or Python during assessment rounds.',
        topics: 'C, Java, Python, object-oriented programming, and coding-round patterns.',
      },
      {
        name: 'Core CS Fundamentals',
        hours: 40,
        after: 'Answer foundational architecture, query, and OS questions in technical interviews.',
        topics: 'DBMS, SQL, operating systems, and computer networks.',
      },
      {
        name: 'Full-Stack Essentials',
        hours: 45,
        after: 'Build database-backed web modules using Java/Spring or MERN.',
        topics: 'Web fundamentals, Java, Spring, and MERN.',
      },
      {
        name: 'Communication & GD',
        hours: 30,
        after: 'Participate clearly and persuasively in group discussions and client scenarios.',
        topics: 'Spoken fluency, group discussions, email writing, and corporate etiquette.',
      },
      {
        name: 'Interview & HR Prep',
        hours: 30,
        after: 'Navigate technical and HR panels with a structured project narrative.',
        topics: 'Resume preparation, technical mock interviews, and HR panels.',
      },
    ],
  },
  {
    id: 'elite',
    label: 'Elite Batch',
    purpose: 'Prepare selected cohorts for advanced AI, cloud-native, and product engineering roles.',
    stack: 'Python · LangChain · TensorFlow · PyTorch · AWS · Kubernetes · Docker · RAG · Vector DBs',
    recruiters: 'Google · Microsoft · NVIDIA · Fractal',
    modules: [
      {
        name: 'Advanced DSA + System Design',
        hours: 55,
        after: 'Solve distributed systems and high-bar algorithmic problems on whiteboards.',
        topics: 'FAANG-style problems, distributed systems, architecture, and whiteboarding.',
      },
      {
        name: 'Generative AI',
        hours: 45,
        after: 'Architect retrieval-augmented and fine-tuned LLM applications.',
        topics: 'LLM architecture, fine-tuning, RAG, and production applications.',
      },
      {
        name: 'Agentic AI',
        hours: 40,
        after: 'Implement multi-agent orchestration with deterministic tool calling.',
        topics: 'Autonomous agents, LangChain, tool calling, and multi-agent orchestration.',
      },
      {
        name: 'MLOps & Deployment',
        hours: 35,
        after: 'Serve, monitor, and version models reliably in production environments.',
        topics: 'Model serving, monitoring, pipelines, and versioning.',
      },
      {
        name: 'Cloud-Native Engineering',
        hours: 35,
        after: 'Operate containerised workloads with Kubernetes and observability.',
        topics: 'AWS, Kubernetes, Docker, CI/CD, and observability.',
      },
      {
        name: 'Advanced AI Capstone',
        hours: 30,
        after: 'Deliver and defend a live AI product under engineering review.',
        topics: 'Building, benchmarking, and defending a real AI product.',
      },
    ],
  },
];

export const FOUNDER_DATA = {
  name: 'Ram S Jeevan',
  portrait: '/images/founder.jpeg',
  role: 'Founder, Pyramid Innovations · 18 years in education & placements',
  quote:
    'Educational success should be judged by institutional achievements, students’ practical capabilities, and the opportunities they receive—rather than just classrooms, courses, or degrees.',
  story: [
    'Pyramid Innovations began with a direct mandate: helping college students build the practical, professional skills that degrees alone were not delivering.',
    'Working closely with campuses revealed that employability could not be fixed in isolation. Weak admissions positioning, fragmented academic delivery, low technology adoption, and unstructured placement cells all compounded the gap.',
    'To solve the complete institutional loop, the organisation expanded into five purpose-built EdTech platforms powered by GrayMatter Technologies—connecting ERP, digital learning, skill intelligence, AI spoken fluency, and placement technology.',
    'Today, Pyramid Innovations partners with 60+ colleges and universities across India to align admissions, training, and placement performance into measurable outcomes.',
  ],
  milestones: [
    {
      step: '01',
      title: 'Student Skill Foundations',
      detail:
        'Started by delivering hands-on technical and employability training directly to engineering students.',
    },
    {
      step: '02',
      title: 'Campus-Wide Diagnostics',
      detail:
        'Expanded into full-institution partnerships after identifying systemic gaps across admissions, academics, and placement cells.',
    },
    {
      step: '03',
      title: 'GrayMatter Technologies & 5 EdTech Platforms',
      detail:
        'Engineered CampusEZee, Edvanta, CompetenZee, FluenZee, and PlaceeaZee to connect operations, learning, and career readiness.',
    },
    {
      step: '04',
      title: '100K+ Learners & 400+ Hiring Partners',
      detail:
        'Scaled the 240-hour, 9-track methodology across Hyderabad, Pune, and pan-India partner institutions.',
    },
  ],
};

// NOTE: `courses` and `improvement` below are mapped from Pyramid Innovations'
// existing program offerings and institutional outcomes (OFFERINGS, METHOD_PHASES,
// SYLLABUS_TRACKS, PLATFORMS) because per-college records are not yet in this repo.
// Replace individual entries when institution-specific data is finalized.
export const PARTNER_INSTITUTIONS = [
  {
    short: 'CMR',
    name: 'CMR Group of Institutions',
    city: 'Hyderabad',
    courses: ['Product-Based Track', 'Service-Based Track', '240h Campus Training'],
    improvement:
      'Stronger technical foundations and higher placement readiness through branch-specific hands-on training and structured interview prep.',
  },
  {
    short: 'CVR',
    name: 'CVR College of Engineering',
    city: 'Hyderabad',
    logo: '/images/institutions/cvr-college-of-engineering.png',
    courses: ['DSA & System Design', 'Service-Based Track', 'PlaceeaZee'],
    improvement:
      'Improved coding-round conversion and company-specific placement preparation with weekly cohort readiness tracking.',
  },
  {
    short: 'KITS',
    name: 'Kakatiya Inst. of Tech & Sciences',
    city: 'Warangal',
    courses: ['240h Campus Training', 'CompetenZee', 'FluenZee'],
    improvement:
      'Earlier identification of student skill gaps alongside structured spoken fluency drills ahead of campus hiring drives.',
  },
  {
    short: 'NIET',
    name: 'Noida Inst. of Engg & Tech',
    city: 'Greater Noida',
    logo: '/images/institutions/niet.jpg',
    courses: ['Elite AI Batch', 'Product-Based Track', 'PlaceeaZee'],
    improvement:
      'Expanded career readiness for software engineering and AI-focused roles through applied builds and AI mock interviews.',
  },
  {
    short: 'AU',
    name: 'Annamacharya University',
    city: 'Rajampet',
    courses: ['Service-Based Track', 'Edvanta LMS', 'CampusEZee'],
    improvement:
      'More unified digital learning, continuous assessment visibility, and smoother coordination across academic and placement workflows.',
  },
  {
    short: 'KU',
    name: 'Kalasalingam University',
    city: 'Madurai',
    courses: ['240h Campus Training', 'CompetenZee', 'Corporate Training'],
    improvement:
      'Stronger alignment between campus curricula, industry-expected skill diagnostics, and recruiter-ready technical depth.',
  },
  {
    short: 'KLU',
    name: 'KL University',
    city: 'Deemed to be University',
    logo: '/images/institutions/klu.png',
    courses: ['240h Campus Training', 'Product-Based Track', 'CompetenZee'],
    improvement:
      'Strengthened technical depth and placement readiness through structured hands-on tracks and diagnostic skill assessments.',
  },
  {
    short: 'GNU',
    name: 'Guru Nanak University',
    city: 'Hyderabad',
    logo: '/images/institutions/guru-nanak-university.jpg',
    courses: ['Admissions & Placements', 'CampusEZee', 'FluenZee'],
    improvement:
      'Clearer visibility from enrolment through placement readiness, paired with guided communication and interview confidence building.',
  },
  {
    short: 'SJ',
    name: 'St. Joseph Engineering College',
    city: 'Mangaluru',
    logo: '/images/institutions/st-joseph-engineering-college.jpeg',
    courses: ['Product-Based Track', 'Service-Based Track', 'Interview Mastery'],
    improvement:
      'Structured five-stage readiness from aptitude reset to mock panels, strengthening offer conversion during live drives.',
  },
  {
    short: 'RK',
    name: 'Sri Ramakrishna Group',
    city: 'Trichy',
    logo: '/images/institutions/ramakrishna-group.png',
    courses: ['240h Campus Training', 'CompetenZee', 'PlaceeaZee'],
    improvement:
      'Actionable placement-cell visibility into cohort readiness paired with targeted company-pattern interview simulations.',
  },
  {
    short: 'KSR',
    name: 'KSR Group of Institutions',
    city: 'Tamil Nadu',
    courses: ['Service-Based Track', 'Edvanta LMS', 'FluenZee'],
    improvement:
      'Consistent digital coursework tracking and improved spoken clarity for group discussions and HR interview rounds.',
  },
  {
    short: 'KSSEM',
    name: 'K.S. School of Engg & Mgmt',
    city: 'Bengaluru',
    logo: '/images/institutions/kssem.png',
    courses: ['240h Campus Training', 'Service-Based Track', 'PlaceeaZee'],
    improvement:
      'Stronger placement readiness through branch-specific technical training, communication drills, and AI interview simulations.',
  },
  {
    short: 'MKC',
    name: 'M. Kumaraswamy College',
    city: 'Karur',
    courses: ['Employability Reset', 'Technical Depth', 'PlaceeaZee'],
    improvement:
      'Stronger core programming habits, quantitative speed, and role-aligned resumes built ahead of campus recruitment.',
  },
  {
    short: 'CEC',
    name: 'Crescent Engineering College',
    city: 'Chennai',
    courses: ['Product-Based Track', 'Cloud & DevOps', 'CompetenZee'],
    improvement:
      'Greater exposure to practical full-stack and cloud workflows backed by diagnostic competency-gap mapping.',
  },
  {
    short: 'SIT',
    name: 'Scient Institute of Technology',
    city: 'Hyderabad',
    courses: ['240h Campus Training', 'Service-Based Track', 'FluenZee'],
    improvement:
      'Improved student confidence across aptitude screenings, technical assessments, and structured HR communication rounds.',
  },
  {
    short: 'NCE',
    name: 'Nagarjuna College of Engineering',
    city: 'Bengaluru',
    courses: ['Product-Based Track', 'Elite AI Batch', 'PlaceeaZee'],
    improvement:
      'Sharper alignment with product and enterprise hiring expectations through hands-on capstone reviews and AI mock interviews.',
  },
  {
    short: 'RKG',
    name: 'RKGIT',
    city: 'Ghaziabad',
    courses: ['Service-Based Track', 'CompetenZee', 'Interview Mastery'],
    improvement:
      'Measured weekly progress across technical fundamentals and mock assessments to lift overall drive readiness.',
  },
  {
    short: 'DU',
    name: 'Dhanalakshmi University',
    city: 'Trichy',
    courses: ['CampusEZee', 'Edvanta LMS', '240h Campus Training'],
    improvement:
      'Streamlined academic and placement operations connected directly to continuous digital learning and skill practice.',
  },
  {
    short: 'SU',
    name: 'Sharnbasva University',
    city: 'Gulbarga',
    courses: ['Admissions & Placements', 'FluenZee', 'Service-Based Track'],
    improvement:
      'Strengthened employability pathways linking prospective-student engagement, practical labs, and placement-drive preparation.',
  },
];

export const RECRUITER_PARTNERS = [
  { name: 'Cognizant', logo: '/images/recruiters/cognizant.png' },
  { name: 'Capgemini', logo: '/images/recruiters/capgemini.png' },
  { name: 'LTTS', logo: '/images/recruiters/ltts.png' },
  { name: 'Tata Elxsi', logo: '/images/recruiters/tata-elxsi.png' },
  { name: 'Texas Instruments', logo: '/images/recruiters/texas-instruments.png' },
  { name: 'Honeywell', logo: '/images/recruiters/honeywell.png' },
  { name: 'Adani Green', logo: '/images/recruiters/adani-green.png' },
  { name: 'L&T', logo: '/images/recruiters/lt.png' },
  { name: 'TCS', logo: '/images/recruiters/tcs.png' },
  { name: 'Infosys', logo: '/images/recruiters/infosys.png' },
  { name: 'Wipro', logo: '/images/recruiters/wipro.png' },
  { name: 'Accenture', logo: '/images/recruiters/accenture.png' },
  { name: 'Intel', logo: '/images/recruiters/intel.png' },
  { name: 'Qualcomm', logo: '/images/recruiters/qualcomm.png' },
  { name: 'NVIDIA', logo: '/images/recruiters/nvidia.png' },
  { name: 'Adobe', logo: '/images/recruiters/adobe.png' },
];

export const CONTACT_INFO = {
  phone: '+91 70958 25290',
  email: 'operations@pyramidconsulting.co.in',
  locations: 'Hyderabad · Pune',
  domain: 'pyramidinnovations.co.in',
};
