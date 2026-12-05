import { User, Post, Article, Job, Conversation, PitchEvent, NotificationItem, Project } from '../types';

export const CURRENT_USER: User = {
  id: 'user_chnouman',
  name: 'Ch Nouman',
  handle: 'chnouman',
  role: 'Lead UI/UX Architect',
  company: 'ScaleCraft Labs',
  avatar: '/src/assets/images/avatar_ch_nouman_1790536163178.jpg',
  bio: 'Crafting minimalist digital products. Design systems & frontend performance.',
  about: 'Lead UI/UX Architect and Founding Designer specializing in high-performance design systems, developer ergonomics, and minimal product interfaces. Passionate about crafting intentional software that strips unnecessary visual noise and elevates core user workflows.',
  location: 'california',
  email: 'nauman.za01@gmail.com',
  phone: '—',
  website: '—',
  followersCount: 0,
  followingCount: 1,
  connectionsCount: 3,
  postsCount: 21,
  profileStrength: 85,
  isCurrentUser: true,
  coverColor: '#FFC928',
  coverArtwork: 'signature',
  experiences: [
    {
      id: 'exp_1',
      title: 'Lead UI/UX Architect',
      company: 'ScaleCraft Labs',
      location: 'San Francisco, California',
      startDate: '2023',
      endDate: 'Present',
      current: true,
      description: 'Directing the architecture of unified design tokens, component primitives, and responsive viewport systems across web and mobile surfaces.'
    },
    {
      id: 'exp_2',
      title: 'Senior Product Designer',
      company: 'Voxel Dynamics',
      location: 'California, US',
      startDate: '2021',
      endDate: '2023',
      current: false,
      description: 'Designed interactive data visualization canvases, developer consoles, and enterprise analytics dashboards.'
    }
  ],
  skills: [
    { id: 'sk_1', name: 'UI/UX Design', endorsements: 12 },
    { id: 'sk_2', name: 'Design Systems', endorsements: 9 },
    { id: 'sk_3', name: 'Frontend Architecture', endorsements: 7 },
    { id: 'sk_4', name: 'User Research', endorsements: 5 },
    { id: 'sk_5', name: 'Prototyping', endorsements: 8 }
  ],
  education: [
    {
      id: 'edu_1',
      degree: 'B.S. in Computer Science & Human-Computer Interaction',
      school: 'University of California, Berkeley',
      startDate: '2017',
      endDate: '2021',
      description: 'Focus on Human-Centered Design, cognitive ergonomics, and distributed web interfaces.'
    }
  ]
};

