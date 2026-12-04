import { readFileSync, writeFileSync } from "node:fs";

/* ---------- Feeds (cat must stay one of: india, wb, bn, pib, exams, tech) ---------- */
const G = "&hl=en-IN&gl=IN&ceid=IN:en";
const qb = (s) => "https://news.google.com/rss/search?q=" + encodeURIComponent(s) + "&hl=bn&gl=IN&ceid=IN:bn";
const q = (s) => "https://news.google.com/rss/search?q=" + encodeURIComponent(s) + G;
const FEEDS = [
  { cat: "india", label: "India", url: "https://news.google.com/rss/headlines/section/topic/NATION?hl=en-IN&gl=IN&ceid=IN:en", limit: 20 },
  { cat: "wb", label: "West Bengal", url: q('("West Bengal" OR Kolkata) when:3d'), limit: 20 },
  /* Bangla news (Google News, Bengali edition) */
  { cat: "bn", label: "বাংলা", url: "https://news.google.com/rss?hl=bn&gl=IN&ceid=IN:bn", limit: 20 },
  { cat: "bn", label: "বাংলা", url: "https://news.google.com/rss/headlines/section/topic/NATION?hl=bn&gl=IN&ceid=IN:bn", limit: 15 },
  { cat: "bn", label: "বাংলা", url: qb("(কলকাতা OR পশ্চিমবঙ্গ) when:2d"), limit: 15 },
  { cat: "bn", label: "বাংলা", must: true, url: qb("(চাকরি OR নিয়োগ OR আইটিআই OR কারিগরি OR শিক্ষা OR পরীক্ষা OR ফলাফল) (পশ্চিমবঙ্গ OR কলকাতা) when:7d"), limit: 15 },
  { cat: "bn", label: "বাংলা", url: qb("(বিজ্ঞান OR প্রযুক্তি OR ইসরো) when:7d"), limit: 8 },
  /* Direct outlet feeds: real article links and preview images. A feed that fails is just skipped. */
  { cat: "india", label: "India", source: "The Hindu", url: "https://www.thehindu.com/news/national/feeder/default.rss", limit: 10 },
  { cat: "india", label: "India", source: "The Indian Express", url: "https://indianexpress.com/section/india/feed/", limit: 10 },
  { cat: "india", label: "India", source: "Times of India", url: "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms", limit: 10 },
  { cat: "pib", label: "Govt / PIB", url: q("site:pib.gov.in when:7d"), limit: 15 },
  /* ITI / skills first: these are "must" feeds, kept ahead of general exam news */
  { cat: "exams", label: "Exams & Jobs", must: true, url: q('(ITI OR NCVT OR apprenticeship OR "Skill India" OR "skill development" OR "vocational training" OR "technical education") India when:14d'), limit: 15 },
  { cat: "exams", label: "Exams & Jobs", must: true, url: q('("West Bengal" OR WBSSC OR WBPSC OR Kolkata) (recruitment OR vacancy OR exam OR result OR admission) when:7d'), limit: 12 },
  { cat: "exams", label: "Exams & Jobs", url: q('(SSC OR "RRB NTPC" OR "railway recruitment" OR "government job" OR "sarkari") (notification OR vacancy OR admit card OR result) when:7d'), limit: 15 },
  { cat: "tech", label: "Sci & Tech", url: q('(ISRO OR "artificial intelligence" OR semiconductor OR "electric vehicle" OR drone OR "renewable energy" OR "Digital India" OR robotics) India when:3d'), limit: 15 }
];

/* How many stories to keep per category, and newest-first age limit */
const KEEP = { india: 12, wb: 12, bn: 24, pib: 8, exams: 16, tech: 8 };
const MAX_PER_SOURCE_PER_CAT = 3;
const MAX_AGE_DAYS = 7;
const MAX_TOTAL = 100;

/* Stories on one hot topic are capped so they don't fill the feed */
const TOPICS = [{ re: /delimitation|seat redrawing|ডিলিমিটেশন|আসন পুনর্বিন্যাস/i, max: 3 }];

/* Noise filters */
const BLOCK_ALL = /\b(murder(ed)?|rape[sd]?|stabbed|suicide|nude|horoscope|betting|dies after)\b/i;
const BLOCK_BN = /খুন|ধর্ষণ|আত্মহত্যা|রাশিফল|সাট্টা/;
const BLOCK_TECH = /\b(iphone|galaxy|oneplus|iqoo|realme|redmi|vivo|oppo|nikon|smartphone|teaser|leak(s|ed)?|rumou?rs?|unboxing|price in india)\b/i;
const BLOCK_EXAMS = /\b(mutual funds?|stocks?|sensex|nifty|share price|ipo|crypto|bitcoin)\b/i;
const SOURCE_MAP = {
  "pib.gov.in": "PIB India", "Bloomberg.com": "Bloomberg", "News On AIR": "AIR News",
  "The Times of India": "Times of India", "timesofindia.indiatimes.com": "Times of India"
};

