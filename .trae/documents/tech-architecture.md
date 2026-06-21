## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端应用层"
        A["Vue3 组件层"]
        B["游戏画布 (Canvas)"]
        C["UI控制组件"]
        D["数据统计组件"]
    end
    
    subgraph "业务逻辑层"
        E["游戏状态管理 (Pinia)"]
        F["物理引擎模块"]
        G["计分与COMBO系统"]
        H["投篮位置管理"]
    end
    
    subgraph "工具层"
        I["动画工具函数"]
        J["碰撞检测"]
        K["数据持久化 (LocalStorage)"]
    end
    
    A --> B
    A --> C
    A --> D
    B --> F
    B --> J
    C --> E
    D --> G
    E --> H
    E --> G
    G --> K
    F --> J
    I --> B
```

## 2. 技术描述

- **前端框架**: Vue@3.4 + Vite@5.2
- **状态管理**: Pinia@2.1
- **样式方案**: TailwindCSS@3.4 + SCSS
- **渲染技术**: Canvas 2D API
- **构建工具**: Vite@5.2
- **数据存储**: LocalStorage (本地存储游戏记录)
- **字体**: Google Fonts (Bangers, Noto Sans SC)
- **图标**: Emoji + 自定义SVG

## 3. 目录结构

```
src/
├── assets/              # 静态资源
│   ├── styles/         # 全局样式
│   └── fonts/          # 字体文件
├── components/          # Vue组件
│   ├── GameCanvas.vue  # 游戏画布主组件
│   ├── PowerBar.vue    # 力度条组件
│   ├── AngleIndicator.vue # 角度指示器
│   ├── PositionSelector.vue # 位置选择器
│   ├── ScorePanel.vue  # 计分面板
│   ├── StatsPanel.vue  # 统计面板
│   └── ResultModal.vue # 结果弹窗
├── composables/         # 组合式函数
│   ├── useGamePhysics.js  # 物理引擎
│   ├── useGameState.js    # 游戏状态
│   └── useAnimation.js    # 动画工具
├── stores/             # Pinia状态
│   └── gameStore.js    # 游戏数据存储
├── utils/              # 工具函数
│   ├── collision.js    # 碰撞检测
│   └── storage.js      # 本地存储
├── App.vue             # 根组件
├── main.js             # 入口文件
└── vite.config.js      # Vite配置
```

## 4. 核心数据模型

### 4.1 游戏状态

```javascript
// gameStore.js
{
  // 游戏状态
  gameStatus: 'idle', // idle | playing | paused | finished
  currentRound: 1,
  shotsRemaining: 10,  // 每轮10次投篮
  totalShots: 10,
  
  // 投篮参数
  currentPosition: 'freeThrow', // freeThrow | midRange | threePoint
  angle: 45,           // 投篮角度 0-90度
  power: 0,            // 力度 0-100
  isCharging: false,   // 是否在蓄力
  
  // 得分数据
  score: 0,
  combo: 0,
  maxCombo: 0,
  madeShots: 0,
  
  // 详细统计
  shotHistory: [
    {
      position: 'threePoint',
      made: true,
      points: 3,
      angle: 48,
      power: 72,
      comboCount: 2
    }
  ],
  
  // 位置配置
  positions: {
    freeThrow: { name: '罚球', distance: 4.6, points: 1, x: 200 },
    midRange: { name: '中投', distance: 6.5, points: 2, x: 150 },
    threePoint: { name: '三分', distance: 8.0, points: 3, x: 100 }
  }
}
```

### 4.2 物理计算

```javascript
// useGamePhysics.js
// 篮球抛物线计算
function calculateTrajectory(angle, power, startX, startY) {
  const radians = (angle * Math.PI) / 180;
  const velocity = power * 0.15;  // 力度转换系数
  const vx = velocity * Math.cos(radians);
  const vy = velocity * Math.sin(radians);
  const gravity = 0.5;
  
  return {
    vx,
    vy,
    gravity,
    getPosition: (t) => ({
      x: startX + vx * t,
      y: startY - (vy * t - 0.5 * gravity * t * t)
    })
  };
}

