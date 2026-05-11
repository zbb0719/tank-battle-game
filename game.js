
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 26;
const COLS = 20;
const ROWS = 20;
const CANVAS_SIZE = TILE_SIZE * COLS;

const DIR = { UP: 0, RIGHT: 1, DOWN: 2, LEFT: 3 };

const TILE = {
    EMPTY: 0,
    BRICK: 1,
    STEEL: 2,
    WATER: 3,
    GRASS: 4,
    BASE: 5
};

let game = {
    state: 'menu',
    score: 0,
    lives: 3,
    level: 1,
    maxLevels: 3,
    enemiesKilled: 0,
    enemiesTotal: 0,
    enemiesRemaining: 0,
    paused: false,
    frameCount: 0
};

let player = null;
let enemies = [];
let bullets = [];
let explosions = [];
let map = [];
let spawnPoints = [];
let enemySpawnTimer = 0;
let enemySpawnDelay = 180;
let keys = {};

// ============================================
// 地图数据
// ============================================
const LEVELS = [
    // 关卡 1
    [
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0],
        [0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0],
        [0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0],
        [0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,1,1,0,0,1,1,2,2,2,2,1,1,0,0,1,1,0,0],
        [0,0,1,1,0,0,1,1,2,2,2,2,1,1,0,0,1,1,0,0],
        [0,0,0,0,0,0,0,0,2,2,2,2,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,2,2,2,2,0,0,0,0,0,0,0,0],
        [0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0],
        [0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0],
        [0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0],
        [0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,5,5,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,5,5,0,0,0,0,0,0,0,0,0]
    ],
    // 关卡 2
    [
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0],
        [0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0],
        [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
        [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
        [0,0,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,0,0],
        [0,0,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,0,0],
        [0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0],
        [0,0,1,1,0,0,0,0,0,2,2,0,0,0,0,0,1,1,0,0],
        [0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0],
        [0,0,1,1,0,0,0,0,0,2,2,0,0,0,0,0,1,1,0,0],
        [0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0],
        [0,0,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,0,0],
        [0,0,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,0,0],
        [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
        [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
        [0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0],
        [0,0,0,0,0,0,0,0,0,5,5,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,5,5,0,0,0,0,0,0,0,0,0]
    ],
    // 关卡 3
    [
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0],
        [0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0],
        [0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0],
        [0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0],
        [0,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,0],
        [0,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,0],
        [0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0],
        [0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0],
        [0,0,0,0,2,2,0,0,0,2,2,0,0,0,2,2,0,0,0,0],
        [0,0,0,0,2,2,0,0,0,2,2,0,0,0,2,2,0,0,0,0],
        [0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0],
        [0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0],
        [0,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,0],
        [0,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,0],
        [0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0],
        [0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0],
        [0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0],
        [0,0,0,0,0,0,0,0,0,5,5,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,5,5,0,0,0,0,0,0,0,0,0]
    ]
];

// ============================================
// 工具函数
// ============================================
function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function getTileAtPixel(px, py) {
    const c = Math.floor(px / TILE_SIZE);
    const r = Math.floor(py / TILE_SIZE);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return TILE.STEEL;
    return map[r] ? map[r][c] : TILE.STEEL;
}

function setTileAtPixel(px, py, val) {
    const c = Math.floor(px / TILE_SIZE);
    const r = Math.floor(py / TILE_SIZE);
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS && map[r]) {
        map[r][c] = val;
    }
}

function tileBlocksMovement(t) {
    return t === TILE.BRICK || t === TILE.STEEL || t === TILE.WATER || t === TILE.BASE;
}

function tileBlocksBullet(t) {
    return t === TILE.BRICK || t === TILE.STEEL || t === TILE.BASE;
}

