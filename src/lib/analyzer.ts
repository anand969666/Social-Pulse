import { fetchInstagram } from "./instagram";
// SOCIALPULSE Analyzer Service
// Fetches data ONLY via officially permitted APIs or authorized public sources.
// - YouTube: YouTube Data API v3 (requires YOUTUBE_API_KEY) OR public lemnoslife proxy (no key, public)
// - Other platforms: No public API without OAuth token -> returns Data Unavailable (never fabricated)
// - Demo mode: deterministic sample data clearly flagged isDemo=true (never presented as real)

export type Platform = "instagram" | "youtube" | "tiktok" | "twitter" | "linkedin" | "facebook";

export interface ParsedProfile {
  platform: Platform;
  username: string;
  profileUrl: string;
  channelId?: string;
  handle?: string;
}

export interface PostItem {
  id: string;
  title: string;
  url: string;
  thumbnailUrl?: string;
  publishedAt: string;
  likes: number;
  comments: number;
  views: number;
  shares: number;
  engagementRate: number;
}

export interface AnalysisResult {
  profile: {
    platform: Platform;
    username: string;
    displayName: string;
    profileUrl: string;
    avatarUrl: string | null;
    bio: string | null;
    isVerified: boolean;
    isPrivate: boolean;
  };
  stats: {
    followers: number | null;
    following: number | null;
    totalPosts: number | null;
    totalViews: number | null;
    avgLikes: number | null;
    avgComments: number | null;
    avgViews: number | null;
    engagementRate: number | null;
    growthRate: number | null;
  };
  posts: PostItem[];
  growthSeries: { label: string; followers: number }[];
  monthlySeries: { label: string; posts: number; likes: number; comments: number; views: number }[];
  unavailableMetrics: string[];
  dataSource: string;
  isDemo: boolean;
  fetchedAt: string;
  warnings: string[];
}

const PLATFORM_DOMAINS: Record<string, Platform> = {
  "instagram.com": "instagram",
  "youtube.com": "youtube",
  "youtu.be": "youtube",
  "tiktok.com": "tiktok",
  "twitter.com": "twitter",
  "x.com": "twitter",
  "linkedin.com": "linkedin",
  "facebook.com": "facebook",
  "fb.com": "facebook",
};

