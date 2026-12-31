# A406 North Circular Simulator

A 3D arcade highway traffic-weaving game built with **Three.js** and **Vite**, inspired by late-night runs down London's A406 North Circular.

## Features
- **3D Night-Time A406:** Three-lane dual carriageway with overhanging amber streetlamps, crash barriers, and UK primary route gantries.
- **Traffic & Near-Miss Multiplier:** Weave past Priuses, Transit vans, and HGVs at high speed to build up to a **10x** combo multiplier.
- **Desktop & Mobile Ready:** Supports both keyboard controls and on-screen touch pedals for future iOS/Android packaging.

## How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone YOUR_GITHUB_REPO_URL_HERE
   cd a406-simulator
   ```

2. **Install dependencies (Three.js & Vite):**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npx vite
   ```

4. **Play:** Open `http://localhost:5173` in your browser.

## Controls

| Action | Keyboard | Mobile / Mouse |
| :--- | :--- | :--- |
| **Accelerate** | `W` or `Up Arrow` | Hold **GAS** |
| **Brake** | `S` or `Down Arrow` | Hold **BRAKE** |
| **Steer Left / Right** | `A` / `D` or `Left` / `Right` Arrows | Hold **◀** / **▶** |

## Roadmap
- [x] 3D A406 road, streetlamps, and gantry signs
- [x] Traffic spawning and near-miss multiplier system
- [ ] 40/50 MPH Gatso speed cameras & 12-point license ban mechanic
- [ ] Car selection (RS3, Golf R, M140i) & Capacitor mobile app build
