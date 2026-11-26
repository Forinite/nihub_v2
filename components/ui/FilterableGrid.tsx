"use client"

import { useMemo, useState, type ReactNode } from "react"
import { Jet_700 } from "../fontAids/Fonts"

export interface FilterableItem {
    /** Stable, unique key for the item. */
    id: string
    /** Text values this item can be matched against by a filter pill. */
    tags: string[]
    /** Pre-rendered card (rendered on the server, so icons etc. keep working). */
    node: ReactNode
}

interface FilterableGridProps {
    filters: string[]
    items: FilterableItem[]
    /** Tailwind classes for the grid that holds the cards. */
    gridClassName?: string
    /** Tailwind classes for the text inside each pill. */
    pillTextClassName?: string
    /** Show "(n)" next to the "All" pill. */
    showAllCount?: boolean
    /** Accessible name for the group of pills, e.g. "Filter communities". */
    label: string
    /**
     * Message shown when the selected filter matches nothing. Use `{filter}`
     * where the filter name should go. (A string, not a function, because
     * functions can't be passed from a server component to this one.)
     */
    emptyMessage?: string
}

/** "AI / ML" -> "aiml", "Twitter/X" -> "twitterx" */
const normalise = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "")

/**
 * A filter matches an item when any of the item's tags contains the filter
 * text (ignoring case, spaces and punctuation). Filters written as "A/B"
 * (e.g. "AI/ML") also match a tag that is exactly "A" or "B".
 */
function matchesFilter(tags: string[], filter: string) {
    const wanted = normalise(filter)
    if (!wanted) return false
    const parts = filter.split("/").map(normalise).filter(Boolean)

    return tags.some((tag) => {
        const current = normalise(tag ?? "")
        if (!current) return false
        return current.includes(wanted) || (parts.length > 1 && parts.includes(current))
    })
}

const pillBase =
    "flex items-center justify-center gap-1.25 h-8 px-4 rounded-full cursor-pointer select-none " +
    "transition-all duration-200 ease-out active:scale-95 " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A3FA0]"

const pillActive = "bg-[#2B1043] border-t border-black shadow-[0px_4px_12px_0px_#2B10434D]"

const pillInactive =
    "bg-[#2B10430F] border border-[#2B10431F] " +
    "hover:bg-[#2B104320] hover:border-[#2B104340] motion-safe:hover:-translate-y-px"

const FilterableGrid = ({
    filters,
    items,
    gridClassName = "grid md:grid-cols-2 gap-6",
    pillTextClassName = "text-[12px] tracking-[0.6px]",
    showAllCount = false,
    label,
    emptyMessage = 'Nothing matches "{filter}" yet. Check back soon.',
}: FilterableGridProps) => {
    const [activeFilter, setActiveFilter] = useState<string | null>(null)

    const counts = useMemo(
        () =>
            Object.fromEntries(
                filters.map((filter) => [
                    filter,
                    items.filter((item) => matchesFilter(item.tags, filter)).length,
                ])
            ),
        [filters, items]
    )

    const visibleItems = useMemo(
        () =>
            activeFilter === null
                ? items
                : items.filter((item) => matchesFilter(item.tags, activeFilter)),
        [activeFilter, items]
    )

    // Clicking the active pill again goes back to "All".
    const toggleFilter = (filter: string) =>
        setActiveFilter((current) => (current === filter ? null : filter))

    return (
        <>
            <div className="pt-10">
                <div role="group" aria-label={label} className="flex items-center flex-wrap gap-2 pr-4">
                    <button
                        type="button"
                        aria-pressed={activeFilter === null}
                        onClick={() => setActiveFilter(null)}
                        className={`${pillBase} min-w-[83px] ${activeFilter === null ? pillActive : pillInactive}`}
                    >
                        <Jet_700
                            className={`${pillTextClassName} w-fit ${activeFilter === null ? "text-white" : "base-purple-text-100"}`}
                            text="All"
                        />
                        {showAllCount && (
                            <Jet_700
                                className={`text-[10px] tracking-[0.6px] w-fit opacity-70 ${activeFilter === null ? "text-white" : "base-purple-text-100"}`}
                                text={`(${items.length})`}
                            />
                        )}
                    </button>

                    {filters.map((filter) => {
                        const isActive = activeFilter === filter
                        const isEmpty = counts[filter] === 0

                        return (
                            <button
                                key={filter}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => toggleFilter(filter)}
                                title={isEmpty ? `No results for ${filter} right now` : undefined}
                                className={`${pillBase} ${isActive ? pillActive : pillInactive} ${isEmpty && !isActive ? "opacity-50" : ""}`}
                            >
                                <Jet_700
                                    className={`${pillTextClassName} w-fit ${isActive ? "text-white" : "base-purple-text-100"}`}
                                    text={filter}
                                />
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Announced to screen readers whenever the filter changes */}
            <p className="sr-only" role="status" aria-live="polite">
                {activeFilter === null
                    ? `Showing all ${items.length} results`
                    : `Showing ${visibleItems.length} of ${items.length} results for ${activeFilter}`}
            </p>

            {visibleItems.length > 0 ? (
                <div className={gridClassName}>
                    {visibleItems.map((item) => (
                        <div key={item.id} className="filter-item-in flex min-w-0">
                            {item.node}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="pt-10">
                    <div className="rounded-2xl border border-dashed border-[#2B104333] bg-[#2B10430A] px-6 py-12 text-center">
                        <Jet_700
                            className="text-[12px] tracking-[0.6px] base-purple-text-100"
                            text={emptyMessage.replace("{filter}", activeFilter ?? "")}
                        />
                    </div>
                </div>
            )}
        </>
    )
}

export default FilterableGrid
