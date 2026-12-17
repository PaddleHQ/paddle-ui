"use client"

import { UsageBalanceOverview } from "@/registry/new-york/blocks/usage-balance-overview/components/usage-balance-overview"
import { PaddleUsageBalanceOverview } from "@/registry/new-york/blocks/usage-balance-overview/components/paddle-usage-balance-overview"
import type {
  UsageBalanceSourceData,
  UsageMeterData,
} from "@/registry/new-york/blocks/usage-helpers/lib/usage-types"
import { daysFromNow, Example } from "./shared"

const aiCredits: UsageMeterData = {
  id: "ubl_01",
  name: "AI credits",
  unitName: "credits",
  available: 38000,
  planRemaining: 38000,
  planAllowance: 100000,
}

const planSource: UsageBalanceSourceData = {
  name: "AI credits",
  source: "plan",
  remaining: 38000,
  total: 100000,
  renewsAt: daysFromNow(24),
}

const noop = () => {}

export default function UsageBalanceOverviewPreview() {
  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <Example title="Plan allowance">
        <UsageBalanceOverview
          balances={[aiCredits]}
          sources={[planSource]}
          renewsAt={daysFromNow(24)}
          onChangePlan={noop}
          onTopUp={noop}
        />
      </Example>
      <Example title="With top-ups" description="Available includes credits bought on top">
        <UsageBalanceOverview
          balances={[{ ...aiCredits, available: 50000 }]}
          sources={[
            planSource,
            { name: "AI credits", source: "top-up", remaining: 12000, expiresAt: daysFromNow(54) },
          ]}
          renewsAt={daysFromNow(24)}
          onChangePlan={noop}
          onTopUp={noop}
        />
      </Example>
      <Example title="Loading" description="Header and actions stay; meters are one skeleton">
        <UsageBalanceOverview renewsAt={daysFromNow(24)} onChangePlan={noop} onTopUp={noop} />
      </Example>
      <Example
        title="From Paddle entities"
        description="PaddleUsageBalanceOverview, with topUpExpiresAt from your own records"
      >
        <PaddleUsageBalanceOverview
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
          onChangePlan={noop}
          onTopUp={noop}
        />
      </Example>
      <Example title="Error" description="Sources are hidden with the meters">
        <UsageBalanceOverview
          sources={[planSource]}
          message="We couldn't load your usage."
          onRetry={noop}
        />
      </Example>
    </div>
  )
}

export function Thumbnail() {
  return (
    <div className="mx-auto max-w-xl">
      <UsageBalanceOverview
        balances={[aiCredits]}
        sources={[planSource]}
        renewsAt={daysFromNow(24)}
        onChangePlan={noop}
        onTopUp={noop}
      />
    </div>
  )
}
