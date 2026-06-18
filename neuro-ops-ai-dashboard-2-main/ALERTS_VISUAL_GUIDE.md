# Alerts Center - Visual Guide

## Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  SIDEBAR                   │           MAIN CONTENT              │
│  NeuroOps                  │                                     │
│  AI Dashboard              │   ▼ ALERTS CENTER HEADER            │
│                            │   ────────────────────────────────  │
│  • Dashboard ◀─────────────│   Alerts Center                     │
│  • Analytics               │   Monitor and manage system alerts   │
│  • Alerts ◀ ACTIVE ────────│   [TOTAL][CRITICAL][WARNINGS]       │
│  • Settings                │                                     │
│                            │   ▼ FILTERS & SEARCH ─────────────  │
│  Help                      │   [Search box.....................]  │
│  v1.0.0                    │   SEVERITY: [All] [Crit] [Warn] [Normal]
│                            │   CATEGORY: [All Categories    ▼ ]  │
│                            │                                     │
│                            │   ▼ CLASSIFICATION VIEW ──────────  │
│                            │                                     │
│                            │   🔴 CRITICAL ALERTS (count)        │
│                            │   ├─ [Alert Card 1]                 │
│                            │   ├─ [Alert Card 2]                 │
│                            │   └─ [Alert Card 3]                 │
│                            │                                     │
│                            │   🟡 WARNING ALERTS (count)         │
│                            │   ├─ [Alert Card 1]                 │
│                            │   └─ [Alert Card 2]                 │
│                            │                                     │
│                            │   🟢 NORMAL ALERTS (count)          │
│                            │   └─ [No alerts]                    │
│                            │                                     │
│                            │   ▼ TIMELINE VIEW ────────────────  │
│                            │                                     │
│                            │   Last 5 minutes                    │
│                            │   ⚫ [Timeline Alert 1]              │
│                            │   │ [Timeline Alert 2]              │
│                            │                                     │
│                            │   Last 30 minutes                   │
│                            │   ⚫ [Timeline Alert 3]              │
│                            │                                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Hierarchy

```
/alerts (page.tsx)
├── LeftSidebar
│   └── Navigation Links
│       ├── Dashboard
│       ├── Analytics
│       ├── Alerts (active)
│       └── Settings
│
└── Main Content
    ├── AlertsHeader
    │   ├── Title & Description
    │   └── Summary Cards
    │       ├── Total Alerts
    │       ├── Critical Count
    │       └── Warnings Count
    │
    ├── AlertsFilters
    │   ├── Search Bar
    │   ├── Severity Buttons
    │   │   ├── All Severities
    │   │   ├── Critical
    │   │   ├── Warning
    │   │   └── Normal
    │   └── Category Dropdown
    │       ├── All Categories
    │       ├── Temperature
    │       ├── Vibration
    │       ├── Pressure
    │       ├── RPM
    │       └── Health
    │
    └── Alert Content
        ├── AlertsClassification (if alerts exist)
        │   ├── Critical Section
        │   │   ├── Section Header
        │   │   └── Alert Cards
        │   │       ├── Machine Name
        │   │       ├── Alert Message
        │   │       ├── Category Badge
        │   │       └── Timestamp
        │   │
        │   ├── Warning Section
        │   │   └── Alert Cards
        │   │
        │   └── Normal Section
        │       └── Alert Cards
        │
        ├── AlertsTimeline (if alerts exist)
        │   ├── Time Period 1 (Last 5 minutes)
        │   │   ├── Timeline Header
        │   │   └── Timeline Items
        │   │
        │   ├── Time Period 2 (Last 30 minutes)
        │   │   └── Timeline Items
        │   │
        │   └── Time Period 3+ ...
        │
        └── Empty State (if no alerts)
            └── "No alerts found"
```

---

## Alert Card Structure

### Severity-Based Display

#### CRITICAL ALERT (Red)
```
┌─────────────────────────────────────────────────┐
│ 🔴 │ MACHINE-001                                │
│    │ High temperature detected: 95°C             │
│    │                                             │
│    │ [Temperature] ▌                             │
│    │ 14:23:45                    RESOLVED        │
└─────────────────────────────────────────────────┘
```

