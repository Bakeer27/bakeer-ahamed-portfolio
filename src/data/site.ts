import type { EducationItem, NavItem } from '@/types/portfolio';

export const SITE_CONFIG = {
  brandMark: 'BA.',
  initials: 'BA',
  fullName: 'Bakeer Ahamed',
  roleTitle: 'Full-Stack Software Engineer',
  roleHeadlinePrimary: 'Full-Stack',
  roleHeadlineAccent: 'Software Engineer',
  roleSubtitle: 'Next.js · NestJS · PostgreSQL · Laravel · React Native',
  availability: 'AVAILABLE FOR OPPORTUNITIES',
  location: 'Colombo, Sri Lanka',
  heroHeadline: 'BUILD.',
  heroLeftCopy:
    'I engineer end-to-end web and mobile systems — from relational database schemas to real-time interfaces.',
  heroLeftCta: 'EXPLORE MY WORK',
  heroRightCopy:
    'Full-Stack Software Engineer with 2+ years of production experience across TypeScript, Next.js, NestJS, PostgreSQL, Redis, Laravel, and React Native (Expo).',
  heroTechIndicators: ['NEXT.JS', 'NESTJS', 'POSTGRESQL', 'LARAVEL', 'REACT NATIVE'],
  aboutHeading: 'A LITTLE ABOUT ME',
  aboutIntro:
    "I'm Bakeer Ahamed, a Full-Stack Software Engineer with 2+ years of production experience delivering end-to-end web and mobile systems — currently engineering enterprise TypeScript platforms at Port City BPO.",
  aboutPhilosophy:
    'Previously, I spent two years as the sole engineer across ICS & Codesstream Pvt Ltd, owning full-stack Laravel platforms, ~168-route security audits, reusable GitHub Actions CI/CD pipelines, and client launches. Equally comfortable owning a codebase independently and shipping inside an Agile, peer-reviewed team.',
  education: [
    {
      degree: 'BEng (Hons) Software Engineering',
      institution: 'London Metropolitan University — Second Class Upper',
      period: '2024 – 2025',
    },
    {
      degree: 'Pearson BTEC HND in Software Engineering',
      institution: 'ESOFT Metro Campus, Colombo',
      period: '2021 – 2023',
    },
    {
      degree: 'Pearson Diploma in IT with E-Commerce (DiTEC)',
      institution: 'ESOFT Metro Campus, Colombo',
      period: '2018',
    },
  ] as EducationItem[],
  highlightCard: {
    badge: 'Security & Scale',
    title: '100+ Permission RBAC & ~168-Route Audit',
    detail: 'BEng (Hons) Second Class Upper • Postman API Student Expert',
  },
  currentRoleSummary: {
    title: 'Associate Full Stack Developer',
    company: 'Port City BPO',
    period: '1 Sep 2026 – Present',
  },
  contact: {
    headline: 'HAVE A PROJECT IN MIND?',
    supporting: "Let's build something resilient together.",
    email: 'bakeerahamed42@gmail.com',
    phone: '+94 76 652 7382',
    linkedinUrl: 'https://www.linkedin.com/in/bakeer-ahamed-84b175173',
    linkedinDisplay: 'linkedin.com/in/bakeer-ahamed-84b175173',
    githubUrl: 'https://github.com/Bakeer27',
    githubDisplay: 'github.com/Bakeer27',
    location: 'Colombo, Sri Lanka',
  },
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'WORK', href: '#work', sectionId: 'work' },
  { label: 'ABOUT', href: '#about', sectionId: 'about' },
  { label: 'SERVICES', href: '#services', sectionId: 'services' },
  { label: 'CONTACT', href: '#contact', sectionId: 'contact' },
];
