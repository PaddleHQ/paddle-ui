import { describe, expect, it } from "vitest"
import { mapUsageBalanceToSources } from "@/registry/new-york/blocks/usage-balance-sources/lib/usage-balance-sources-utils"
import { balance } from "@/registry/new-york/blocks/usage-helpers/lib/usage-test-fixtures"

const unit = { name: "AI credits", unitName: "credits" }

describe("mapUsageBalanceToSources", () => {
  it("splits the plan's allowance from top-ups", () => {
    const rows = mapUsageBalanceToSources(balance(["81500", "81500"], ["28500", "18500"]), unit, {
      renewsAt: "2026-11-01T00:00:00Z",
      topUpExpiresAt: "2026-12-01T00:00:00Z",
    })
    expect(rows).toEqual([
      {
        id: "ubl_01-plan",
        name: "AI credits",
        source: "plan",
        remaining: 18500,
        total: 100000,
        renewsAt: "2026-11-01T00:00:00Z",
      },
      {
        id: "ubl_01-top-up",
        name: "AI credits",
        source: "top-up",
        remaining: 10000,
        expiresAt: "2026-12-01T00:00:00Z",
      },
    ])
  })

  it("has only a top-up row for a top-up-only balance", () => {
    const rows = mapUsageBalanceToSources(balance(["0", "0"], ["5000", "0"]), unit)
    expect(rows.map((row) => row.source)).toEqual(["top-up"])
  })

  it("has no rows for an empty balance", () => {
    expect(mapUsageBalanceToSources(balance(["0", "0"], ["0", "0"]), unit)).toEqual([])
  })
})
