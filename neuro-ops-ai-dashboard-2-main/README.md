# NeuroOps AI (HMI)

## Next-Generation Industrial Control System Interface (HMI)

AI-powered operational intelligence platform designed to reduce alarm fatigue, improve operator awareness, and provide adaptive industrial HMI experiences through realtime telemetry, incident correlation, and intelligent operational insights.

---

# Overview

NeuroOps AI is a realtime industrial operations intelligence platform built for the hackathon theme:

> Next-generation control system interface

Traditional industrial HMIs overwhelm operators with raw telemetry and massive alarm floods.

NeuroOps AI solves this problem by:

* Correlating alerts into operational incidents
* Reducing alarm fatigue
* Prioritizing what matters right now
* Providing AI-assisted operational recommendations
* Visualizing cascading failures
* Dynamically adapting the interface during critical events

The platform combines:

* Realtime telemetry streaming
* Machine learning severity classification
* Operational incident intelligence
* Adaptive industrial UX
* Digital twin visualization concepts
* AI-style decision support systems

---

# Core Features

## Realtime Industrial Telemetry

* Live machine telemetry generation
* Streaming telemetry pipeline
* Continuous machine updates
* Realtime frontend polling
* Dynamic telemetry visualization

---

## Machine Learning Classification

ML-based severity engine classifies machines into:

* Healthy
* Warning
* Critical

The system evaluates:

* Temperature
* Pressure
* Vibration
* RPM
* Voltage
* Flow rate

Health scores are continuously recalculated.

---

## Operational Incident Correlation Engine

Transforms:

```text
100+ raw alerts
```

into:

```text
few meaningful operational incidents
```

Example:

```text
Cooling Failure Cascade
```

Root Cause:

```text
Pump-A degradation
```

Affected Systems:

* Cooling-System
* Boiler-1
* Conveyor-1

The engine:

* Correlates related alerts
* Detects cascading failures
* Identifies root causes
* Reduces alarm fatigue
* Prioritizes incidents intelligently

---

## Alarm Fatigue Reduction

NeuroOps AI introduces:

* Incident grouping
* Noise reduction metrics
* Intelligent prioritization
* Adaptive focus states

Example:

```text
Incoming Alerts: 147
Operational Incidents: 4
Noise Reduction: 97%
```

---

## Adaptive Critical Mode

When critical incidents occur:

* Critical systems enlarge automatically
* Unrelated systems dim
* Dependency chains highlight
* Operator attention is guided dynamically
* Telemetry auto-focuses on impacted systems

---

## AI-Assisted Recommendations

Every operational incident includes:

* Likely root cause
* Operational impact
* Recommended actions
* Maintenance guidance
* Confidence score
* Urgency level

Example:

```text
Likely cavitation detected in Pump-A.
Reduce conveyor load by 20%.
Inspect seals within 2 hours.
```

---

## Role-Based Operational Views

### Operator Mode

Simplified interface:

* Critical actions only
* Immediate response guidance
* Reduced noise
* Actionable alerts

---

### Engineer Mode

Detailed diagnostics:

* Telemetry analysis
* Dependency chains
* Drift analysis
* Root cause breakdowns

---

### Executive Mode

Operational overview:

* Uptime metrics
* Risk exposure
* Production impact
* Incident summaries

---

## Digital Twin Visualization

Factory topology visualization includes:

* Machine dependency graphs
* Realtime operational states
* Cascading failure visualization
* Animated pipelines
* Topology-aware highlighting

---

# Project Architecture

```text
Simulator
    ↓
Raw Telemetry CSVs
    ↓
Stream Reader
    ↓
ML Classification Engine
    ↓
FastAPI Backend
    ↓
Realtime Operational Dashboard
    ↓
Operational Incident Intelligence
```

---

# Technology Stack

## Frontend

* Next.js
* React
* Tailwind CSS
* Framer Motion
* Recharts
* TypeScript

---

## Backend

* Python
* FastAPI
* Pandas
* NumPy
* Scikit-learn
* Multiprocessing

---

## Realtime Systems

* Local telemetry streaming
* CSV event pipeline
* Realtime polling
* Incident processing engine

---

# Folder Structure

```text
neuro-ops-ai-dashboard/
│
├── app/
│   ├── alerts/
│   ├── incidents/
│   ├── analytics/
│   └── dashboard/
│
├── Backend/
│   ├── api_server.py
│   ├── stream_reader.py
│   ├── classify_data.py
│   └── archive_manager.py
│
├── simulator/
│   ├── generate_data.py
│   └── generate_data_wrapper.py
│
├── components/
│   ├── dashboard/
│   ├── incidents/
│   ├── alerts/
│   └── topology/
│
├── hooks/
├── lib/
├── data/
│   ├── raw/
│   ├── classified/
│   ├── processed/
│   ├── archive/
│   └── checkpoints/
│
└── styles/
```

---

# Machine Telemetry Simulation

The telemetry simulator generates realistic industrial telemetry using:

* Persistent machine degradation
* Failure states
* Recovery cycles
* Cascading operational drift
* Random anomaly injection
* Stateful degradation behavior

Machines include:

* Pump-A
* Pump-B
* Tank-1
* Tank-2
* Conveyor-1
* Valve-1
* Cooling-System
* Boiler-1

