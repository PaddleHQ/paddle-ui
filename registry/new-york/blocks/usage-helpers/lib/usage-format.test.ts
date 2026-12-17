import { describe, expect, it } from "vitest"
import {
  readPlanUsage,
  usagePercent,
  usageTone,
  wholeUsagePercent,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-format"
import { balance } from "@/registry/new-york/blocks/usage-helpers/lib/usage-test-fixtures"

describe("usagePercent", () => {
  it("clamps between 0 and 100", () => {
    expect(usagePercent(150, 100)).toBe(100)
    expect(usagePercent(-5, 100)).toBe(0)
  })

  it("is 0 with no allowance", () => {
    expect(usagePercent(10, 0)).toBe(0)
  })
})

describe("wholeUsagePercent", () => {
  it("never reads 100 while some is left", () => {
    expect(wholeUsagePercent(99.6)).toBe(99)
    expect(wholeUsagePercent(100)).toBe(100)
  })
})

describe("usageTone", () => {
  it.each([
    [79, "default"],
    [80, "warning"],
    [99.9, "warning"],
    [100, "critical"],
  ] as const)("%d%% used is %s", (used, tone) => {
    expect(usageTone(used, 100)).toBe(tone)
  })

  it("is default with no allowance", () => {
    expect(usageTone(10, 0)).toBe("default")
  })
})

describe("readPlanUsage", () => {
  it("separates the plan's allowance from top-ups", () => {
    expect(readPlanUsage(balance(["81500", "81500"], ["28500", "18500"]))).toEqual({
      available: 28500,
      planUsed: 81500,
      planRemaining: 18500,
      planAllowance: 100000,
    })
  })

  it("treats invalid amounts as 0", () => {
    expect(readPlanUsage(balance(["x", "x"], ["", ""])).planAllowance).toBe(0)
  })
})
