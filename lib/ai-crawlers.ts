// AI policy (owner decision 2026-11-29): search engines and AI assistants that fetch a page for a
// user may read the site; crawlers that collect pages to train models may not. The Vercel Firewall
// "AI Crawlers" ruleset blocks training crawlers that ignore robots.txt; its list is Vercel's own and
// also covers search crawlers (Applebot, Diffbot), so the firewall bypass rule lets those through.
export const aiTrainingCrawlers = [
  'GPTBot',
  'CCBot',
  'Google-Extended',
  'Applebot-Extended',
  'ClaudeBot',
  'anthropic-ai',
  'Bytespider',
  'meta-externalagent',
  'cohere-training-data-crawler',
  'omgili',
  'Webzio-Extended',
  'MistralAI-Training',
  'KimiBot',
  'Amazonbot',
  'AI2Bot',
];
