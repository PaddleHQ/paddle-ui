"use client"

import * as React from "react"
import { ChevronUpIcon } from "lucide-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/new-york/ui/collapsible"
import { Skeleton } from "@/registry/new-york/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/new-york/ui/table"
import { cn } from "@/lib/utils"
import type {
  UsageBalanceSourceData,
  UsageBalanceSourceKind,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { formatUsageCount } from "@/registry/new-york/blocks/usage-helpers/lib/usage-format"
import {
  formatExpiry,
  formatRenewal,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-dates"

export type UsageBalanceSourcesProps = {
  /** One row per source. `undefined` renders the loading skeleton; `[]` renders nothing. */
  sources?: UsageBalanceSourceData[]
  title?: string
  description?: React.ReactNode
  /** Starts expanded. Ignored when `open` is set. */
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Label for each source. */
  sourceLabels?: Partial<Record<UsageBalanceSourceKind, string>>
  /** Shown for a top-up with no `expiresAt`. Top-ups always expire, so this means the date wasn't passed. */
  unknownExpiryLabel?: string
  /** Shown for a plan allowance with no `renewsAt`, e.g. when the subscription won't renew. */
  noRenewalLabel?: string
  /** BCP 47 locale for numbers and dates. Defaults to "en-US" so server and client match. */
  locale?: string
  className?: string
}

const DEFAULT_SOURCE_LABELS: Record<UsageBalanceSourceKind, string> = {
  plan: "Plan allowance",
  "top-up": "Top-ups",
}

/**
 * Where a customer's usage balance comes from, and when each part renews or expires.
 * Collapsible, and open by default.
 *
 * @example
 * <UsageBalanceSources
 *   sources={[
 *     { name: "AI credits", source: "plan", remaining: 38000, total: 100000, renewsAt: "2026-11-01T00:00:00Z" },
 *     { name: "AI credits", source: "top-up", remaining: 12000 },
 *   ]}
 * />
 */
export function UsageBalanceSources({
  sources,
  title = "Balance sources",
  description = "Where your balance comes from, and when each part renews or expires.",
  defaultOpen = true,
  open,
  onOpenChange,
  sourceLabels,
  unknownExpiryLabel = "Expiry unknown",
  noRenewalLabel = "Doesn't renew",
  locale,
  className,
}: UsageBalanceSourcesProps) {
  if (sources?.length === 0) return null

  const labels = { ...DEFAULT_SOURCE_LABELS, ...sourceLabels }

  return (
    <Collapsible
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      // grid-cols-1 is minmax(0, 1fr), so a wide table scrolls instead of widening the card.
      className={cn("grid grid-cols-1 gap-3", className)}
    >
      <div className="grid gap-1">
        <CollapsibleTrigger className="group flex w-fit items-center gap-1.5 rounded-sm text-lg font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          {title}
          <ChevronUpIcon
            aria-hidden
            className="size-4 text-muted-foreground transition-transform group-data-[state=closed]:rotate-180"
          />
        </CollapsibleTrigger>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>

      <CollapsibleContent>
        {sources === undefined ? (
          <Skeleton className="h-24 w-full rounded-lg" />
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-4 font-normal text-muted-foreground">Unit</TableHead>
                  <TableHead className="px-4 font-normal text-muted-foreground">Source</TableHead>
                  <TableHead className="px-4 text-right font-normal text-muted-foreground">
                    Left
                  </TableHead>
                  <TableHead className="px-4 font-normal text-muted-foreground">
                    Renews or expires
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sources.map((row) => (
                  <TableRow key={row.id ?? `${row.name}-${row.source}`}>
                    <TableCell className="px-4 py-3 font-medium">{row.name}</TableCell>
                    <TableCell className="px-4 py-3">{labels[row.source]}</TableCell>
                    <TableCell className="px-4 py-3 text-right tabular-nums">
                      {row.total !== undefined
                        ? `${formatUsageCount(row.remaining, locale)} of ${formatUsageCount(row.total, locale)}`
                        : formatUsageCount(row.remaining, locale)}
                    </TableCell>
                    {/* The relative day can differ between server and client around midnight UTC. */}
                    <TableCell
                      className="min-w-40 px-4 py-3 whitespace-normal text-muted-foreground"
                      suppressHydrationWarning
                    >
                      {row.renewsAt
                        ? formatRenewal(row.renewsAt, locale)
                        : row.expiresAt
                          ? formatExpiry(row.expiresAt, locale)
                          : row.source === "plan"
                            ? noRenewalLabel
                            : unknownExpiryLabel}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}
