import { afterEach, beforeEach, describe, expect, it } from "vitest"
import {
  formatExpiry,
  formatRenewal,
  getUsageRenewalDate,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-dates"

describe("formatRenewal", () => {
  const originalTz = process.env.TZ
  beforeEach(() => {
    process.env.TZ = "America/Los_Angeles"
  })
  afterEach(() => {
    process.env.TZ = originalTz
  })

  it("shows the same calendar day as the relative part, whatever the local time zone", () => {
    const now = new Date("2026-10-30T17:00:00Z") // 10:00 in Los Angeles
    expect(formatRenewal("2026-11-01T00:00:00Z", "en-US", now)).toBe(
      "Renews Nov 1, 2026 · in 2 days"
    )
  })

  it("leaves out the relative part once the date has passed", () => {
    const now = new Date("2026-11-02T12:00:00Z")
    expect(formatRenewal("2026-11-01T00:00:00Z", "en-US", now)).toBe("Renews Nov 1, 2026")
  })
})

describe("formatExpiry", () => {
  it("says tomorrow for the next UTC day", () => {
    const now = new Date("2026-11-30T23:00:00Z")
    expect(formatExpiry("2026-12-01T00:00:00Z", "en-US", now)).toBe(
      "Expires Dec 1, 2026 · tomorrow"
    )
  })

  it("says expired once the date has passed", () => {
    const now = new Date("2026-12-03T00:00:00Z")
    expect(formatExpiry("2026-12-01T00:00:00Z", "en-US", now)).toBe("Expired Dec 1, 2026")
  })
})

describe("getUsageRenewalDate", () => {
  const period = { currentBillingPeriod: { endsAt: "2026-11-01T00:00:00Z" } }

  it("is the end of the current billing period", () => {
    expect(getUsageRenewalDate(period)).toBe("2026-11-01T00:00:00Z")
  })

  it("falls back to nextBilledAt", () => {
    expect(getUsageRenewalDate({ nextBilledAt: "2026-11-02T00:00:00Z" })).toBe(
      "2026-11-02T00:00:00Z"
    )
  })

  it.each(["cancel", "pause"] as const)("is undefined when a %s is scheduled", (action) => {
    const scheduledChange = { action, effectiveAt: "2026-11-01T00:00:00Z" }
    expect(getUsageRenewalDate({ ...period, scheduledChange })).toBeUndefined()
  })

  it("is undefined for a paused or canceled subscription", () => {
    expect(getUsageRenewalDate({ currentBillingPeriod: null, nextBilledAt: null })).toBeUndefined()
  })
})
