"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/registry/new-york/ui/card"
import { Button } from "@/registry/new-york/ui/button"
import { Progress } from "@/registry/new-york/ui/progress"
import { cn } from "@/lib/utils"
import type { UsageNotificationData } from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import {
  formatUsageCount,
  wholeUsagePercent,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-format"

export type UsageNotificationPlacement = "bottom-left" | "bottom-right" | "inline"

export type UsageNotificationProps = {
  notification: UsageNotificationData
  placement?: UsageNotificationPlacement
  onDismiss?: () => void
  onTopUp?: () => void
  onUpgrade?: () => void
  topUpLabel?: string
  upgradeLabel?: string
  className?: string
}

const PLACEMENT: Record<UsageNotificationPlacement, string> = {
  "bottom-left": "fixed bottom-4 left-4 z-50 animate-in fade-in slide-in-from-bottom-2",
  "bottom-right": "fixed bottom-4 right-4 z-50 animate-in fade-in slide-in-from-bottom-2",
  inline: "",
}

/** "You've used 95% of your plan's credits" with top-up and upgrade actions. */
export function UsageNotification({
  notification: n,
  placement = "bottom-left",
  onDismiss,
  onTopUp,
  onUpgrade,
  topUpLabel = "Top up credits",
  upgradeLabel = "Upgrade plan",
  className,
}: UsageNotificationProps) {
  const percent = wholeUsagePercent(n.usedPercent)
  const critical = n.level === "critical"
  return (
    <Card
      role={critical ? "alert" : "status"}
      className={cn(
        "w-[min(360px,calc(100vw-2rem))] gap-3 py-4 shadow-lg",
        PLACEMENT[placement],
        className
      )}
    >
      <CardHeader className="px-4">
        <CardTitle className="text-sm">{n.title ?? "Usage notification"}</CardTitle>
        {onDismiss && (
          <CardAction>
            <Button
              variant="ghost"
              size="icon"
              className="-mt-1.5 -mr-2 size-7"
              onClick={onDismiss}
              aria-label="Dismiss"
            >
              <XIcon />
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="grid gap-2.5 px-4 text-sm">
        <p>
          {n.message ??
            (percent >= 100 ? (
              <>You&apos;ve used all of your plan&apos;s {n.unitName}</>
            ) : (
              <>
                You&apos;ve used{" "}
                <strong className={critical ? "text-destructive" : "text-warning-foreground"}>
                  {percent}%
                </strong>{" "}
                of your plan&apos;s {n.unitName}
              </>
            ))}
        </p>
        <Progress
          value={Math.min(100, n.usedPercent)}
          aria-label="Usage"
          className={cn(
            "h-1.5 bg-muted",
            critical
              ? "[&_[data-slot=progress-indicator]]:bg-destructive"
              : "[&_[data-slot=progress-indicator]]:bg-warning"
          )}
        />
        <p className="text-muted-foreground text-xs">
          {formatUsageCount(n.remaining)} of {formatUsageCount(n.allowance)} {n.unitName} left in
          plan
        </p>
        {(onTopUp || onUpgrade) && (
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {onTopUp && <Button onClick={onTopUp}>{topUpLabel}</Button>}
            {onUpgrade && (
              <Button variant="outline" onClick={onUpgrade}>
                {upgradeLabel}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
