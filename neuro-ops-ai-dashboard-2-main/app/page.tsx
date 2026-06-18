'use client';

import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useMachineTelemetry } from '@/lib/hooks/use-machine-telemetry';

export default function Home() {
  const { machines, alerts, insights, telemetryHistory, isLoading } = useMachineTelemetry();

  return (
    <DashboardLayout
      machines={machines}
      alerts={alerts}
      insights={insights}
      telemetryHistory={telemetryHistory}
      isLoading={isLoading}
    />
  );
}
