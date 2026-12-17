import { describe, expect, it } from "vitest"
import { mapUsageBalanceToNotificationData } from "@/registry/new-york/blocks/usage-notification/lib/usage-notification-utils"
import { mapUsageBalanceToMeterData } from "@/registry/new-york/blocks/usage-meter/lib/usage-meter-utils"
import { usageTone } from "@/registry/new-york/blocks/usage-helpers/lib/usage-format"
import { balance } from "@/registry/new-york/blocks/usage-helpers/lib/usage-test-fixtures"

const unit = { name: "AI credits", unitName: "credits" }

describe("mapUsageBalanceToNotificationData", () => {
  it("measures against the plan, so it warns when the meter does", () => {
    const usage = balance(["81500", "81500"], ["28500", "18500"])
    const meter = mapUsageBalanceToMeterData(usage, unit)
    const planUsed = meter.planAllowance - meter.planRemaining

    expect(usageTone(planUsed, meter.planAllowance)).toBe("warning")
    expect(mapUsageBalanceToNotificationData(usage, unit)).toMatchObject({
      id: "ubl_01:80",
      level: "warning",
      usedPercent: 81.5,
      used: 81500,
      remaining: 18500,
      allowance: 100000,
      unitName: "credits",
    })
  })

  it("includes the billing period in the id, so a dismissal resets each period", () => {
    const data = mapUsageBalanceToNotificationData(balance(["96", "96"], ["4", "4"]), unit, {
      periodStartsAt: "2026-10-01T00:00:00Z",
    })
    expect(data?.id).toBe("ubl_01:2026-10-01T00:00:00Z:95")
  })

  it("is null below every threshold", () => {
    expect(mapUsageBalanceToNotificationData(balance(["50", "50"], ["50", "50"]), unit)).toBeNull()
  })

  it("uses the highest threshold crossed", () => {
    const data = mapUsageBalanceToNotificationData(balance(["96", "96"], ["4", "4"]), unit)
    expect(data?.id).toBe("ubl_01:95")
  })

  it("is critical once the plan's allowance is gone", () => {
    const data = mapUsageBalanceToNotificationData(balance(["100", "100"], ["50", "0"]), unit)
    expect(data).toMatchObject({ level: "critical", usedPercent: 100 })
  })

  it("is critical in overage with no allowance", () => {
    const data = mapUsageBalanceToNotificationData(balance(["0", "0"], ["0", "0"], "10"), unit)
    expect(data).toMatchObject({ level: "critical", usedPercent: 100 })
  })
})
