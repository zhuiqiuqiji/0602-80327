## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端应用层"
        A["Vue3 组件层"]
        B["游戏画布 (Canvas)"]
        C["UI控制组件"]
        D["数据统计组件"]
        E["模式选择页面"]
        F["投篮分析组件"]
        G["AI教练组件"]
        H["生涯数据页面"]
    end
    
    subgraph "业务逻辑层"
        I["游戏状态管理 (Pinia)"]
        J["增强物理引擎"]
        K["计分与COMBO系统"]
        L["投篮位置管理"]
        M["训练模式管理"]
        N["投篮分析系统"]
        O["AI教练引擎"]
        P["生涯数据管理"]
        Q["三分大赛系统"]
    end
    
    subgraph "工具层"
        R["动画工具函数"]
        S["碰撞检测"]
        T["数据持久化 (LocalStorage)"]
        U["图表绘制工具"]
    end
    
    A --> B
    A --> C
    A --> D
    A --> E
    A --> F
    A --> G
    A --> H
    B --> J
    B --> S
    C --> I
    D --> K
    F --> N
    G --> O
    H --> P
    I --> L
    I --> K
    I --> M
    I --> Q
    M --> P
    N --> O
    K --> T
    J --> S
    R --> B
    U --> D
    U --> H
```

## 2. 技术描述

- **前端框架**: Vue@3.4 + Vite@5.2
- **状态管理**: Pinia@2.1
- **样式方案**: TailwindCSS@3.4 + SCSS
- **渲染技术**: Canvas 2D API
- **构建工具**: Vite@5.2
- **数据存储**: LocalStorage (本地存储游戏记录和生涯数据)
- **字体**: Google Fonts (Bangers, Noto Sans SC, Roboto Mono)
- **图标**: Lucide Vue Next + Emoji
- **图表**: 原生Canvas绘制 (趋势图、雷达图)

## 3. 目录结构

```
src/
├── assets/                    # 静态资源
│   └── styles/               # 全局样式
├── components/                # Vue组件
│   ├── GameCanvas.vue        # 游戏画布主组件
│   ├── PowerBar.vue          # 力度条组件
│   ├── AngleIndicator.vue    # 角度指示器
│   ├── PositionSelector.vue  # 位置选择器
│   ├── ScorePanel.vue        # 计分面板
│   ├── StatsPanel.vue        # 统计面板
│   ├── ResultModal.vue       # 结果弹窗
│   ├── ModeSelector.vue      # 模式选择卡片
│   ├── ShotAnalysis.vue      # 投篮分析面板
│   ├── AICoach.vue           # AI教练面板
│   ├── CareerStats.vue       # 生涯数据统计
│   ├── TrendChart.vue        # 趋势图表组件
│   ├── RadarChart.vue        # 雷达图组件
│   ├── ThreePointContest.vue # 三分大赛组件
│   └── CountdownTimer.vue    # 倒计时组件
├── composables/               # 组合式函数
│   ├── useGamePhysics.ts     # 增强物理引擎
│   ├── useAnimation.ts       # 动画工具
│   ├── useShotAnalysis.ts    # 投篮分析
│   ├── useAICoach.ts         # AI教练逻辑
│   └── useCareerTracker.ts   # 生涯追踪
├── stores/                    # Pinia状态
│   └── gameStore.ts          # 游戏数据存储
├── utils/                     # 工具函数
│   ├── collision.ts          # 碰撞检测
│   ├── storage.ts            # 本地存储
│   └── chartUtils.ts         # 图表工具
├── pages/                     # 页面组件
│   ├── HomePage.vue          # 主页/模式选择
│   ├── GamePage.vue          # 游戏页面
│   └── CareerPage.vue        # 生涯数据页面
├── router/                    # 路由配置
│   └── index.ts              # 路由定义
├── App.vue                    # 根组件
├── main.ts                    # 入口文件
└── vite.config.ts             # Vite配置
```

## 4. 核心数据模型

### 4.1 游戏状态扩展

```typescript
// gameStore.ts
export type GameMode = 'quick' | 'fixed' | 'moving' | 'pressure' | 'threePoint';

