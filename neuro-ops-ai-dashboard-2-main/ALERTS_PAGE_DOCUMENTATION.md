# NeuroOps Alerts Center - Complete Documentation

## Overview

The Alerts Page is a comprehensive real-time alert management system that classifies and displays machine alerts by severity level (Critical, Warning, Normal). The page provides powerful filtering, search, and timeline visualization capabilities for industrial operations monitoring.

---

## Page Structure

### URL
`/alerts`

### Route File
`/app/alerts/page.tsx`

---

## Features

### 1. Alerts Header Component
**File:** `/components/alerts/alerts-header.tsx`

Displays the page title, description, and summary metrics with live streaming indicator.

**Summary Cards:**
- **Total Alerts**: Count of all filtered alerts
- **Critical**: Number of critical severity alerts (red icon, highlights when > 0)
- **Warnings**: Number of warning severity alerts (yellow icon, highlights when > 0)

**Features:**
- Live streaming indicator showing real-time data connection
- Color-coded severity cards (red for critical, yellow for warning, green for normal)
- Dynamic styling based on alert counts

### 2. Alerts Filters Component
**File:** `/components/alerts/alerts-filters.tsx`

Provides filtering controls for severity level and alert category.

**Controls:**
- **Search Bar**: Full-text search across machine names, messages, and categories
  - Placeholder text guides users on search capabilities
  - Clear button (X) to quickly reset search
  
- **Severity Filter** (Buttons):
  - All Severities (default)
  - Critical (red)
  - Warning (yellow)
  - Normal (green)
  
- **Category Filter** (Dropdown):
  - All Categories (default)
  - Temperature
  - Vibration
  - Pressure
  - RPM
  - Health

**Styling:**
- Active filters highlighted with background and border
- Color-coded by severity when applicable

### 3. Alerts Classification Component
**File:** `/components/alerts/alerts-classification.tsx`

Displays alerts organized by severity classification with section headers and counts.

**Alert Card Features:**
- **Machine Name**: Bold heading showing the machine with the alert
- **Alert Message**: Description of what triggered the alert
- **Category Badge**: Color-coded tag showing alert type (Temperature, Vibration, etc.)
- **Timestamp**: Precise time the alert was generated
- **Resolved Status**: Green indicator if the alert has been resolved
- **Severity Icon**: Visual indicator matching severity color
  - Critical: Red alert triangle
  - Warning: Yellow circle
  - Normal: Green checkmark

**Section Organization:**
- Critical Alerts (displayed first, highest priority)
- Warning Alerts (displayed second)
- Normal Alerts (displayed last)
- Each section shows count badge and empty state message

**Animations:**
- Smooth entrance animations for alert cards (fade + slide)
- Framer Motion for performant rendering

### 4. Alerts Timeline Component
**File:** `/components/alerts/alerts-timeline.tsx`

Displays alerts in chronological order grouped by time period.

**Time Groups:**
- Last 5 minutes
- Last 30 minutes
- Last hour
- Last 24 hours
- Older

**Timeline Features:**
- Vertical timeline with animated dots
- Color-coded dots matching severity
- Connecting lines between alerts
- Time period headers with period count
- Sorted newest first within each period

**Alert Display:**
- Machine name and alert message
- Severity badge (CRITICAL/WARNING/HEALTHY)
- Alert category
- Precise timestamp

---

## Data Flow

```
Page Component (/app/alerts/page.tsx)
    ↓
useMachineTelemetry Hook
    ↓
Real-Time Backend Data
    ↓
Alert Classification Logic
    ├── Critical Alerts
    ├── Warning Alerts
    └── Normal Alerts
    ↓
Component Rendering
    ├── Header (summary cards)
    ├── Filters (search & dropdowns)
    ├── Classification View (grouped by severity)
    └── Timeline View (chronological order)
```

---

## State Management

### Local State
- `selectedSeverity`: 'all' | 'critical' | 'warning' | 'normal'
- `selectedCategory`: 'all' | 'temperature' | 'vibration' | 'pressure' | 'rpm' | 'health'
- `searchQuery`: string
- `sidebarCollapsed`: boolean

### Computed State (useMemo)
- `classifiedAlerts`: Alerts grouped by severity and filtered
- Each classification contains:
  - `critical`: Alert[]
  - `warning`: Alert[]
  - `normal`: Alert[]
  - `all`: Alert[]

---

## Filtering Logic

**Filters are applied in this order:**

1. **Severity Filter** (if not 'all')
   - Only show alerts matching selected severity
   
2. **Category Filter** (if not 'all')
   - Only show alerts matching selected category
   
3. **Search Query** (case-insensitive)
   - Match machine name, alert message, or category
   - Returns empty if no matches found

**Severity Classification:**
- `critical`: Red color, highest priority
- `warning`: Yellow color, medium priority
- `healthy`: Green color, lowest priority (normal state)