#### WARNING ALERT (Yellow)
```
┌─────────────────────────────────────────────────┐
│ 🟡 │ MACHINE-002                                │
│    │ Excessive vibration detected: 9.2mm/s       │
│    │                                             │
│    │ [Vibration] ▌                               │
│    │ 14:18:30                                    │
└─────────────────────────────────────────────────┘
```

#### NORMAL ALERT (Green)
```
┌─────────────────────────────────────────────────┐
│ 🟢 │ MACHINE-003                                │
│    │ Machine health score low: 45%               │
│    │                                             │
│    │ [Health] ▌                                  │
│    │ 14:15:20                                    │
└─────────────────────────────────────────────────┘
```

---

## Color System

### Severity Colors

| Severity | Color Code | RGB | Usage |
|----------|-----------|-----|-------|
| Critical | Red-500 | #ef4444 | High priority alerts |
| Warning | Yellow-500 | #f59e0b | Medium priority alerts |
| Normal/Healthy | Emerald-500 | #10b981 | Low priority/normal state |

### Component Styling

```
CRITICAL:
├── Icon: text-red-400
├── Card Background: bg-red-500/10
├── Border: border-red-500/30
└── Badge: bg-red-500/20 text-red-300

WARNING:
├── Icon: text-yellow-400
├── Card Background: bg-yellow-500/10
├── Border: border-yellow-500/30
└── Badge: bg-yellow-500/20 text-yellow-300

NORMAL/HEALTHY:
├── Icon: text-emerald-400
├── Card Background: bg-emerald-500/10
├── Border: border-emerald-500/30
└── Badge: bg-emerald-500/20 text-emerald-300
```

---

## User Interactions

### Filter by Severity

```
User Clicks "Critical" Button
        ↓
selectedSeverity = 'critical'
        ↓
useMemo recalculates classifiedAlerts
        ↓
Filter applied in real-time
        ↓
Only CRITICAL alerts displayed
```

### Search Alerts

```
User Types "MACHINE-001" in search box
        ↓
searchQuery = 'machine-001'
        ↓
useMemo filters alerts
        ↓
Matches machine name, message, or category
        ↓
Filtered results displayed
        ↓
User clicks X to clear
        ↓
searchQuery = ''
        ↓
All alerts shown again
```

### Navigate Between Pages

```
User clicks "Dashboard" link
        ↓
usePathname() detects route change
        ↓
Sidebar highlights Dashboard
        ↓
Navigation to / page
        ↓
User clicks "Alerts" link
        ↓
Sidebar highlights Alerts
        ↓
Navigation to /alerts page
```

---

## State Flow Diagram

```
Initial Load
    ↓
useMachineTelemetry() fetches real-time data
    ↓
State Variables Set:
├── machines: Machine[]
├── alerts: Alert[]
├── isLoading: boolean
├── selectedSeverity: 'all'|'critical'|'warning'|'normal'
├── selectedCategory: 'all'|'temperature'|'vibration'|'pressure'|'rpm'|'health'
├── searchQuery: ''
└── sidebarCollapsed: false
    ↓
useMemo runs with dependencies: [alerts, machines, selectedSeverity, selectedCategory, searchQuery]
    ↓
Generate classifiedAlerts:
├── critical: Alert[]
├── warning: Alert[]
├── normal: Alert[]
└── all: Alert[]
    ↓
Components Render:
├── AlertsHeader (uses critical, warning, all counts)
├── AlertsFilters (manages selectedSeverity, selectedCategory, searchQuery)
├── AlertsClassification (displays classifiedAlerts grouped by severity)
└── AlertsTimeline (displays classifiedAlerts in chronological order)
    ↓
User Interaction:
├── Click severity button → Update selectedSeverity → useMemo recalculates
├── Type in search box → Update searchQuery → useMemo recalculates
├── Select category → Update selectedCategory → useMemo recalculates
└── Toggle sidebar → Update sidebarCollapsed → Sidebar resizes
```

---

## Filter Logic Sequence