Telemetry metrics:

* Temperature
* Pressure
* Vibration
* RPM
* Voltage
* Flow rate

---

# Machine Lifecycle States

Machines transition through:

```text
Healthy
↓
Degrading
↓
Warning
↓
Critical
↓
Maintenance
↓
Recovered
```

Lifecycle states persist over time to create realistic operational behavior.

---

# Realtime Data Pipeline

## 1. Telemetry Generation

`generate_data_wrapper.py`

Continuously generates telemetry CSVs.

Output:

```text
data/raw/
```

---

## 2. Stream Processing

`stream_reader.py`

Processes new telemetry files using multiprocessing.

Responsibilities:

* Reads raw telemetry
* Runs classification engine
* Updates checkpoints
* Archives processed data
* Handles pipeline recovery

---

## 3. ML Classification

`classify_data.py`

Generates:

* Health scores
* Machine severity states
* Operational classification
* Incident triggers

---

## 4. FastAPI Backend

`api_server.py`

Provides:

* Realtime machine APIs
* Alerts APIs
* Incident APIs
* Operational telemetry endpoints

---

## 5. Frontend Visualization

Next.js frontend consumes backend APIs and renders:

* Operational dashboard
* Incidents center
* Alerts center
* Digital twin UI
* Adaptive operational views

---

# Operational Intelligence Center

The Operational Intelligence Center is the core innovation of NeuroOps AI.

Instead of flooding operators with raw alerts, the system:

* Correlates incidents
* Highlights root causes
* Reduces noise
* Guides operator attention
* Recommends actions

This transforms the interface from:

```text
monitoring dashboard
```

into:

```text
AI operational co-pilot
```

---

# Alerts Center

The alerts system supports:

* Realtime incident feed
* Raw alert inspection
* Alert grouping
* Incident escalation
* Incident acknowledgement
* Incident resolution
* Noise reduction metrics

---

# Incident Correlation Engine

The engine:

* Groups related alerts
* Uses machine topology relationships
* Detects cascading failures
* Identifies root causes
* Assigns confidence scores
* Calculates operational impact

Incident priorities include:

* Informational
* Warning
* Critical
* Cascading
* Safety risk

---

# Adaptive UX Concepts

The system introduces:

* Context-aware interface behavior
* Intelligent operator focus
* Dynamic operational prioritization
* Adaptive critical mode
* Role-aware operational workflows

This directly addresses the hackathon theme:

```text
Next-generation control system interface
```

---

# Setup Instructions

## Requirements

### Python

* Python 3.11+

### Node.js

* Node.js 18+

---

# Installation

## 1. Clone Project

```bash
git clone <repository-url>
cd neuro-ops-ai-dashboard
```

---

## 2. Create Python Virtual Environment

Windows PowerShell:

```powershell
py -3.14 -m venv .venv
```

Activate:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned

.\.venv\Scripts\Activate.ps1
```

---

## 3. Install Python Dependencies

```powershell
pip install numpy pandas scikit-learn fastapi uvicorn
```

---

## 4. Install Frontend Dependencies

```powershell
npm install
```

---

# Running The System

The platform requires 4 terminals.

---

## Terminal 1 — Telemetry Generator

```powershell
cd simulator
python generate_data_wrapper.py
```

Expected:

```text
[SUCCESS] Dataset saved
```

---

## Terminal 2 — Stream Reader

```powershell
cd Backend
python stream_reader.py
```

Expected:

```text
[PROCESSING]
[SUCCESS]
[CHECKPOINT SAVED]
```

---

## Terminal 3 — FastAPI Backend

```powershell
cd Backend
uvicorn api_server:app --reload
```

API:

```text
http://127.0.0.1:8000
```

Machine endpoint:

```text
http://127.0.0.1:8000/machines/live
```

---

## Terminal 4 — Frontend

```powershell
npm run dev
```

Frontend:

```text
http://localhost:3000
```

---

# Available Routes

## Dashboard

```text
/
```

Main operational interface.

---

## Alerts Center

```text
/alerts
```

Realtime alert and incident monitoring.

---

## Incidents Center

```text
/incidents
```

AI-powered operational incident management.

---

## Analytics

```text
/analytics
```

Operational telemetry analytics.

---

# Demo Flow

Recommended hackathon demo flow:

## 1. Traditional HMI Problem

Show:

* raw alert flood
* telemetry overload
* operator confusion

---

## 2. NeuroOps AI Solution

Explain:

```text
NeuroOps AI correlates operational alerts into meaningful incidents.
```

---

## 3. Live Failure Demonstration

Trigger:

* machine degradation
* warning states
* critical failures
* cascading incidents

---

## 4. Operational Intelligence

Show:

* incident grouping
* root cause analysis
* noise reduction metrics
* AI recommendations
* adaptive critical mode

---

## 5. Role-Based Modes

Demonstrate:

* Operator Mode
* Engineer Mode
* Executive Mode

---

# Key Innovation

NeuroOps AI is NOT just a telemetry dashboard.

It is:

```text
AI-Powered Operational Intelligence Interface
```

The platform focuses on:

* operational awareness
* contextual prioritization
* alarm fatigue reduction
* adaptive industrial UX
* decision support systems

---


