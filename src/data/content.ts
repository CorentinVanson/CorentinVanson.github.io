export const links = {
  github: 'https://github.com/CorentinVanson',
  x: 'https://x.com/CorentinVanson',
  linkedin: 'https://www.linkedin.com/in/corentin-vanson-8786a0b8/',
} as const

export const navItems = [
  { id: 'work', label: 'Work' },
  { id: 'ai-workflow', label: 'AI tools' },
  { id: 'field-notes', label: 'Notes' },
  { id: 'about', label: 'About' },
] as const

export type SeriesId = 'ai' | 'react' | 'build'

export const seriesMeta: Record<
  SeriesId,
  { tag: string; color: 'cobalt' | 'vermilion' | 'mustard' }
> = {
  ai: { tag: 'AI tools', color: 'cobalt' },
  react: { tag: 'React', color: 'vermilion' },
  build: { tag: 'Offline', color: 'mustard' },
}

export const projects = [
  {
    name: 'RPGMultitool',
    kicker: 'Web app for tabletop role-playing games',
    summary:
      'Helps a game master run a campaign. After the first visit, notes, scenes, and the screen shown to players still work if the network drops.',
    highlights: [
      'The browser keeps a local copy of notes, scenes, teams, and the player screen, then syncs when the network returns.',
      'If the database has not been filled yet, Markdown files in the project remain the backup source.',
      'Built with TypeScript, Nuxt, and a Node.js server, and published on Vercel.',
    ],
    tags: ['Works offline', 'AI instructions', 'TypeScript', 'Node.js'],
    live: 'https://rpg-multitool.vercel.app',
    github: 'https://github.com/CorentinVanson/RPGMultitool',
    series: 'build' as SeriesId,
  },
  {
    name: 'Héraults de Lambert',
    kicker: 'Phone and web app for a community club',
    summary:
      'One React Native app for the Héraults de Lambert community, used on phones and in the browser.',
    highlights: [
      'Built with Expo and React Native, so the same screens run on mobile and on the web.',
      'A Node.js server reads and writes a Google Sheet. The website keeps a short cache, so edits can take a moment to appear.',
      'Includes a game library, club pages, and simulated 3D dice.',
    ],
    tags: ['React Native', 'Expo', 'TypeScript', 'Phone and web'],
    live: 'https://heraultsdelambert.vercel.app',
    github: 'https://github.com/CorentinVanson/heraultsdelambert',
    series: 'react' as SeriesId,
  },
] as const

export const workflowPillars = [
  {
    id: 'context',
    title: 'Project instructions',
    file: '.github/copilot-instructions.md',
    summary:
      'The RPGMultitool repository includes a file that tells an AI tool the project rules, including that the site must keep working offline after the first load.',
    preview: `Project: RPGMultitool
Used at the game table, sometimes without a network.
Every feature must keep working after the first load.

- Load content from stable collection URLs.
- Do not create a separate URL for each entry.
- Do not load fonts, scripts, or data from outside services.

After a change, confirm the new pages and files
are saved for offline use.`,
  },
  {
    id: 'skills',
    title: 'Separate instruction files',
    file: '.github/skills',
    summary:
      'Separate files tell an AI tool when to open them, which sources to use, and what not to invent.',
    preview: `Name: historia-campaign-lore
Use when answering questions about Historia
rules, lore, characters, or campaign content.

Search the books in books/ before using
general knowledge.

- Never invent a family, species, or faction.
- If the books do not contain the fact, say so.
- Do not commit files from books/.`,
  },
] as const

export const aiFlowSteps = [
  { id: 'need', owner: 'Me', text: 'Describe the need' },
  { id: 'ask', owner: 'AI', text: 'Ask questions' },
  { id: 'answer', owner: 'Me', text: 'Answer' },
  { id: 'split', owner: 'AI', text: 'Split the work into tasks' },
  { id: 'build', owner: 'AI', text: 'Build one task' },
  { id: 'review', owner: 'Me', text: 'Review the task' },
  { id: 'approve', owner: 'Me', text: 'Approve the result' },
  { id: 'tests', owner: 'AI', text: 'Write the tests' },
  { id: 'docs', owner: 'AI', text: 'Update the docs' },
  { id: 'final', owner: 'Me', text: 'Give final approval' },
  { id: 'improve', owner: 'Me + AI', text: "Improve the AI's skills and instructions" },
] as const

export type NoteBlock =
  | { type: 'tldr'; text: string }
  | { type: 'p'; text: string }
  | { type: 'rules'; items: Array<{ lead: string; text: string }> }
  | {
      type: 'compare'
      before: { label: string; text: string }
      after: { label: string; text: string }
    }
  | { type: 'code'; filename: string; code: string }

export type Note = {
  id: string
  series: SeriesId
  title: string
  hook: string
  readTime: string
  blocks: NoteBlock[]
}

