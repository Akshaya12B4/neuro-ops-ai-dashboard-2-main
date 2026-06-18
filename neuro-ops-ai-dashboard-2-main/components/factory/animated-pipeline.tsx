'use client';

import React from 'react';
import { Severity } from '@/lib/types';

interface AnimatedPipelineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  severity: Severity;
  isHighlighted?: boolean;
  isDimmed?: boolean;
}

export function AnimatedPipeline({
  x1,
  y1,
  x2,
  y2,
  severity,
  isHighlighted = false,
  isDimmed = false,
}: AnimatedPipelineProps) {
  const severityColors = {
    healthy: '#10b981',
    warning: '#f59e0b',
    critical: '#ef4444',
    maintenance: '#3b82f6',
  };

  const color = severityColors[severity];
  const opacity = isDimmed ? 0.2 : isHighlighted ? 1 : 0.6;
  const strokeWidth = isHighlighted ? 3 : 2;

  // Calculate the midpoint for the flow animation
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);

  return (
    <g opacity={opacity} className="transition-opacity duration-300">
      {/* Background line */}
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={strokeWidth} opacity="0.3" />

      {/* Main line */}
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      {/* Animated flow indicator */}
      <circle cx={midX} cy={midY} r="4" fill={color} className="animate-pulse" />

      {/* Flow direction arrow */}
      <defs>
        <marker
          id={`arrowhead-${severity}`}
          markerWidth="10"
          markerHeight="10"
          refX="9"
          refY="3"
          orient="auto"
        >
          <polygon points="0 0, 10 3, 0 6" fill={color} opacity={isHighlighted ? 1 : 0.6} />
        </marker>
      </defs>

      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="none"
        markerEnd={`url(#arrowhead-${severity})`}
        strokeWidth={strokeWidth}
      />

      {/* Animated flow particles */}
      <g opacity="0.7">
        <circle cx={x1 + (x2 - x1) * 0.3} cy={y1 + (y2 - y1) * 0.3} r="2" fill={color}>
          <animate attributeName="opacity" values="0;1;0" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx={x1 + (x2 - x1) * 0.6} cy={y1 + (y2 - y1) * 0.6} r="2" fill={color}>
          <animate attributeName="opacity" values="0;1;0" dur="2s" repeatCount="indefinite" begin="0.5s" />
        </circle>
      </g>
    </g>
  );
}