export function parseProfileUrl(input: string, selectedPlatform?: string): ParsedProfile | { error: string } {
  const raw = input.trim();
  if (!raw) return { error: "Please enter a profile URL or username." };

  let urlStr = raw;
  // If user entered just a username/handle, construct URL based on selected platform
  const isUrl = /^https?:\/\//i.test(raw) || raw.includes(".com/") || raw.includes(".be/");
  if (!isUrl) {
    const platform = (selectedPlatform || "youtube") as Platform;
    const handle = raw.replace(/^@/, "");
    if (!handle) return { error: "Invalid username." };
    const baseMap: Record<string, string> = {
      instagram: `https://instagram.com/${handle}`,
      youtube: `https://youtube.com/@${handle}`,
      tiktok: `https://tiktok.com/@${handle}`,
      twitter: `https://twitter.com/${handle}`,
      linkedin: `https://linkedin.com/in/${handle}`,
      facebook: `https://facebook.com/${handle}`,
    };
    urlStr = baseMap[platform] || `https://youtube.com/@${handle}`;
  } else if (!/^https?:\/\//i.test(urlStr)) {
    urlStr = "https://" + urlStr;
  }

  let url: URL;
  try {
    url = new URL(urlStr);
  } catch {
    return { error: "Invalid URL format. Please enter a valid profile URL (e.g. https://youtube.com/@username)." };
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  let platform: Platform | undefined = PLATFORM_DOMAINS[host];
  if (!platform && selectedPlatform) {
    platform = selectedPlatform as Platform;
  }
  if (!platform) {
    return { error: `Unsupported domain "${host}". Supported: Instagram, YouTube, TikTok, X/Twitter, LinkedIn, Facebook.` };
  }

  const segments = url.pathname.split("/").filter(Boolean);
  let username = segments[0] || "";
  let channelId: string | undefined;
  let handle: string | undefined;

  if (platform === "youtube") {
    if (segments[0] === "channel" && segments[1]) {
      channelId = segments[1];
      username = segments[1];
    } else if (segments[0] === "c" && segments[1]) {
      username = segments[1];
    } else if (segments[0]?.startsWith("@")) {
      handle = segments[0];
      username = segments[0].replace("@", "");
    } else if (segments[0] === "user" && segments[1]) {
      username = segments[1];
    } else if (segments[0]) {
      username = segments[0].replace("@", "");
      if (segments[0].startsWith("@")) handle = segments[0];
    }
  } else if (platform === "linkedin") {
    // /in/username or /company/username
    if (segments[0] === "in" || segments[0] === "company") username = segments[1] || "";
    else username = segments[0] || "";
  } else {
    username = (segments[0] || "").replace("@", "");
  }

  if (!username) return { error: "Could not extract username from URL. Please check the URL." };

  return { platform, username, profileUrl: urlStr, channelId, handle };
}

// ---------- Deterministic demo data (clearly labeled) ----------
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export function generateDemoAnalysis(parsed: ParsedProfile): AnalysisResult {
  const seed = hashString(parsed.username + parsed.platform);
  const rand = seededRandom(seed);
  const isYT = parsed.platform === "youtube";

  const followers = Math.floor(12000 + rand() * 2400000);
  const following = Math.floor(100 + rand() * 2000);
  const totalPosts = Math.floor(40 + rand() * 900);
  const avgViews = Math.floor(8000 + rand() * 450000);
  const avgLikes = Math.floor(avgViews * (0.02 + rand() * 0.08));
  const avgComments = Math.floor(avgLikes * (0.05 + rand() * 0.15));
  const totalViews = avgViews * totalPosts;
  const engagementRate = followers > 0 ? ((avgLikes + avgComments) / followers) * 100 : 0;
  const growthRate = 2 + rand() * 18;

  const titlesYT = [
    "I Tried This For 30 Days — Honest Results",
    "10 Mistakes Beginners Always Make",
    "The Complete Beginner's Guide (2026)",
    "Behind The Scenes: A Day In My Life",
    "I Asked 100 Experts The Same Question",
    "This Changed Everything For Me",
    "Full Breakdown + Step By Step Tutorial",
    "What Nobody Tells You About This",
    "My Honest Review After 6 Months",
    "5 Tools I Can't Live Without",
    "Q&A: Answering Your Biggest Questions",
    "How I Grew From Zero — Full Strategy",
  ];
  const titlesIG = [
    "New post ✨ swipe for the full look",
    "Behind the scenes from today",
    "This week's favorites — saved for later",
    "Morning routine that actually works",
    "POV: when it all finally clicks",
    "Photo dump from the weekend",
    "5 things I wish I knew earlier",
    "GRWM for a busy day",
    "The details matter most",
    "Throwback to this moment",
    "What I wear on repeat",
    "Studio session — new work coming",
  ];
  const titlesTT = [
    "POV: you finally get it 😭",
    "Things I do every morning",
    "Rating my own fits — honest edition",
    "This hack saves so much time",
    "Day in my life as a creator",
    "Wait for the ending…",
    "3 mistakes killing your growth",
    "Replying to comments part 4",
    "The routine that changed everything",
    "Stop scrolling, do this instead",
    "Unpopular opinions I stand by",
    "How I edit my videos (full process)",
  ];
  const titlesX = [
    "Hot take: most advice online is backwards.",
    "Thread: everything I learned building in public 🧵",
    "Unpopular opinion that will save you years.",
    "The framework I use for every decision:",
    "I analyzed 1000 posts. Here's what worked.",
    "Stop optimizing. Start shipping.",
    "A simple system for consistent growth:",
    "What I wish someone told me at the start.",
    "Numbers don't lie. Here's the breakdown.",
    "Building in public — week 12 update.",
    "The most underrated skill in 2026:",
    "If I started from zero today, I'd do this:",
  ];
  const titlesLI = [
    "How we scaled our team from 5 to 50",
    "Lessons from 10 years in product",
    "The leadership framework nobody teaches",
    "Why I stopped chasing vanity metrics",
    "Building culture in a remote-first team",
    "What AI can't replace in leadership",
    "My decision-making playbook",
    "The meeting format that doubled our output",
    "Hiring mistakes I won't repeat",
    "From IC to manager: the hardest transition",
    "How to give feedback that actually lands",
    "The future of work is async — here's proof",
  ];
  const titlesFB = [
    "Excited to share this milestone with you all!",
    "Behind the scenes from our latest project",
    "Thank you for all the support this year",
    "New update — here's what's coming next",
    "Community spotlight: your stories matter",
    "We listened, we built, here's the result",
    "Celebrating 1 year of this journey",
    "Q&A session — ask me anything!",
    "A look back at where we started",
    "Big announcement coming soon 👀",
    "Meet the team behind the work",
    "Your feedback shaped this — thank you",
  ];

  const titlesMap: Record<string, string[]> = {
    youtube: titlesYT,
    instagram: titlesIG,
    tiktok: titlesTT,
    twitter: titlesX,
    linkedin: titlesLI,
    facebook: titlesFB,
  };
  const titles = titlesMap[parsed.platform] || titlesYT;

  const posts: PostItem[] = [];
  const now = Date.now();
  for (let i = 0; i < 12; i++) {
    const r = seededRandom(seed + i * 777);
    const views = Math.floor(avgViews * (0.3 + r() * 2.2));
    const likes = Math.floor(views * (0.02 + r() * 0.09));
    const comments = Math.floor(likes * (0.04 + r() * 0.18));
    const shares = Math.floor(likes * (0.01 + r() * 0.06));
    const eng = followers > 0 ? ((likes + comments) / followers) * 100 : 0;
    const daysAgo = Math.floor(3 + r() * 180);
    posts.push({
      id: `${parsed.platform}-${parsed.username}-${i}`,
      title: titles[i % titles.length],
      url: parsed.profileUrl,
      thumbnailUrl: undefined,
      publishedAt: new Date(now - daysAgo * 86400000).toISOString(),
      likes,
      comments,
      views,
      shares,
      engagementRate: Math.round(eng * 100) / 100,
    });
  }
  posts.sort((a, b) => b.likes - a.likes);

  const growthSeries = [];
  let current = Math.floor(followers * 0.72);
  for (let i = 0; i < 12; i++) {
    const inc = Math.floor((followers - current) / (12 - i) * (0.7 + rand() * 0.6));
    current += Math.max(inc, Math.floor(followers * 0.005));
    if (i === 11) current = followers;
    const d = new Date(now - (11 - i) * 30 * 86400000);
    growthSeries.push({ label: d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }), followers: current });
  }

  const monthlySeries = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(now - (5 - i) * 30 * 86400000);
    const p = Math.floor(totalPosts / 12 + rand() * 20);
    const v = Math.floor(avgViews * p * (0.7 + rand() * 0.6));
    const l = Math.floor(v * 0.045);
    const c = Math.floor(l * 0.1);
    monthlySeries.push({
      label: d.toLocaleDateString("en-US", { month: "short" }),
      posts: p,
      likes: l,
      comments: c,
      views: v,
    });
  }

  const unavailable = isYT ? [] : ["Average Views (platform does not expose per-post views publicly)"];

  return {
    profile: {
      platform: parsed.platform,
      username: parsed.username,
      displayName: parsed.username.replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      profileUrl: parsed.profileUrl,
      avatarUrl: null,
      bio: isYT ? "Creator • Sharing weekly breakdowns, tutorials and honest reviews." : "Creator • Sharing daily content and behind-the-scenes moments.",
      isVerified: rand() > 0.6,
      isPrivate: false,
    },
    stats: {
      followers,
      following,
      totalPosts,
      totalViews,
      avgLikes,
      avgComments,
      avgViews: isYT ? avgViews : null,
      engagementRate: Math.round(engagementRate * 100) / 100,
      growthRate: Math.round(growthRate * 100) / 100,
    },
    posts,
    growthSeries,
    monthlySeries,
    unavailableMetrics: unavailable,
    dataSource: "Demo Mode — Sample Data (not real profile data)",
    isDemo: true,
    fetchedAt: new Date().toISOString(),
    warnings: ["This is DEMO data generated for preview purposes. Enable Live Mode with a valid API key to fetch real data."],
  };
}

