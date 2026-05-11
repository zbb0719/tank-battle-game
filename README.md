# 坦克大战 (Tank Battle)

一个经典的坦克大战网页游戏，使用 HTML5 Canvas 和原生 JavaScript 构建。

## 在线试玩

直接在浏览器中打开 `index.html` 即可游玩。

## 游戏特性

- **玩家坦克**：使用方向键/WASD 移动，空格键射击
- **敌人 AI**：智能敌人坦克，会追踪玩家并自动射击
- **可破坏砖墙**：子弹可以摧毁砖墙
- **钢铁墙壁**：坚不可摧的防御
- **3 个关卡**：难度逐步提升
- **得分系统**：击毁敌人获得分数
- **生命系统**：3 条命，用完游戏结束
- **爆炸特效**：击毁坦克时的视觉效果

## 操作说明

| 按键 | 功能 |
|------|------|
| ↑ / W | 向上移动 |
| ↓ / S | 向下移动 |
| ← / A | 向左移动 |
| → / D | 向右移动 |
| 空格 | 射击 |
| P | 暂停/继续 |

## 技术栈

- HTML5 Canvas
- CSS3
- Vanilla JavaScript (ES6+)

## 本地运行

```bash
# 克隆仓库
git clone <repository-url>

# 进入目录
cd tank-battle-game

# 用浏览器打开
open index.html
```

或者使用任意本地服务器：

```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .
```

## 截图

游戏画面简洁美观，采用像素风格设计。

## 许可

MIT License
