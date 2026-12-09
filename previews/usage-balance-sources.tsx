"use client"

import { UsageBalanceSources } from "@/registry/new-york/blocks/usage-balance-sources/components/usage-balance-sources"
import { PaddleUsageBalanceSources } from "@/registry/new-york/blocks/usage-balance-sources/components/paddle-usage-balance-sources"
import type { UsageBalanceSourceData } from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { daysFromNow, Example } from "./shared"

const planOnly: UsageBalanceSourceData[] = [
  {
    name: "AI credits",
    source: "plan",
    remaining: 38000,
    total: 100000,
    renewsAt: daysFromNow(24),
  },
]

const withTopUps: UsageBalanceSourceData[] = [
  ...planOnly,
  { name: "AI credits", source: "top-up", remaining: 12000, expiresAt: daysFromNow(54) },
]

export default function UsageBalanceSourcesPreview() {
  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <Example title="Plan allowance">
        <UsageBalanceSources sources={planOnly} />
      </Example>
      <Example title="Plan and top-ups" description="Top-ups with an expiry date">
        <UsageBalanceSources sources={withTopUps} />
      </Example>
      <Example title="Top-ups that don't expire" description="No expiresAt">
        <UsageBalanceSources
          sources={[...planOnly, { name: "AI credits", source: "top-up", remaining: 12000 }]}
        />
      </Example>
      <Example title="Several units">
        <UsageBalanceSources
          sources={[
            ...withTopUps,
            {
              name: "API calls",
              source: "plan",
              remaining: 0,
              total: 5000,
              renewsAt: daysFromNow(24),
            },
          ]}
        />
      </Example>
      <Example title="Collapsed" description="defaultOpen={false}">
        <UsageBalanceSources sources={withTopUps} defaultOpen={false} />
      </Example>
      <Example
        title="From Paddle entities"
        description="PaddleUsageBalanceSources, with topUpExpiresAt from your own records"
      >
        <PaddleUsageBalanceSources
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
              topUpExpiresAt: daysFromNow(40),
            },
          ]}
          subscription={{ currentBillingPeriod: { endsAt: daysFromNow(12) } }}
        />
      </Example>
      <Example title="Loading">
        <UsageBalanceSources />
      </Example>
    </div>
  )
}

export function Thumbnail() {
  return (
    <div className="mx-auto max-w-2xl">
      <UsageBalanceSources sources={withTopUps} />
    </div>
  )
}
