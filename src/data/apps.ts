import type { ImageMetadata } from 'astro';
import mullion from '../assets/logos/mullion.svg';
import pocket from '../assets/logos/pocket.svg';
import runway from '../assets/logos/runway.svg';
import branchdam from '../assets/logos/branchdam.svg';
import aerie from '../assets/logos/aerie.svg';
import sanctuary from '../assets/logos/sanctuary.svg';

export type AppId =
  'mullion' | 'pocket' | 'runway' | 'branchdam' | 'aerie' | 'sanctuary';

export interface App {
  id: AppId;
  name: string;
  /** One line, shown in the rack on the landing page. */
  line: string;
  /** The rack's status lamp: `hot` wants attention, `off` is not released yet. */
  status: string;
  lamp: 'ok' | 'hot' | 'off';
  /** Meta description of the app's own page. */
  description: string;
  stack: string;
  source: string;
  logo: ImageMetadata;
}

const GH = 'https://github.com/s3ntin3l8/';

/** In the order they appear on the landing page. */
export const apps: App[] = [
  {
    id: 'mullion',
    name: 'Mullion',
    line: 'Close the tab. The agent keeps going.',
    status: '1 session needs you',
    lamp: 'hot',
    description:
      'Mullion runs your AI coding agents on your own server and shows every session in one browser dashboard, on the desktop or the phone.',
    stack: 'TypeScript, Fastify, React, xterm.js',
    source: `${GH}mullion-session-manager`,
    logo: mullion,
  },
  {
    id: 'pocket',
    name: 'Pocket',
    line: 'Every asset. One honest number.',
    status: '+0.63% today',
    lamp: 'ok',
    description:
      'Pocket is a self-hosted portfolio tracker for equities, gold, bonds, funds and cash, with German and Indonesian tax built in.',
    stack: 'TypeScript, Next.js, Fastify, Postgres',
    source: `${GH}pocket-portfolio-tracker`,
    logo: pocket,
  },
  {
    id: 'runway',
    name: 'Runway',
    line: 'Know you’ll run dry before you do.',
    status: 'ChatGPT out in 6 h',
    lamp: 'hot',
    description:
      'Runway tracks AI usage and quotas across sixteen providers and tells you when a limit will hit before it does.',
    stack: 'Python, FastAPI, React, SQLite',
    source: `${GH}runway-ai-usage-tracker`,
    logo: runway,
  },
  {
    id: 'branchdam',
    name: 'branchDAM',
    line: 'Every export remembers its RAW.',
    status: '60% sure, asking you',
    lamp: 'hot',
    description:
      'branchDAM is a self-hosted photo and video library that traces every edit, proxy and export back to its original.',
    stack: 'Go, SQLite, React, Kotlin, SwiftUI',
    source: `${GH}branchDAM`,
    logo: branchdam,
  },
  {
    id: 'aerie',
    name: 'Aerie',
    line: '“Is Plex down?” Answered.',
    status: '4 streams, 10/10 up',
    lamp: 'ok',
    description:
      'Aerie puts a home media stack on one page: uptime, live streams, requests and what is coming next.',
    stack: 'TypeScript, Next.js, Auth.js, SQLite',
    source: `${GH}aerie-media-dashboard`,
    logo: aerie,
  },
  {
    id: 'sanctuary',
    name: 'Sanctuary',
    line: 'A pile of letters. Three things that matter.',
    status: 'Pre-release',
    lamp: 'off',
    description:
      'Sanctuary reads legal mail with AI models on your own machine and turns it into claims, deadlines and costs.',
    stack: 'Python, FastAPI, React, Postgres, Ollama. Pre-release.',
    source: `${GH}sanctuary`,
    logo: sanctuary,
  },
];

export const appById = (id: AppId): App => apps.find((a) => a.id === id)!;
