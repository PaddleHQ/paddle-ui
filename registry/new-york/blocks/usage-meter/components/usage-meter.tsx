"use client"

import * as React from "react"
import { Progress } from "@/registry/new-york/ui/progress"
import { Skeleton } from "@/registry/new-york/ui/skeleton"
import { cn } from "@/lib/utils"
import type {
  UsageMeterData,
  UsageTone,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import {
  formatUsageCount,
  usagePercent,
  usageTone,
  wholeUsagePercent,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-format"

const TONE_INDICATOR: Record<UsageTone, string> = {
  default: "[&_[data-slot=progress-indicator]]:bg-usage",
  warning: "[&_[data-slot=progress-indicator]]:bg-warning",
  critical: "[&_[data-slot=progress-indicator]]:bg-destructive",
}

export type UsageProgressProps = {
  value: number
  max: number
  /** Defaults to warning from 80% and critical at 100%. */
  tone?: UsageTone
  label?: string
  className?: string
}

/** A usage bar that turns amber, then red, as the allowance runs out. */
export function UsageProgress({
  value,
  max,
  tone,
  label = "Usage",
  className,
}: UsageProgressProps) {
  return (
    <Progress
      value={usagePercent(value, max)}
      aria-label={label}
      className={cn("h-2 bg-muted", TONE_INDICATOR[tone ?? usageTone(value, max)], className)}
    />
  )
}

export type UsageMeterProps = {
  /** `undefined` renders the loading skeleton. */
  usage?: UsageMeterData
  locale?: string
  className?: string
}

/**
 * One usage balance: what's available, how much of the plan is used, and a bar.
 *
 * @example
 * <UsageMeter
 *   usage={{ name: "AI credits", unitName: "credits", available: 38000, planRemaining: 38000, planAllowance: 100000 }}
 * />
 */
export function UsageMeter({ usage, locale, className }: UsageMeterProps) {
  if (!usage) return <UsageMeterSkeleton className={className} />

  const { name, available, planRemaining, planAllowance } = usage
  const hasPlan = planAllowance > 0
  const planUsed = planAllowance - planRemaining
  const format = (value: number) => formatUsageCount(value, locale)

  return (
    <div data-slot="usage-meter" className={cn("grid gap-3 rounded-xl bg-muted/60 p-5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <div className="font-semibold">{name}</div>
        {hasPlan && (
          <div className="text-sm text-muted-foreground tabular-nums">
            {wholeUsagePercent(usagePercent(planUsed, planAllowance))}% of plan used
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-semibold tracking-tight tabular-nums">
          {format(available)}
        </span>
        <span className="text-muted-foreground">available</span>
      </div>
      {hasPlan && (
        <>
          <UsageProgress value={planUsed} max={planAllowance} label={`${name} used`} />
          <div className="text-sm text-muted-foreground tabular-nums">
            {format(planRemaining)} of {format(planAllowance)} left in plan
          </div>
        </>
      )}
    </div>
  )
}

function UsageMeterSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-3 rounded-xl bg-muted/60 p-5", className)}>
      <div className="flex justify-between gap-3">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-2 w-full" />
      <Skeleton className="h-4 w-44" />
    </div>
  )
}