interface GameState {
  gameStatus: 'idle' | 'playing' | 'paused' | 'finished';
  currentMode: GameMode;
  
  shotsRemaining: number;
  totalShots: number;
  
  currentPosition: ShotPosition;
  angle: number;
  power: number;
  isCharging: boolean;
  
  score: number;
  combo: number;
  maxCombo: number;
  madeShots: number;
  
  shotHistory: ShotRecord[];
  
  timeRemaining: number;       // 压力模式/三分大赛倒计时
  currentThreePointSpot: number; // 三分大赛当前投篮点 0-4
  shotsAtCurrentSpot: number;  // 当前点已投篮数
  
  positions: Record<ShotPosition, PositionConfig>;
}
```

### 4.2 增强投篮记录

```typescript
interface ShotRecord {
  id: string;
  timestamp: number;
  position: ShotPosition;
  made: boolean;
  points: number;
  angle: number;
  power: number;
  spin: number;           // 后旋速度
  comboCount: number;
  isSwish: boolean;       // 是否空心入网
  isBankShot: boolean;    // 是否擦板进球
  hitRim: boolean;        // 是否碰到篮筐
  shotRating: number;     // 投篮评分 0-100
  aiFeedback: string;     // AI反馈
}
```

### 4.3 生涯数据模型

```typescript
interface CareerStats {
  totalShots: number;
  totalMade: number;
  totalScore: number;
  totalPlayTime: number;
  
  positionStats: Record<ShotPosition, {
    made: number;
    total: number;
    points: number;
    avgAngle: number;
    avgPower: number;
  }>;
  
  recentSessions: GameSession[];  // 最近10场
  
  skillRatings: {
    angleControl: number;      // 角度控制 0-100
    powerControl: number;      // 力度控制 0-100
    consistency: number;       // 稳定性 0-100
    threePoint: number;        // 三分能力
    midRange: number;          // 中投能力
    freeThrow: number;         // 罚球能力
  };
  
  achievements: string[];
}

interface GameSession {
  id: string;
  date: number;
  mode: GameMode;
  shots: number;
  made: number;
  score: number;
  hitRate: number;
  maxCombo: number;
}
```

### 4.4 AI教练数据模型

```typescript
interface AIAnalysis {
  angleScore: number;
  powerScore: number;
  spinScore: number;
  overallScore: number;
  
  angleFeedback: string;
  powerFeedback: string;
  spinFeedback: string;
  generalFeedback: string;
  
  suggestedAngle: number;
  suggestedPower: number;
  suggestedMode: GameMode;
}

interface IdealParams {
  minAngle: number;
  maxAngle: number;
  idealAngle: number;
  minPower: number;
  maxPower: number;
  idealPower: number;
  idealSpin: number;
}
```

### 4.5 增强物理计算

```typescript
// useGamePhysics.ts - 增强版
interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;          // 后旋速度 (弧度/帧)
  rotation: number;      // 当前旋转角度
  isFlying: boolean;
  hasHitRim: boolean;
  hasHitBackboard: boolean;
}

function launchBall(
  angle: number, 
  power: number, 
  startX: number, 
  startY: number,
  spin: number = 8  // 默认后旋速度
) {
  const radians = (angle * Math.PI) / 180;
  const velocity = power * VELOCITY_MULTIPLIER;
  
  ball.value = {
    x: startX,
    y: startY,
    vx: velocity * Math.cos(radians),
    vy: velocity * Math.sin(radians),
    spin: spin,
    rotation: 0,
    isFlying: true,
    hasHitRim: false,
    hasHitBackboard: false,
  };
}

