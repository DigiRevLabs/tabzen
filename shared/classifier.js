// Smart local tab classification rules (100% offline, zero external API calls)

export const CATEGORY_RULES = [
  {
    name: 'AI',
    color: 'cyan',
    hosts: ['chatgpt.com', 'openai.com', 'claude.ai', 'anthropic.com', 'gemini.google.com', 'perplexity.ai', 'huggingface.co', 'poe.com', 'grok.com']
  },
  {
    name: 'Dev',
    color: 'blue',
    hosts: ['github.com', 'gitlab.com', 'stackoverflow.com', 'vercel.com', 'cloudflare.com', 'npmjs.com', 'developer.mozilla.org', 'developer.apple.com', 'localhost', '127.0.0.1', 'codepen.io', 'supabase.com', 'linear.app']
  },
  {
    name: 'Docs',
    color: 'purple',
    hosts: ['docs.google.com', 'notion.so', 'notion.site', 'figma.com', 'confluence', 'wikipedia.org', 'medium.com', 'substack.com', 'arxiv.org']
  },
  {
    name: 'Work',
    color: 'green',
    hosts: ['mail.google.com', 'calendar.google.com', 'drive.google.com', 'slack.com', 'meet.google.com', 'zoom.us', 'teams.microsoft.com', 'outlook.live.com', 'jira', 'trello.com']
  },
  {
    name: 'Media',
    color: 'red',
    hosts: ['youtube.com', 'youtu.be', 'netflix.com', 'spotify.com', 'twitch.tv', 'vimeo.com', 'soundcloud.com', 'music.apple.com']
  },
  {
    name: 'Social',
    color: 'pink',
    hosts: ['x.com', 'twitter.com', 'reddit.com', 'linkedin.com', 'instagram.com', 'threads.net', 'bsky.app', 'discord.com', 'news.ycombinator.com']
  },
  {
    name: 'Shop',
    color: 'yellow',
    hosts: ['amazon.com', 'amazon.ca', 'amazon.co.uk', 'ebay.com', 'etsy.com', 'shopify.com', 'bestbuy.com', 'walmart.com', 'target.com']
  }
];

export function classifyUrl(rawUrl) {
  if (!rawUrl) return { name: 'Other', color: 'grey' };
  let hostname = '';
  try {
    const parsed = new URL(rawUrl);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { name: 'Browser', color: 'grey' };
    }
    hostname = parsed.hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return { name: 'Other', color: 'grey' };
  }

  for (const rule of CATEGORY_RULES) {
    if (rule.hosts.some((h) => hostname === h || hostname.endsWith(`.${h}`) || hostname.includes(h))) {
      return { name: rule.name, color: rule.color };
    }
  }

  // Fallback: clean domain label if multiple tabs share a domain
  const parts = hostname.split('.');
  const root = parts.length >= 2 ? parts[parts.length - 2] : hostname;
  const label = root.charAt(0).toUpperCase() + root.slice(1);
  return { name: label || 'Other', color: 'grey', isFallback: true };
}