// ============================================
// 爆炸效果
// ============================================
class Explosion {
    constructor(x, y, size = 1) {
        this.x = x;
        this.y = y;
        this.life = 20;
        this.maxLife = 20;
        this.size = size;
    }
    update() {
        this.life--;
        return this.life > 0;
    }
    draw(ctx) {
        const p = this.life / this.maxLife;
        const r = (1 - p) * 25 * this.size;
        const alpha = p;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, r * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// ============================================
// 子弹
// ============================================
class Bullet {
    constructor(x, y, dir, owner) {
        this.x = x;
        this.y = y;
        this.dir = dir;
        this.owner = owner;
        this.speed = 6;
        this.size = 4;
        this.active = true;
    }
    update() {
        if (this.dir === DIR.UP) this.y -= this.speed;
        else if (this.dir === DIR.RIGHT) this.x += this.speed;
        else if (this.dir === DIR.DOWN) this.y += this.speed;
        else if (this.dir === DIR.LEFT) this.x -= this.speed;

        // 出界
        if (this.x < 0 || this.x > CANVAS_SIZE || this.y < 0 || this.y > CANVAS_SIZE) {
            this.active = false;
            return;
        }

        // 地图碰撞
        const tile = getTileAtPixel(this.x, this.y);
        if (tileBlocksBullet(tile)) {
            this.active = false;
            if (tile === TILE.BRICK) {
                setTileAtPixel(this.x, this.y, TILE.EMPTY);
            } else if (tile === TILE.BASE) {
                gameOver(false);
            }
            explosions.push(new Explosion(this.x, this.y, 0.6));
            return;
        }

        // 坦克碰撞
        const targets = this.owner === 'player' ? enemies : (player && player.active ? [player] : []);
        for (const t of targets) {
            if (!t.active) continue;
            if (rectsOverlap(this.x - this.size/2, this.y - this.size/2, this.size, this.size,
                             t.x - t.width/2, t.y - t.height/2, t.width, t.height)) {
                this.active = false;
                t.hit(this.owner === 'player');
                explosions.push(new Explosion(this.x, this.y, 1));
                return;
            }
        }

        // 子弹互撞
        for (const b of bullets) {
            if (b !== this && b.active && b.owner !== this.owner) {
                const dx = this.x - b.x;
                const dy = this.y - b.y;
                if (dx * dx + dy * dy < 64) {
                    this.active = false;
                    b.active = false;
                    explosions.push(new Explosion(this.x, this.y, 0.5));
                    return;
                }
            }
        }
    }
    draw(ctx) {
        ctx.fillStyle = this.owner === 'player' ? '#ffcc00' : '#ff4444';
        ctx.fillRect(this.x - this.size/2, this.y - this.size/2, this.size, this.size);
    }
}

// ============================================
// 坦克
// ============================================
class Tank {
    constructor(x, y, dir, type) {
        this.x = x;
        this.y = y;
        this.dir = dir;
        this.type = type; // 'player' or 'enemy'
        this.width = 24;
        this.height = 24;
        this.speed = type === 'player' ? 2 : 1.2;
        this.active = true;
        this.shootCooldown = 0;
        this.moveTimer = 0;
        this.aiChangeDirTimer = 0;
        this.color = type === 'player' ? '#f0c040' : '#e74c3c';
        this.trackAnim = 0;
    }

    canMoveTo(nx, ny) {
        const halfW = this.width / 2;
        const halfH = this.height / 2;
        const corners = [
            [nx - halfW + 1, ny - halfH + 1],
            [nx + halfW - 2, ny - halfH + 1],
            [nx - halfW + 1, ny + halfH - 2],
            [nx + halfW - 2, ny + halfH - 2]
        ];
        for (const [px, py] of corners) {
            if (tileBlocksMovement(getTileAtPixel(px, py))) return false;
        }
        // 坦克之间碰撞
        const others = this.type === 'player' ? enemies : (player && player.active ? [player] : []);
        for (const other of others) {
            if (other !== this && other.active) {
                if (rectsOverlap(nx - halfW, ny - halfH, this.width, this.height,
                                 other.x - other.width/2, other.y - other.height/2, other.width, other.height)) {
                    return false;
                }
            }
        }
        return true;
    }

    move(dir) {
        this.dir = dir;
        let nx = this.x, ny = this.y;
        if (dir === DIR.UP) ny -= this.speed;
        else if (dir === DIR.RIGHT) nx += this.speed;
        else if (dir === DIR.DOWN) ny += this.speed;
        else if (dir === DIR.LEFT) nx -= this.speed;

        nx = clamp(nx, this.width/2, CANVAS_SIZE - this.width/2);
        ny = clamp(ny, this.height/2, CANVAS_SIZE - this.height/2);

        const canMove = this.canMoveTo(nx, ny);
        if (this.type === 'player' && game.frameCount % 60 === 0) {
            console.log('Player move try:', dir, 'pos:', nx, ny, 'canMove:', canMove);
        }
        if (canMove) {
            this.x = nx;
            this.y = ny;
            this.trackAnim += 0.3;
        }
    }

    shoot() {
        if (this.shootCooldown > 0) return;
        this.shootCooldown = this.type === 'player' ? 15 : 60;
        const offset = 16;
        let bx = this.x, by = this.y;
        if (this.dir === DIR.UP) by -= offset;
        else if (this.dir === DIR.RIGHT) bx += offset;
        else if (this.dir === DIR.DOWN) by += offset;
        else if (this.dir === DIR.LEFT) bx -= offset;
        bullets.push(new Bullet(bx, by, this.dir, this.type));
    }

    hit(killedByPlayer) {
        this.active = false;
        if (this.type === 'enemy' && killedByPlayer) {
            game.score += 100;
            game.enemiesKilled++;
            game.enemiesRemaining--;
            updateUI();
            if (game.enemiesRemaining <= 0 && enemies.filter(e => e.active).length <= 1) {
                setTimeout(() => nextLevel(), 1000);
            }
        } else if (this.type === 'player') {
            game.lives--;
            updateUI();
            if (game.lives <= 0) {
                gameOver(false);
            } else {
                setTimeout(() => respawnPlayer(), 1000);
            }
        }
    }

    update() {
        if (this.shootCooldown > 0) this.shootCooldown--;
        if (this.type === 'enemy') {
            this.aiUpdate();
        }
    }

    aiUpdate() {
        this.aiChangeDirTimer--;
        if (this.aiChangeDirTimer <= 0) {
            this.aiChangeDirTimer = 30 + Math.random() * 90;
            this.dir = Math.floor(Math.random() * 4);
        }

        let nx = this.x, ny = this.y;
        if (this.dir === DIR.UP) ny -= this.speed;
        else if (this.dir === DIR.RIGHT) nx += this.speed;
        else if (this.dir === DIR.DOWN) ny += this.speed;
        else if (this.dir === DIR.LEFT) nx -= this.speed;

        if (!this.canMoveTo(nx, ny)) {
            this.dir = Math.floor(Math.random() * 4);
        } else {
            this.move(this.dir);
        }

        // 随机射击，如果玩家存在增加瞄准概率
        if (player && player.active && Math.random() < 0.02) {
            const dx = player.x - this.x;
            const dy = player.y - this.y;
            if (Math.abs(dx) > Math.abs(dy)) {
                this.dir = dx > 0 ? DIR.RIGHT : DIR.LEFT;
            } else {
                this.dir = dy > 0 ? DIR.DOWN : DIR.UP;
            }
            this.shoot();
        } else if (Math.random() < 0.015) {
            this.shoot();
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // 阴影
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(-this.width/2 + 2, -this.height/2 + 2, this.width, this.height);

        // 履带
        ctx.fillStyle = '#333';
        const trackW = 4;
        ctx.fillRect(-this.width/2, -this.height/2, trackW, this.height);
        ctx.fillRect(this.width/2 - trackW, -this.height/2, trackW, this.height);

        // 履带条纹
        ctx.fillStyle = '#555';
        const stripeOffset = (Math.floor(this.trackAnim) % 2) * 4;
        for (let i = -this.height/2 + stripeOffset; i < this.height/2; i += 8) {
            ctx.fillRect(-this.width/2, i, trackW, 2);
            ctx.fillRect(this.width/2 - trackW, i, trackW, 2);
        }

        // 车身
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width/2 + trackW + 1, -this.height/2 + 2,
                     this.width - trackW * 2 - 2, this.height - 4);

        // 炮塔
        ctx.fillStyle = this.type === 'player' ? '#d4a030' : '#c0392b';
        ctx.fillRect(-6, -6, 12, 12);

        // 炮管
        ctx.fillStyle = '#444';
        if (this.dir === DIR.UP) {
            ctx.fillRect(-2, -14, 4, 10);
        } else if (this.dir === DIR.RIGHT) {
            ctx.fillRect(4, -2, 10, 4);
        } else if (this.dir === DIR.DOWN) {
            ctx.fillRect(-2, 4, 4, 10);
        } else if (this.dir === DIR.LEFT) {
            ctx.fillRect(-14, -2, 10, 4);
        }

        // 玩家标记
        if (this.type === 'player') {
            ctx.fillStyle = '#fff';
            ctx.fillRect(-2, -2, 4, 4);
        }

        ctx.restore();
    }
}

// ============================================
// 游戏逻辑
// ============================================
function loadLevel(lvl) {
    const levelData = LEVELS[(lvl - 1) % LEVELS.length];
    map = levelData.map(row => [...row]);

    game.enemiesTotal = 6 + lvl * 2;
    game.enemiesRemaining = game.enemiesTotal;
    game.enemiesKilled = 0;
    enemySpawnTimer = 0;
    enemySpawnDelay = Math.max(60, 150 - lvl * 15);

    spawnPoints = [];
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (r < 4 && map[r][c] === TILE.EMPTY) {
                spawnPoints.push({x: c * TILE_SIZE + TILE_SIZE/2, y: r * TILE_SIZE + TILE_SIZE/2});
            }
        }
    }
    if (spawnPoints.length === 0) {
        spawnPoints = [
            {x: TILE_SIZE * 2, y: TILE_SIZE * 2},
            {x: TILE_SIZE * 10, y: TILE_SIZE * 2},
            {x: TILE_SIZE * 18, y: TILE_SIZE * 2}
        ];
    }
}

