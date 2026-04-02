# Momentum Mirror - MVP Architecture Document

## 1. Product Vision

**Tagline:** "The Momentum Mirror" - Transform progress tracking into a digital excavation.

**Core Philosophy:** You aren't just filling a database; you are clearing "fog" to reveal your history and growing a "Fractal Tree" that represents your effort.

**Primary Goal:** Make progress visible, understandable, and emotionally engaging.

**Success Metric:** Daily retention (user logs every day).

---

## 2. Core MVP Features

### 2.1 Low-Friction Daily Log (The Input)
- **Input Time:** < 10 seconds to prevent user burnout
- **Data Points:**
  - Text (string, required)
  - Photo (optional)
  - Effort (1-5, default: 3)
  - Mood (1-5, default: 3)
- **Mechanism:** Default values reduce friction during entry

### 2.2 The Momentum Engine (The Logic)
- **Formula:**
  ```
  Momentum = (Consistency × 0.4) + (AvgEffort × 0.3) + (RecencyScore × 0.3)
  ```
- **Recency Decay:**
  - Today: 1.0
  - 1 day ago: 0.8
  - 2 days ago: 0.6
  - 3+ days ago: 0.4
- **States:**
  - 0-30: Low (Red)
  - 30-70: Stable (Yellow)
  - 70-100: High (Green)

### 2.3 Visualizations (The Output)

#### The Excavation Grid
- 7xN grid (weeks)
- Cells initially covered in "fog"
- Logging "clears" fog to reveal photo thumbnail
- Brightness based on effort score

#### The v1 Fractal Tree
- 2D procedural SVG centerpiece
- **Branches:** Grow from "deep work" or coding logs
- **Leaves:** Bloom when photos are added
- **Momentum Flame:** Blue flame at tree's base representing current streak

---

## 3. Technical Architecture

### 3.1 Recommended Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Frontend | React Native + Expo | Rapid cross-platform deployment |
| Backend | Firebase | Auth, Firestore, Storage in one platform |
| Animations | react-native-reanimated | Smooth tree growth and heatmap transitions |
| State Management | Zustand | Lightweight, easy to integrate |

### 3.2 Firebase Configuration

```
Firebase Project Structure:
├── Authentication
│   └── Email/Password + Google Sign-In
├── Firestore
│   ├── users/{userId}
│   ├── logs/{logId}
│   └── analytics/{userId}
└── Storage
    └── photos/{userId}/{timestamp}.jpg
```

### 3.3 Data Schema (Polymorphic Design)

#### Users Collection
```typescript
interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Timestamp;
  lastLoginAt: Timestamp;
  settings: {
    defaultEffort: number; // 1-5
    defaultMood: number; // 1-5
    notificationsEnabled: boolean;
  };
}
```

#### Logs Collection
```typescript
interface Log {
  id: string;
  userId: string;
  text: string;
  photoUrl?: string;
  effort: number; // 1-5
  mood: number; // 1-5
  createdAt: Timestamp;
  metadata?: {
    tags?: string[];
    category?: 'work' | 'personal' | 'health' | 'learning';
  };
}
```

#### Analytics Collection
```typescript
interface Analytics {
  userId: string;
  momentumScore: number; // 0-100
  weeklyStats: {
    weekStart: string; // ISO date
    logsCount: number;
    avgEffort: number;
    avgMood: number;
    consistencyScore: number;
  }[];
  streak: {
    current: number;
    longest: number;
    lastLogDate: Timestamp;
  };
  updatedAt: Timestamp;
}
```

---

## 4. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client[React Native App]
        UI[Daily Log UI]
        Tree[Fractal Tree SVG]
        Grid[Excavation Grid]
        Engine[Momentum Engine]
    end
    
    subgraph Firebase[Backend Services]
        Auth[Firebase Auth]
        Firestore[Firebase Firestore]
        Storage[Firebase Storage]
    end
    
    UI -->|Submit Log| Firestore
    Firestore -->|Fetch Logs| Engine
    Engine -->|Calculate Score| UI
    Storage -->|Photo URL| Firestore
    Auth -->|User Session| UI
    
    Engine -->|Update Analytics| Firestore
    Firestore -->|Render Data| Grid
    Firestore -->|Render Data| Tree
