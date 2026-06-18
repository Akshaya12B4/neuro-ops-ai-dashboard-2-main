'use client';

import { useState } from 'react';
import { Alert, Machine, TelemetryPoint } from '@/lib/types';
import { TemperatureChart } from '../charts/temperature-chart';
import { HealthChart } from '../charts/health-chart';
import { AlertTimeline } from '../charts/alert-timeline';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface BottomTelemetryProps {
  machines: Machine[];
  alerts: Alert[];
  telemetryHistory: TelemetryPoint[];
}

export function BottomTelemetry({
  machines,
  alerts,
  telemetryHistory,
}: BottomTelemetryProps) {
  const [activeTab, setActiveTab] = useState('temperature');

  return (
    <div className="glass border-t border-slate-700/50 px-6 py-6 overflow-auto max-h-[40vh]">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6 bg-slate-800/30 border border-slate-700/30">
          <TabsTrigger
            value="temperature"
            className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400"
          >
            Temperature
          </TabsTrigger>
          <TabsTrigger
            value="health"
            className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400"
          >
            Health Score
          </TabsTrigger>
          <TabsTrigger
            value="events"
            className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400"
          >
            Events
          </TabsTrigger>
        </TabsList>

        <TabsContent value="temperature" className="mt-0">
          <TemperatureChart data={telemetryHistory} machines={machines} />
        </TabsContent>

        <TabsContent value="health" className="mt-0">
          <HealthChart machines={machines} />
        </TabsContent>

        <TabsContent value="events" className="mt-0">
          <AlertTimeline alerts={alerts} machines={machines} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
