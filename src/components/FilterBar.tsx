import React, { useEffect, useRef, useState } from "react"
import {
  Search,
  Brain,
  Sparkles,
  Grid3X3,
  List,
  Table,
  LayoutGrid,
  X,
  XCircle,
  BadgePercent,
  Star,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronDown,
  RotateCcw
} from "lucide-react"
import type { ViewMode } from "../types"
import { useLang } from "../i18n"
import { useTheme } from "../contexts"
import { textMuted } from "../utils"

type Tone = "brand" | "green" | "amber" | "orange"

export function FilterBar({
  search,
  setSearch,
  provider,
  setProvider,
  modality,
  setModality,
  sortBy,
  setSortBy,
  showReasoning,
  setShowReasoning,
  showFree,
  setShowFree,
  showDiscount,
  setShowDiscount,
  showInputDiscount,
  setShowInputDiscount,
  showOutputDiscount,
  setShowOutputDiscount,
  showFavorites,
  setShowFavorites,
  favoriteCount,
  missingFavoriteCount,
  onClearFavorites,
  onResetFilters,
  viewMode,
  setViewMode,
  providers,
  modalities
}: {
  search: string
  setSearch: (v: string) => void
  provider: string[]
  setProvider: (v: string[]) => void
  modality: string[]
  setModality: (v: string[]) => void
  sortBy: string
  setSortBy: (v: string) => void
  showReasoning: boolean
  setShowReasoning: (v: boolean) => void
  showFree: boolean
  setShowFree: (v: boolean) => void
  showDiscount: boolean
  setShowDiscount: (v: boolean) => void
  showInputDiscount: boolean
  setShowInputDiscount: (v: boolean) => void
  showOutputDiscount: boolean
  setShowOutputDiscount: (v: boolean) => void
  showFavorites: boolean
  setShowFavorites: (v: boolean) => void
  favoriteCount: number
  missingFavoriteCount: number
  onClearFavorites: () => void
  onResetFilters: () => void
  viewMode: ViewMode
  setViewMode: (v: ViewMode) => void
  providers: string[]
  modalities: string[]
}) {
  const { t } = useLang()
  const { theme } = useTheme()
  const isDark = theme === "dark"
  const inputClass = `w-full pl-8 pr-8 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-500/50 border ${isDark ? "bg-gray-900/50 text-gray-200 placeholder-gray-500 border-white/5" : "bg-white text-gray-900 placeholder-gray-400 border-gray-200"}`
  const selectClass = `px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-500/50 border appearance-none select-arrow whitespace-nowrap ${isDark ? "bg-gray-900/50 text-gray-300 border-white/5" : "bg-white text-gray-700 border-gray-200"}`

  const [providerOpen, setProviderOpen] = useState(false)
  const providerRef = useRef<HTMLDivElement>(null)
  const [modalityOpen, setModalityOpen] = useState(false)
  const modalityRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!providerOpen && !modalityOpen) return
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (providerOpen && providerRef.current && !providerRef.current.contains(target))
        setProviderOpen(false)
      if (modalityOpen && modalityRef.current && !modalityRef.current.contains(target))
        setModalityOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProviderOpen(false)
        setModalityOpen(false)
      }
    }
    document.addEventListener("mousedown", onMouseDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onMouseDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [providerOpen, modalityOpen])

  const toggleProvider = (p: string) => {
    setProvider(provider.includes(p) ? provider.filter((x) => x !== p) : [...provider, p])
  }

  const toggleModality = (m: string) => {
    setModality(modality.includes(m) ? modality.filter((x) => x !== m) : [...modality, m])
  }

  const toggleBtnClass = (active: boolean, tone: Tone = "brand") => {
    const activeStyles: Record<Tone, string> = {
      brand: isDark
        ? "bg-brand-500/20 text-brand-300 border-brand-500/40"
        : "bg-brand-100 text-brand-700 border-brand-300",
      green: isDark
        ? "bg-green-500/20 text-green-300 border-green-500/30"
        : "bg-green-100 text-green-700 border-green-300",
      amber: isDark
        ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
        : "bg-amber-100 text-amber-700 border-amber-300",
      orange: isDark
        ? "bg-orange-500/20 text-orange-300 border-orange-500/30"
        : "bg-orange-100 text-orange-700 border-orange-300"
    }
    const inactiveStyles = isDark
      ? "bg-gray-900/50 text-gray-400 border-white/5 hover:text-gray-200 hover:border-white/15"
      : "bg-gray-100 text-gray-500 border-gray-200 hover:text-gray-700"
    return `px-2 sm:px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 border transition-colors whitespace-nowrap ${active ? activeStyles[tone] : inactiveStyles}`
  }

  const dropdownBtnClass = (open: boolean, active: boolean) =>
    `${selectClass} flex items-center justify-between gap-2 w-full ${open || active ? (isDark ? "border-brand-500/40 text-brand-300" : "border-brand-300 text-brand-700") : ""}`

  const sortLabels: Record<string, string> = {
    newest: t.newest,
    "favorites-first": t.favoritesFirst,
    "prompt-asc": t.priceLowHigh,
    "prompt-desc": t.priceHighLow,
    context: t.contextLength,
    intelligence: t.intelligence,
    coding: t.codingIndex,
    name: t.nameAZ,
    custom: t.sortCustom
  }

  const chips: { key: string; label: string; clear: () => void }[] = []
  if (search.trim()) {
    chips.push({ key: "search", label: `“${search.trim()}”`, clear: () => setSearch("") })
  }
  provider.forEach((p) =>
    chips.push({ key: `p-${p}`, label: p, clear: () => setProvider(provider.filter((x) => x !== p)) })
  )
  modality.forEach((m) =>
    chips.push({ key: `m-${m}`, label: m, clear: () => setModality(modality.filter((x) => x !== m)) })
  )
  if (showReasoning)
    chips.push({ key: "reasoning", label: t.reasoning, clear: () => setShowReasoning(false) })
  if (showFree) chips.push({ key: "free", label: t.free, clear: () => setShowFree(false) })
  if (showDiscount)
    chips.push({ key: "discount", label: t.discount, clear: () => setShowDiscount(false) })
  if (showInputDiscount)
    chips.push({ key: "input-discount", label: t.inputDiscount, clear: () => setShowInputDiscount(false) })
  if (showOutputDiscount)
    chips.push({ key: "output-discount", label: t.outputDiscount, clear: () => setShowOutputDiscount(false) })
  if (showFavorites)
    chips.push({ key: "favorites", label: t.favorites, clear: () => setShowFavorites(false) })
  if (sortBy !== "newest" && sortBy !== "custom")
    chips.push({ key: "sort", label: sortLabels[sortBy] ?? sortBy, clear: () => setSortBy("newest") })

  return (
    <div className="glass relative z-20 rounded-2xl p-3 animate-fade-in">
      <div className="filter-inner flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="filter-search relative flex-1 min-w-[160px] sm:min-w-[200px]">
          <Search
            size={14}
            className={`absolute left-3 top-1/2 -translate-y-1/2 ${textMuted(isDark)}`}
          />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && search) setSearch("")
            }}
            className={inputClass}
          />
          {search && (
            <button
              type="button"
              aria-label={t.clear}
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded"
            >
              <X
                size={14}
                className={
                  isDark ? "text-gray-500 hover:text-gray-300" : "text-gray-400 hover:text-gray-600"
                }
              />
            </button>
          )}
        </div>

        {/* Selects row */}
        <div className="filter-selects flex items-center gap-2">
          <div className="relative" ref={providerRef}>
            <button
              type="button"
              aria-expanded={providerOpen}
              onClick={() => {
                setProviderOpen(!providerOpen)
                setModalityOpen(false)
              }}
              className={dropdownBtnClass(providerOpen, provider.length > 0)}
            >
              <span>
                {provider.length === 0
                  ? t.allProviders
                  : `${t.providers} · ${provider.length}`}
              </span>
              <ChevronDown
                size={13}
                className={`transition-transform ${providerOpen ? "rotate-180" : ""}`}
              />
            </button>
            {providerOpen && (
              <div
                className={`absolute left-0 top-full z-30 mt-1 max-h-64 w-48 overflow-y-auto rounded-lg border p-1 shadow-lg ${isDark ? "bg-gray-900 border-white/10" : "bg-white border-gray-200"}`}
              >
                {providers.map((p) => {
                  const checked = provider.includes(p)
                  return (
                    <label
                      key={p}
                      className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm ${isDark ? "text-gray-300 hover:bg-white/5" : "text-gray-700 hover:bg-gray-100"}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProvider(p)}
                        className="accent-brand-500"
                      />
                      {p}
                    </label>
                  )
                })}
                {provider.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setProvider([])}
                    className={`mt-1 w-full rounded-md px-2 py-1.5 text-xs ${isDark ? "text-gray-500 hover:bg-white/5" : "text-gray-400 hover:bg-gray-100"}`}
                  >
                    {t.clear}
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="relative" ref={modalityRef}>
            <button
              type="button"
              aria-expanded={modalityOpen}
              onClick={() => {
                setModalityOpen(!modalityOpen)
                setProviderOpen(false)
              }}
              className={dropdownBtnClass(modalityOpen, modality.length > 0)}
            >
              <span>
                {modality.length === 0
                  ? t.allModalities
                  : `${t.modalityFilter} · ${modality.length}`}
              </span>
              <ChevronDown
                size={13}
                className={`transition-transform ${modalityOpen ? "rotate-180" : ""}`}
              />
            </button>
            {modalityOpen && (
              <div
                className={`absolute left-0 top-full z-30 mt-1 max-h-64 w-48 overflow-y-auto rounded-lg border p-1 shadow-lg ${isDark ? "bg-gray-900 border-white/10" : "bg-white border-gray-200"}`}
              >
                {modalities.map((m) => {
                  const checked = modality.includes(m)
                  return (
                    <label
                      key={m}
                      className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm ${isDark ? "text-gray-300 hover:bg-white/5" : "text-gray-700 hover:bg-gray-100"}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleModality(m)}
                        className="accent-brand-500"
                      />
                      {m}
                    </label>
                  )
                })}
                {modality.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setModality([])}
                    className={`mt-1 w-full rounded-md px-2 py-1.5 text-xs ${isDark ? "text-gray-500 hover:bg-white/5" : "text-gray-400 hover:bg-gray-100"}`}
                  >
                    {t.clear}
                  </button>
                )}
              </div>
            )}
          </div>
          <select
            aria-label={t.newest}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={selectClass}
          >
            <option value="newest">{t.newest}</option>
            <option value="favorites-first">{t.favoritesFirst}</option>
            <option value="prompt-asc">{t.priceLowHigh}</option>
            <option value="prompt-desc">{t.priceHighLow}</option>
            <option value="context">{t.contextLength}</option>
            <option value="intelligence">{t.intelligence}</option>
            <option value="coding">{t.codingIndex}</option>
            <option value="name">{t.nameAZ}</option>
            <option value="custom" disabled={!showFavorites}>
              {t.sortCustom}
            </option>
          </select>
        </div>

        {/* Toggles row */}
        <div className="filter-toggles flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={showReasoning}
            onClick={() => setShowReasoning(!showReasoning)}
            className={toggleBtnClass(showReasoning, "brand")}
          >
            <Brain size={12} /> {t.reasoning}
          </button>
          <button
            type="button"
            aria-pressed={showFree}
            onClick={() => setShowFree(!showFree)}
            className={toggleBtnClass(showFree, "green")}
          >
            <Sparkles size={12} /> {t.free}
          </button>
          <button
            type="button"
            aria-pressed={showDiscount}
            onClick={() => setShowDiscount(!showDiscount)}
            className={toggleBtnClass(showDiscount, "amber")}
          >
            <BadgePercent size={12} /> {t.discount}
          </button>
          <button
            type="button"
            aria-pressed={showInputDiscount}
            onClick={() => setShowInputDiscount(!showInputDiscount)}
            className={toggleBtnClass(showInputDiscount, "amber")}
          >
            <ArrowDownToLine size={12} /> {t.inputDiscount}
          </button>
          <button
            type="button"
            aria-pressed={showOutputDiscount}
            onClick={() => setShowOutputDiscount(!showOutputDiscount)}
            className={toggleBtnClass(showOutputDiscount, "orange")}
          >
            <ArrowUpFromLine size={12} /> {t.outputDiscount}
          </button>
          <button
            type="button"
            aria-pressed={showFavorites}
            onClick={() => setShowFavorites(!showFavorites)}
            className={toggleBtnClass(showFavorites, "amber")}
          >
            <Star size={12} fill={showFavorites ? "currentColor" : "none"} /> {t.favorites}
            {favoriteCount > 0 && <span className="opacity-70">({favoriteCount})</span>}
            {missingFavoriteCount > 0 && (
              <span
                title={t.missingFavoritesTitle}
                className={`flex items-center gap-0.5 ${isDark ? "text-red-400/90" : "text-red-500/90"}`}
              >
                <AlertTriangle size={10} />
                {missingFavoriteCount} {t.missingFavoritesCount}
              </span>
            )}
          </button>
          {favoriteCount > 0 && (
            <button
              type="button"
              onClick={onClearFavorites}
              title={t.clearFavorites}
              aria-label={t.clearFavorites}
              className={`p-2 rounded-lg border transition-colors ${isDark ? "bg-gray-900/50 text-gray-500 border-white/5 hover:text-red-400 hover:border-red-400/30" : "bg-gray-100 text-gray-400 border-gray-200 hover:text-red-600 hover:border-red-300"}`}
            >
              <XCircle size={14} />
            </button>
          )}
          <div
            role="group"
            aria-label="view mode"
            className={`filter-view-switch ml-auto flex rounded-lg border overflow-hidden ${isDark ? "bg-gray-900/50 border-white/5" : "bg-gray-100 border-gray-200"}`}
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title={t.gridView}
              aria-label={t.gridView}
              aria-pressed={viewMode === "grid"}
              className={`p-2 ${viewMode === "grid" ? (isDark ? "bg-brand-500/20 text-brand-300" : "bg-brand-100 text-brand-700") : textMuted(isDark)}`}
            >
              <Grid3X3 size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title={t.listView}
              aria-label={t.listView}
              aria-pressed={viewMode === "list"}
              className={`p-2 ${viewMode === "list" ? (isDark ? "bg-brand-500/20 text-brand-300" : "bg-brand-100 text-brand-700") : textMuted(isDark)}`}
            >
              <List size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("compact-table")}
              title={t.compactTable}
              aria-label={t.compactTable}
              aria-pressed={viewMode === "compact-table"}
              className={`p-2 ${viewMode === "compact-table" ? (isDark ? "bg-brand-500/20 text-brand-300" : "bg-brand-100 text-brand-700") : textMuted(isDark)}`}
            >
              <Table size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("compact-cards")}
              title={t.compactCards}
              aria-label={t.compactCards}
              aria-pressed={viewMode === "compact-cards"}
              className={`p-2 ${viewMode === "compact-cards" ? (isDark ? "bg-brand-500/20 text-brand-300" : "bg-brand-100 text-brand-700") : textMuted(isDark)}`}
            >
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <div
          className={`mt-2.5 flex flex-wrap items-center gap-1.5 border-t pt-2.5 ${isDark ? "border-white/5" : "border-gray-100"}`}
        >
          {chips.map((chip) => (
            <button
              type="button"
              key={chip.key}
              onClick={chip.clear}
              title={t.clear}
              className={`group flex items-center gap-1 max-w-full rounded-full border px-2 py-0.5 text-[11px] transition-colors ${isDark ? "border-brand-500/30 bg-brand-500/10 text-brand-200 hover:bg-brand-500/20" : "border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100"}`}
            >
              <span className="truncate">{chip.label}</span>
              <X size={11} className="flex-shrink-0 opacity-60 group-hover:opacity-100" />
            </button>
          ))}
          <button
            type="button"
            onClick={onResetFilters}
            className={`ml-auto flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] transition-colors ${isDark ? "text-gray-400 hover:bg-white/5 hover:text-gray-200" : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"}`}
          >
            <RotateCcw size={11} />
            {t.resetFilters}
          </button>
        </div>
      )}
    </div>
  )
}
