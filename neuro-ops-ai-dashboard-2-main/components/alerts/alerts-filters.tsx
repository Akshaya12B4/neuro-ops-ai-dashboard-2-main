'use client';

import { Search, X } from 'lucide-react';

interface AlertsFiltersProps {
  selectedSeverity: 'all' | 'critical' | 'warning' | 'normal';
  onSeverityChange: (severity: 'all' | 'critical' | 'warning' | 'normal') => void;
  selectedCategory: 'all' | 'temperature' | 'vibration' | 'pressure' | 'rpm' | 'health';
  onCategoryChange: (category: 'all' | 'temperature' | 'vibration' | 'pressure' | 'rpm' | 'health') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const SEVERITY_OPTIONS = [
  { value: 'all' as const, label: 'All Severities' },
  { value: 'critical' as const, label: 'Critical', color: 'text-red-400' },
  { value: 'warning' as const, label: 'Warning', color: 'text-yellow-400' },
  { value: 'normal' as const, label: 'Normal', color: 'text-emerald-400' },
];

const CATEGORY_OPTIONS = [
  { value: 'all' as const, label: 'All Categories' },
  { value: 'temperature' as const, label: 'Temperature' },
  { value: 'vibration' as const, label: 'Vibration' },
  { value: 'pressure' as const, label: 'Pressure' },
  { value: 'rpm' as const, label: 'RPM' },
  { value: 'health' as const, label: 'Health' },
];

export function AlertsFilters({
  selectedSeverity,
  onSeverityChange,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
}: AlertsFiltersProps) {
  return (
    <div className="glass border-b border-slate-700/50 px-6 py-4 space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by machine name, message, or category..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex items-center gap-4 flex-wrap">
        {/* Severity Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Severity:
          </span>
          <div className="flex gap-2">
            {SEVERITY_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => onSeverityChange(option.value)}
                className={`px-3 py-1.5 text-xs rounded-md transition-all duration-200 border ${
                  selectedSeverity === option.value
                    ? `bg-white/20 border-white/30 text-foreground ${option.color || ''}`
                    : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Category:
          </span>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value as any)}
            className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-md text-foreground focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all"
          >
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
