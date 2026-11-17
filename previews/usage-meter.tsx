"use client"

import { UsageMeter } from "@/registry/new-york/blocks/usage-meter/components/usage-meter"
import { Example } from "./shared"

export default function UsageMeterPreview() {
  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Example title="Default">
        <UsageMeter
          usage={{
            name: "AI credits",
            unitName: "credits",
            available: 38000,
            planRemaining: 38000,
            planAllowance: 100000,
          }}
        />
      </Example>
      <Example
        title="With top-ups"
        description="Available includes credits bought on top of the plan"
      >
        <UsageMeter
          usage={{
            name: "AI credits",
            unitName: "credits",
            available: 15000,
            planRemaining: 5000,
            planAllowance: 100000,
          }}
        />
      </Example>
      <Example title="Plan used up">
        <UsageMeter
          usage={{ name: "API calls", available: 0, planRemaining: 0, planAllowance: 10000 }}
        />
      </Example>
      <Example title="No plan allowance" description="e.g. top-up only credits">
        <UsageMeter usage={{ name: "Seats", available: 12, planRemaining: 0, planAllowance: 0 }} />
      </Example>
      <Example title="Loading">
        <UsageMeter />
      </Example>
    </div>
  )
}

export function Thumbnail() {
  return (
    <div className="mx-auto max-w-md">
      <UsageMeter
        usage={{
          name: "AI credits",
          unitName: "credits",
          available: 38000,
          planRemaining: 38000,
          planAllowance: 100000,
        }}
      />
    </div>
  )
}