/* ---------- RSS parsing ---------- */
function decodeEntities(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function getTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</\\s*${tag}>`, "i"));
  return m ? decodeEntities(m[1]) : "";
}
/* preview image: media:content / media:thumbnail / enclosure / <img> in the description */
function getImage(block) {
  const raw = block.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const m = raw.match(/<media:(?:content|thumbnail)\b[^>]*\burl="([^"]+)"/i)
    || raw.match(/<enclosure\b[^>]*\burl="([^"]+)"[^>]*type="image/i)
    || raw.match(/<enclosure\b[^>]*type="image[^>]*\burl="([^"]+)"/i)
    || raw.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i);
  if (!m) return "";
  let u = m[1].trim().replace(/^http:\/\//i, "https://");
  return /^https:\/\//i.test(u) && !/\.(svg|gif)(\?|$)/i.test(u) && u.length < 500 ? u : "";
}
function cleanSource(s) { return SOURCE_MAP[s] || String(s || "").replace(/\.com$/i, "").trim(); }

function parseRss(xml, feed) {
  const items = [];
  for (const block of xml.match(/<item\b[\s\S]*?<\/item>/gi) || []) {
    let title = getTag(block, "title");
    const link = getTag(block, "link");
    const pubDate = getTag(block, "pubDate");
    const srcTag = getTag(block, "source");
    let source = srcTag || feed.source || feed.label;
    const dashIdx = title.lastIndexOf(" - ");
    if (feed.url.includes("news.google.com") && dashIdx > 20 && title.length - dashIdx < 50) {
      if (!srcTag) source = title.slice(dashIdx + 3).trim();
      title = title.slice(0, dashIdx).trim();
    }
    if (feed.cat === "pib") source = "PIB India";
    if (!title || !/^https?:\/\//i.test(link)) continue;
    const ts = Date.parse(pubDate);
    items.push({
      title, link, source: cleanSource(source), cat: feed.cat,
      date: Number.isNaN(ts) ? new Date().toISOString() : new Date(ts).toISOString(),
      must: !!feed.must, img: getImage(block)
    });
    if (items.length >= feed.limit) break;
  }
  return items;
}

async function fetchFeed(feed) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(feed.url, { signal: AbortSignal.timeout(15000), headers: { "User-Agent": "ITI-CONNECT-NewsBot/1.0" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return parseRss(await res.text(), feed);
    } catch (err) {
      if (attempt === 2) console.warn(`Skipped ${feed.cat} feed:`, err.message);
      else await new Promise((r) => setTimeout(r, 1500));
    }
  }
  return [];
}

/* ---------- Filtering / dedupe ---------- */
function allowed(it) {
  const t = it.title;
  if (t.length < 25 || /^press (note|information)/i.test(t)) return false;
  if (BLOCK_ALL.test(t) || (it.cat === "bn" && BLOCK_BN.test(t))) return false;
  if (it.cat === "tech" && BLOCK_TECH.test(t)) return false;
  if (it.cat === "exams" && BLOCK_EXAMS.test(t)) return false;
  return true;
}
const tokens = (t) => new Set(t.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4));
function similar(a, b) {
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n >= 4 && n / Math.min(a.size, b.size) >= 0.6;
}
const titleKey = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "").slice(0, 60);

function readPrevious() {
  try {
    const d = JSON.parse(readFileSync("news.json", "utf8"));
    return Array.isArray(d.items) ? d.items : [];
  } catch { return []; }
}

async function main() {
  const fresh = (await Promise.all(FEEDS.map(fetchFeed))).flat();
  if (!fresh.length) { console.error("No news fetched; keeping existing news.json"); process.exit(1); }

  /* Fresh items first, then the previous archive, so the feed never shrinks between runs */
  const cutoff = Date.now() - MAX_AGE_DAYS * 864e5;
  const pool = fresh.concat(readPrevious().map((x) => ({ ...x, must: !!x.must })))
    .filter((x) => x && x.title && x.link && Date.parse(x.date) >= cutoff && allowed(x));

  const rank = (x) => Date.parse(x.date) + (x.must ? 2 * 864e5 : 0) + (x.img ? 36e5 : 0);
  pool.sort((a, b) => rank(b) - rank(a));

  const seen = new Set(), kept = [], toks = [];
  const perCat = {}, perSrc = {}, topicCount = TOPICS.map(() => 0);
  for (const it of pool) {
    const k = titleKey(it.title);
    if (!k || seen.has(k)) continue;
    const tk = tokens(it.title);
    if (toks.some((o) => similar(tk, o))) continue;
    if ((perCat[it.cat] || 0) >= (KEEP[it.cat] || 10)) continue;
    const sk = it.cat + "|" + it.source;
    if ((perSrc[sk] || 0) >= MAX_PER_SOURCE_PER_CAT) continue;
    const ti = TOPICS.findIndex((t) => t.re.test(it.title));
    if (ti >= 0 && topicCount[ti] >= TOPICS[ti].max) continue;

    seen.add(k); toks.push(tk); kept.push(it);
    perCat[it.cat] = (perCat[it.cat] || 0) + 1;
    perSrc[sk] = (perSrc[sk] || 0) + 1;
    if (ti >= 0) topicCount[ti]++;
  }

  kept.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const payload = {
    updatedAt: new Date().toISOString(),
    items: kept.slice(0, MAX_TOTAL).map(({ title, link, source, cat, date, must, img }) => {
      const o = { title, link, source, cat, date };
      if (must) o.must = true;
      if (img) o.img = img;
      return o;
    })
  };
  writeFileSync("news.json", JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(`Saved ${payload.items.length} items:`, JSON.stringify(perCat));
}

main();
