'use client';

import { useState, useEffect } from 'react';
import { Machine, Alert, Insight, TelemetryPoint } from '../types';
import {
  fetchMachines,
  generateAlertsFromMachines,
  generateInsightsFromMachines,
  generateTelemetryHistory,
} from '../services/telemetry-api';

export interface UseMachineTelemetryReturn {
  machines: Machine[];
  alerts: Alert[];
  insights: Insight[];
  telemetryHistory: TelemetryPoint[];
  isLoading: boolean;
}

export function useMachineTelemetry(): UseMachineTelemetryReturn {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch real-time telemetry from backend every 2 seconds
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const fetchTelemetry = async () => {
      try {
        console.log('[v0] Fetching telemetry from backend...');
        const backendMachines = await fetchMachines();

        if (!isMounted) return;

        if (backendMachines.length === 0) {
          console.error('[v0] No machines returned from backend');
          setIsLoading(false);
          return;
        }

        // Update machines with backend data
        setMachines(backendMachines);

        // Generate alerts based on current machine states
        const currentAlerts = generateAlertsFromMachines(backendMachines);
        setAlerts(currentAlerts);

        // Generate insights based on machines and alerts
        const currentInsights = generateInsightsFromMachines(backendMachines, currentAlerts);
        setInsights(currentInsights);

        // Generate telemetry history for charts
        const history = generateTelemetryHistory(backendMachines);
        setTelemetryHistory(history);

        console.log(`[v0] Updated dashboard with ${backendMachines.length} machines`);
        setIsLoading(false);
      } catch (error) {
        console.error('[v0] Error fetching telemetry:', error);
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    // Initial fetch
    fetchTelemetry();

    // Set up polling every 2 seconds
    const pollInterval = setInterval(fetchTelemetry, 2000);

    return () => {
      isMounted = false;
      controller.abort();
      clearInterval(pollInterval);
    };
  }, []);

  return {
    machines,
    alerts,
    insights,
    telemetryHistory,
    isLoading,
  };
}