export const MOCK_USERS: Record<string, User> = {
  chnouman: CURRENT_USER,
  alex: {
    id: 'user_alex',
    name: 'Alex Rivera',
    handle: 'arivera',
    role: 'Product Designer & Venture Pitcher',
    company: 'Studio Forma',
    avatar: '/src/assets/images/avatar_current_user_1790534813159.jpg',
    bio: 'Designing human-centered interfaces & venture-backed products. Pitcher of bold ideas, architecture enthusiast, and coffee connoisseur.',
    about: 'Senior Product Designer crafting venture-backed platforms and spatial design tokens.',
    location: 'London, UK',
    email: 'alex.rivera@studioforma.co',
    phone: '+44 20 7946 0912',
    website: 'https://alexrivera.design',
    followersCount: 1420,
    followingCount: 388,
    connectionsCount: 524,
    postsCount: 34,
    profileStrength: 95,
    isCurrentUser: false,
  },
  sophieclarke: {
    id: 'user_sophie',
    name: 'Sophie Clarke',
    handle: 'sophieclarke01',
    role: 'Product Designer at Behope',
    company: 'Behope',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    bio: 'Investigating distributed organizations, venture shifts, and modern leadership.',
    location: 'London, UK',
    followersCount: 12400,
    followingCount: 650,
    mutualConnections: 34,
    isFollowing: false,
    isVerified: true,
  },
  tylerreed: {
    id: 'user_tyler',
    name: 'Tyler Reed',
    handle: 'tylerreed',
    role: 'Engineering Manager at Lumen Labs',
    company: 'Lumen Labs',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    bio: 'Engineering systems, remote team culture, and frontend platforms.',
    location: 'San Francisco, CA',
    followersCount: 3820,
    followingCount: 410,
    mutualConnections: 18,
    isFollowing: false,
  },
  liamcarter: {
    id: 'user_liam',
    name: 'Liam Carter',
    handle: 'liamcarter',
    role: 'Head of Design at Halden · 3 mutual',
    company: 'Halden',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    bio: 'Design leadership, product strategy, and design systems.',
    location: 'Berlin, Germany',
    followersCount: 7600,
    followingCount: 380,
    mutualConnections: 3,
    isFollowing: false,
  },
  arjunmehta: {
    id: 'user_arjun',
    name: 'Arjun Mehta',
    handle: 'arjunmehta',
    role: 'Founder at Kite · Followed by Sophie',
    company: 'Kite',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
    bio: 'Founder at Kite. Building the future of founder workflows.',
    location: 'London, UK',
    followersCount: 4900,
    followingCount: 290,
    mutualConnections: 14,
    isFollowing: false,
  },
  mumar: {
    id: 'user_mumar',
    name: 'Muhammad Umar',
    handle: 'mumar_dev',
    role: 'Staff Systems Engineer',
    company: 'Voxel Dynamics',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    bio: 'Distributed consensus, Rust & micro-frontend architectures.',
    location: 'Manchester, UK',
    followersCount: 5120,
    followingCount: 390,
    mutualConnections: 12,
    isFollowing: false,
  },
  noahtremblay: {
    id: 'user_noah',
    name: 'Noah Tremblay',
    handle: 'noahtremblay',
    role: 'Founder & Angel Investor',
    company: 'Maple Ventures',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    bio: 'Backing pre-seed & seed founders across Europe and North America.',
    location: 'Montreal, Canada',
    followersCount: 8900,
    followingCount: 420,
    mutualConnections: 27,
    isFollowing: false,
  },
  rohankapoor: {
    id: 'user_rohan',
    name: 'Rohan Kapoor',
    handle: 'rohankapoor',
    role: 'VP of Product',
    company: 'FinNext Global',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
    bio: 'Scaling fintech rails and cross-border settlement protocols.',
    location: 'Singapore',
    followersCount: 6410,
    followingCount: 510,
    mutualConnections: 9,
    isFollowing: false,
  },
  snehareddy: {
    id: 'user_sneha',
    name: 'Sneha Reddy',
    handle: 'snehareddy',
    role: 'UX Researcher at Orbit · 5 mutual',
    company: 'Orbit',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    bio: 'Neural network representations & graph analytics.',
    location: 'Zurich, Switzerland',
    followersCount: 9340,
    followingCount: 310,
    mutualConnections: 5,
    isFollowing: false,
  }
};

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post_sophie_onboarding',
    author: {
      ...MOCK_USERS.sophieclarke,
      role: 'Product Designer at Behope',
      company: 'Behope',
      isVerified: true,
    },
    createdAt: '2h',
    content: 'Shipped the new onboarding flow this week. Cutting sign-up from 7 screens to 3 lifted completion by 18% — and most of it came from removing the "tell us about yourself" step, not from visual changes. Full breakdown in the comments.\n\n#ProductDesign #Onboarding #UXResearch',
    mediaUrl: '/src/assets/images/onboarding_handshake_1790852924199.jpg',
    mediaType: 'image',
    likesCount: 42,
    isLiked: false,
    commentsCount: 8,
    repostsCount: 12,
    isReposted: false,
    isBookmarked: false,
    views: 1420,
    comments: [
      {
        id: 'c_s1',
        author: MOCK_USERS.snehareddy,
        createdAt: '1h ago',
        content: 'Fascinating metric! Removing optional friction always outperforms redesigning visual tokens.',
        likesCount: 4,
      }
    ],
  },
  {
    id: 'post_tyler_hiring',
    author: MOCK_USERS.tylerreed,
    createdAt: '5h',
    isHiring: true,
    content: 'We’re hiring a Senior Product Designer to own our design system. Small team, remote-first — you’d work directly with me and two engineers. Happy to answer questions here before you apply.',
    likesCount: 19,
    isLiked: false,
    commentsCount: 5,
    repostsCount: 3,
    isReposted: false,
    isBookmarked: false,
    views: 890,
    comments: [],
  },
  {
    id: 'post_1',
    author: MOCK_USERS.chnouman,
    createdAt: '06/07/2026',
    content: 'New test post. Exploring the intersection between minimalist architectural aesthetics and modern digital workspaces. A serene environment isn’t just decorative—it fundamentally elevates cognitive clarity.',
    mediaUrl: '/src/assets/images/post_workspace_minimal_1790534763053.jpg',
    mediaType: 'image',
    likesCount: 148,
    isLiked: false,
    commentsCount: 24,
    repostsCount: 12,
    isReposted: false,
    isBookmarked: false,
    views: 1840,
    comments: [
      {
        id: 'c_1',
        author: MOCK_USERS.sophieclarke,
        createdAt: '2h ago',
        content: 'Spot on. Physical stillness translates directly to digital focus. Love the natural lighting here.',
        likesCount: 9,
        replies: [
          {
            id: 'rep_1',
            author: CURRENT_USER,
            createdAt: '1h ago',
            content: '@Sophie Clarke Totally agreed! Working next to full-height glass completely changes energy levels throughout sprints.',
            likesCount: 3,
            replyToUser: 'Sophie Clarke',
          }
        ]
      },
      {
        id: 'c_2',
        author: CURRENT_USER,
        createdAt: '1h ago',
        content: 'The concrete balance with light oak is timeless. Great composition!',
        likesCount: 4,
      }
    ],
  },
  {
    id: 'post_2',
    author: MOCK_USERS.sophieclarke,
    createdAt: '03/07/2026',
    title: 'Business Daily UK | Career Tips & Professional Development',
    categoryTag: '🌐 Opinion: The Future of Business is Distributed and Connected',
    isEditorial: true,
    content: `Over the past five years, the definition of an enterprise has fundamentally decoupled from square footage and centralized headquarters. What began as a reactive shift toward remote productivity has matured into an intentional renaissance of asynchronous operations.

Organizations that thrive today are not merely replicating office meetings via video grids; they are treating communication as an architectural discipline. Clarity in written communication, documented decisions, and trust-first autonomy have replaced surveillance and casual watercooler consensus.

For professionals entering the creator economy or climbing executive leadership tiers, the superpower of the upcoming decade is not physical presence—it is precision of thought and the ability to rally global contributors around high-integrity missions.`,
    likesCount: 412,
    isLiked: false,
    commentsCount: 56,
    repostsCount: 68,
    isReposted: false,
    isBookmarked: true,
    views: 6420,
    comments: [
      {
        id: 'c_3',
        author: MOCK_USERS.rohankapoor,
        createdAt: '4h ago',
        content: '“Treating communication as an architectural discipline” — this needs to be printed and pinned in every management playbook.',
        likesCount: 16,
      },
      {
        id: 'c_4',
        author: MOCK_USERS.noahtremblay,
        createdAt: '3h ago',
        content: 'We are seeing our most efficient portfolio founders spend 70% of their operational energy strictly on written async specs. Highly recommend reading Sophie’s complete piece.',
        likesCount: 22,
      }
    ],
  },
  {
    id: 'post_3',
    author: MOCK_USERS.noahtremblay,
    createdAt: '01/07/2026',
    content: 'Reviewing our Q3 seed stage allocations today with the team. When we look at early pitch decks, we prioritize founders who can articulate their unit economics and customer acquisition engine on a single sheet of paper. Simplicity is the ultimate sophistication.',
    mediaUrl: '/src/assets/images/post_collaborative_tech_1790534782537.jpg',
    mediaType: 'image',
    likesCount: 289,
    isLiked: true,
    commentsCount: 31,
    repostsCount: 43,
    isReposted: false,
    isBookmarked: false,
    views: 4190,
    comments: [
      {
        id: 'c_5',
        author: MOCK_USERS.mumar,
        createdAt: '1d ago',
        content: 'If an idea cannot be understood by a peer in 90 seconds, the market will definitely fail to grasp it.',
        likesCount: 11,
      }
    ],
  },
  {
    id: 'post_4',
    author: MOCK_USERS.snehareddy,
    createdAt: '28/06/2026',
    content: 'Excited to announce our latest open-source research publication on graph neural embeddings for professional talent matching! We achieved an 84% reduction in cold recruiter outbound mismatches across our pilot cohort.',
    likesCount: 520,
    isLiked: false,
    commentsCount: 47,
    repostsCount: 89,
    isReposted: false,
    isBookmarked: false,
    views: 8200,
    comments: [],
  },
  {
    id: 'post_code_1',
    author: MOCK_USERS.snehareddy,
    createdAt: '20/06/2026',
    content: 'Here is the core graph projection tensor scoring snippet from our latest benchmark publication. Clean, deterministic, and 12x faster than matrix approximations.',
    categoryTag: '💻 TypeScript · Tech Prototype',
    postType: 'code',
    codeData: {
      language: 'TypeScript',
      filename: 'talent-graph-matcher.ts',
      code: `export async function calculateSyndicateAffinity(
  founderProfile: ProfileVector,
  angelNetwork: AngelGraph
): Promise<ScoreMatrix> {
  const cosineSim = vectorDotProduct(founderProfile.embeddings, angelNetwork.centroid);
  const trackRecordMultiplier = Math.log10(angelNetwork.deployedCapitalMillions + 10);
  return { affinity: cosineSim * trackRecordMultiplier, verified: true };
}`
    },
    likesCount: 310,
    isLiked: false,
    commentsCount: 22,
    repostsCount: 46,
    isReposted: false,
    isBookmarked: true,
    views: 4200,
    comments: []
  },
  {
    id: 'post_poll_1',
    author: CURRENT_USER,
    createdAt: '18/06/2026',
    content: 'Curious to hear from fellow founders in the Pitchers community: When raising your initial pre-seed round, which fundraising path yielded the highest long-term leverage?',
    categoryTag: '💡 Community Poll & Pulse',
    postType: 'poll',
    poll: {
      question: 'Which fundraising path provided the best leverage for your pre-seed?',
      options: [
        { id: 'opt_1', text: 'Angel Syndicate (Operator Angels)', votes: 84 },
        { id: 'opt_2', text: 'Institutional VC (Seed Fund)', votes: 38 },
        { id: 'opt_3', text: 'Bootstrapping & Early Customer Cashflow', votes: 62 },
        { id: 'opt_4', text: 'Government & Innovation Grants', votes: 14 }
      ],
      totalVotes: 198
    },
    likesCount: 185,
    isLiked: false,
    commentsCount: 31,
    repostsCount: 19,
    isReposted: false,
    isBookmarked: false,
    views: 2950,
    comments: []
  },
  {
    id: 'post_job_1',
    author: MOCK_USERS.sophieclarke,
    createdAt: '16/06/2026',
    content: 'We are expanding our editorial and venture intelligence desk! Looking for an exceptional Lead Researcher to join our London or remote distributed newsroom.',
    categoryTag: '🔥 Open Position · Full-time',
    postType: 'job',
    jobData: {
      title: 'Lead Venture Research Analyst',
      company: 'Business Daily UK',
      location: 'London, UK / Remote',
      type: 'Full-time',
      salary: '£85k - £110k + Equity'
    },
    likesCount: 194,
    isLiked: false,
    commentsCount: 16,
    repostsCount: 28,
    isReposted: false,
    isBookmarked: false,
    views: 3800,
    comments: []
  },
  {
    id: 'post_event_1',
    author: MOCK_USERS.noahtremblay,
    createdAt: '14/06/2026',
    content: 'Hosting a closed-door roundtable and pitch feedback clinic for pre-seed B2B founders preparing for Autumn 2026 demo days. Limited to 25 attendees.',
    categoryTag: '🎙️ July 18, 2026 · 6:00 PM BST',
    postType: 'event',
    eventData: {
      title: 'Founder Pitch Clinic: Seed Deck Teardowns with Top Angels',
      date: 'July 18, 2026',
      time: '6:00 PM BST',
      location: 'Live Virtual Room (Pitchers Stream)',
      isVirtual: true,
      attendeesCount: 21,
      isAttending: false
    },
    likesCount: 240,
    isLiked: false,
    commentsCount: 27,
    repostsCount: 51,
    isReposted: false,
    isBookmarked: false,
    views: 4500,
    comments: []
  }
];

