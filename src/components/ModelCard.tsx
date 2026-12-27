import { memo, useMemo, useState } from "react"
import { ChevronDown, ChevronUp, Brain, Shield, Copy, Check } from "lucide-react"
import type { Model } from "../types"
import { useLang } from "../i18n"
import { useTheme, useCurrency } from "../contexts"
import { SelectCheckbox } from "./SelectCheckbox"
import { CardBadge } from "./CardBadge"
import { FavoriteButton } from "./FavoriteButton"
import { ModalityFlow } from "./ModalityFlow"
import { ModelExpandedDetails } from "./ModelExpandedDetails"
import {
  isFreePrice,
  isNewModel,
  formatPrice,
  currencyUnit,
  getProviderColor,
  getDiscount,
  formatDiscount,
  modelParamsLines,
  formatParamsForCopy,
  textMuted
} from "../utils"

// memoized: the handlers below are id-based so every card in the grid can share one
// stable callback and skip re-rendering when an unrelated card changes
export const ModelCard = memo(function ModelCard({
  model,
  expanded,
  onToggle,
  selected,
  onSelect,
  rawDetails,
  onToggleRawDetails,
  favorite,
  onToggleFavorite,
  dragEnabled,
  isDragging,
  isDropTarget,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd
}: {
  model: Model
  expanded: boolean
  onToggle: (id: string) => void
  selected: boolean
  onSelect: (id: string) => void
  rawDetails: boolean
  onToggleRawDetails: (id: string) => void
  favorite: boolean
  onToggleFavorite: (id: string) => void
  dragEnabled?: boolean
  isDragging?: boolean
  isDropTarget?: boolean
  onDragStart?: (id: string) => void
  onDragOver?: (id: string, e: React.DragEvent) => void
  onDrop?: (id: string) => void
  onDragEnd?: () => void
}) {
  const { lang, t } = useLang()
  const { theme } = useTheme()
  const { currency, exchangeRate } = useCurrency()
  const color = getProviderColor(model.id)
  const benchmarks = model.benchmarks?.artificial_analysis
  const isNew = isNewModel(model.created)
  const isBatch = model.id.includes(":batch")
  const isFree = isFreePrice(model.pricing?.prompt)
  const isRouter = model.id.startsWith("~")
  const discount = getDiscount(model)
  const isDark = theme === "dark"
  const [copied, setCopied] = useState(false)
  const paramsLines = useMemo(
    () => modelParamsLines(model, lang, currency, exchangeRate),
    [model, lang, currency, exchangeRate]
  )

  const handleCopyParams = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard
      ?.writeText(formatParamsForCopy(paramsLines, model.id))
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      })
      .catch(() => {})
  }

  return (
    <div
      id={`model-card-${model.id}`}
      draggable={dragEnabled}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move"
        e.dataTransfer.setData("text/plain", model.id)
        onDragStart?.(model.id)
      }}
      onDragOver={(e) => onDragOver?.(model.id, e)}
      onDrop={(e) => {
        e.preventDefault()
        onDrop?.(model.id)
      }}
      onDragEnd={() => onDragEnd?.()}
      className={`glass rounded-2xl overflow-hidden transition-all duration-300 card-glow animate-fade-in relative flex flex-col
        ${expanded ? "col-span-full" : ""}
        ${selected ? `ring-1 ${isDark ? "ring-[#edff45]/70" : "ring-brand-600"}` : ""}
        ${dragEnabled ? "cursor-grab active:cursor-grabbing" : ""}
        ${isDragging ? "opacity-40" : ""}
        ${isDropTarget ? `ring-1 ${isDark ? "ring-brand-400/70" : "ring-brand-500"}` : ""}`}
    >
      {/* Provider color edge */}
      <span
        aria-hidden="true"
        className="provider-stripe absolute left-0 top-0 bottom-0 w-[3px] flex-shrink-0"
        style={{ background: color }}
      />
      {/* Header */}
      <div
        className={`group p-4 cursor-pointer transition-colors flex-1 ${isDark ? "hover:bg-white/[0.02]" : "hover:bg-gray-50"}`}
        onClick={() => onToggle(model.id)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <SelectCheckbox
                checked={selected}
                onToggle={() => onSelect(model.id)}
                ariaLabel={selected ? `Deselect ${model.name}` : `Select ${model.name}`}
                theme={theme}
              />
              <span
                className="inline-block w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: color }}
              />
              <span
                title={model.name}
                className={`text-sm font-semibold truncate ${isDark ? "text-white" : "text-gray-900"}`}
              >
                {model.name}
              </span>
            </div>
            <div
              className={`mt-0.5 text-[10px] font-mono truncate ${isDark ? "text-gray-600" : "text-gray-400"}`}
              title={model.id}
            >
              {model.id}
            </div>
            {(isNew || isBatch || isFree || discount?.prompt || discount?.completion || isRouter) && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {isNew && (
                  <CardBadge
                    label={t.newLabel}
                    darkClass="bg-emerald-500/20 text-emerald-300"
                    lightClass="bg-emerald-100 text-emerald-700"
                  />
                )}
                {isBatch && (
                  <CardBadge
                    label={t.batchLabel}
                    darkClass="bg-[#edff45]/15 text-[#edff45]"
                    lightClass="bg-brand-100 text-brand-700"
                  />
                )}
                {isFree && (
                  <CardBadge
                    label={t.freeLabel}
                    darkClass="bg-green-500/20 text-green-300"
                    lightClass="bg-green-100 text-green-700"
                  />
                )}
                {discount?.prompt && (
                  <CardBadge
                    label={`${t.prompt} ${formatDiscount(discount.prompt.ratio, lang)}`}
                    title={`${t.originalPrice}: ${formatPrice(discount.prompt.originalPrice, lang, currency, exchangeRate)}`}
                    darkClass="bg-amber-500/20 text-amber-300"
                    lightClass="bg-amber-100 text-amber-700"
                  />
                )}
                {discount?.completion && (
                  <CardBadge
                    label={`${t.completion} ${formatDiscount(discount.completion.ratio, lang)}`}
                    title={`${t.originalPrice}: ${formatPrice(discount.completion.originalPrice, lang, currency, exchangeRate)}`}
                    darkClass="bg-orange-500/20 text-orange-300"
                    lightClass="bg-orange-100 text-orange-700"
                  />
                )}
                {isRouter && (
                  <CardBadge
                    label={t.routerLabel}
                    darkClass="bg-cyan-500/20 text-cyan-300"
                    lightClass="bg-cyan-100 text-cyan-700"
                  />
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <FavoriteButton active={favorite} onToggle={() => onToggleFavorite(model.id)} />
            <button
              type="button"
              title={copied ? t.copied : t.copyParams}
              aria-label={copied ? t.copied : t.copyParams}
              onClick={handleCopyParams}
              className={`p-0.5 rounded flex-shrink-0 transition-colors ${
                copied
                  ? "text-green-400"
                  : isDark
                    ? "text-gray-500 hover:text-gray-300 hover:bg-white/10"
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              }`}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
            {model.reasoning?.mandatory && (
              <span title="Reasoning mandatory">
                <Brain size={14} className={isDark ? "text-brand-400" : "text-brand-600"} />
              </span>
            )}
            {model.top_provider?.is_moderated && (
              <span title="Moderated">
                <Shield size={14} className={isDark ? "text-blue-400" : "text-blue-600"} />
              </span>
            )}
            {expanded ? (
              <ChevronUp
                size={16}
                className={`transition-transform group-hover:-translate-y-0.5 ${textMuted(isDark)}`}
              />
            ) : (
              <ChevronDown
                size={16}
                className={`transition-transform group-hover:translate-y-0.5 ${textMuted(isDark)}`}
              />
            )}
          </div>
        </div>

        <ModalityFlow model={model} />

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-3">
          <div className="min-w-0">
            <div
              className={`text-[10px] font-mono uppercase tracking-wider ${textMuted(isDark)}`}
            >
              {t.context}
            </div>
            <div
              title={`${t.context}: ${model.context_length.toLocaleString()}`}
              className={`text-sm font-medium font-mono ${isDark ? "text-gray-200" : "text-gray-700"}`}
            >
              {model.context_length.toLocaleString()}
            </div>
            {model.top_provider?.context_length &&
              model.top_provider.context_length !== model.context_length && (
                <div
                  title={`${t.context}: ${model.top_provider.context_length.toLocaleString()}`}
                  className={`text-[10px] font-mono ${isDark ? "text-gray-500" : "text-gray-400"}`}
                >
                  {model.top_provider.context_length.toLocaleString()}
                </div>
              )}
          </div>
          {model.top_provider?.max_completion_tokens ? (
            <div className="min-w-0">
              <div
                className={`text-[10px] font-mono uppercase tracking-wider ${textMuted(isDark)}`}
              >
                {t.maxOutput}
              </div>
              <div
                className={`text-sm font-medium font-mono truncate ${isDark ? "text-gray-200" : "text-gray-700"}`}
              >
                {model.top_provider.max_completion_tokens.toLocaleString()}
              </div>
            </div>
          ) : null}
          <div className="min-w-0">
            <div
              className={`text-[10px] font-mono uppercase tracking-wider ${textMuted(isDark)}`}
            >
              {t.promptPrice} <span className="opacity-60">{currencyUnit(lang, currency)}</span>
            </div>
            {isFree ? (
              <div
                className={`text-sm font-mono font-semibold truncate ${isDark ? "text-green-400" : "text-green-700"}`}
              >
                {t.freeLabel}
              </div>
            ) : discount?.prompt ? (
              <div className="flex flex-col">
                <div
                  className={`text-sm font-medium font-mono truncate ${isDark ? "text-brand-300" : "text-brand-700"}`}
                >
                  {formatPrice(model.pricing.prompt, lang, currency, exchangeRate)}
                </div>
                <div
                  className={`text-[10px] font-mono line-through ${isDark ? "text-gray-600" : "text-gray-400"}`}
                >
                  {formatPrice(discount.prompt.originalPrice, lang, currency, exchangeRate)}
                </div>
              </div>
            ) : (
              <div
                className={`text-sm font-medium font-mono truncate ${isDark ? "text-brand-300" : "text-brand-700"}`}
              >
                {formatPrice(model.pricing.prompt, lang, currency, exchangeRate)}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div
              className={`text-[10px] font-mono uppercase tracking-wider ${textMuted(isDark)}`}
            >
              {t.completePrice} <span className="opacity-60">{currencyUnit(lang, currency)}</span>
            </div>
            {isFree ? (
              <div
                className={`text-sm font-mono font-semibold truncate ${isDark ? "text-green-400" : "text-green-700"}`}
              >
                {t.freeLabel}
              </div>
            ) : discount?.completion ? (
              <div className="flex flex-col">
                <div
                  className={`text-sm font-medium font-mono truncate ${isDark ? "text-brand-400" : "text-brand-600"}`}
                >
                  {formatPrice(model.pricing.completion, lang, currency, exchangeRate)}
                </div>
                <div
                  className={`text-[10px] font-mono line-through ${isDark ? "text-gray-600" : "text-gray-400"}`}
                >
                  {formatPrice(discount.completion.originalPrice, lang, currency, exchangeRate)}
                </div>
              </div>
            ) : (
              <div
                className={`text-sm font-medium font-mono truncate ${isDark ? "text-brand-400" : "text-brand-600"}`}
              >
                {formatPrice(model.pricing.completion, lang, currency, exchangeRate)}
              </div>
            )}
          </div>
        </div>

        {/* Benchmark bar */}
        {benchmarks?.intelligence_index != null && (
          <div className="mt-3">
            <div className="flex justify-between text-[10px] mb-0.5">
              <span
                className={`font-mono uppercase tracking-wider ${textMuted(isDark)}`}
              >
                {t.intelligence}
              </span>
              <span
                className={`font-medium font-mono ${isDark ? "text-gray-300" : "text-gray-600"}`}
              >
                {benchmarks.intelligence_index}
              </span>
            </div>
            <div
              className={`h-1.5 rounded-full overflow-hidden ${isDark ? "bg-gray-800" : "bg-gray-200"}`}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((benchmarks.intelligence_index / 70) * 100, 100)}%`,
                  background: `linear-gradient(90deg, ${color}, ${color}88)`
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Expanded Details */}
      {expanded && (
        <ModelExpandedDetails
          model={model}
          rawDetails={rawDetails}
          onToggleRawDetails={() => onToggleRawDetails(model.id)}
        />
      )}
    </div>
  )
})
