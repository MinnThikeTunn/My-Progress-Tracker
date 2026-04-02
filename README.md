# 🌳 Momentum Mirror

**Transform progress tracking into a digital excavation.**

Momentum Mirror is a React Native application designed to make progress visible, understandable, and emotionally engaging. Instead of just filling a database, you are clearing "fog" to reveal your history and growing a "Fractal Tree" that represents your cumulative effort.

## ✨ Core Philosophy
You aren't just logging data; you are uncovering your journey. The app uses a "Momentum Engine" to calculate your flow based on consistency, effort, and recency, reflecting it through organic visual growth.

## 🚀 Key Features

### 1. Low-Friction Daily Log
- **< 10 Second Entry:** Designed to prevent burnout with smart defaults.
- **Rich Data:** Log text, optional photos, effort (1-5), and mood (1-5).

### 2. The Momentum Engine
A proprietary algorithm that calculates your current "flow state":
- **Formula:** `(Consistency × 0.4) + (AvgEffort × 0.3) + (RecencyScore × 0.3)`
- **Dynamic Decay:** Recent efforts carry more weight, encouraging daily engagement.
- **States:** Visual feedback transitions between Low (Red), Stable (Yellow), and High (Green).

### 3. Visualizations
- **The Excavation Grid:** A 7xN heatmap where logging "clears the fog" to reveal photo thumbnails and effort levels.
- **The Fractal Tree:** A procedural 2D SVG centerpiece that grows branches from deep work and blooms leaves when photos are added.
- **Momentum Flame:** A blue flame at the tree's base representing your current streak.

## 🛠️ Technical Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React Native + Expo (TypeScript) |
| **Backend** | Firebase (Auth, Firestore, Storage) |
| **Animations** | React Native Reanimated |
| **State** | Zustand |
| **Icons** | Lucide React Native / FontAwesome |

## 📂 Project Structure

```text
app/                   # Expo Router pages (Tabs)
components/            # UI components (FractalTree, ExcavationGrid, etc.)
hooks/                 # Custom logic (useMomentumScore, useLogs)
services/              # Firebase & Momentum Engine logic
utils/                 # Date helpers and animation constants
plans/                 # Architecture and MVP documentation
```

## ⚡ Getting Started

### Prerequisites
- Node.js (v18+)
- Expo Go app on your mobile device or an emulator

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/momentum-mirror.git
   cd momentum-mirror
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm start
   ```
   *Note: If you encounter network/fetch errors during startup, use `npm run offline`.*


*Built with ❤️ to make progress beautiful.*
