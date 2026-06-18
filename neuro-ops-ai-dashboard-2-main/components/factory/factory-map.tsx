'use client';

import React, { useState } from 'react';
import { Machine, Severity } from '@/lib/types';
import { findRelatedMachines, buildMachineTopology, getFactoryVisualizationBounds } from '@/lib/factory-topology';
import { AnimatedPipeline } from './animated-pipeline';
import { motion } from 'framer-motion';

interface FactoryMapProps {
  machines: Machine[];
  criticalMachineId?: string | null;
  relatedMachineIds?: string[];
  onMachineSelect?: (machineId: string) => void;
}

export function FactoryMap({
  machines,
  criticalMachineId,
  relatedMachineIds = [],
  onMachineSelect,
}: FactoryMapProps) {
  const [hoveredMachineId, setHoveredMachineId] = useState<string | null>(null);
  const topology = buildMachineTopology();
  const bounds = getFactoryVisualizationBounds();

  const machineMap = new Map(machines.map((m) => [m.id, m]));

  const severityColors = {
    healthy: '#10b981',
    warning: '#f59e0b',
    critical: '#ef4444',
    maintenance: '#3b82f6',
  };

  const getGlowClass = (severity: Severity, isHighlighted: boolean): string => {
    if (isHighlighted) {
      if (severity === 'critical') return 'drop-shadow-[0_0_20px_rgba(239,68,68,1)]';
      return 'drop-shadow-[0_0_15px_rgba(16,185,129,1)]';
    }
    return 'drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]';
  };

  return (
    <div className="glass rounded-lg p-4 w-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">Factory Digital Twin</h2>
        {criticalMachineId && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-medium text-red-400">Critical Mode Active</span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${bounds.width} ${bounds.height}`}
        className="w-full h-auto border border-white/10 rounded-lg bg-gradient-to-b from-black/40 to-black/20 cyber-grid"
        style={{ aspectRatio: '4/3', minHeight: '400px' }}
      >
        {/* Grid background */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(16,185,129,0.05)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width={bounds.width} height={bounds.height} fill="url(#grid)" />

        {/* Pipelines/connections */}
        {machines.map((machine) => {
          const machineTopology = topology.find((t) => t.machineId === machine.id);
          if (!machineTopology) return null;

          return machineTopology.affects.map((affectedId) => {
            const affected = machineMap.get(affectedId);
            if (!affected || !machine.svgX || !machine.svgY || !affected.svgX || !affected.svgY) return null;

            const isHighlighted =
              !!criticalMachineId &&
              (relatedMachineIds.includes(machine.id) || relatedMachineIds.includes(affectedId));

            const isDimmed = !!criticalMachineId && !isHighlighted;

            return (
              <AnimatedPipeline
                key={`${machine.id}-${affectedId}`}
                x1={machine.svgX}
                y1={machine.svgY}
                x2={affected.svgX}
                y2={affected.svgY}
                severity={machine.severity}
                isHighlighted={isHighlighted}
                isDimmed={isDimmed}
              />
            );
          });
        })}

        {/* Machine nodes */}
        {machines.map((machine) => {
          if (!machine.svgX || !machine.svgY) return null;

          const isHighlighted = machine.id === criticalMachineId;
          const isDimmed =
            criticalMachineId !== null && !relatedMachineIds.includes(machine.id);
          const isHovered = machine.id === hoveredMachineId;

          const scale = isHighlighted ? 1.3 : isHovered ? 1.15 : 1;
          const radius = isHighlighted ? 16 : 12;

          return (
            <motion.g
              key={machine.id}
              onClick={() => onMachineSelect?.(machine.id)}
              onMouseEnter={() => setHoveredMachineId(machine.id)}
              onMouseLeave={() => setHoveredMachineId(null)}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: isDimmed ? 0.3 : 1 }}
              className="cursor-pointer transition-all duration-300"
            >
              {/* Outer glow ring (for critical) */}
              {isHighlighted && (
                <circle
                  cx={machine.svgX}
                  cy={machine.svgY}
                  r={radius + 10}
                  fill="none"
                  stroke={severityColors[machine.severity]}
                  strokeWidth="2"
                  opacity="0.3"
                  className="animate-pulse"
                />
              )}

              {/* Main circle */}
              <circle
                cx={machine.svgX}
                cy={machine.svgY}
                r={radius}
                fill={severityColors[machine.severity]}
                opacity="0.8"
                className={`transition-all ${isHovered ? 'filter brightness-125' : ''}`}
              />

              {/* Status indicator */}
              <circle
                cx={machine.svgX}
                cy={machine.svgY}
                r={radius}
                fill="none"
                stroke="white"
                strokeWidth="1"
                opacity="0.5"
              />

              {/* Health score text */}
              <text
                x={machine.svgX}
                y={machine.svgY}
                textAnchor="middle"
                dy="0.3em"
                className="text-xs font-bold fill-white"
              >
                {machine.healthScore}%
              </text>

              {/* Machine label (below node) */}
              <text
                x={machine.svgX}
                y={machine.svgY + radius + 20}
                textAnchor="middle"
                className="text-xs fill-white/80 font-medium"
              >
                {machine.name.split('-')[0]}
              </text>

              {/* Tooltip background (on hover) */}
              {isHovered && (
                <g>
                  <rect
                    x={machine.svgX - 50}
                    y={machine.svgY - 65}
                    width="100"
                    height="60"
                    fill="rgba(15, 18, 41, 0.95)"
                    rx="4"
                    stroke="white"
                    strokeWidth="1"
                    opacity="0.8"
                  />
                  <text
                    x={machine.svgX}
                    y={machine.svgY - 50}
                    textAnchor="middle"
                    className="text-xs font-semibold fill-white"
                  >
                    {machine.name}
                  </text>
                  <text
                    x={machine.svgX}
                    y={machine.svgY - 35}
                    textAnchor="middle"
                    className="text-xs fill-white/80"
                  >
                    {`${machine.temperature}°C`}
                  </text>
                  <text
                    x={machine.svgX}
                    y={machine.svgY - 20}
                    textAnchor="middle"
                    className="text-xs fill-white/80"
                  >
                    {machine.severity.toUpperCase()}
                  </text>
                </g>
              )}
            </motion.g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-4 grid grid-cols-4 gap-2 text-xs">
        {(Object.entries(severityColors) as [Severity, string][]).map(([severity, color]) => (
          <div key={severity} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-white/70 capitalize">{severity}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
