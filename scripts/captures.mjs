// Every app screenshot this site uses. Each one is a file the app's own repo has
// committed under docs/screenshots, taken by its `make screenshots` pipeline from
// demo data. Nothing here is captured by hand. `npm run assets:sync` copies them.
export const CAPTURES = {
  mullion: {
    repo: 'mullion-session-manager',
    files: [
      'git-panel-light-desktop.png',
      'session-list-light-mobile.png',
      'terminal-light-mobile.png',
    ],
  },
  pocket: {
    repo: 'pocket-portfolio-tracker',
    files: [
      'holdings-light-desktop.png',
      'holdings-light-mobile.png',
      'insights-light-mobile.png',
      'tax-light-mobile.png',
    ],
  },
  runway: {
    repo: 'runway-ai-usage-tracker',
    files: [
      'dashboard-dark-desktop.png',
      'insights-dark-desktop.png',
      'dashboard-dark-mobile.png',
      'provider-dark-mobile.png',
      'insights-dark-mobile.png',
    ],
  },
  branchdam: { repo: 'branchDAM', files: ['audit-queue-light-desktop.png'] },
  'branchdam-mobile': {
    repo: 'branchdam-mobile',
    files: ['audit-queue.png', 'sync-status.png'],
  },
  aerie: {
    repo: 'aerie-media-dashboard',
    files: [
      'home-dark-desktop.png',
      'streams-dark-desktop.png',
      'home-dark-mobile.png',
      'streams-dark-mobile.png',
    ],
  },
};
