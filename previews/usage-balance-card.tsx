"use client"

import { useState } from "react"
import { UsageBalanceCard } from "@/registry/new-york/blocks/usage-balance-card/components/usage-balance-card"
import { PaddleUsageBalanceCard } from "@/registry/new-york/blocks/usage-balance-card/components/paddle-usage-balance-card"
import { daysFromNow, Example } from "./shared"

const aiCredits = {
  id: "ubl_01",
  name: "AI credits",
  unitName: "credits",
  available: 38000,
  planRemaining: 38000,
  planAllowance: 100000,
}

function PendingTopUp() {
  const [pending, setPending] = useState(false)
  return (
    <UsageBalanceCard
      balances={[aiCredits]}
      renewsAt={daysFromNow(24)}
      onChangePlan={() => {}}
      onTopUp={() => {
        setPending(true)
        setTimeout(() => setPending(false), 1500)
      }}
      topUpPending={pending}
    />
  )
}

export default function UsageBalanceCardPreview() {
  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Example title="Default" description="As shown in a dialog, with a close button">
        <UsageBalanceCard
          balances={[aiCredits]}
          renewsAt={daysFromNow(24)}
          onClose={() => {}}
          onChangePlan={() => {}}
          onTopUp={() => {}}
          locale="en-GB"
        />
      </Example>
      <Example title="Several balances">
        <UsageBalanceCard
          balances={[
            { ...aiCredits, available: 14000, planRemaining: 14000 },
            {
              id: "ubl_02",
              name: "API calls",
              available: 0,
              planRemaining: 0,
              planAllowance: 5000,
            },
          ]}
          renewsAt={daysFromNow(3)}
          onTopUp={() => {}}
        />
      </Example>
      <Example title="Top up pending" description="Click Top up">
        <PendingTopUp />
      </Example>
      <Example title="From Paddle entities" description="PaddleUsageBalanceCard">
        <PaddleUsageBalanceCard
          usageBalances={[
            {
              usageBalance: {
                id: "ubl_03",
                usageBalanceUnitId: "ubu_01",
                balance: {
                  used: { total: "81500", subscription: "81500" },
                  remaining: { total: "28500", subscription: "18500" },
                  overage: { total: "0", startedAt: null },
                },
              },
              usageBalanceUnit: { name: "AI credits", unitName: "credits" },
            },
          ]}
          subscription={{ currentBillingPeriod: { endsAt: daysFromNow(12) } }}
          onChangePlan={() => {}}
          onTopUp={() => {}}
        />
      </Example>
      <Example title="Error">
        <UsageBalanceCard message="We couldn't load your usage." onRetry={() => {}} />
      </Example>
      <Example title="Loading">
        <UsageBalanceCard />
      </Example>
    </div>
  )
}

export function Thumbnail() {
  return (
    <div className="mx-auto max-w-md">
      <UsageBalanceCard
        balances={[aiCredits]}
        renewsAt={daysFromNow(24)}
        onChangePlan={() => {}}
        onTopUp={() => {}}
      />
    </div>
  )
}