function respawnPlayer() {
    player = new Tank(TILE_SIZE * 10, CANVAS_SIZE - TILE_SIZE * 3, DIR.UP, 'player');
}

function spawnEnemy() {
    if (game.enemiesRemaining <= 0) return;
    const activeEnemies = enemies.filter(e => e.active).length;
    const maxEnemiesOnScreen = 3 + Math.floor(game.level / 2);
    if (activeEnemies >= maxEnemiesOnScreen) return;

    const sp = spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
    // 检查出生点是否被占用
    for (const e of enemies) {
        if (e.active && Math.abs(e.x - sp.x) < 30 && Math.abs(e.y - sp.y) < 30) return;
    }
    enemies.push(new Tank(sp.x, sp.y, DIR.DOWN, 'enemy'));
}

function updateUI() {
    document.getElementById('score').textContent = game.score;
    document.getElementById('lives').textContent = game.lives;
    document.getElementById('enemies').textContent = game.enemiesRemaining;
    document.getElementById('level').textContent = game.level;
}

function showOverlay(title, text, btnText) {
    const overlay = document.getElementById('overlay');
    document.getElementById('overlay-title').textContent = title;
    document.getElementById('overlay-text').textContent = text;
    document.getElementById('startBtn').textContent = btnText;
    overlay.classList.remove('hidden');
}