export const INITIAL_SUGGESTIONS: User[] = [
  MOCK_USERS.mumar,
  MOCK_USERS.sophieclarke,
  MOCK_USERS.noahtremblay,
  MOCK_USERS.rohankapoor,
  MOCK_USERS.snehareddy,
];

export const MOCK_ARTICLES: Article[] = [
  {
    id: 'art_1',
    title: 'The Architecture of Asynchronous High-Velocity Teams',
    subtitle: 'How modern venture teams ship faster without calendar fatigue',
    category: 'Leadership & Ops',
    readTime: '6 min read',
    author: MOCK_USERS.sophieclarke,
    publishedAt: 'July 5, 2026',
    coverImage: '/src/assets/images/post_workspace_minimal_1790534763053.jpg',
    excerpt: 'The true competitive advantage of modern distributed companies is not cost reduction—it is 24-hour continuous development cycles driven by crystal-clear written documentation.',
    content: [
      'In high-growth startups, meetings frequently become a surrogate for clear thinking. When an engineer or designer has to attend four status check-ins a day, the uninterrupted cognitive blocks necessary for deep work disappear.',
      'Our research across 40 technology scale-ups showed that teams adopting asynchronous RFCs (Requests for Comments) shipped features 38% faster with 50% fewer mid-sprint scope pivots.',
      'The transition requires discipline: leaders must replace hallway verbal agreements with concise, public memos where context is transparent to all stakeholders.'
    ],
    clapsCount: 840,
  },
  {
    id: 'art_2',
    title: 'Designing for Restraint: Why Minimalist UI Wins the Long Game',
    subtitle: 'A playbook for stripping decorative noise from enterprise web software',
    category: 'Product Design',
    readTime: '4 min read',
    author: CURRENT_USER,
    publishedAt: 'June 29, 2026',
    coverImage: '/src/assets/images/post_collaborative_tech_1790534782537.jpg',
    excerpt: 'Every unnecessary border, heavy shadow, and arbitrary gradient taxes the user’s working memory. Discover how subtle micro-delights outlast visual clutter.',
    content: [
      'When software designers face a blank canvas, the instinct is often to add embellishments: glossy cards, saturated neon accents, and elaborate entry animations.',
      'Yet the platforms that retain high-value users for thousands of daily hours are those that recede gracefully into the background. Content and data should take center stage.',
      'By adhering to disciplined typography hierarchies, consistent 4px/8px spatial rhythm, and purposeful accent distribution, products project an aura of effortless authority.'
    ],
    clapsCount: 1120,
  },
  {
    id: 'art_3',
    title: 'The Seed Stage Checklist: What Angels Look For in 2026',
    subtitle: 'Beyond the narrative: tangible proof points that close financing rounds',
    category: 'Venture & Pitching',
    readTime: '7 min read',
    author: MOCK_USERS.noahtremblay,
    publishedAt: 'June 22, 2026',
    excerpt: 'LPs and angel investors are placing a premium on sustainable unit margins and organic user pull. Here are the 5 metrics that matter most.',
    content: [
      'The era of subsidized growth at all costs has permanently shifted toward capital efficiency and structural defensibility.',
      'When reviewing over 300 early-stage pitches this quarter, the founders who secured term sheets had one thing in common: intimate mastery of customer retention curves.'
    ],
    clapsCount: 960,
  }
];

