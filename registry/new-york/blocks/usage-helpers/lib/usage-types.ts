// Display data for the usage-based billing components. Map Paddle entities to
// these with the `map*` helpers in each component's lib, or build them yourself.

export type UsageTone = "default" | "warning" | "critical"

/** One usage balance, as shown by `UsageMeter`. */
export type UsageMeterData = {
  /** The usage balance id, used as the React key. */
  id?: string
  /** The balance's name, e.g. "AI credits". */
  name: string
  /** Plural label for the quantity, e.g. "credits". */
  unitName?: string
  /** Everything the customer can still use, including top-ups. */
  available: number
  /** What's left of the plan's allowance this period. */
  planRemaining: number
  /** The plan's allowance this period. `0` hides the bar, e.g. for top-up-only balances. */
  planAllowance: number
}

/** Where part of a usage balance comes from. */
export type UsageBalanceSourceKind = "plan" | "top-up"

/** One part of a usage balance, as a row in `UsageBalanceSources`. */
export type UsageBalanceSourceData = {
  /** React key. Defaults to the balance name and source. */
  id?: string
  /** The balance's name, e.g. "AI credits". */
  name: string
  source: UsageBalanceSourceKind
  /** What's left from this source. */
  remaining: number
  /** What this source started with, e.g. the plan's allowance. Shows "38,000 of 100,000" when set. */
  total?: number
  /** When this part resets. Set for the plan allowance. */
  renewsAt?: string | null
  /**
   * When this part expires. Top-ups always expire, but the Node SDK doesn't return when yet:
   * read it from the usage balance grants endpoint, or from your own records.
   */
  expiresAt?: string | null
}

export type UsageNotificationLevel = "warning" | "critical"

export type UsageNotificationData = {
  /**
   * Stable per balance, billing period and threshold, so a dismissal holds until the next
   * threshold is crossed or the period renews.
   */
  id: string
  level: UsageNotificationLevel
  usageBalanceId: string
  usageBalanceUnitId: string
  /** Percent of the plan's allowance used. Top-ups aren't counted, matching `UsageMeter`. */
  usedPercent: number
  /** Used from the plan's allowance this period. */
  used: number
  /** Left in the plan's allowance this period. */
  remaining: number
  /** The plan's allowance this period. */
  allowance: number
  unitName: string
  title?: string
  message?: string
}

// ---
// Input shapes — minimal types matching the Paddle Node SDK / API response.
// Field names use camelCase (Node SDK convention). Pass the SDK entities from
// paddle.usageBalances.list() and paddle.usageBalanceUnits.get().
// ---

/** `total` includes top-ups; `subscription` is the part that comes from the plan. */
type PaddleUsageBalanceAmount = { total: string; subscription: string }

export type PaddleUsageBalance = {
  id: string
  usageBalanceUnitId: string
  balance: {
    used: PaddleUsageBalanceAmount
    remaining: PaddleUsageBalanceAmount
    overage: { total: string; startedAt?: string | null }
  }
}

export type PaddleUsageBalanceUnit = {
  name: string
  unitName: string
}