```

---

## 5. Component Architecture

### 5.1 Screen Structure
```
App/
├── screens/
│   ├── HomeScreen.tsx          # Main dashboard with tree + grid
│   ├── LogScreen.tsx           # Daily log input
│   ├── HistoryScreen.tsx       # Timeline view
│   └── SettingsScreen.tsx      # User preferences
├── components/
│   ├── FractalTree.tsx         # SVG tree visualization
│   ├── ExcavationGrid.tsx      # 7xN heatmap grid
│   ├── MomentumFlame.tsx       # Streak indicator
│   ├── DailyLogForm.tsx        # Input form
│   └── FogOverlay.tsx          # Fog animation effect
├── hooks/
│   ├── useMomentumScore.ts     # Score calculation hook
│   ├── useLogs.ts              # Firestore logs hook
│   └── useStreak.ts            # Streak tracking hook
├── services/
│   ├── firebase.ts             # Firebase config
│   ├── momentumEngine.ts       # Score calculation logic
│   └── storage.ts              # Image upload service
└── utils/
    ├── dateHelpers.ts
    └── animations.ts
```

---

## 6. Momentum Score Calculation Engine

### 6.1 Algorithm

```typescript
function calculateMomentumScore(logs: Log[]): number {
  const today = new Date();
  const last7Days = logs.filter(log => 
    isWithinInterval(log.createdAt, { start: subDays(today, 6), end: today })
  );
  
  // Consistency: % of days with at least one log
  const consistency = (last7Days.length / 7) * 100;
  
  // Average Effort: mean of effort scores (normalized to 0-100)
  const avgEffort = (last7Days.reduce((sum, log) => sum + log.effort, 0) / last7Days.length) * 20;
  
  // Recency Score: weighted by recency decay
  const recencyWeights = [1.0, 0.8, 0.6, 0.4, 0.3, 0.2, 0.1];
  const recencyScore = last7Days.reduce((sum, log, index) => {
    const daysAgo = differenceInDays(today, log.createdAt);
    return sum + (log.effort * recencyWeights[daysAgo] * 20);
  }, 0) / 7;
  
  // Final weighted score
  return (consistency * 0.4) + (avgEffort * 0.3) + (recencyScore * 0.3);
}
```

### 6.2 State Transitions

```mermaid
stateDiagram-v2
    [*] --> Low
    Low --> Stable: Score >= 30
    Stable --> High: Score >= 70
    High --> Stable: Score < 70
    Stable --> Low: Score < 30
```

---

## 7. 4-Week Sprint Plan

### Week 1: Infrastructure
- [ ] Set up Expo project with TypeScript
- [ ] Configure Firebase (Auth, Firestore, Storage)
- [ ] Implement authentication flow
- [ ] Build Daily Log UI with form validation
- [ ] Connect log submission to Firestore

### Week 2: Core Logic
- [ ] Implement Momentum Score calculation engine
- [ ] Build Excavation Grid component
- [ ] Add fog overlay animation
- [ ] Create basic heatmap with effort-based coloring
- [ ] Add streak tracking logic

### Week 3: History & Insights
- [ ] Build chronological Story Timeline
- [ ] Implement basic rule-based insights
- [ ] Add photo upload to Firebase Storage
- [ ] Create photo thumbnail display in grid

### Week 4: Engagement
- [ ] Build Fractal Tree SVG component
- [ ] Implement tree growth animations
- [ ] Add Momentum Flame at tree base
- [ ] Polish animations with react-native-reanimated
- [ ] Add "Sand & Flame" urgency system

---

## 8. Critical Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| High friction in logging | User drop-off | Enforce < 10s input rule with defaults |
| Over-complexity | Delayed launch | Stick to 2D SVGs, no 3D or AI in MVP |
| Firebase costs | Budget overrun | Set usage limits, optimize queries |
| Poor performance | Bad UX | Lazy load components, optimize renders |
| Data loss | User trust | Implement Firestore offline persistence |

---

## 9. Success Criteria

- [ ] User can log in under 5 seconds
- [ ] Daily log submission takes < 10 seconds
- [ ] Momentum Score updates in real-time
- [ ] Excavation Grid renders without lag
- [ ] Fractal Tree grows smoothly with animations
- [ ] App works offline with local caching
- [ ] Daily retention rate > 60% after Week 1

---

## 10. Future Enhancements (Post-MVP)

- 3D tree rendering with Three.js
- AI-powered insights and predictions
- Social sharing features
- Custom themes and tree styles
- Export data as PDF/CSV
- Integration with calendar apps
