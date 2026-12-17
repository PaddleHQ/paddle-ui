"use client"

import * as React from "react"
import { ClockIcon, LoaderCircleIcon, XIcon } from "lucide-react"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/new-york/ui/card"
import { Button } from "@/registry/new-york/ui/button"
import { Skeleton } from "@/registry/new-york/ui/skeleton"
import { cn } from "@/lib/utils"
import type { UsageMeterData } from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { UsageMeter } from "@/registry/new-york/blocks/usage-meter/components/usage-meter"
import { formatRenewal } from "@/registry/new-york/blocks/usage-helpers/lib/usage-dates"

export type UsageBalanceCardProps = {
  /** One meter per balance. `undefined` renders the loading skeleton; `[]` shows `emptyMessage`. */
  balances?: UsageMeterData[]
  /** When the plan's allowance resets. Hidden when absent. */
  renewsAt?: string | null
  title?: string
  /** Shows a close button, e.g. when the card is in a dialog or popover. */
  onClose?: () => void
  /** Shows a "Change plan" button, e.g. to open Paddle's billing embed. */
  onChangePlan?: () => void
  changePlanLabel?: string
  changePlanPending?: boolean
  /** Shows a "Top up" button, e.g. to open Paddle's billing embed on its top-up view. */
  onTopUp?: () => void
  topUpLabel?: string
  /**
   * Shows a spinner and ignores clicks while the top-up opens. The button stays focusable, so
   * a dialog it opens can return focus to it.
   */
  topUpPending?: boolean
  /** Shown for `balances={[]}`. The actions stay, so a new customer can still buy. */
  emptyMessage?: React.ReactNode
  /** Replaces the meters and actions, e.g. when the balances couldn't be loaded. */
  message?: React.ReactNode
  /** Shows a "Retry" button next to `message`. */
  onRetry?: () => void
  /** BCP 47 locale for numbers and dates. Defaults to "en-US" so server and client match. */
  locale?: string
  /** Extra content under the actions, e.g. `UsageBalanceSources`. */
  children?: React.ReactNode
  className?: string
}

/**
 * The customer's usage balances, when they renew, and actions to change plan or top up.
 *
 * @example
 * <UsageBalanceCard
 *   balances={[{ name: "AI credits", unitName: "credits", available: 38000, planRemaining: 38000, planAllowance: 100000 }]}
 *   renewsAt="2026-11-01T00:00:00Z"
 *   onChangePlan={() => openEmbed("change-plan")}
 *   onTopUp={() => openEmbed("top-up")}
 * />
 */
export function UsageBalanceCard({
  balances,
  renewsAt,
  title = "Usage balance",
  onClose,
  onChangePlan,
  changePlanLabel = "Change plan",
  changePlanPending = false,
  onTopUp,
  topUpLabel = "Top up",
  topUpPending = false,
  emptyMessage = "No usage yet.",
  message,
  onRetry,
  locale,
  children,
  className,
}: UsageBalanceCardProps) {
  // `false` and `null` too, so `message={error && "…"}` works.
  const hasMessage = message != null && message !== false
  const loading = balances === undefined && !hasMessage
  const empty = !hasMessage && balances?.length === 0
  // Actions stay visible while loading, so the card doesn't jump when balances arrive.
  const hasActions = !hasMessage && (onChangePlan || onTopUp)

  return (
    <Card className={cn("gap-6", className)}>
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
        {loading && renewsAt === undefined ? (
          <Skeleton className="h-4 w-48" />
        ) : (
          renewsAt && (
            <CardDescription className="flex items-center gap-1.5">
              <ClockIcon className="size-4 shrink-0" />
              {/* The relative day can differ between server and client around midnight UTC. */}
              <span suppressHydrationWarning>{formatRenewal(renewsAt, locale)}</span>
            </CardDescription>
          )
        )}
        {onClose && (
          <CardAction>
            <Button
              variant="ghost"
              size="icon"
              className="-mt-1.5 -mr-2 size-8"
              onClick={onClose}
              aria-label="Close"
            >
              <XIcon />
            </Button>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="grid gap-3">
        {hasMessage ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {message}
            {onRetry && (
              <Button variant="link" size="sm" className="h-auto px-0" onClick={onRetry}>
                Retry
              </Button>
            )}
          </div>
        ) : empty ? (
          <div className="text-sm text-muted-foreground">{emptyMessage}</div>
        ) : loading ? (
          <Skeleton className="h-24 w-full rounded-xl" />
        ) : (
          balances?.map((usage, i) => (
            <UsageMeter key={usage.id ?? i} usage={usage} locale={locale} />
          ))
        )}
      </CardContent>

      {hasActions && (
        <CardFooter className="grid auto-cols-fr grid-flow-col gap-3">
          {onChangePlan && (
            <PendingButton
              variant="outline"
              onClick={onChangePlan}
              pending={changePlanPending}
              label={changePlanLabel}
            />
          )}
          {onTopUp && <PendingButton onClick={onTopUp} pending={topUpPending} label={topUpLabel} />}
        </CardFooter>
      )}

      {children && <CardContent>{children}</CardContent>}
    </Card>
  )
}

// aria-disabled rather than disabled, so the button keeps focus while the flow it starts opens.
function PendingButton({
  onClick,
  pending,
  label,
  variant,
}: {
  onClick: () => void
  pending: boolean
  label: string
  variant?: "outline"
}) {
  return (
    <Button
      size="lg"
      variant={variant}
      onClick={pending ? undefined : onClick}
      aria-disabled={pending || undefined}
      className={cn(pending && "opacity-50")}
    >
      {pending && <LoaderCircleIcon className="animate-spin" />}
      {label}
    </Button>
  )
}
