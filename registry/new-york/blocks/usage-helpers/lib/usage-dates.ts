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

/** Whole calendar days from `now` to `isoString`, in UTC. Negative once the date has passed. */
function daysUntil(isoString: string, now: Date): number {
  return Math.round((utcDay(new Date(isoString)) - utcDay(now)) / DAY_MS)
}

function withRelativeDay(label: string, days: number, locale: string): string {
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(days, "day")
  return `${label} · ${relative}`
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
  const days = daysUntil(isoString, now)
  const label = `Renews ${formatDate(isoString, locale)}`
  return days < 0 ? label : withRelativeDay(label, days, locale)
}

/**
 * "Expires Dec 1, 2026 · in 54 days", or "Expired Dec 1, 2026" once the date has passed.
 *
 * @example
 * formatExpiry("2026-12-01T00:00:00Z", "en-GB", new Date("2026-10-08")) // "Expires 1 Dec 2026 · in 54 days"
 */
export function formatExpiry(
  isoString: string,
  locale: string = "en-US",
  now: Date = new Date()
): string {
  const days = daysUntil(isoString, now)
  const date = formatDate(isoString, locale)
  return days < 0 ? `Expired ${date}` : withRelativeDay(`Expires ${date}`, days, locale)
}
