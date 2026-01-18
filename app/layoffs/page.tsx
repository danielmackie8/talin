"use client"

import { useState, useEffect, useCallback } from "react"
import { Menu, Search, Circle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { Input } from "@/components/ui/input"

// 8 Clean/Professional Stock Photos for fallback
const STOCK_PHOTOS = [
  "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80",
  "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=1200&q=80",
  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&q=80",
  "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&q=80",
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1200&q=80",
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80",
]

type NewsItem = {
  id: string
  category: string
  percentage: string
  company: string
  style: string
  iconData: {
    icon1: number
    icon2: number
    icon3: number
  }
  timestamp: string
  active: boolean
  title: string
  image: string
  description: string
  additionalText: string
  metadata: {
    mtedix: string
    sector: string
    location: string
    dated: string
  }
  relatedStories: Array<{ id: string; image: string }>
  link?: string
}

type WindowFilter = "1w" | "1m" | "3m"
type RegionFilter = "all" | "usa" | "ukeu"

const labelWindow = (w: WindowFilter) =>
  w === "1w" ? "1 week" : w === "1m" ? "1 month" : "3 months"

const labelRegion = (r: RegionFilter) =>
  r === "all" ? "All" : r === "usa" ? "USA" : "UK & Europe"

export default function LayoffsPage() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([])
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  // Filters
  const [windowFilter, setWindowFilter] = useState<WindowFilter>("1w")
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("all")

  const cycleWindow = () => {
    setWindowFilter((w) => (w === "1w" ? "1m" : w === "1m" ? "3m" : "1w"))
  }

  const cycleRegion = () => {
    setRegionFilter((r) => (r === "all" ? "usa" : r === "usa" ? "ukeu" : "all"))
  }

  const fetchNews = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(
        `/api/layoffs?window=${windowFilter}&region=${regionFilter}&t=${Date.now()}`
      )
      if (!res.ok) throw new Error("Failed to fetch layoffs feed")

      const rawData: NewsItem[] = await res.json()

      const data = rawData.map((item, index) => ({
        ...item,
        image: STOCK_PHOTOS[index % STOCK_PHOTOS.length],
      }))

      setNewsItems(data)
      setSelectedArticle(data[0] ?? null)
    } catch (err) {
      console.error(err)
      setError("Could not load layoffs/job cuts feed")
    } finally {
      setLoading(false)
    }
  }, [windowFilter, regionFilter])

  useEffect(() => {
    fetchNews()
  }, [fetchNews])

  const filteredNewsItems = newsItems.filter((item) => {
    const q = searchQuery.toLowerCase()
    return (
      item.title.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    )
  })

  return (
    <div className="flex flex-col h-screen bg-[#fafafa]">
      {/* TOP HEADER (restored) */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-3 h-3 rounded-full bg-gray-400" />
              <div className="w-3 h-3 rounded-full bg-gray-400" />
            </div>
            <span className="text-xl font-semibold text-gray-900">Talin</span>
          </div>

          {/* Primary site nav (keep as you had it) */}
          <nav className="flex items-center gap-6">
            <a className="text-[#4ade80] border-b-2 border-[#4ade80] pb-4 -mb-4 font-medium" href="/layoffs">
              Layoffs
            </a>
            <a className="text-gray-500 hover:text-gray-700 pb-4 -mb-4" href="/">
              Big Tech News
            </a>
            <a className="text-gray-500 hover:text-gray-700 pb-4 -mb-4" href="/ai">
              AI News
            </a>
          </nav>
        </div>

        {/* Refresh stays top-right */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="relative hover:bg-gray-100 text-gray-600"
            onClick={fetchNews}
            disabled={loading}
            title="Refresh Feed"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-[400px] bg-white border-r border-gray-200 flex flex-col overflow-hidden">
          {/* FILTER TOOLBAR ROW: search on left, filters on right */}
          <div className="p-4 border-b border-gray-100 bg-white sticky top-0 z-10">
            <div className="flex items-center gap-3">
              {/* Search (left) */}
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search news..."
                  className="pl-9 bg-gray-50 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#7c3aed]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Region + Timeline (right of search) */}
              <Button
                variant="ghost"
                className="text-gray-600 hover:bg-gray-100"
                onClick={cycleRegion}
                title="Click to change region"
              >
                {labelRegion(regionFilter)}
              </Button>

              <Button
                variant="ghost"
                className="text-gray-600 hover:bg-gray-100"
                onClick={cycleWindow}
                title="Click to change time window"
              >
                {labelWindow(windowFilter)}
                <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </Button>
            </div>
          </div>

          <div className="overflow-y-auto flex-1">
            {loading && <div className="p-4 text-sm text-gray-500">Loading latest layoffs &amp; job cuts…</div>}

            {!loading && error && <div className="p-4 text-sm text-red-500">{error}</div>}

            {!loading && !error && filteredNewsItems.length === 0 && (
              <div className="p-4 text-sm text-gray-500">{searchQuery ? "No matches found." : "No stories found."}</div>
            )}

            {!loading &&
              !error &&
              filteredNewsItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedArticle(item)}
                  className={`p-4 cursor-pointer border-b border-gray-100 transition-colors ${
                    selectedArticle?.id === item.id ? "bg-[#e9d5ff]/30" : "hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">{item.category}</span>
                    {item.percentage && <span className="text-sm text-gray-500">{item.percentage}</span>}
                  </div>

                  <div className="mt-1 text-xs text-gray-500 line-clamp-2">{item.title}</div>

                  <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                    <span>{item.timestamp}</span>
                  </div>
                </div>
              ))}
          </div>
        </aside>

        {/* Right Pane */}
        <main className="flex-1 overflow-y-auto bg-white">
          <div className="max-w-5xl mx-auto p-12">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-900 rounded flex items-center justify-center">
                  <div
                    className="w-8 h-8 border-2 border-white"
                    style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}
                  />
                </div>
                <span className="text-2xl font-bold text-gray-900">{selectedArticle?.company || "Company"}</span>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="hover:bg-gray-100">
                  <Menu className="w-5 h-5 text-gray-600" />
                </Button>
              </div>
            </div>

            {loading && <p className="text-sm text-gray-500">Loading article…</p>}
            {!loading && error && <p className="text-sm text-red-500">{error}</p>}
            {!loading && !error && !selectedArticle && <p className="text-sm text-gray-500">No article selected.</p>}

            {!loading && !error && selectedArticle && (
              <>
                <h1 className="text-5xl font-bold text-gray-900 mb-6 text-balance leading-tight">
                  {selectedArticle.title}
                </h1>

                <div className="flex items-center gap-4 mb-8 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <Circle className="w-4 h-4" />
                    <span>{selectedArticle.metadata.mtedix}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-[#7c3aed]" />
                    <span>{selectedArticle.metadata.sector}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Circle className="w-4 h-4" />
                    <span>{selectedArticle.metadata.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Circle className="w-4 h-4" />
                    <span>{selectedArticle.metadata.dated}</span>
                  </div>
                </div>

                <div className="mb-8 rounded-2xl overflow-hidden shadow-sm">
                  <Image
                    src={selectedArticle.image || "/placeholder.svg"}
                    alt={selectedArticle.title}
                    width={1200}
                    height={600}
                    className="w-full h-[400px] object-cover grayscale hover:grayscale-0 transition-all duration-500"
                    priority
                  />
                </div>

                <div className="grid grid-cols-3 gap-12">
                  <div className="col-span-2">
                    <p className="text-xl text-gray-600 leading-relaxed mb-6">{selectedArticle.description}</p>

                    {selectedArticle.additionalText && (
                      <p className="text-base text-gray-400 leading-relaxed mb-4">{selectedArticle.additionalText}</p>
                    )}

                    {selectedArticle.link && (
                      <a
                        href={selectedArticle.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center mt-2 px-6 py-3 bg-gray-900 text-white rounded-full font-medium text-sm hover:bg-gray-800 transition-colors"
                      >
                        Read full story on source →
                      </a>
                    )}
                  </div>

                  {selectedArticle.relatedStories.length > 0 && (
                    <div className="border-l border-gray-100 pl-8">
                      <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-6">Related</h3>
                      <div className="flex flex-col gap-4">
                        {selectedArticle.relatedStories.map((story) => (
                          <div key={story.id} className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                            <Image
                              src={story.image || "/placeholder.svg"}
                              alt="Related story"
                              width={200}
                              height={112}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