// 碰撞检测 - 篮筐命中判断
function checkHoopCollision(ballX, ballY, hoopX, hoopY) {
  const hoopWidth = 50;
  const hoopTop = hoopY;
  const hoopLeft = hoopX - hoopWidth / 2;
  const hoopRight = hoopX + hoopWidth / 2;
  
  return ballX > hoopLeft && ballX < hoopRight && 
         ballY > hoopTop - 10 && ballY < hoopTop + 20;
}
```

## 5. 组件通信

| 组件 | 输入Props | 输出Events | 说明 |
|------|-----------|------------|------|
| GameCanvas | position, angle, power, isCharging | shot-made, shot-missed | 渲染游戏场景，处理篮球运动 |
| PowerBar | power, isCharging | power-change | 显示力度条，处理蓄力逻辑 |
| AngleIndicator | angle | angle-change | 显示角度，处理角度调整 |
| PositionSelector | currentPosition | position-change | 切换投篮位置 |
| ScorePanel | score, combo, shotsRemaining | - | 显示实时计分信息 |
| StatsPanel | shotHistory, madeShots, totalShots | - | 展示统计数据图表 |
| ResultModal | finalStats | restart | 游戏结束弹窗 |

## 6. 关键技术实现

### 6.1 Canvas渲染循环

```javascript
// GameCanvas.vue - 游戏主循环
function gameLoop() {
  if (gameStatus !== 'playing') return;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  drawBackground();    // 绘制球场背景
  drawPlayer();        // 绘制球员
  drawHoop();          // 绘制篮筐
  drawTrajectoryLine(); // 绘制瞄准辅助线
  
  if (ball.isFlying) {
    updateBallPosition(); // 更新篮球位置
    checkCollisions();    // 碰撞检测
  }
  
  drawBall(); // 绘制篮球
  
  requestAnimationFrame(gameLoop);
}
```

### 6.2 蓄力系统

```javascript
// 键盘/触摸事件处理
function handleKeyDown(e) {
  if (e.code === 'Space' && !isCharging && !ball.isFlying) {
    isCharging = true;
    startCharging();
  }
  if (e.code === 'ArrowUp') {
    angle = Math.min(90, angle + 1);
  }
  if (e.code === 'ArrowDown') {
    angle = Math.max(0, angle - 1);
  }
}

function handleKeyUp(e) {
  if (e.code === 'Space' && isCharging) {
    isCharging = false;
    releaseShot();
  }
}

function startCharging() {
  const chargeInterval = setInterval(() => {
    if (!isCharging) {
      clearInterval(chargeInterval);
      return;
    }
    power = (power + 2) % 101; // 循环蓄力 0-100
  }, 30);
}
```

### 6.3 COMBO系统

```javascript
// 计分逻辑
function processShotResult(made, position) {
  const positionData = positions[position];
  
  if (made) {
    combo++;
    maxCombo = Math.max(maxCombo, combo);
    madeShots++;
    
    const comboBonus = Math.floor(combo / 3); // 每3连击额外加分
    const points = positionData.points + comboBonus;
    score += points;
    
    shotHistory.push({
      position,
      made: true,
      points,
      angle,
      power,
      comboCount: combo
    });
    
    showComboEffect(combo); // 触发COMBO动画
  } else {
    combo = 0;
    shotHistory.push({
      position,
      made: false,
      points: 0,
      angle,
      power,
      comboCount: 0
    });
  }
  
  shotsRemaining--;
  
  if (shotsRemaining <= 0) {
    finishGame();
  }
}
```

## 7. 性能优化

- **Canvas分层**：背景静态层和动态元素层分离，减少重绘区域
- **requestAnimationFrame**：使用浏览器原生帧率控制
- **对象池**：篮球、粒子等可复用对象池化管理
- **防抖节流**：键盘输入防抖，避免快速连续触发
- **LocalStorage缓存**：游戏记录本地存储，减少计算