// ---------- Real fetchers ----------

async function fetchYouTubeOfficial(parsed: ParsedProfile): Promise<AnalysisResult | null> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return null;

  try {
    let channelId = parsed.channelId;
    // Resolve handle -> channelId via channels.list?forHandle
    if (!channelId) {
      const handle = parsed.handle || `@${parsed.username}`;
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?forHandle=${encodeURIComponent(handle)}&part=snippet,statistics&key=${apiKey}`,
        { next: { revalidate: 0 } }
      );
      if (!res.ok) return null;
      const json = await res.json();
      const item = json.items?.[0];
      if (!item) return null;
      channelId = item.id as string;
      return await buildYouTubeResult(item, channelId as string, parsed, apiKey, "YouTube Data API v3 (Official)");
    } else {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?id=${channelId}&part=snippet,statistics&key=${apiKey}`,
        { next: { revalidate: 0 } }
      );
      if (!res.ok) return null;
      const json = await res.json();
      const item = json.items?.[0];
      if (!item) return null;
      return await buildYouTubeResult(item, channelId, parsed, apiKey, "YouTube Data API v3 (Official)");
    }
  } catch {
    return null;
  }
}

async function buildYouTubeResult(channelItem: any, channelId: string, parsed: ParsedProfile, apiKey: string, source: string): Promise<AnalysisResult> {
  const snippet = channelItem.snippet || {};
  const stats = channelItem.statistics || {};
  const followers = stats.subscriberCount ? parseInt(stats.subscriberCount, 10) : null;
  const totalPosts = stats.videoCount ? parseInt(stats.videoCount, 10) : null;
  const totalViews = stats.viewCount ? parseInt(stats.viewCount, 10) : null;

  // Fetch recent videos
  let posts: PostItem[] = [];
  try {
    const searchRes = await fetch(
      `https://www.googleapis.com/youtube/v3/search?channelId=${channelId}&part=snippet&order=date&maxResults=20&type=video&key=${apiKey}`,
      { next: { revalidate: 0 } }
    );
    if (searchRes.ok) {
      const searchJson = await searchRes.json();
      const videoIds = (searchJson.items || []).map((i: any) => i.id?.videoId).filter(Boolean);
      if (videoIds.length > 0) {
        const vidRes = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?id=${videoIds.join(",")}&part=snippet,statistics&key=${apiKey}`,
          { next: { revalidate: 0 } }
        );
        if (vidRes.ok) {
          const vidJson = await vidRes.json();
          posts = (vidJson.items || []).map((v: any) => {
            const views = parseInt(v.statistics?.viewCount || "0", 10);
            const likes = parseInt(v.statistics?.likeCount || "0", 10);
            const comments = parseInt(v.statistics?.commentCount || "0", 10);
            const eng = followers ? ((likes + comments) / followers) * 100 : 0;
            return {
              id: v.id,
              title: v.snippet?.title || "Untitled",
              url: `https://youtube.com/watch?v=${v.id}`,
              thumbnailUrl: v.snippet?.thumbnails?.medium?.url,
              publishedAt: v.snippet?.publishedAt || new Date().toISOString(),
              likes,
              comments,
              views,
              shares: 0,
              engagementRate: Math.round(eng * 100) / 100,
            };
          });
        }
      }
    }
  } catch {
    // keep posts empty
  }

  const avgLikes = posts.length ? posts.reduce((s, p) => s + p.likes, 0) / posts.length : null;
  const avgComments = posts.length ? posts.reduce((s, p) => s + p.comments, 0) / posts.length : null;
  const avgViews = posts.length ? posts.reduce((s, p) => s + p.views, 0) / posts.length : null;
  const engagementRate = followers && avgLikes !== null && avgComments !== null ? ((avgLikes + avgComments) / followers) * 100 : null;

  // Growth series: YouTube API doesn't provide historical growth -> Data Unavailable (empty)
  const growthSeries: { label: string; followers: number }[] = [];
  // Monthly series derived from posts
  const monthlyMap = new Map<string, { posts: number; likes: number; comments: number; views: number }>();
  posts.forEach((p) => {
    const key = new Date(p.publishedAt).toLocaleDateString("en-US", { month: "short" });
    const cur = monthlyMap.get(key) || { posts: 0, likes: 0, comments: 0, views: 0 };
    cur.posts += 1;
    cur.likes += p.likes;
    cur.comments += p.comments;
    cur.views += p.views;
    monthlyMap.set(key, cur);
  });
  const monthlySeries = Array.from(monthlyMap.entries()).map(([label, v]) => ({ label, ...v }));

  return {
    profile: {
      platform: "youtube",
      username: parsed.username,
      displayName: snippet.title || parsed.username,
      profileUrl: parsed.profileUrl,
      avatarUrl: snippet.thumbnails?.medium?.url || null,
      bio: snippet.description || null,
      isVerified: false,
      isPrivate: false,
    },
    stats: {
      followers,
      following: null,
      totalPosts,
      totalViews,
      avgLikes,
      avgComments,
      avgViews,
      engagementRate,
      growthRate: null,
    },
    posts,
    growthSeries,
    monthlySeries,
    unavailableMetrics: ["Following count (not exposed by YouTube API)", "Follower growth history (not provided by YouTube API)", "Shares (not exposed by YouTube API)"],
    dataSource: source,
    isDemo: false,
    fetchedAt: new Date().toISOString(),
    warnings: growthSeries.length === 0 ? ["Follower growth history is not provided by the YouTube Data API."] : [],
  };
}

