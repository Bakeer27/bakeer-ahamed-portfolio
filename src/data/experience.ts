import type {
  AdditionalExperienceItem,
  ExperienceItem,
  ServiceItem,
} from '@/types/portfolio';

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'port-city-bpo',
    order: '01',
    statusLabel: 'Current Role',
    role: 'Associate Full Stack Developer',
    company: 'Port City BPO',
    location: 'Colombo, Sri Lanka • On-site',
    period: '1 Sep 2026 – Present',
    responsibilities: [
      'Replaced coarse role checks with a group-based RBAC resolver (100+ permissions across 32 backend controllers and 17 frontend modules) supporting per-user grant/deny overrides, permission implications, and strict partner-group isolation.',
      'Engineered a Socket.IO WebSocket gateway with cookie-authenticated handshakes, periodic session re-validation, and Redis Pub/Sub cross-instance broadcasting wired to TanStack Query cache invalidation for 100+ users.',
      'Eliminated request-blocking audit writes using an in-memory buffer over BullMQ batch queues, cursor-paginated PostgreSQL/Prisma queries, and scheduled retention exporting to checksummed .ndjson.gz archives.',
      'Hardened REST upload workflows (up to 100 MB) with Sharp compression, ClamAV TCP scanning (60s circuit breaker), S3 storage, BullMQ orphan cleanup, and CSV bulk user onboarding with strict DTO validation.',
      'Built a React Native (Expo) monitoring companion with local SQLite persistence, SecureStore tokens, background tasks, deduplicated push/webhook alerts, EAS Build profiles, and Vitest/Jest test suites in an Agile PR workflow.',
    ],
    stack: [
      'Next.js',
      'NestJS',
      'TypeScript',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'Socket.IO',
      'BullMQ',
      'React Native (Expo)',
    ],
  },
  {
    id: 'ics-codesstream',
    order: '02',
    statusLabel: 'Sole Engineer',
    role: 'Software Engineer',
    company: 'ICS & Codesstream Pvt Ltd',
    location: 'Colombo, Sri Lanka • Full-Time',
    period: '2024 – Aug 2026',
    responsibilities: [
      'Owned an enterprise certificate verification & management platform (Laravel 11, PHP 8.3, Livewire 3, MySQL) from schema architecture to production at new.icscertify.com, replacing manual issuance and verification.',
      'Led a system-wide security audit spanning ~168 routes and uncovered a critical authorization gap exposing admin-only actions; patched route-level RBAC controls prior to production exploitation.',
      'Built a reusable GitHub Actions CI/CD deployment pipeline adopted across multiple client projects with clean builds, atomic uploads, automatic pre-deploy backups, and single-command rollback.',
      'Independently scoped, built, and shipped client platforms including pinkvelvet.lk (live PayHere IPG), rahatransfers.com (WhatsApp lead capture), and leway.ch (multi-currency, multi-language Swiss travel site).',
    ],
    stack: ['Laravel 11', 'PHP 8.3', 'Livewire 3', 'Filament', 'MySQL', 'GitHub Actions', 'PayHere IPG'],
  },
  {
    id: 'hotspur-technology',
    order: '03',
    statusLabel: 'Client Delivery',
    role: 'Project-Based Developer',
    company: 'Hotspur Technology',
    location: 'Colombo, Sri Lanka',
    period: '2023 – 2024',
    responsibilities: [
      'Delivered frontend builds (HTML5, CSS3, JavaScript) and backend REST/application features (CodeIgniter, Laravel) directly with clients from requirements to shipped production web projects.',
      'Earned a direct referral into a full-time engineering role at Codesstream Pvt Ltd based on delivery quality and client ownership.',
    ],
    stack: ['Laravel', 'CodeIgniter', 'JavaScript', 'HTML5', 'CSS3'],
  },
  {
    id: 'dialog-axiata',
    order: '04',
    statusLabel: 'Enterprise Ops',
    role: 'Data Operations',
    company: 'Dialog Axiata PLC',
    location: 'Colombo, Sri Lanka',
    period: '2018 – 2021',
    responsibilities: [
      'Managed high-accuracy operational data workflows inside Sri Lanka’s largest telecommunications environment, building the analytical rigor and process discipline later applied to software engineering.',
    ],
    stack: ['Data Operations', 'Process Discipline', 'Enterprise Telecom'],
  },
];

export const ADDITIONAL_EXPERIENCES: AdditionalExperienceItem[] = [
  {
    title: 'Postman API Fundamentals — Student Expert',
    period: 'Certification',
    description:
      'Verified API design, testing, and contract validation — applied daily across NestJS REST APIs, Fastify services, and DTO schemas.',
  },
  {
    title: 'Security Auditing & Reusable CI/CD',
    period: 'Engineering Craft',
    description:
      'Route-level RBAC audits (~168 routes), atomic GitHub Actions rollback pipelines, Jenkins CI/CD, Docker, and EAS Build automation.',
    url: 'https://github.com/Bakeer27',
    urlLabel: 'GitHub Profile',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    index: '01',
    title: 'Full-Stack Web Platforms',
    summary:
      'End-to-end production systems from relational database architecture to crisp, responsive Next.js, React, and Laravel interfaces.',
    deliverables: ['Next.js & NestJS', 'PostgreSQL & Prisma', 'Laravel 11 & Livewire'],
  },
  {
    index: '02',
    title: 'Security, RBAC & Real-Time Architecture',
    summary:
      'Multi-tenant permission resolvers, WebSocket gateways, Redis Pub/Sub synchronization, and non-blocking BullMQ background queues.',
    deliverables: ['Group-Based RBAC', 'Socket.IO + Redis', 'BullMQ Audit Archiving'],
  },
  {
    index: '03',
    title: 'Cross-Platform Mobile Apps',
    summary:
      'Offline-capable React Native (Expo) and Flutter mobile applications with SQLite persistence, SecureStore auth, and EAS Build pipelines.',
    deliverables: ['React Native & Expo', 'Flutter + Fastify', 'SQLite & Push Alerts'],
  },
  {
    index: '04',
    title: 'Resilient Media, Queues & CI/CD',
    summary:
      'Virus-scanned S3 upload pipelines, automated testing with Vitest and Jest, Docker workflows, and atomic GitHub Actions rollbacks.',
    deliverables: ['ClamAV + Sharp + S3', 'GitHub Actions & Jenkins', 'Vitest & Jest Suites'],
  },
  {
    index: '05',
    title: 'E-Commerce & Payment Integrations',
    summary:
      'Conversion-ready client platforms featuring live PayHere IPG payments, Filament admin panels, and multi-currency / multi-language routing.',
    deliverables: ['PayHere IPG', 'Filament Admin', 'i18n & Multi-Currency'],
  },
];