export const MOCK_JOBS: Job[] = [
  {
    id: 'job_1',
    title: 'Senior Product Designer',
    company: 'ScaleCraft Labs',
    location: 'London, UK / Remote',
    type: 'Full-time',
    salary: '£95,000 – £125,000 · Equity 0.5%',
    postedAt: '2 days ago',
    isSaved: true,
    description: 'We are looking for a Senior Product Designer to spearhead our next-generation creator tools. You will work directly with our engineering founders to design minimal, elegant interfaces that empower over 200,000 global professionals.',
    tags: ['Figma', 'Design Systems', 'React UI', 'Mobile & Desktop'],
    applicantsCount: 42,
    aboutRole: 'At ScaleCraft Labs, we build high-precision tools for modern venture-backed founders and creators. As Senior Product Designer, you will own core end-to-end user workflows from zero-to-one exploration through to pixel-perfect production delivery. You will champion design restraint, typographic hierarchy, and keyboard-first accessibility.',
    responsibilities: [
      'Own and evolve the design systems architecture across desktop, web, and tablet interfaces.',
      'Collaborate directly with founding engineers to translate complex workflows into crisp, uncluttered UI.',
      'Conduct rapid prototype experiments with early design partners and enterprise design leads.',
      'Establish design documentation, token standards, and micro-interaction guidelines.',
      'Balance visual delight with high performance and accessibility (WCAG AA compliance).'
    ],
    requirements: [
      '5+ years of end-to-end product design experience at venture-backed SaaS or developer-tool companies.',
      'Deep mastery of modern Figma, auto-layout, design tokens, and components architecture.',
      'Solid working understanding of HTML/CSS, React UI paradigms, and interface performance constraints.',
      'A strong portfolio showing shipped web software with exceptional craftsmanship and functional clarity.',
      'Experience working closely with early-stage founders in fast-paced product cycles.'
    ],
    benefits: [
      'Competitive base salary (£95,000 – £125,000) + 0.5% early equity.',
      'Flexible remote-first arrangement with central London studio access.',
      '£3,000 annual setup stipend for home studio hardware & ergonomic tools.',
      'Comprehensive private health, dental, and optical insurance package.',
      'Annual team retreats in Lisbon and Kyoto.'
    ],
    companyOverview: 'ScaleCraft Labs is a venture-backed design tooling platform founded in 2024. Backed by top European angels, we believe software should be fast, quiet, and profoundly empowering.',
    experienceLevel: 'Senior / Lead (5+ years)',
    teamSize: '14 people'
  },
  {
    id: 'job_2',
    title: 'Staff Full-Stack Engineer',
    company: 'FinNext Global',
    location: 'London, UK (Hybrid)',
    type: 'Full-time',
    salary: '£130,000 – £160,000',
    postedAt: '4 days ago',
    description: 'Lead architecture on our high-throughput transaction ledger and client APIs. Experience with TypeScript, Node.js, and distributed data systems required.',
    tags: ['TypeScript', 'Node.js', 'PostgreSQL', 'Cloud Infrastructure'],
    applicantsCount: 68,
    aboutRole: 'FinNext Global is modernizing sovereign cross-border settlement rails. As Staff Full-Stack Engineer, you will set technical direction for our core transaction infrastructure, mentor mid-level engineers, and ensure our APIs process millions of micro-transactions with single-digit millisecond latency.',
    responsibilities: [
      'Design, build, and optimize high-throughput distributed transaction engines using Node.js and TypeScript.',
      'Architect resilient PostgreSQL data partitioning, caching layers, and asynchronous event pipelines.',
      'Partner with product leads to deliver developer-first APIs and administrative dashboard consoles.',
      'Champion code quality, automated test coverage, and continuous deployment best practices.',
      'Lead incident post-mortems and proactive capacity planning.'
    ],
    requirements: [
      '7+ years of software engineering experience with deep TypeScript/Node.js ecosystem mastery.',
      'Proven track record with relational databases at scale (PostgreSQL, distributed SQL, CockroachDB).',
      'Hands-on experience with cloud-native infrastructure (AWS/GCP, Docker, Kubernetes, Terraform).',
      'Strong grasp of distributed consensus, message queues (Kafka/RabbitMQ), and idempotency design.',
      'Excellent written communication and RFC drafting skills.'
    ],
    benefits: [
      'Industry-leading compensation (£130,000 – £160,000) + meaningful equity stake.',
      'Hybrid work model (2 days in modern London Mayfair office, 3 days flexible remote).',
      'Full private healthcare with mental health and wellness support.',
      'Generous pension matching up to 8%.',
      '£2,500 annual personal development and conference budget.'
    ],
    companyOverview: 'FinNext Global is a Series B fintech enterprise handling over $4B in annual institutional payments across 32 countries.',
    experienceLevel: 'Staff / Principal (7+ years)',
    teamSize: '45 people'
  },
  {
    id: 'job_3',
    title: 'Editorial & Content Lead',
    company: 'Business Daily UK',
    location: 'London, UK',
    type: 'Full-time',
    salary: '£65,000 – £85,000',
    postedAt: '1 week ago',
    description: 'Direct our weekly analytical briefings covering venture capital, creator economics, and technological frontiers.',
    tags: ['Editorial', 'Journalism', 'Publishing', 'Thought Leadership'],
    applicantsCount: 29,
    aboutRole: 'Business Daily UK is the premier digital publication for the European technology ecosystem. As Editorial & Content Lead, you will define our editorial voice, conduct exclusive interviews with top founders and venture partners, and publish deeply researched weekly deep-dives that guide capital allocation across the continent.',
    responsibilities: [
      'Curate, write, and commission authoritative long-form analyses on European venture financing.',
      'Manage our flagship weekly newsletter reaching over 120,000 founders and institutional investors.',
      'Interview prominent GPs, founders, and policy-makers for exclusive profiles and roundtable podcasts.',
      'Supervise a team of freelance investigative reporters and data analysts.',
      'Collaborate with the community team to host quarterly founder breakfast roundtables.'
    ],
    requirements: [
      '4+ years in financial journalism, venture reporting, or high-level tech editorial publishing.',
      'Strong existing network of European startup founders, venture capitalists, and tech operators.',
      'Demonstrated ability to turn intricate financial models into lucid, gripping narrative copy.',
      'Comfort with data journalism tools (Excel, SQL, visualization frameworks).',
      'High editorial integrity and impeccable copy-editing skills.'
    ],
    benefits: [
      'Base salary (£65,000 – £85,000) + performance-based publishing bonuses.',
      'Central London newsroom office in Soho with state-of-the-art podcast and video studios.',
      'Full press access to major international tech conferences (Web Summit, Slush, TechCrunch Disrupt).',
      'Comprehensive private health coverage and company gym membership.',
      '28 days paid annual leave + bank holidays.'
    ],
    companyOverview: 'Business Daily UK is an independent digital media house founded in 2021, dedicated to providing rigorous journalism for the modern knowledge economy.',
    experienceLevel: 'Mid-Senior (4+ years)',
    teamSize: '22 people'
  },
  {
    id: 'job_4',
    title: 'Design Systems Architect (Contract)',
    company: 'Voxel Dynamics',
    location: 'Remote (Global)',
    type: 'Contract',
    salary: '$110 – $140 / hr',
    postedAt: 'Just now',
    isSaved: true,
    description: 'Six-month contract to unify our enterprise web and mobile token pipelines, ensuring strict WCAG accessibility and cross-platform token synchronization.',
    tags: ['Tokens', 'Tailwind', 'Accessibility', 'Figma API'],
    applicantsCount: 15,
    aboutRole: 'Voxel Dynamics is building 3D simulation software for aerospace and robotics teams. We are seeking an experienced Design Systems Architect for a high-impact 6-month contract to unify our design token architecture across React, React Native, and WebGL interfaces.',
    responsibilities: [
      'Audit existing UI components and design tokens across web, mobile, and internal desktop apps.',
      'Architect a unified JSON token schema using Style Dictionary and Figma Variables API.',
      'Build automated CI/CD token export pipelines directly into Tailwind CSS and React component packages.',
      'Implement strict WCAG 2.1 AAA color contrast and screen-reader accessibility standards.',
      'Author developer documentation, component playground examples, and migration guides.'
    ],
    requirements: [
      '5+ years dedicated experience architecting multi-platform design systems at scale.',
      'Deep expertise in Style Dictionary, Token Studio, Figma API, and Tailwind CSS.',
      'Solid React, TypeScript, and Storybook / Chromatic visual regression testing skills.',
      'Proven expertise in WCAG accessibility remediation and keyboard navigation protocols.',
      'Ability to operate autonomously across distributed international time zones.'
    ],
    benefits: [
      'Competitive contract rate ($110 – $140/hour, approx. $18k–$23k/month).',
      'Guaranteed 40 hours per week for 6 months with option for long-term extension.',
      '100% remote flexibility with asynchronous communication culture.',
      'Hardware and cloud computing credits provided.'
    ],
    companyOverview: 'Voxel Dynamics builds next-generation spatial computing and physics simulation tools for engineering teams worldwide.',
    experienceLevel: 'Contract Architect (5+ years)',
    teamSize: '35 people'
  },
  {
    id: 'role_1',
    title: 'Lead UX Designer',
    company: 'Northwind',
    location: 'Hybrid, London',
    type: 'Full-time',
    salary: '£85,000 – £95,000',
    postedAt: '3 days ago',
    description: 'Spearhead user experience and interaction architecture for enterprise logistics and freight tracking platforms.',
    tags: ['UX Research', 'Interaction Design', 'Enterprise SaaS', 'Prototyping'],
    applicantsCount: 31,
    aboutRole: 'Northwind is transforming modern global freight logistics. As Lead UX Designer, you will take ownership of the mission-critical supply chain dashboard used by dispatchers and fleet operators worldwide.',
    responsibilities: [
      'Conduct generative user research and contextual inquiries with global freight dispatchers.',
      'Design complex real-time telemetry dashboards and exception-handling workflows.',
      'Create high-fidelity interactive prototypes in Figma and ProtoPie.',
      'Work alongside engineering leads during bi-weekly sprint planning and QA reviews.'
    ],
    requirements: [
      '5+ years UX and product design experience on data-heavy or B2B enterprise products.',
      'Strong user research methodology and usability testing facilitation skills.',
      'Familiarity with complex data tables, real-time filtering, and geospatial mapping UI.'
    ],
    benefits: [
      '£85,000 – £95,000 base salary + performance bonus.',
      'Hybrid office in Central London (Shoreditch) + remote flexibility.',
      'Full private health coverage and generous pension scheme.'
    ],
    companyOverview: 'Northwind provides enterprise fleet intelligence and freight routing software.',
    experienceLevel: 'Lead (5+ years)',
    teamSize: '50 people'
  },
  {
    id: 'role_2',
    title: 'Product Designer',
    company: 'Orbit',
    location: 'Remote (US / Europe)',
    type: 'Full-time',
    salary: '$120,000 – $140,000',
    postedAt: '5 days ago',
    description: 'Design community engagement, developer tooling, and integrations software with a focus on polished micro-interactions.',
    tags: ['Product Design', 'Figma', 'UI/UX', 'Community Tech'],
    applicantsCount: 54,
    aboutRole: 'Orbit helps open-source and developer-first companies build engaged, authentic communities. We are looking for an empathetic Product Designer to design member directory, analytics, and automation workflows.',
    responsibilities: [
      'Design intuitive community analytics, member journey maps, and CRM pipelines.',
      'Refine the visual aesthetics, micro-copy, and micro-delights across our web app.',
      'Collaborate asynchronously with engineers across US and European time zones.'
    ],
    requirements: [
      '3+ years experience designing web software, preferably in developer tools or analytics.',
      'Outstanding visual design sense, typography sensibility, and layout balance.',
      'Strong portfolio with clear problem statements and quantifiable outcomes.'
    ],
    benefits: [
      '$120,000 – $140,000 base salary + early equity.',
      '100% remote anywhere in Europe or Americas with flexible hours.',
      '$2,500 annual home office & wellness stipend.'
    ],
    companyOverview: 'Orbit is the developer community management platform powering thousands of open-source projects.',
    experienceLevel: 'Mid-Senior (3+ years)',
    teamSize: '18 people'
  },
  {
    id: 'role_3',
    title: 'Design Manager',
    company: 'Halden',
    location: 'Hybrid, Berlin',
    type: 'Full-time',
    salary: '€90,000 – €110,000',
    postedAt: '1 week ago',
    description: 'Lead and mentor a cross-functional product design team building next-generation industrial automation interfaces.',
    tags: ['Design Leadership', 'Team Management', 'Strategy', 'Industrial Design'],
    applicantsCount: 22,
    aboutRole: 'Halden builds smart factory robotics and machine vision interfaces. As Design Manager, you will guide our 6-person design squad, cultivate career growth, and partner with the VP of Product on roadmapping.',
    responsibilities: [
      'Manage, mentor, and grow a team of 6 talented product designers and design researchers.',
      'Align design strategy with company milestones and quarterly OKRs.',
      'Uphold world-class design quality, consistency, and velocity across all squads.'
    ],
    requirements: [
      '2+ years of design management experience, with 6+ years overall in digital product design.',
      'Demonstrated talent for developing team members and building inclusive, high-trust cultures.',
      'Deep fluency with modern design systems and enterprise product discovery.'
    ],
    benefits: [
      '€90,000 – €110,000 base salary + executive equity participation.',
      'Hybrid setup in Berlin (Mitte) with relocation assistance available.',
      '30 days paid vacation and annual executive leadership coaching.'
    ],
    companyOverview: 'Halden is a German robotics software leader pioneering connected smart manufacturing.',
    experienceLevel: 'Management (6+ years)',
    teamSize: '80 people'
  }
];

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_1',
    participant: MOCK_USERS.sophieclarke,
    lastMessage: 'This message is for clickup update on software module.',
    lastMessageSubject: 'What is the message for? Can I have an update please?',
    lastMessageTime: 'Just now',
    unreadCount: 0,
    messages: [
      {
        id: 'm_1',
        senderId: 'user_sophie',
        receiverId: 'user_alex',
        subject: 'Article Feedback: Interface Restraint',
        text: 'Hi Alex! Just read your perspective on interface restraint. It deeply resonates with our editorial team.',
        timestamp: '10:35 AM',
        isRead: true,
      },
      {
        id: 'm_2',
        senderId: 'user_alex',
        receiverId: 'user_sophie',
        text: 'Are you okay?',
        timestamp: 'Just now',
        isRead: true,
      },
      {
        id: 'm_3',
        senderId: 'user_alex',
        receiverId: 'user_sophie',
        subject: 'asfaf',
        text: 'dfsdfs',
        timestamp: 'Just now',
        isRead: true,
      },
      {
        id: 'm_4_sc',
        senderId: 'user_alex',
        receiverId: 'user_sophie',
        subject: 'what is the issue fhufhudhsfusdhufhdsuf',
        text: 'hello there',
        timestamp: 'Just now',
        isRead: true,
      },
      {
        id: 'm_5_sc',
        senderId: 'user_alex',
        receiverId: 'user_sophie',
        subject: 'What is the message for? Can I have an update please?',
        text: 'This message is for clickup update on software module.',
        timestamp: 'Just now',
        isRead: true,
      }
    ]
  },
  {
    id: 'conv_2',
    participant: MOCK_USERS.chnouman,
    lastMessage: 'Sent over the updated design system token draft for your feedback.',
    lastMessageSubject: 'Design Tokens v2 Draft',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    messages: [
      {
        id: 'm_4',
        senderId: 'user_chnouman',
        receiverId: 'user_alex',
        subject: 'Design Tokens v2 Draft',
        text: 'Sent over the updated design system token draft for your feedback.',
        timestamp: 'Yesterday',
        isRead: true,
      }
    ]
  },
  {
    id: 'conv_3',
    participant: MOCK_USERS.noahtremblay,
    lastMessage: 'Let’s sync next Tuesday regarding the seed round intro.',
    lastMessageSubject: 'Seed Round Intro',
    lastMessageTime: 'Jul 2',
    unreadCount: 0,
    messages: [
      {
        id: 'm_5',
        senderId: 'user_noah',
        receiverId: 'user_alex',
        subject: 'Seed Round Intro',
        text: 'Let’s sync next Tuesday regarding the seed round intro.',
        timestamp: 'Jul 2',
        isRead: true,
      }
    ]
  }
];

