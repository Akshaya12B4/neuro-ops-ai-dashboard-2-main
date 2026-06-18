import { Insight, Machine, Alert, IncidentChain } from '@/lib/types';
import { Lightbulb, TrendingUp, Zap, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { IncidentChainVisualization } from '../insights/incident-chain-visualization';

interface RightInsightsPanelProps {
  insights: Insight[];
  machines: Machine[];
  alerts?: Alert[];
  incidentChains?: IncidentChain[];
}

export function RightInsightsPanel({ insights, machines, alerts = [], incidentChains = [] }: RightInsightsPanelProps) {
  const [activeTab, setActiveTab] = useState<'insights' | 'incidents'>('insights');
  
  const getMachineName = (machineId: string) => {
    return machines.find((m) => m.id === machineId)?.name || 'Unknown';
  };

  return (
    <div className="glass border-l border-slate-700/50 w-80 flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-semibold text-foreground">Analysis</h2>
        </div>
        
        {/* Tab buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('insights')}
            className={`flex-1 px-3 py-2 text-xs rounded transition-colors ${
              activeTab === 'insights'
                ? 'bg-blue-500/30 border border-blue-500/50 text-blue-300'
                : 'bg-white/5 border border-white/10 text-muted-foreground hover:bg-white/10'
            }`}
          >
            Insights ({insights.length})
          </button>
          <button
            onClick={() => setActiveTab('incidents')}
            className={`flex-1 px-3 py-2 text-xs rounded transition-colors flex items-center justify-center gap-1 ${
              activeTab === 'incidents'
                ? 'bg-red-500/30 border border-red-500/50 text-red-300'
                : 'bg-white/5 border border-white/10 text-muted-foreground hover:bg-white/10'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            Chains ({incidentChains.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'insights' ? (
          // Insights tab content
          insights.length === 0 ? (
            <div className="text-center py-8">
              <Zap className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No active insights at this time</p>
            </div>
          ) : (
            <div className="space-y-4">
              {insights.map((insight) => (
                <div
                  key={insight.id}
                  className="bg-slate-800/30 border border-slate-700/30 rounded-lg p-4 hover:border-slate-600/50 transition-colors"
                >
                  {/* Machine Name */}
                  <p className="text-xs font-semibold text-emerald-400 mb-2 uppercase tracking-wider">
                    {getMachineName(insight.machineId)}
                  </p>

                  {/* Title */}
                  <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-400" />
                    {insight.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                    {insight.description}
                  </p>

                  {/* Recommended Action */}
                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded p-2 mb-3">
                    <p className="text-xs font-medium text-emerald-400 mb-1">Recommended Action</p>
                    <p className="text-xs text-emerald-300">{insight.recommendedAction}</p>
                  </div>

                  {/* Confidence & Time */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground/70">
                    <span>Confidence: {insight.confidence}%</span>
                    <span>
                      {new Date(insight.timestamp).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          // Incident chains tab content
          incidentChains.length === 0 ? (
            <div className="text-center py-8">
              <AlertTriangle className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No incident chains detected</p>
            </div>
          ) : (
            <IncidentChainVisualization
              incidentChains={incidentChains}
              alerts={alerts}
              machines={machines}
            />
          )
        )}
      </div>
    </div>
  );
}
