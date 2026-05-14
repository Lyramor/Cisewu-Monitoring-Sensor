# 🔄 Flow Process & Design - SensorMap Dashboard

## Overview
Dokumen ini menjelaskan **flow process (alur sistem)** dan **flow design UI (tata letak antarmuka)** untuk aplikasi SensorMap Dashboard yang telah diperbarui.

---

## 📊 1. System Process Flow (Alur Sistem)

### 1.1 Application Startup Flow

```mermaid
graph TD
    A[User buka browser] -->|http://localhost:5000| B[Flask Server]
    B -->|Load route /| C[Render main.html]
    C -->|Load static files| D[CSS, JS, Leaflet, Chart.js]
    D -->|Document ready| E[JavaScript initialization]
    E -->|Initialize Map| F[Center on Cisewu + Layer Control]
    F -->|Initial Data Fetch| G[/api/get?rep=cisewu&sty=all&sid=all]
    G -->|Parse & Normalize| H[Sensor markers created]
    H -->|Start Loops| I[Auto-Refresh Loop + Chart Loop]
    I -->|User UI Ready| J[Ready for Interaction]
```

### 1.2 User Interaction Flow - Navigation & Filtering

```mermaid
graph TD
    A[Dashboard loaded] -->|User click Hamburger Menu| B[Open Sidebar]
    B -->|User click Tab| C{Filter Type?}
    C -->|Dashboard| D[Show all sensors]
    C -->|Monitoring| E[Show monitoring only]
    C -->|Vibration| F[Show vibration only]
    D --> G[Update Map + Close Sidebar]
    E --> G
    F --> G
```

### 1.3 Real-time Simulation & Auto-Refresh Flow

```mermaid
graph TD
    A[Auto-Refresh Interval 5s] -->|Call API| B[/api/status + /api/get]
    B -->|Backend Simulation| C{Random Event?}
    C -->|Yes 5%| D[Status: Offline/Alert]
    C -->|No 95%| E[Status: Green/Normal]
    D --> F[Update Marker Color]
    E --> F
    F --> G[Update HUD & Quick Stats]
    G --> H[Append to Event Log]
```

### 1.4 Click Sensor & Live Chart Flow

```mermaid
graph TD
    A[User click marker] -->|Get Sensor ID| B[selectSensor function]
    B -->|Update UI| C[Display ID & Info in Detail Panel]
    B -->|Initialize| D[Generate Chart.js instance]
    D -->|Start Playback| E[isPlaying = true]
    E -->|Every 1s| F[Inject Mock Data SN/WE/V]
    F --> G[Update Chart & Timeline Progress]
```

---

## 🎨 2. UI Design Flow (Responsive Sidebar Design)

### 2.1 Mobile Layout (Hamburger Menu)
```
┌──────────────────────────────────────┐
│  ☰   CISEWU MONITORING               │  <-- Mobile Header
├──────────────────────────────────────┤
│                                      │
│  ┌────────────────────────────────┐  │
│  │                                │  │
│  │         🗺️  MAP SECTION         │  │  <-- Always Visible
│  │                                │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  📊 QUICK STATUS               │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  📈 CHART & DETAILS            │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  📋 EVENT LOG (Scrollable)     │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

### 2.2 Sidebar Menu (Left Side)
```
┌──────────────────────────┐
│ Sensor Monitoring      X │
├──────────────────────────┤
│ 🏠 Dashboard             │
│ 📡 Monitoring            │
│ 〰️ Vibration             │
├──────────────────────────┤
│ [System Live: Normal]    │
└──────────────────────────┘
```

---

## 🏗️ 3. Architecture Overview

```mermaid
graph TB
    subgraph Frontend["🖥️ Browser Logic (suarabumi.js)"]
        STATE[Global State]
        MAP[Leaflet Layer Control]
        CHART[Chart.js Live Data]
        REFRESH[Auto-Refresh Polling]
    end
    
    subgraph Backend["🐍 Flask (main.py)"]
        RT[/api/get]
        ST[/api/status]
        EV[/api/events]
        SIM[Random Event Generator]
    end
    
    STATE --> REFRESH
    REFRESH -->|HTTP| RT
    REFRESH -->|HTTP| ST
    REFRESH -->|HTTP| EV
    RT -->|Simulate| SIM
    SIM -->|Read| JSON[(/data/*.json)]
```

---

## ✅ 4. Implementation Status (Updated)

| Feature | Status | Description |
|-------|--------|-----------|
| **Interactive Map** | ✅ Functional | Layer control (Street/Satellite/Topo) |
| **Marker Rendering**| ✅ Functional | Custom SVG icons with color status |
| **Responsive UI** | ✅ Functional | Mobile Sidebar + Hamburger Menu |
| **Live Charting** | ✅ Functional | Chart.js with Mock Data Simulation |
| **Auto-Refresh** | ✅ Functional | 5s polling for Status & Events |
| **Simulation** | ✅ Functional | Backend randomly generates sensor alerts |
| **Event Log** | ✅ Functional | Independently scrollable log container |

---

**Version**: 1.1  
**Last Updated**: May 14, 2026  
**Status**: Feature Complete Prototype