export const MOCK_EVENTS: PitchEvent[] = [
  {
    id: 'evt_1',
    title: 'Pitchers Demo Day: Creator Startups 2026',
    organizer: MOCK_USERS.noahtremblay,
    date: 'Thursday, July 16, 2026',
    time: '6:00 PM – 8:30 PM BST',
    location: 'Shoreditch Tech Hub, London (and Live Stream)',
    isVirtual: true,
    attendeesCount: 340,
    isAttending: true,
    category: 'Venture Pitch',
    description: 'Ten curated early-stage founders present 5-minute pitches to top European angels and venture partners. Followed by networking breakouts.',
  },
  {
    id: 'evt_2',
    title: 'Executive Roundtable: The Future of Editorial Publishing',
    organizer: MOCK_USERS.sophieclarke,
    date: 'Tuesday, July 21, 2026',
    time: '4:00 PM – 5:30 PM BST',
    location: 'Virtual Broadcast via Pitchers Live',
    isVirtual: true,
    attendeesCount: 185,
    isAttending: false,
    category: 'Publishing',
    description: 'An intimate discussion on subscription models, micro-communities, and independent journalism with leading editorial directors.',
  },
  {
    id: 'evt_3',
    title: 'London Designers & Pitchers Meetup',
    organizer: CURRENT_USER,
    date: 'Saturday, August 1, 2026',
    time: '2:00 PM – 5:00 PM BST',
    location: 'The Hoxton, Holborn, London',
    isVirtual: false,
    attendeesCount: 78,
    isAttending: true,
    category: 'Community',
    description: 'Informal afternoon coffee, design critiques, and product demo discussions for London-based creators and builders.',
  }
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    type: 'like',
    user: MOCK_USERS.chnouman,
    actionText: 'liked your article',
    targetText: 'Designing for Restraint: Why Minimalist UI Wins',
    time: '15m ago',
    isRead: false,
  },
  {
    id: 'notif_2',
    type: 'comment',
    user: MOCK_USERS.sophieclarke,
    actionText: 'commented on your post:',
    targetText: '"Spot on. Physical stillness translates directly to digital focus."',
    time: '1h ago',
    isRead: false,
  },
  {
    id: 'notif_3',
    type: 'follow',
    user: MOCK_USERS.rohankapoor,
    actionText: 'started following you',
    time: '3h ago',
    isRead: false,
  },
  {
    id: 'notif_4',
    type: 'repost',
    user: MOCK_USERS.noahtremblay,
    actionText: 'reposted your thought on modular architecture',
    time: '1d ago',
    isRead: true,
  }
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'proj_testing_startup_flow',
    title: 'Testing Startup Flow',
    tagline: 'Creative Atelier',
    category: 'Creative Atelier',
    description: 'A forward-thinking creative atelier designing bold digital solutions, next-generation ventures, and high-impact design experiences.',
    creator: CURRENT_USER,
    starsCount: 0,
    followersCount: 0,
    employeesCount: '2-10',
    stage: 'Early Stage',
    tags: ['Creative', 'Design', 'Technology'],
    link: 'https://pitchedin.com/company/testing-startup-flow',
    slug: 'testing-startup-flow',
    industry: 'Creative Atelier',
    orgSize: '2-10 employees',
    orgType: 'Privately Held',
  },
  {
    id: 'proj_1',
    title: 'Kroma Design System',
    tagline: 'Multi-platform design tokens and accessible React components',
    description: 'An enterprise-grade component architecture built with strict tokenization, fluid typography, and built-in dark mode contrast validation.',
    category: 'Design Systems',
    creator: MOCK_USERS.elena,
    starsCount: 384,
    stage: 'Production v2.4',
    tags: ['Design Tokens', 'React', 'Tailwind', 'Accessibility'],
    link: 'https://kroma-tokens.dev',
  },
  {
    id: 'proj_2',
    title: 'Pitchers Studio',
    tagline: 'Next-gen founder presentation and collaborative pitch decks',
    description: 'Real-time pitch canvas allowing early-stage teams to create data-driven decks, benchmark investor terms, and share interactive demos.',
    category: 'Venture Tools',
    creator: CURRENT_USER,
    starsCount: 892,
    stage: 'Public Beta',
    tags: ['Pitch Deck', 'Collaboration', 'Venture', 'Figma'],
    link: 'https://pitchers.studio',
  },
  {
    id: 'proj_3',
    title: 'ZeroStack AI',
    tagline: 'Serverless model orchestration and multi-agent latency optimizer',
    description: 'High-throughput proxy layer for routing generative AI requests with deterministic fallbacks, prompt caching, and cost telemetry.',
    category: 'AI & Cloud Infrastructure',
    creator: MOCK_USERS.mumar,
    starsCount: 512,
    stage: 'Series Seed',
    tags: ['Rust', 'LLM', 'Distributed Systems', 'Cloud'],
    link: 'https://zerostack.ai',
  },
  {
    id: 'proj_4',
    title: 'VentureOS Syndicate',
    tagline: 'Frictionless SPV management and community angel syndication',
    description: 'Legal-engineered smart agreements for syndicate leads, automated cap-table updates, and LP banking rails across US and UK.',
    category: 'Fintech & Angel Investing',
    creator: MOCK_USERS.marcus,
    starsCount: 275,
    stage: 'Private Beta',
    tags: ['Fintech', 'Angel', 'Syndicate', 'Compliance'],
    link: 'https://ventureos.capital',
  },
  {
    id: 'proj_5',
    title: 'Minimalist Journal CMS',
    tagline: 'Distraction-free publishing platform for long-form creators',
    description: 'Markdown-native editorial studio with typography presets inspired by Swiss international design and zero third-party trackers.',
    category: 'Publishing',
    creator: MOCK_USERS.sophieclarke,
    starsCount: 640,
    stage: 'Open Source',
    tags: ['Markdown', 'Editorial', 'TypeScript', 'Typography'],
    link: 'https://journal-minimal.org',
  },
];