function updateBallPosition(): Point {
  if (!ball.value.isFlying) return { x: ball.value.x, y: ball.value.y };
  
  // 后旋影响：产生升力（马格努斯效应）
  const magnusEffect = ball.value.spin * 0.002;
  ball.value.vy -= GRAVITY - magnusEffect;
  
  // 空气阻力
  ball.value.vx *= 0.998;
  ball.value.vy *= 0.998;
  
  ball.value.x += ball.value.vx;
  ball.value.y -= ball.value.vy;
  ball.value.rotation += ball.value.spin;
  
  return { x: ball.value.x, y: ball.value.y };
}

function applyBackboardBounce() {
  // 结合旋转计算反弹
  const spinEffect = ball.value.spin * 0.1;
  ball.value.vx = -ball.value.vx * 0.65 - spinEffect;
  ball.value.vy *= 0.85;
  ball.value.hasHitBackboard = true;
}
```

### 4.6 三分大赛数据

```typescript
interface ThreePointSpot {
  x: number;           // 画布X坐标
  name: string;        // 位置名称
  isMoneyBall: boolean; // 是否为花球点
}

const THREE_POINT_SPOTS: ThreePointSpot[] = [
  { x: 100, name: '左侧底角', isMoneyBall: false },
  { x: 130, name: '左侧45度', isMoneyBall: false },
  { x: 160, name: '弧顶', isMoneyBall: true },    // 花球点
  { x: 190, name: '右侧45度', isMoneyBall: false },
  { x: 220, name: '右侧底角', isMoneyBall: false },
];
```

## 5. 新增组件通信

| 组件 | 输入Props | 输出Events | 说明 |
|------|-----------|------------|------|
| ModeSelector | careerStats | mode-selected | 选择游戏模式 |
| ShotAnalysis | lastShot, idealParams | - | 显示投篮分析评分 |
| AICoach | analysis, feedback | suggestion-clicked | AI教练面板 |
| CareerStats | careerData | mode-selected | 生涯数据展示 |
| TrendChart | data, type | - | 趋势折线图/面积图 |
| RadarChart | skillRatings | - | 能力雷达图 |
| CountdownTimer | duration, isRunning | time-up, tick | 倒计时组件 |
| ThreePointContest | currentSpot, shotsAtSpot | spot-complete | 三分大赛UI |

## 6. 关键技术实现

### 6.1 投篮分析系统

```typescript
// useShotAnalysis.ts
function analyzeShot(
  angle: number,
  power: number,
  spin: number,
  position: ShotPosition,
  made: boolean,
  isSwish: boolean,
  isBankShot: boolean
): ShotAnalysis {
  const ideal = getIdealParams(position);
  
  const angleDiff = Math.abs(angle - ideal.idealAngle);
  const angleScore = Math.max(0, 100 - angleDiff * 2);
  
  const powerDiff = Math.abs(power - ideal.idealPower);
  const powerScore = Math.max(0, 100 - powerDiff * 1.5);
  
  const spinDiff = Math.abs(spin - ideal.idealSpin);
  const spinScore = Math.max(0, 100 - spinDiff * 5);
  
  let bonus = 0;
  if (isSwish) bonus += 10;
  if (isBankShot && position === 'midRange') bonus += 5;
  if (made) bonus += 15;
  
  const overallScore = Math.min(100, Math.round(
    (angleScore * 0.35 + powerScore * 0.35 + spinScore * 0.3) + bonus
  ));
  
  return {
    angleScore,
    powerScore,
    spinScore,
    overallScore,
    angleDiff,
    powerDiff,
    spinDiff,
  };
}
```

### 6.2 AI教练引擎

```typescript
// useAICoach.ts
function generateFeedback(analysis: ShotAnalysis, position: ShotPosition): AIFeedback {
  const suggestions: string[] = [];
  
  if (analysis.angleScore < 70) {
    if (analysis.angleDiff > 10) {
      suggestions.push(`出手角度偏差较大，理想角度约 ${getIdealParams(position).idealAngle}°`);
    } else if (analysis.angleDiff > 5) {
      suggestions.push('角度微调即可，继续保持');
    }
  }
  
  if (analysis.powerScore < 70) {
    if (analysis.powerDiff > 15) {
      suggestions.push('出手力度控制需要加强');
    }
  }
  
  if (analysis.spinScore < 70) {
    suggestions.push('后旋速度会影响进球概率，注意手腕发力');
  }
  
  if (analysis.overallScore >= 90) {
    suggestions.push('完美的出手！继续保持这个节奏！');
  } else if (analysis.overallScore >= 80) {
    suggestions.push('非常好的出手，接近完美！');
  }
  
  return {
    suggestions,
    encouragement: getEncouragement(analysis.overallScore),
    trainingRecommendation: getTrainingRecommendation(analysis),
  };
}
```

### 6.3 生涯数据追踪

```typescript
// useCareerTracker.ts
function updateCareerStats(session: GameSession, shots: ShotRecord[]) {
  const stats = loadCareerStats();
  
  stats.totalShots += session.shots;
  stats.totalMade += session.made;
  stats.totalScore += session.score;
  stats.totalPlayTime += session.duration;
  
  shots.forEach(shot => {
    const posStat = stats.positionStats[shot.position];
    posStat.total++;
    posStat.points += shot.points;
    if (shot.made) posStat.made++;
    posStat.avgAngle = (posStat.avgAngle * (posStat.total - 1) + shot.angle) / posStat.total;
    posStat.avgPower = (posStat.avgPower * (posStat.total - 1) + shot.power) / posStat.total;
  });
  
  stats.recentSessions.unshift(session);
  if (stats.recentSessions.length > 10) {
    stats.recentSessions.pop();
  }
  
  updateSkillRatings(stats);
  saveCareerStats(stats);
  
  return stats;
}