```
Input: alerts[], machines[], filters
    ↓
Step 1: Apply Severity Filter
├── If selectedSeverity === 'all' → Include all
├── If selectedSeverity === 'critical' → Filter by critical only
├── If selectedSeverity === 'warning' → Filter by warning only
└── If selectedSeverity === 'normal' → Filter by healthy only
    ↓
Step 2: Apply Category Filter
├── If selectedCategory === 'all' → Include all
└── Otherwise → Filter by matching category
    ↓
Step 3: Apply Search Filter
├── If searchQuery empty → Include all
└── Otherwise:
    ├── Check machine name match (case-insensitive)
    ├── Check message match (case-insensitive)
    ├── Check category match (case-insensitive)
    └── Include if ANY match
    ↓
Output: filtered alerts[]
    ↓
Classification Step:
├── Separate into critical[], warning[], normal[]
├── Sort each by timestamp (newest first)
└── Return classifiedAlerts object
```

---

## Responsive Breakpoints

```
Desktop (1024px+)
├── Sidebar: 256px width
├── Main content: Full remaining width
├── Filters: Horizontal layout
└── Cards: 3-column grid where applicable

Tablet (768px - 1024px)
├── Sidebar: 64px (collapsed by default)
├── Main content: Full remaining width
├── Filters: Stacked vertical
└── Cards: 2-column grid

Mobile (< 768px)
├── Sidebar: Hidden / Hamburger menu
├── Main content: Full width
├── Filters: Single column stack
└── Cards: Single column stack
```

---

## Data Refresh Timeline

```
Page Load (t=0ms)
    ↓ isLoading = true
    ↓
Fetch /machines/live (backend)
    ↓ 100-500ms
    ↓
Generate alerts from machine states
    ↓ 50ms
    ↓
Update state (machines, alerts, isLoading=false)
    ↓
useMemo recalculates classifiedAlerts
    ↓
Components re-render
    ↓ Completed by ~600ms
    ↓
Wait 2 seconds
    ↓
Auto-refresh cycle repeats (t=2000ms)
```

---

## Empty States

### No Alerts Found
```
┌─────────────────────────────────────┐
│  No alerts found                    │
│  All systems operating normally     │
└─────────────────────────────────────┘
```

### No Alerts in Severity Category
```
┌─────────────────────────────────────┐
│  🟢 Normal Alerts (0)               │
│                                     │
│  🟢                                 │
│  No Normal Alerts                   │
└─────────────────────────────────────┘
```

---

## Animation States

### Alert Card Entrance
```
Initial:  opacity: 0, translateY: 10px
Animate:  opacity: 1, translateY: 0px
Duration: 300ms
Easing:   ease-in-out
```

### Timeline Dots
```
Color transitions match severity
Fade in with surrounding alert card
Positioned relative to timeline line
```

### Loading Indicator
```
Dot animation:
├── Size: 8px diameter
├── Color: emerald-500
├── Animation: Pulse (opacity 0.5 → 1 → 0.5)
└── Duration: 2 seconds (infinite loop)
```

---

## Accessibility Features

### ARIA Labels
- Main landmarks with semantic HTML
- Button labels clear and descriptive
- Links properly announced
- Form inputs with proper labels

### Keyboard Navigation
- Tab through filters and buttons
- Enter/Space to activate buttons
- Type in search box
- Links follow natural tab order

### Color Contrast
- WCAG AA compliant
- Not reliant on color alone
- Icons + text for clarity
- High contrast backgrounds

### Screen Readers
- Semantic HTML headers
- Image alternatives (via icons)
- Status announcements
- Live region updates

---

## Performance Optimizations

### useMemo Dependencies
```javascript
useMemo(() => {
  // Classification logic
}, [alerts, machines, selectedSeverity, selectedCategory, searchQuery])
```
**Recalculates only when dependencies change**
**Prevents unnecessary re-filtering**

### Component Updates
- Parent component controls state
- Child components receive data as props
- No unnecessary re-renders
- Framer Motion handles animations

### Data Fetching
- 2-second polling (configurable)
- No waterfall requests
- Parallel data fetches where possible
- Graceful degradation if backend unavailable

---

## Browser Support

| Browser | Version | Support |
|---------|---------|---------|
| Chrome | Latest | ✓ Full |
| Edge | Latest | ✓ Full |
| Firefox | Latest | ✓ Full |
| Safari | Latest | ✓ Full |
| Mobile Chrome | Latest | ✓ Full |
| Mobile Safari | Latest | ✓ Full |

---

**Visual Guide Version: 1.0**
**Last Updated: 2024**
