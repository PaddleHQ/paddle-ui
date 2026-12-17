"use client"

import * as React from "react"
import type { UsageBalanceSourceData } from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import {
  UsageBalanceCard,
  type UsageBalanceCardProps,
} from "@/registry/new-york/blocks/usage-balance-card/components/usage-balance-card"
import {
  UsageBalanceSources,
  type UsageBalanceSourcesProps,
} from "@/registry/new-york/blocks/usage-balance-sources/components/usage-balance-sources"

export type UsageBalanceOverviewProps = Omit<UsageBalanceCardProps, "children"> & {
  /** Rows for the balance sources table. Hidden while the card loads or shows a message. */
  sources?: UsageBalanceSourceData[]
  /** Passed to `UsageBalanceSources`, e.g. `title`, `defaultOpen` or `sourceLabels`. */
  sourcesProps?: Omit<UsageBalanceSourcesProps, "sources" | "locale">
}

/**
 * The usage balance card with a breakdown of where each balance comes from.
 *
 * @example
 * <UsageBalanceOverview
 *   balances={[{ name: "AI credits", unitName: "credits", available: 38000, planRemaining: 38000, planAllowance: 100000 }]}
 *   sources={[{ name: "AI credits", source: "plan", remaining: 38000, total: 100000, renewsAt: "2026-11-01T00:00:00Z" }]}
 *   renewsAt="2026-11-01T00:00:00Z"
 *   onChangePlan={() => openEmbed("change-plan")}
 *   onTopUp={() => openEmbed("top-up")}
 * />
 */
export function UsageBalanceOverview({
  sources,
  sourcesProps,
  ...cardProps
}: UsageBalanceOverviewProps) {
  const { balances, message, locale } = cardProps
  // Only once the meters are showing; the card's own skeleton covers loading.
  const hasMessage = message != null && message !== false
  const showSources =
    !hasMessage && balances !== undefined && balances.length > 0 && !!sources?.length

  return (
    <UsageBalanceCard {...cardProps}>
      {showSources && <UsageBalanceSources sources={sources} locale={locale} {...sourcesProps} />}
    </UsageBalanceCard>
  )
}