function hideOverlay() {
    document.getElementById('overlay').classList.add('hidden');
}

function startGame() {
    console.log('Game started!');
    game.score = 0;
    game.lives = 3;
    game.level = 1;
    game.state = 'playing';
    game.paused = false;
    bullets = [];
    explosions = [];
    enemies = [];
    loadLevel(1);
    respawnPlayer();
    updateUI();
    hideOverlay();
    console.log('Player spawned at:', player.x, player.y);
}

function nextLevel() {
    game.level++;
    if (game.level > game.maxLevels) {
        gameOver(true);
        return;
    }
    bullets = [];
    explosions = [];
    enemies = [];
    loadLevel(game.level);
    respawnPlayer();
    updateUI();
}

function gameOver(won) {
    game.state = won ? 'won' : 'over';
    const title = won ? '恭喜通关！' : '游戏结束';
    const text = won ? `最终得分: ${game.score}` : `得分: ${game.score} | 关卡: ${game.level}`;
    showOverlay(title, text, '重新开始');
}

function drawMap() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const tile = map[r][c];
            const x = c * TILE_SIZE;
            const y = r * TILE_SIZE;
            if (tile === TILE.BRICK) {
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = '#A0522D';
                ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                ctx.fillStyle = '#CD853F';
                ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, 3);
                ctx.fillRect(x + 4, y + 11, TILE_SIZE - 8, 3);
                ctx.fillRect(x + 4, y + 18, TILE_SIZE - 8, 3);
            } else if (tile === TILE.STEEL) {
                ctx.fillStyle = '#555';
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = '#777';
                ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                ctx.fillStyle = '#999';
                ctx.fillRect(x + 6, y + 6, TILE_SIZE - 12, 3);
                ctx.fillRect(x + 6, y + 14, TILE_SIZE - 12, 3);
            } else if (tile === TILE.BASE) {
                // 基地
                ctx.fillStyle = '#e74c3c';
                ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                ctx.fillStyle = '#fff';
                ctx.fillRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
                ctx.fillStyle = '#e74c3c';
                ctx.beginPath();
                ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= COLS; i++) {
        ctx.beginPath();
        ctx.moveTo(i * TILE_SIZE, 0);
        ctx.lineTo(i * TILE_SIZE, CANVAS_SIZE);
        ctx.stroke();
    }
    for (let i = 0; i <= ROWS; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * TILE_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * TILE_SIZE);
        ctx.stroke();
    }
}

