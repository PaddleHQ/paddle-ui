"use client"

import * as React from "react"
import { mapUsageBalanceToMeterData } from "@/registry/new-york/blocks/usage-meter/lib/usage-meter-utils"
import type {
  PaddleUsageBalance,
  PaddleUsageBalanceUnit,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { UsageMeter, type UsageMeterProps } from "./usage-meter"

export type PaddleUsageMeterProps = {
  /** From `paddle.usageBalances.list({ customerId })` */
  usageBalance: PaddleUsageBalance
  /** From `paddle.usageBalanceUnits.get(usageBalance.usageBalanceUnitId)`, for the name and unit label. */
  usageBalanceUnit?: PaddleUsageBalanceUnit | null
} & Omit<UsageMeterProps, "usage">

/**
 * Paddle-aware wrapper for `UsageMeter`.
 *
 * @example
 * <PaddleUsageMeter usageBalance={balance} usageBalanceUnit={unit} />
 */
export function PaddleUsageMeter({
  usageBalance,
  usageBalanceUnit,
  ...uiProps
}: PaddleUsageMeterProps) {
  return (
    <UsageMeter usage={mapUsageBalanceToMeterData(usageBalance, usageBalanceUnit)} {...uiProps} />
  )
}
