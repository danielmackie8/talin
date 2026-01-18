import { NextResponse } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type WindowFilter = "1w" | "1m" | "3m"
type RegionFilter = "all" | "usa" | "ukeu"

type MockEvent = {
  id: string
  region: "USA" | "UK_EUROPE"
  company: string
  title: string
  description: string
  headcountLabel?: string // e.g. "1,000" or "10%"
  subsector?: string
  eventType?: string
  location?: string
  announcedAt: string // ISO date
  link?: string
}

// Mock layoffs events (add/edit freely)
const MOCK_EVENTS: MockEvent[] = [
  {
    id: "meta-us-2026-01-18",
    region: "USA",
    company: "Meta",
    title: "Meta reduces Reality Labs headcount as it restructures teams",
    description:
      "Reports indicate staff reductions across metaverse-related efforts as part of an ongoing restructuring. Headcount figures vary by outlet.",
    headcountLabel: "1,000+",
    subsector: "Consumer Tech",
    eventType: "Restructuring",
    location: "USA",
    announcedAt: "2026-01-18T09:00:00Z",
    link: "https://www.theverge.com/",
  },
  {
    id: "tiktok-ukeu-2026-01-16",
    region: "UK_EUROPE",
    company: "TikTok",
    title: "UK moderators pursue legal action following a large termination round",
    description:
      "New reporting focuses on the legal dispute and alleged circumstances around the terminations for UK-based moderation staff.",
    headcountLabel: "400",
    subsector: "Consumer Tech",
    eventType: "Layoff / Terminations",
    location: "United Kingdom",
    announcedAt: "2026-01-16T12:00:00Z",
    link: "https://www.theguardian.com/",
  },
  {
    id: "startup-us-2025-12-30",
    region: "USA",
    company: "Example SaaS Co",
    title: "Mid-stage SaaS company announces cost-cutting and team reductions",
    description:
      "Company cites operating efficiency. Roles impacted include sales, recruiting, and support per reporting.",
    headcountLabel: "15%",
    subsector: "SaaS",
    eventType: "Layoff",
    location: "USA (remote)",
    announcedAt: "2025-12-30T15:30:00Z",
    link: "https://techcrunch.com/",
  },
  {
    id: "fintech-ukeu-2025-11-25",
    region: "UK_EUROPE",
    company: "Example Fintech",
    title: "Fintech reshuffle leads to reductions across operations and product",
    description:
      "A restructuring affecting teams across London and Europe, with headcount not clearly stated.",
    headcountLabel: "",
    subsector: "Fintech",
    eventType: "Restructuring",
    location: "London / Europe",
    announcedAt: "2025-11-25T10:00:00Z",
    link: "https://www.ft.com/",
  },
]

function windowToStartDate(window: WindowFilter): Date {
  const now = new Date()
  const start = new Date(now)

  if (window === "1w") {
    start.setDate(start.getDate() - 7)
    return start
  }
  if (window === "1m") {
    start.setMonth(start.getMonth() - 1)
    return start
  }
  // 3m
  start.setMonth(start.getMonth() - 3)
  return start
}

function formatShortDate(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
}

function mapToNewsItem(e: MockEvent) {
  const announced = new Date(e.announcedAt)

  return {
    id: e.id,
    category: e.region === "USA" ? "USA" : "UK & Europe",
    percentage: e.headcountLabel || "",
    company: e.company,
    style: "default",
    iconData: { icon1: 0, icon2: 0, icon3: 0 },
    timestamp: formatShortDate(announced),
    active: true,
    title: e.title,
    image: "", // client replaces with STOCK_PHOTOS
    description: e.description,
    additionalText: e.eventType ? `Type: ${e.eventType}` : "",
    metadata: {
      mtedix: e.subsector || "Tech",
      sector: e.eventType || "Layoffs",
      location: e.location || (e.region === "USA" ? "USA" : "UK & Europe"),
      dated: formatShortDate(announced),
    },
    relatedStories: [],
    link: e.link,
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)

  const window = (searchParams.get("window") || "1w") as WindowFilter
  const region = (searchParams.get("region") || "all") as RegionFilter

  const start = windowToStartDate(window)

  const filtered = MOCK_EVENTS.filter((e) => {
    const announced = new Date(e.announcedAt)
    const inWindow = announced >= start

    const regionOk =
      region === "all"
        ? true
        : region === "usa"
        ? e.region === "USA"
        : e.region === "UK_EUROPE"

    return inWindow && regionOk
  })

  // newest-first
  filtered.sort((a, b) => new Date(b.announcedAt).getTime() - new Date(a.announcedAt).getTime())

  return NextResponse.json(filtered.map(mapToNewsItem))
}