export const notes: Note[] = [
  {
    id: 'repo-context',
    series: 'ai',
    title: 'Write the offline rule into the project',
    hook: 'The AI tool needs the same rules as a teammate.',
    readTime: '1 min',
    blocks: [
      {
        type: 'tldr',
        text: 'RPGMultitool stores its project rules in .github/copilot-instructions.md.',
      },
      {
        type: 'p',
        text: 'The site is used during a live game, sometimes without a network. The instructions say every feature must keep working after the first load.',
      },
      {
        type: 'rules',
        items: [
          {
            lead: 'Say how the site is used.',
            text: 'A game master runs a campaign, sometimes offline.',
          },
          {
            lead: 'Keep content URLs stable.',
            text: 'Load a whole collection. Do not add a URL for each entry.',
          },
          {
            lead: 'Check the build.',
            text: 'New pages and files must be saved for offline use.',
          },
        ],
      },
      {
        type: 'compare',
        before: {
          label: 'Too vague',
          text: '“Use TypeScript. Make it work offline.”',
        },
        after: {
          label: 'Specific',
          text: '“Every feature must work after the first load. Save the new files for offline use.”',
        },
      },
      {
        type: 'code',
        filename: '.github/copilot-instructions.md',
        code: `Every feature must keep working
after the first load.

- Stable collection URLs only
- No separate URL for each entry
- No outside fonts or services

After a change, confirm new pages
and files are saved for offline use.`,
      },
    ],
  },
  {
    id: 'agent-skills',
    series: 'ai',
    title: 'Give the AI tool a source to check',
    hook: 'Campaign answers should come from the rule books.',
    readTime: '1 min',
    blocks: [
      {
        type: 'tldr',
        text: 'RPGMultitool keeps reusable AI instructions in .github/skills.',
      },
      {
        type: 'p',
        text: 'The historia-campaign-lore file tells the tool to search the campaign rule books before answering from general knowledge.',
      },
      {
        type: 'rules',
        items: [
          {
            lead: 'Say when to use it.',
            text: 'Open it for rules, lore, characters, and campaign writing.',
          },
          {
            lead: 'Open the books first.',
            text: 'Search books/ before using general tabletop knowledge.',
          },
          {
            lead: 'Say when a fact is missing.',
            text: 'If the books do not contain the fact, say so. Do not invent it.',
          },
        ],
      },
      {
        type: 'compare',
        before: {
          label: 'One long prompt',
          text: 'Project rules, lore, and copyright limits in one message.',
        },
        after: {
          label: 'A named file',
          text: 'One job, the source to open, and what not to invent.',
        },
      },
      {
        type: 'code',
        filename: 'historia-campaign-lore',
        code: `Search books/ before answering
from general knowledge.

- Never invent lore or factions.
- If the books miss a fact, say so.
- Summarize rules. Do not quote long passages.
- Do not commit files from books/.`,
      },
    ],
  },
  {
    id: 'two-surfaces',
    series: 'react',
    title: 'One app for phone and browser',
    hook: 'Héraults de Lambert uses one React Native codebase.',
    readTime: '1 min',
    blocks: [
      {
        type: 'tldr',
        text: 'Héraults de Lambert is one Expo app for mobile and the web.',
      },
      {
        type: 'p',
        text: 'Club pages, the game library, and the 3D dice are part of the same app on a phone and in the browser.',
      },
      {
        type: 'rules',
        items: [
          {
            lead: 'Share the screens.',
            text: 'Expo, React Native, and React Native Web.',
          },
          {
            lead: 'Share the visual pieces.',
            text: 'Gluestack UI, NativeWind, and Tailwind.',
          },
          {
            lead: 'Keep data on the server.',
            text: 'A Node.js server reads and writes a Google Sheet. The website caches those reads.',
          },
        ],
      },
      {
        type: 'compare',
        before: {
          label: 'Two separate apps',
          text: 'The phone app and the website can drift apart.',
        },
        after: {
          label: 'One app',
          text: 'The same screens and the same server serve both.',
        },
      },
      {
        type: 'code',
        filename: 'front/package.json',
        code: `{
  "scripts": {
    "web": "expo start --web"
  },
  "dependencies": {
    "expo": "~52.0.47",
    "react-native": "0.76.9",
    "react-native-web": "~0.19.13",
    "nativewind": "^4.1.23"
  }
}`,
      },
    ],
  },
  {
    id: 'offline-table',
    series: 'build',
    title: 'Keep the game session working offline',
    hook: 'RPGMultitool is used at the table, not only on a demo network.',
    readTime: '1 min',
    blocks: [
      {
        type: 'tldr',
        text: 'If the network drops, notes, scenes, and the player screen still have to open.',
      },
      {
        type: 'p',
        text: 'The project does this with stable URLs, a local copy in the browser, and Markdown files as a backup source.',
      },
      {
        type: 'rules',
        items: [
          {
            lead: 'Keep a local copy.',
            text: 'The browser stores the data and syncs when the network returns.',
          },
          {
            lead: 'Keep a backup source.',
            text: 'Markdown in src/content/ is used if the database is not filled yet.',
          },
          {
            lead: 'Save the site for offline use.',
            text: 'After the first load, pages, scripts, styles, and images stay available.',
          },
        ],
      },
      {
        type: 'compare',
        before: {
          label: 'Needs a network',
          text: 'A dropped connection hides the notes.',
        },
        after: {
          label: 'Works at the table',
          text: 'Notes, scenes, and the player screen stay available offline.',
        },
      },
      {
        type: 'code',
        filename: 'Offline checks',
        code: `After a change, confirm:
[ ] Pages are saved ahead of time
[ ] Content uses stable URLs
[ ] Notes survive an offline reload
[ ] No outside fonts or services
[ ] New files are saved for offline use`,
      },
    ],
  },
]

export const stackItems = [
  {
    id: 'react',
    name: 'React',
    detail: 'Used for front-end interfaces.',
  },
  {
    id: 'rn',
    name: 'React Native',
    detail: 'Used on Héraults de Lambert for phone and web.',
  },
  {
    id: 'ts',
    name: 'TypeScript',
    detail: 'Used on the featured projects.',
  },
  {
    id: 'node',
    name: 'Node.js',
    detail: 'Servers behind the featured projects.',
  },
  {
    id: 'pwa',
    name: 'Offline web apps',
    detail: 'RPGMultitool keeps working after the first load.',
  },
  {
    id: 'ai',
    name: 'AI tools',
    detail: 'Project instructions, separate AI files, and how I work with AI.',
  },
] as const
