import { formatDate } from "@/registry/new-york/blocks/paddle-helpers/lib/paddle-format"

// ---
// Input shapes — minimal types matching the Paddle Node SDK / API response.
// ---

type PaddleSubscription = {
  nextBilledAt?: string | null
  currentBillingPeriod?: { endsAt: string } | null
}

/**
 * When the plan's usage allowance resets: the end of the subscription's current
 * billing period, falling back to `nextBilledAt`. `undefined` for a paused or
 * canceled subscription.
 *
 * @example
 * const subscription = await paddle.subscriptions.get(subscriptionId)
 * const renewsAt = getUsageRenewalDate(subscription)
 */
export function getUsageRenewalDate(subscription: PaddleSubscription): string | undefined {
  return subscription.currentBillingPeriod?.endsAt ?? subscription.nextBilledAt ?? undefined
}

const DAY_MS = 24 * 60 * 60 * 1000

function utcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

/**
 * "Renews Nov 1, 2026 · in 24 days". The relative part is left out once the date has passed.
 *
 * @example
 * formatRenewal("2026-11-01T00:00:00Z", "en-GB", new Date("2026-10-08")) // "Renews 1 Nov 2026 · in 24 days"
 */
export function formatRenewal(
  isoString: string,
  locale: string = "en-US",
  now: Date = new Date()
): string {
  const days = Math.round((utcDay(new Date(isoString)) - utcDay(now)) / DAY_MS)
  const date = `Renews ${formatDate(isoString, locale)}`
  if (days < 0) return date
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(days, "day")
  return `${date} · ${relative}`
}