function updateSkillRatings(stats: CareerStats) {
  const recent = stats.recentSessions.slice(0, 5);
  
  stats.skillRatings.angleControl = calculateAngleControl(recent);
  stats.skillRatings.powerControl = calculatePowerControl(recent);
  stats.skillRatings.consistency = calculateConsistency(recent);
  stats.skillRatings.threePoint = stats.positionStats.threePoint.total > 20
    ? (stats.positionStats.threePoint.made / stats.positionStats.threePoint.total) * 100
    : 50;
  stats.skillRatings.midRange = stats.positionStats.midRange.total > 20
    ? (stats.positionStats.midRange.made / stats.positionStats.midRange.total) * 100
    : 50;
  stats.skillRatings.freeThrow = stats.positionStats.freeThrow.total > 20
    ? (stats.positionStats.freeThrow.made / stats.positionStats.freeThrow.total) * 100
    : 50;
}
```

### 6.4 碰撞检测增强

```typescript
// collision.ts - 增强版
export function checkHoopCollision(
  ballX: number,
  ballY: number,
  ballRadius: number,
  hoop: HoopConfig,
  hasHitRim: boolean,
  hasHitBackboard: boolean
): { result: 'made' | 'rim' | 'none'; isSwish: boolean; isBankShot: boolean } {
  const isSwish = !hasHitRim && !hasHitBackboard;
  const isBankShot = hasHitBackboard;
  
  // ... 碰撞检测逻辑
  
  return { result, isSwish, isBankShot };
}
```

## 7. 新增路由配置

```typescript
// router/index.ts
const routes = [
  { 
    path: '/', 
    component: HomePage,
    meta: { title: '模式选择' }
  },
  { 
    path: '/game/:mode', 
    component: GamePage,
    meta: { title: '游戏进行中' }
  },
  { 
    path: '/career', 
    component: CareerPage,
    meta: { title: '生涯数据' }
  },
];
```

## 8. 性能优化

- **Canvas分层**：背景静态层和动态元素层分离，减少重绘区域
- **requestAnimationFrame**：使用浏览器原生帧率控制
- **对象池**：篮球、粒子等可复用对象池化管理
- **防抖节流**：键盘输入防抖，避免快速连续触发
- **LocalStorage缓存**：游戏记录本地存储，减少计算
- **图表懒加载**：生涯数据图表按需渲染
- **虚拟滚动**：训练历史记录多时使用虚拟滚动
- **记忆化计算**：复杂分析结果缓存
