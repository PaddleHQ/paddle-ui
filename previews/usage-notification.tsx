"use client"

import { UsageNotification } from "@/registry/new-york/blocks/usage-notification/components/usage-notification"
import { Example } from "./shared"

const base = {
  usageBalanceId: "ubl_01",
  usageBalanceUnitId: "ubu_01",
  allowance: 100000,
  unitName: "credits",
}

export default function UsageNotificationPreview() {
  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Example title="Warning" description="Shown inline here; bottom-left by default">
        <UsageNotification
          placement="inline"
          notification={{
            ...base,
            id: "w",
            level: "warning",
            usedPercent: 85,
            used: 85000,
            remaining: 15000,
          }}
          onDismiss={() => {}}
          onTopUp={() => {}}
          onUpgrade={() => {}}
        />
      </Example>
      <Example title="Critical">
        <UsageNotification
          placement="inline"
          notification={{
            ...base,
            id: "c",
            level: "critical",
            usedPercent: 100,
            used: 100000,
            remaining: 0,
          }}
          onDismiss={() => {}}
          onTopUp={() => {}}
        />
      </Example>
    </div>
  )
}

export function Thumbnail() {
  return (
    <div className="mx-auto max-w-md">
      <UsageNotification
        placement="inline"
        notification={{
          ...base,
          id: "w",
          level: "warning",
          usedPercent: 85,
          used: 85000,
          remaining: 15000,
        }}
        onDismiss={() => {}}
        onTopUp={() => {}}
        onUpgrade={() => {}}
      />
    </div>
  )
}
