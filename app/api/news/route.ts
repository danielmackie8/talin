import { NextResponse } from "next/server"
import Parser from "rss-parser"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type GoogleNewsItem = {
  title?: string
  link?: string
  pubDate?: string
  isoDate?: string
  contentSnippet?: string
  content?: string
}

// Google News RSS parser
const parser: Parser<GoogleNewsItem> = new Parser({
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  },
})

// Tech layoff focused Google News RSS query
const FEED_URL =
  "https://news.google.com/rss/search?q=(tech+layoffs+OR+%22tech+job+cuts%22+OR+%22software+layoffs%22+OR+%22engineering+layoffs%22+OR+%22startup+layoffs%22)&hl=en-GB&gl=GB&ceid=GB:en"

// How many days back counts as “recent”
const DAYS_LOOKBACK = 7

function isRecentEnough(item: GoogleNewsItem): boolean {
  const rawDate = item.pubDate || item.isoDate
  if (!rawDate) return false

  const publishedTime = new Date(rawDate).getTime()
  if (Number.isNaN(publishedTime)) return false

  const now = Date.now()
  const msInDay = 24 * 60 * 60 * 1000
  const ageInDays = (now - publishedTime) / msInDay

  return ageInDays <= DAYS_LOOKBACK
}

function looksLikeConfirmedLayoff(item: GoogleNewsItem): boolean {
  const text = `${item.title ?? ""} ${item.contentSnippet ?? item.content ?? ""}`.toLowerCase()

  // Phrases that usually mean *actual* layoff announcements
  const confirmKeywords = [
    "lays off",
    "layoffs",
    "job cuts",
    "cuts jobs",
    "to lay off",
    "to cut jobs",
    "slashes jobs",
    "slashing jobs",
    "axes jobs",
    "staff cuts",
    "workforce cuts",
    "redundancies",
    "redundancy round",
    "cuts workforce",
    "reduce workforce",
    "reducing headcount",
    "to reduce headcount",
  ]

  // Phrases that usually mean analysis / predictions / think-pieces
  const noiseKeywords = [
    "forecast",
    "prediction",
    "predicted",
    "could see layoffs",
    "may see layoffs",
    "might see layoffs",
    "could see job cuts",
    "may see job cuts",
    "might see job cuts",
    "what layoffs mean",
    "looking back at layoffs",
    "a year of layoffs",
    "recap of layoffs",
    "explainer",
    "analysis",
    "opinion",
    "outlook",
    "2023 layoffs recap",
    "2024 layoffs recap",
    "2025 layoffs recap",
    "how tech layoffs",
    "impact of layoffs",
  ]

  const hasConfirmWord = confirmKeywords.some((kw) => text.includes(kw))
  const hasNoiseWord = noiseKeywords.some((kw) => text.includes(kw))

  return hasConfirmWord && !hasNoiseWord
}

export async function GET() {
  try {
    const feed = await parser.parseURL(FEED_URL)

    // Sort by date: newest first
    const sortedItems = feed.items
      .slice()
      .sort((a, b) => {
        const aDate = new Date(a.pubDate || a.isoDate || 0).getTime()
        const bDate = new Date(b.pubDate || b.isoDate || 0).getTime()
        return bDate - aDate
      })

    // Strict filter: recent AND confirmed layoff-style phrasing
    const filteredItems = sortedItems.filter(
      (item) => isRecentEnough(item) && looksLikeConfirmedLayoff(item),
    )

    const baseItems = filteredItems

    const items = baseItems.slice(0, 50).map((item, index) => {
      const publishedRaw = item.pubDate || item.isoDate || ""
      const publishedDate = publishedRaw ? new Date(publishedRaw) : new Date()

      const title = item.title || "Tech layoff news"

      // Naive company guess: first “nice-looking” word in the title
      const words = title.split(" ")
      const companyGuess =
        words.find(
          (word) =>
            word.length > 3 &&
            !["lays", "cuts", "off", "jobs", "tech", "startup"].includes(
              word.toLowerCase(),
            ),
        ) || "Tech Company"

      return {
        id: String(index + 1),
        category: "Layoffs",
        percentage: "",
        company: companyGuess.length > 20 ? "Tech News" : companyGuess,
        style: "",
        iconData: { icon1: 0, icon2: 0, icon3: 0 },
        timestamp: publishedDate.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        }),
        active: index === 0,
        title,
        image: "/placeholder.svg",
        description: item.contentSnippet || item.content || "",
        additionalText: "",
        metadata: {
          mtedix: feed.title ?? "Tech layoff news",
          sector: "Technology",
          location: "Global",
          dated: publishedDate.toLocaleDateString("en-GB"),
        },
        relatedStories: [],
        link: item.link || "",
      }
    })

    return NextResponse.json(items)
  } catch (error) {
    console.error("Error fetching tech layoff RSS feed", error)
    return NextResponse.json(
      { error: "Failed to load layoff news feeds" },
      { status: 500 },
    )
  }
}