---

## Alert Data Structure

```typescript
interface Alert {
  id: string;                    // Unique identifier
  machineId: string;            // Reference to machine
  severity: Severity;           // 'critical' | 'warning' | 'healthy' | 'maintenance'
  message: string;              // Alert description
  timestamp: Date;              // When alert was generated
  resolved: boolean;            // If alert has been resolved
  category: AlertCategory;      // Type: temperature, vibration, pressure, rpm, health
  rootCauseId?: string;         // Root cause alert ID (for chains)
  parentAlertId?: string;       // Parent alert ID (for hierarchies)
  affectedMachineIds?: string[];// Other affected machines
}
```

---

## Integration Points

### Real-Time Data
- Connects via `useMachineTelemetry()` hook
- Fetches from backend every 2 seconds
- Gracefully handles loading states

### Backend Requirements
Backend should return alerts with:
- Machine ID/name
- Severity level (critical, warning, healthy)
- Alert message and category
- Timestamp
- Resolved status

---

## Usage Examples

### Viewing All Alerts
1. Navigate to `/alerts` page
2. All alerts displayed by default
3. Summaries show in header

### Filtering by Severity
1. Click desired severity button (Critical, Warning, Normal)
2. Page filters to show only that severity
3. Count updates in header
4. Timeline reorganizes by time period

### Searching for Alerts
1. Type in search box (machine name, category, or message)
2. Real-time filtering as you type
3. Click X to clear search
4. Results show matching alerts across all severities

### Viewing Timeline
1. Scroll down to see chronological view
2. Alerts grouped by time period (5m, 30m, 1h, 24h, older)
3. Newest alerts appear first
4. Click on any alert for details

---

## Styling & Theme

**Color Scheme:**
- **Critical**: `text-red-400`, `bg-red-500/10`, `border-red-500/30`
- **Warning**: `text-yellow-400`, `bg-yellow-500/10`, `border-yellow-500/30`
- **Normal**: `text-emerald-400`, `bg-emerald-500/10`, `border-emerald-500/30`

**Components:**
- Glassmorphism cards with frosted glass effect
- Dark mode background (`bg-background`)
- Gradient text for important titles
- Icons from lucide-react

---

## Performance Optimizations

1. **useMemo**: Classifies and filters alerts only when dependencies change
2. **Motion Animations**: Framer Motion for GPU-accelerated transitions
3. **Lazy Rendering**: Timeline rendered only when needed
4. **Efficient Sorting**: Sorts once per render cycle

---

## Accessibility

- Semantic HTML with proper heading hierarchy
- ARIA labels on interactive elements
- Color contrast meets WCAG AA standards
- Keyboard navigation support via native HTML
- Screen reader friendly text content

---

## Navigation Integration

**Sidebar Links:**
- Dashboard (`/`)
- Analytics (`/analytics`)
- Alerts (`/alerts`) ← Current page
- Settings (`/settings`)

**Active State:**
- Current page highlighted in sidebar with green border
- Uses `usePathname()` to determine active route

---

## Future Enhancements

- [ ] Alert acknowledgment / resolution actions
- [ ] Alert history/export as CSV
- [ ] Custom alert thresholds
- [ ] Alert notifications (email, SMS, Slack)
- [ ] Alert grouping by incident chain
- [ ] Predictive alert recommendations
- [ ] Alert trending analysis
- [ ] Real-time alert sound notifications

---

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (responsive design)

---

## Known Limitations

- Currently displays 0 alerts when backend is not running
- Search is case-insensitive (by design)
- Timeline groups are fixed (not customizable)
- Resolved alerts still displayed (can be filtered in future)

---

## Troubleshooting

**No alerts showing:**
- Verify backend is running on `localhost:8000`
- Check browser console for fetch errors
- Ensure machines are generating alerts in backend

**Filters not working:**
- Clear browser cache and reload
- Verify filters match alert data structure
- Check console for JavaScript errors

**Timeline not appearing:**
- Need at least one alert present
- Scroll down if alerts card is very tall
- Check if all alerts are filtered out

---

## Files Reference

| File | Purpose |
|------|---------|
| `/app/alerts/page.tsx` | Main alerts page component |
| `/components/alerts/alerts-header.tsx` | Summary metrics display |
| `/components/alerts/alerts-filters.tsx` | Search and filter controls |
| `/components/alerts/alerts-classification.tsx` | Severity-based alert grouping |
| `/components/alerts/alerts-timeline.tsx` | Chronological alert timeline |
| `/components/dashboard/left-sidebar.tsx` | Navigation sidebar |
| `/lib/types.ts` | Alert type definitions |
| `/lib/services/telemetry-api.ts` | Backend API integration |
| `/lib/hooks/use-machine-telemetry.ts` | Real-time data fetching |

---

**Version:** 1.0.0  
**Last Updated:** 2024  
**Status:** Production Ready