async function fetchYouTubePublic(parsed: ParsedProfile): Promise<AnalysisResult | null> {
  // Public no-key proxy: yt.lemnoslife.com (community public API wrapping YouTube Data API)
  try {
    const handle = parsed.handle || `@${parsed.username}`;
    const res = await fetch(`https://yt.lemnoslife.com/channels?handle=${encodeURIComponent(handle)}`, {
      next: { revalidate: 0 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const item = Array.isArray(json) ? json[0] : json?.items?.[0];
    if (!item) return null;

    const followers = item.subscriberCount ? parseInt(item.subscriberCount, 10) : null;
    const totalPosts = item.videoCount ? parseInt(item.videoCount, 10) : null;
    const totalViews = item.viewCount ? parseInt(item.viewCount, 10) : null;

    // Try videos list
    let posts: PostItem[] = [];
    try {
      const channelId = item.id;
      if (channelId) {
        const vRes = await fetch(`https://yt.lemnoslife.com/videos?channelId=${channelId}&part=snippet,statistics&maxResults=20`, {
          next: { revalidate: 0 },
          signal: AbortSignal.timeout(8000),
        });
        if (vRes.ok) {
          const vJson = await vRes.json();
          const items = Array.isArray(vJson) ? vJson : vJson?.items || [];
          posts = items.slice(0, 20).map((v: any) => {
            const views = parseInt(v.statistics?.viewCount || v.viewCount || "0", 10);
            const likes = parseInt(v.statistics?.likeCount || v.likeCount || "0", 10);
            const comments = parseInt(v.statistics?.commentCount || v.commentCount || "0", 10);
            const eng = followers ? ((likes + comments) / followers) * 100 : 0;
            return {
              id: v.id || v.videoId || Math.random().toString(),
              title: v.snippet?.title || v.title || "Untitled",
              url: `https://youtube.com/watch?v=${v.id || v.videoId}`,
              thumbnailUrl: v.snippet?.thumbnails?.medium?.url || v.thumbnailUrl,
              publishedAt: v.snippet?.publishedAt || v.publishedAt || new Date().toISOString(),
              likes,
              comments,
              views,
              shares: 0,
              engagementRate: Math.round(eng * 100) / 100,
            };
          });
        }
      }
    } catch {
      // ignore
    }

    const avgLikes = posts.length ? posts.reduce((s, p) => s + p.likes, 0) / posts.length : null;
    const avgComments = posts.length ? posts.reduce((s, p) => s + p.comments, 0) / posts.length : null;
    const avgViews = posts.length ? posts.reduce((s, p) => s + p.views, 0) / posts.length : null;
    const engagementRate = followers && avgLikes !== null && avgComments !== null ? ((avgLikes + avgComments) / followers) * 100 : null;

    return {
      profile: {
        platform: "youtube",
        username: parsed.username,
        displayName: item.title || parsed.username,
        profileUrl: parsed.profileUrl,
        avatarUrl: item.thumbnailUrl || null,
        bio: item.description || null,
        isVerified: false,
        isPrivate: false,
      },
      stats: {
        followers,
        following: null,
        totalPosts,
        totalViews,
        avgLikes,
        avgComments,
        avgViews,
        engagementRate,
        growthRate: null,
      },
      posts,
      growthSeries: [],
      monthlySeries: [],
      unavailableMetrics: ["Following count", "Follower growth history", "Shares"],
      dataSource: "YouTube Public API (yt.lemnoslife.com)",
      isDemo: false,
      fetchedAt: new Date().toISOString(),
      warnings: ["Live data via public proxy. Growth history not available from this source."],
    };
  } catch {
    return null;
  }
}

export async function analyzeProfile(parsed: ParsedProfile, mode: "live" | "demo"): Promise<AnalysisResult> {
  if (mode === "demo") {
    return generateDemoAnalysis(parsed);
  }

  // Live mode
  if (parsed.platform === "youtube") {
    const official = await fetchYouTubeOfficial(parsed);
    if (official) return official;
    const pub = await fetchYouTubePublic(parsed);
    if (pub) return pub;
    // Fall through to unavailable
  }

  if (parsed.platform === "instagram") {
    const ig = await fetchInstagram(parsed);
    if (ig) return ig;
  }

  // For Instagram/TikTok/Twitter/LinkedIn/Facebook: no official public API without OAuth token.
  // Return honest Data Unavailable result (never fabricated).
  const unavailableByPlatform: Record<string, string[]> = {
    instagram: ["Followers (requires Instagram Graph API + Business account token)", "Posts (requires authenticated API)", "Likes / Comments (not publicly accessible)", "Engagement Rate (cannot be computed without API access)"],
    tiktok: ["Followers (requires TikTok Research API access)", "Posts (not publicly accessible without OAuth)", "Likes / Comments (not publicly accessible)", "Engagement Rate (cannot be computed)"],
    twitter: ["Followers (requires X API v2 Bearer Token)", "Posts (requires X API v2)", "Likes / Comments (requires X API v2)", "Engagement Rate (cannot be computed)"],
    linkedin: ["Followers (requires LinkedIn API OAuth)", "Posts (not publicly accessible)", "Likes / Comments (not publicly accessible)", "Engagement Rate (cannot be computed)"],
    facebook: ["Followers (requires Facebook Graph API token)", "Posts (requires Graph API)", "Likes / Comments (requires Graph API)", "Engagement Rate (cannot be computed)"],
    youtube: ["Profile not found or API unavailable. Check the handle/URL and try again."],
  };

  return {
    profile: {
      platform: parsed.platform,
      username: parsed.username,
      displayName: parsed.username,
      profileUrl: parsed.profileUrl,
      avatarUrl: null,
      bio: null,
      isVerified: false,
      isPrivate: false,
    },
    stats: {
      followers: null,
      following: null,
      totalPosts: null,
      totalViews: null,
      avgLikes: null,
      avgComments: null,
      avgViews: null,
      engagementRate: null,
      growthRate: null,
    },
    posts: [],
    growthSeries: [],
    monthlySeries: [],
    unavailableMetrics: unavailableByPlatform[parsed.platform] || ["Data Unavailable"],
    dataSource: "No public API access — Data Unavailable",
    isDemo: false,
    fetchedAt: new Date().toISOString(),
    warnings: [
      `${parsed.platform.charAt(0).toUpperCase() + parsed.platform.slice(1)} does not provide public profile metrics without an official API token/OAuth.`,
      "Try YouTube (works without a key via public API) or switch to Demo Mode to preview the full dashboard with sample data.",
    ],
  };
}