function gameLoop() {
    if (game.state === 'playing' && !game.paused) {
        game.frameCount++;

        // 玩家输入
        if (player && player.active) {
            let moved = false;
            if (keys['ArrowUp'] || keys['w'] || keys['W'] || touchDir === 'up') { player.move(DIR.UP); moved = true; }
            else if (keys['ArrowDown'] || keys['s'] || keys['S'] || touchDir === 'down') { player.move(DIR.DOWN); moved = true; }
            else if (keys['ArrowLeft'] || keys['a'] || keys['A'] || touchDir === 'left') { player.move(DIR.LEFT); moved = true; }
            else if (keys['ArrowRight'] || keys['d'] || keys['D'] || touchDir === 'right') { player.move(DIR.RIGHT); moved = true; }

            // 自动开火
            if (game.frameCount % 20 === 0) {
                player.shoot();
            }
        } else {
            console.log('Player not ready:', player);
        }

        // 生成敌人
        enemySpawnTimer++;
        if (enemySpawnTimer >= enemySpawnDelay) {
            enemySpawnTimer = 0;
            spawnEnemy();
        }

        // 更新
        if (player) player.update();
        for (const e of enemies) e.update();
        for (const b of bullets) b.update();
        for (const ex of explosions) ex.update();

        bullets = bullets.filter(b => b.active);
        explosions = explosions.filter(e => e.update());
        enemies = enemies.filter(e => e.active);
    }

    // 绘制
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    drawGrid();
    drawMap();

    if (player) player.draw(ctx);
    for (const e of enemies) e.draw(ctx);
    for (const b of bullets) b.draw(ctx);
    for (const ex of explosions) ex.draw(ctx);

    // 暂停提示
    if (game.paused) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('暂停', CANVAS_SIZE/2, CANVAS_SIZE/2);
        ctx.font = '16px sans-serif';
        ctx.fillText('按 P 继续', CANVAS_SIZE/2, CANVAS_SIZE/2 + 30);
    }

    requestAnimationFrame(gameLoop);
}

// ============================================
// 输入处理
// ============================================
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;

    // 防止方向键滚动页面
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) {
        e.preventDefault();
    }

    // 按键视觉反馈
    const keyEl = document.querySelector(`[data-key="${e.key}"]`);
    if (keyEl) keyEl.classList.add('active');

    if (e.key === 'p' || e.key === 'P') {
        if (game.state === 'playing') {
            game.paused = !game.paused;
        }
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
    const keyEl = document.querySelector(`[data-key="${e.key}"]`);
    if (keyEl) keyEl.classList.remove('active');
});

document.getElementById('startBtn').addEventListener('click', () => {
    startGame();
});

// 空格键开始游戏（桌面端）
document.addEventListener('keydown', (e) => {
    if (e.key === ' ' && game.state !== 'playing') {
        startGame();
    }
});

// ============================================
// 触摸控制
// ============================================
let touchDir = null;

const touchBtns = document.querySelectorAll('.touch-btn[data-dir]');
touchBtns.forEach(btn => {
    const dir = btn.dataset.dir;

    const start = (e) => {
        e.preventDefault();
        touchDir = dir;
        btn.style.background = '#f0c040';
        btn.style.color = '#1a1a2e';
    };

    const end = (e) => {
        e.preventDefault();
        if (touchDir === dir) touchDir = null;
        btn.style.background = '';
        btn.style.color = '';
    };

    btn.addEventListener('touchstart', start, { passive: false });
    btn.addEventListener('touchend', end, { passive: false });
    btn.addEventListener('touchcancel', end, { passive: false });
    btn.addEventListener('mousedown', start);
    btn.addEventListener('mouseup', end);
    btn.addEventListener('mouseleave', end);
});

const pauseBtn = document.querySelector('.touch-pause');
if (pauseBtn) {
    pauseBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (game.state === 'playing') {
            game.paused = !game.paused;
        }
    }, { passive: false });
    pauseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (game.state === 'playing') {
            game.paused = !game.paused;
        }
    });
}

// ============================================
// 初始化
// ============================================
loadLevel(1);
showOverlay('坦克大战', '点击下方按钮开始游戏', '开始游戏');
requestAnimationFrame(gameLoop);
