// Draw to Feed Cat - Game Logic
const TOTAL_LEVELS = 10;

// Game State
const gameState = {
    currentLevel: 1,
    unlockedLevel: 1,
    levelStars: {},
    isDrawing: false,
    physicsRunning: false,
    lines: [],
    currentLine: [],
    inkUsed: 0,
    maxInk: 500,
};

// Physics Constants
const GRAVITY = 0.5;
const FRICTION = 0.98;
const BOUNCE = 0.6;

// Game Objects
let fish = null;
let cat = null;
let obstacles = [];
let movingPlatforms = [];

// Canvas
let canvas, ctx;
let animationId;

// Level Definitions
const levels = [
    // Level 1 - Simple drop
    {
        fish: { x: 0.2, y: 0.15 },
        cat: { x: 0.8, y: 0.75 },
        obstacles: [],
        movingPlatforms: [],
        maxInk: 600,
        stars: { three: 100, two: 200 }
    },
    // Level 2 - Small gap
    {
        fish: { x: 0.15, y: 0.15 },
        cat: { x: 0.85, y: 0.75 },
        obstacles: [
            { x: 0.4, y: 0.6, w: 0.2, h: 0.35, type: 'block' }
        ],
        movingPlatforms: [],
        maxInk: 700,
        stars: { three: 150, two: 300 }
    },
    // Level 3 - Platform needed
    {
        fish: { x: 0.1, y: 0.2 },
        cat: { x: 0.85, y: 0.4 },
        obstacles: [
            { x: 0, y: 0.5, w: 0.6, h: 0.5, type: 'block' }
        ],
        movingPlatforms: [],
        maxInk: 600,
        stars: { three: 120, two: 250 }
    },
    // Level 4 - Zigzag
    {
        fish: { x: 0.5, y: 0.1 },
        cat: { x: 0.1, y: 0.8 },
        obstacles: [
            { x: 0.3, y: 0.35, w: 0.7, h: 0.08, type: 'block' },
            { x: 0, y: 0.55, w: 0.5, h: 0.08, type: 'block' }
        ],
        movingPlatforms: [],
        maxInk: 500,
        stars: { three: 80, two: 180 }
    },
    // Level 5 - Moving platform intro
    {
        fish: { x: 0.1, y: 0.15 },
        cat: { x: 0.9, y: 0.75 },
        obstacles: [
            { x: 0.35, y: 0.4, w: 0.3, h: 0.6, type: 'block' }
        ],
        movingPlatforms: [
            { x: 0.1, y: 0.5, w: 0.15, h: 0.05, minX: 0.05, maxX: 0.25, speed: 0.01 }
        ],
        maxInk: 500,
        stars: { three: 100, two: 220 }
    },
    // Level 6 - Two gaps
    {
        fish: { x: 0.08, y: 0.1 },
        cat: { x: 0.92, y: 0.75 },
        obstacles: [
            { x: 0.25, y: 0.4, w: 0.12, h: 0.6, type: 'block' },
            { x: 0.63, y: 0.4, w: 0.12, h: 0.6, type: 'block' }
        ],
        movingPlatforms: [],
        maxInk: 800,
        stars: { three: 200, two: 400 }
    },
    // Level 7 - Funnel challenge
    {
        fish: { x: 0.5, y: 0.08 },
        cat: { x: 0.5, y: 0.85 },
        obstacles: [
            { x: 0.1, y: 0.3, w: 0.25, h: 0.08, type: 'block' },
            { x: 0.65, y: 0.3, w: 0.25, h: 0.08, type: 'block' },
            { x: 0.2, y: 0.55, w: 0.2, h: 0.08, type: 'block' },
            { x: 0.6, y: 0.55, w: 0.2, h: 0.08, type: 'block' }
        ],
        movingPlatforms: [],
        maxInk: 400,
        stars: { three: 80, two: 150 }
    },
    // Level 8 - Moving platforms gauntlet
    {
        fish: { x: 0.1, y: 0.1 },
        cat: { x: 0.9, y: 0.8 },
        obstacles: [
            { x: 0.45, y: 0.0, w: 0.1, h: 0.5, type: 'block' }
        ],
        movingPlatforms: [
            { x: 0.15, y: 0.35, w: 0.12, h: 0.05, minX: 0.05, maxX: 0.35, speed: 0.015 },
            { x: 0.7, y: 0.55, w: 0.12, h: 0.05, minX: 0.55, maxX: 0.85, speed: -0.012 }
        ],
        maxInk: 600,
        stars: { three: 120, two: 250 }
    },
    // Level 9 - The maze
    {
        fish: { x: 0.1, y: 0.08 },
        cat: { x: 0.85, y: 0.85 },
        obstacles: [
            { x: 0.25, y: 0, w: 0.08, h: 0.35, type: 'block' },
            { x: 0.0, y: 0.35, w: 0.5, h: 0.08, type: 'block' },
            { x: 0.6, y: 0.2, w: 0.08, h: 0.35, type: 'block' },
            { x: 0.5, y: 0.55, w: 0.5, h: 0.08, type: 'block' },
            { x: 0.25, y: 0.7, w: 0.08, h: 0.3, type: 'block' }
        ],
        movingPlatforms: [],
        maxInk: 700,
        stars: { three: 150, two: 350 }
    },
    // Level 10 - Grand finale
    {
        fish: { x: 0.08, y: 0.05 },
        cat: { x: 0.92, y: 0.88 },
        obstacles: [
            { x: 0.2, y: 0.2, w: 0.15, h: 0.15, type: 'block' },
            { x: 0.65, y: 0.15, w: 0.15, h: 0.15, type: 'block' },
            { x: 0.4, y: 0.4, w: 0.2, h: 0.1, type: 'block' },
            { x: 0.1, y: 0.6, w: 0.25, h: 0.08, type: 'block' },
            { x: 0.6, y: 0.65, w: 0.1, h: 0.35, type: 'block' }
        ],
        movingPlatforms: [
            { x: 0.75, y: 0.4, w: 0.15, h: 0.05, minX: 0.7, maxX: 0.85, speed: 0.008 },
            { x: 0.35, y: 0.75, w: 0.12, h: 0.05, minX: 0.35, maxX: 0.55, speed: -0.01 }
        ],
        maxInk: 900,
        stars: { three: 200, two: 450 }
    }
];

// Cat Animation State
const catState = {
    state: 'hungry', // hungry, excited, eating, happy
    frameCount: 0,
    eyeDirection: { x: 0, y: 0 }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    
    loadProgress();
    setupEventListeners();
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
});

function loadProgress() {
    const saved = localStorage.getItem('catDrawGame');
    if (saved) {
        const data = JSON.parse(saved);
        gameState.unlockedLevel = data.unlockedLevel || 1;
        gameState.levelStars = data.levelStars || {};
    }
}

function saveProgress() {
    localStorage.setItem('catDrawGame', JSON.stringify({
        unlockedLevel: gameState.unlockedLevel,
        levelStars: gameState.levelStars
    }));
}

function setupEventListeners() {
    // Title screen
    document.getElementById('play-btn').addEventListener('click', () => showScreen('level-select-screen'));
    document.getElementById('how-to-play-btn').addEventListener('click', () => showScreen('tutorial-screen'));
    document.getElementById('tutorial-back-btn').addEventListener('click', () => showScreen('title-screen'));
    document.getElementById('back-to-title-btn').addEventListener('click', () => showScreen('title-screen'));
    
    // Game controls
    document.getElementById('back-btn').addEventListener('click', () => {
        stopPhysics();
        showScreen('level-select-screen');
    });
    document.getElementById('reset-btn').addEventListener('click', resetLevel);
    document.getElementById('start-physics-btn').addEventListener('click', startPhysics);
    document.getElementById('clear-lines-btn').addEventListener('click', clearLines);
    
    // Complete screen
    document.getElementById('retry-btn').addEventListener('click', () => {
        showScreen('game-screen');
        resetLevel();
    });
    document.getElementById('next-level-btn').addEventListener('click', () => {
        if (gameState.currentLevel < TOTAL_LEVELS) {
            gameState.currentLevel++;
            showScreen('game-screen');
            initLevel(gameState.currentLevel);
        } else {
            showScreen('level-select-screen');
        }
    });
    document.getElementById('levels-btn').addEventListener('click', () => showScreen('level-select-screen'));
    
    // Canvas touch/mouse events
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);
    
    canvas.addEventListener('touchstart', handleTouch(startDrawing), { passive: false });
    canvas.addEventListener('touchmove', handleTouch(draw), { passive: false });
    canvas.addEventListener('touchend', stopDrawing);
    canvas.addEventListener('touchcancel', stopDrawing);
}

function handleTouch(fn) {
    return (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        if (touch) {
            const rect = canvas.getBoundingClientRect();
            fn({ 
                clientX: touch.clientX,
                clientY: touch.clientY,
                offsetX: touch.clientX - rect.left,
                offsetY: touch.clientY - rect.top
            });
        }
    };
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    
    if (screenId === 'level-select-screen') {
        generateLevelGrid();
    } else if (screenId === 'game-screen') {
        // Force canvas dimensions and init after screen is visible
        requestAnimationFrame(() => {
            const container = document.getElementById('game-screen');
            const header = container.querySelector('.game-header');
            const controls = container.querySelector('.game-controls');
            
            // Force minimum dimensions
            canvas.width = Math.max(container.clientWidth || 800, 400);
            canvas.height = Math.max((container.clientHeight || 600) - (header?.offsetHeight || 60) - (controls?.offsetHeight || 70), 300);
            
            initLevel(gameState.currentLevel);
        });
    }
}

function generateLevelGrid() {
    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';
    
    for (let i = 1; i <= TOTAL_LEVELS; i++) {
        const btn = document.createElement('button');
        btn.className = 'level-btn';
        
        if (i <= gameState.unlockedLevel) {
            btn.classList.add(gameState.levelStars[i] ? 'completed' : 'unlocked');
            btn.innerHTML = `${i}<div class="level-stars">${getStarsHTML(gameState.levelStars[i] || 0)}</div>`;
            btn.addEventListener('click', () => {
                gameState.currentLevel = i;
                showScreen('game-screen');
            });
        } else {
            btn.classList.add('locked');
            btn.innerHTML = '🔒';
        }
        
        grid.appendChild(btn);
    }
}

function getStarsHTML(count) {
    let html = '';
    for (let i = 0; i < 3; i++) {
        html += i < count ? '⭐' : '☆';
    }
    return html;
}

function resizeCanvas() {
    const container = document.getElementById('game-screen');
    const header = container.querySelector('.game-header');
    const controls = container.querySelector('.game-controls');
    
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight - (header?.offsetHeight || 60) - (controls?.offsetHeight || 70);
    
    if (gameState.currentLevel && document.getElementById('game-screen').classList.contains('active')) {
        render();
    }
}

function initLevel(levelNum) {
    const level = levels[levelNum - 1];
    if (!level) return;
    
    gameState.lines = [];
    gameState.currentLine = [];
    gameState.inkUsed = 0;
    gameState.maxInk = level.maxInk;
    gameState.physicsRunning = false;
    
    // Initialize fish
    fish = {
        x: level.fish.x * canvas.width,
        y: level.fish.y * canvas.height,
        vx: 0,
        vy: 0,
        radius: Math.min(canvas.width, canvas.height) * 0.04,
        active: false
    };
    
    // Initialize cat
    cat = {
        x: level.cat.x * canvas.width,
        y: level.cat.y * canvas.height,
        width: Math.min(canvas.width, canvas.height) * 0.12,
        height: Math.min(canvas.width, canvas.height) * 0.1
    };
    
    // Initialize obstacles
    obstacles = level.obstacles.map(o => ({
        x: o.x * canvas.width,
        y: o.y * canvas.height,
        width: o.w * canvas.width,
        height: o.h * canvas.height,
        type: o.type
    }));
    
    // Initialize moving platforms
    movingPlatforms = level.movingPlatforms.map(p => ({
        x: p.x * canvas.width,
        y: p.y * canvas.height,
        width: p.w * canvas.width,
        height: p.h * canvas.height,
        minX: p.minX * canvas.width,
        maxX: p.maxX * canvas.width,
        speed: p.speed * canvas.width,
        direction: 1
    }));
    
    catState.state = 'hungry';
    catState.frameCount = 0;
    
    document.getElementById('level-number').textContent = `Level ${levelNum}`;
    updateInkDisplay();
    
    render();
}

function resetLevel() {
    stopPhysics();
    initLevel(gameState.currentLevel);
}

function clearLines() {
    gameState.lines = [];
    gameState.inkUsed = 0;
    updateInkDisplay();
    render();
}

function startDrawing(e) {
    if (gameState.physicsRunning) return;
    gameState.isDrawing = true;
    gameState.currentLine = [{ x: e.offsetX, y: e.offsetY }];
}

function draw(e) {
    if (!gameState.isDrawing || gameState.physicsRunning) return;
    
    const lastPoint = gameState.currentLine[gameState.currentLine.length - 1];
    const newPoint = { x: e.offsetX, y: e.offsetY };
    
    const dist = Math.hypot(newPoint.x - lastPoint.x, newPoint.y - lastPoint.y);
    
    // Smoother drawing with smaller threshold and interpolation
    if (dist > 2 && gameState.inkUsed + dist <= gameState.maxInk) {
        // Add interpolated points for smoother lines
        if (dist > 10) {
            const steps = Math.ceil(dist / 5);
            for (let i = 1; i <= steps; i++) {
                const t = i / steps;
                const interpPoint = {
                    x: lastPoint.x + (newPoint.x - lastPoint.x) * t,
                    y: lastPoint.y + (newPoint.y - lastPoint.y) * t
                };
                gameState.currentLine.push(interpPoint);
            }
        } else {
            gameState.currentLine.push(newPoint);
        }
        
        gameState.inkUsed += dist;
        updateInkDisplay();
        render();
    }
}

function stopDrawing() {
    if (gameState.isDrawing && gameState.currentLine.length > 1) {
        gameState.lines.push([...gameState.currentLine]);
    }
    gameState.isDrawing = false;
    gameState.currentLine = [];
    render();
}

function updateInkDisplay() {
    const fill = document.getElementById('ink-fill');
    const remaining = 1 - (gameState.inkUsed / gameState.maxInk);
    fill.style.width = `${remaining * 100}%`;
    
    fill.classList.remove('warning', 'critical');
    if (remaining < 0.2) {
        fill.classList.add('critical');
    } else if (remaining < 0.4) {
        fill.classList.add('warning');
    }
}

function startPhysics() {
    if (gameState.physicsRunning) return;
    gameState.physicsRunning = true;
    fish.active = true;
    fish.vx = 0;
    fish.vy = 0;
    document.getElementById('start-physics-btn').disabled = true;
    document.getElementById('clear-lines-btn').disabled = true;
    gameLoop();
}

function stopPhysics() {
    gameState.physicsRunning = false;
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    document.getElementById('start-physics-btn').disabled = false;
    document.getElementById('clear-lines-btn').disabled = false;
}

function gameLoop() {
    if (!gameState.physicsRunning) return;
    
    updatePhysics();
    updateCatState();
    render();
    
    // Check win condition
    if (checkCollision(fish, cat)) {
        gameState.physicsRunning = false;
        catState.state = 'eating';
        setTimeout(() => {
            completeLevel();
        }, 800);
        render();
        return;
    }
    
    // Check lose condition (fish fell off screen)
    if (fish.y > canvas.height + fish.radius * 2 || 
        fish.x < -fish.radius * 2 || 
        fish.x > canvas.width + fish.radius * 2) {
        stopPhysics();
        initLevel(gameState.currentLevel);
        return;
    }
    
    animationId = requestAnimationFrame(gameLoop);
}

function updatePhysics() {
    if (!fish.active) return;
    
    // Apply gravity
    fish.vy += GRAVITY;
    
    // Apply velocity
    fish.x += fish.vx;
    fish.y += fish.vy;
    
    // Apply friction
    fish.vx *= FRICTION;
    
    // Update moving platforms
    movingPlatforms.forEach(p => {
        p.x += p.speed * p.direction;
        if (p.x <= p.minX || p.x + p.width >= p.maxX + p.width) {
            p.direction *= -1;
        }
    });
    
    // Collision with obstacles
    obstacles.forEach(obs => {
        resolveCollision(fish, obs);
    });
    
    // Collision with moving platforms
    movingPlatforms.forEach(plat => {
        if (resolveCollision(fish, plat)) {
            // Add platform velocity to fish when on top
            fish.x += plat.speed * plat.direction;
        }
    });
    
    // Collision with drawn lines
    gameState.lines.forEach(line => {
        for (let i = 0; i < line.length - 1; i++) {
            resolveLineCollision(fish, line[i], line[i + 1]);
        }
    });
    
    // Walls
    if (fish.x - fish.radius < 0) {
        fish.x = fish.radius;
        fish.vx *= -BOUNCE;
    }
    if (fish.x + fish.radius > canvas.width) {
        fish.x = canvas.width - fish.radius;
        fish.vx *= -BOUNCE;
    }
}

function resolveCollision(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
    
    const distX = circle.x - closestX;
    const distY = circle.y - closestY;
    const dist = Math.sqrt(distX * distX + distY * distY);
    
    if (dist < circle.radius) {
        const overlap = circle.radius - dist;
        const nx = distX / dist || 0;
        const ny = distY / dist || -1;
        
        circle.x += nx * overlap;
        circle.y += ny * overlap;
        
        // Reflect velocity
        const dot = circle.vx * nx + circle.vy * ny;
        circle.vx -= 2 * dot * nx * BOUNCE;
        circle.vy -= 2 * dot * ny * BOUNCE;
        
        return true;
    }
    return false;
}

function resolveLineCollision(circle, p1, p2) {
    const lineVec = { x: p2.x - p1.x, y: p2.y - p1.y };
    const lineLen = Math.sqrt(lineVec.x * lineVec.x + lineVec.y * lineVec.y);
    const lineDir = { x: lineVec.x / lineLen, y: lineVec.y / lineLen };
    
    const toCircle = { x: circle.x - p1.x, y: circle.y - p1.y };
    const proj = toCircle.x * lineDir.x + toCircle.y * lineDir.y;
    
    if (proj < 0 || proj > lineLen) return;
    
    const closestX = p1.x + lineDir.x * proj;
    const closestY = p1.y + lineDir.y * proj;
    
    const distX = circle.x - closestX;
    const distY = circle.y - closestY;
    const dist = Math.sqrt(distX * distX + distY * distY);
    
    const lineThickness = 6;
    if (dist < circle.radius + lineThickness / 2) {
        const overlap = circle.radius + lineThickness / 2 - dist;
        const nx = distX / dist || 0;
        const ny = distY / dist || -1;
        
        circle.x += nx * overlap;
        circle.y += ny * overlap;
        
        const dot = circle.vx * nx + circle.vy * ny;
        circle.vx -= 2 * dot * nx * BOUNCE;
        circle.vy -= 2 * dot * ny * BOUNCE;
    }
}

function checkCollision(circle, rect) {
    const closestX = Math.max(rect.x - rect.width / 2, Math.min(circle.x, rect.x + rect.width / 2));
    const closestY = Math.max(rect.y - rect.height / 2, Math.min(circle.y, rect.y + rect.height / 2));
    
    const distX = circle.x - closestX;
    const distY = circle.y - closestY;
    
    return (distX * distX + distY * distY) < (circle.radius * circle.radius);
}

function updateCatState() {
    catState.frameCount++;
    
    if (catState.state === 'eating') return;
    
    // Calculate distance to fish
    const dist = Math.hypot(fish.x - cat.x, fish.y - cat.y);
    const exciteThreshold = canvas.width * 0.3;
    
    if (dist < exciteThreshold) {
        catState.state = 'excited';
    } else {
        catState.state = 'hungry';
    }
    
    // Cat eyes follow fish
    catState.eyeDirection = {
        x: Math.sign(fish.x - cat.x),
        y: Math.sign(fish.y - cat.y) * 0.5
    };
}

function drawSmoothLine(context, points, color) {
    if (points.length < 2) return;
    
    context.strokeStyle = color;
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    
    // Use quadratic curves for smoother lines
    for (let i = 1; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        context.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
    }
    
    // Draw last segment
    if (points.length > 1) {
        const last = points[points.length - 1];
        const secondLast = points[points.length - 2];
        context.quadraticCurveTo(secondLast.x, secondLast.y, last.x, last.y);
    }
    
    context.stroke();
}

function render() {
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#B0E0E6');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw ground
    ctx.fillStyle = '#8FBC8F';
    ctx.fillRect(0, canvas.height * 0.9, canvas.width, canvas.height * 0.1);
    
    // Draw grass details
    ctx.fillStyle = '#228B22';
    for (let i = 0; i < canvas.width; i += 15) {
        const h = 5 + Math.random() * 10;
        ctx.fillRect(i, canvas.height * 0.9 - h + 5, 3, h);
    }
    
    // Draw obstacles
    obstacles.forEach(obs => {
        ctx.fillStyle = '#DEB887';
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeStyle = '#8B7355';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
    });
    
    // Draw moving platforms
    movingPlatforms.forEach(plat => {
        ctx.fillStyle = '#CD853F';
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 2;
        ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
        
        // Platform arrows
        ctx.fillStyle = '#FFF';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('↔', plat.x + plat.width / 2, plat.y + plat.height / 2 + 4);
    });
    
    // Draw lines with smooth curves
    ctx.strokeStyle = '#4A90D9';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(74, 144, 217, 0.5)';
    ctx.shadowBlur = 4;
    
    gameState.lines.forEach(line => {
        if (line.length < 2) return;
        drawSmoothLine(ctx, line, '#4A90D9');
    });
    
    // Reset shadow for current line
    ctx.shadowBlur = 0;
    
    // Draw current line being drawn
    if (gameState.currentLine.length > 1) {
        ctx.strokeStyle = '#7AB8F5';
        ctx.shadowColor = 'rgba(122, 184, 245, 0.5)';
        ctx.shadowBlur = 6;
        drawSmoothLine(ctx, gameState.currentLine, '#7AB8F5');
        ctx.shadowBlur = 0;
    }
    
    // Draw cat
    drawCat();
    
    // Draw fish
    drawFish();
}

function drawCat() {
    const x = cat.x;
    const y = cat.y;
    const w = cat.width;
    const h = cat.height;
    
    ctx.save();
    ctx.translate(x, y);
    
    // Animation based on state
    let bodyOffset = 0;
    let tailAngle = 0;
    
    if (catState.state === 'hungry') {
        bodyOffset = Math.sin(catState.frameCount * 0.05) * 2;
        tailAngle = Math.sin(catState.frameCount * 0.08) * 0.2;
    } else if (catState.state === 'excited') {
        bodyOffset = Math.sin(catState.frameCount * 0.15) * 5;
        tailAngle = Math.sin(catState.frameCount * 0.2) * 0.5;
    } else if (catState.state === 'eating') {
        bodyOffset = Math.sin(catState.frameCount * 0.3) * 3;
    }
    
    // Tail
    ctx.save();
    ctx.translate(-w * 0.3, h * 0.1);
    ctx.rotate(tailAngle - 0.3);
    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.08, h * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    // Body
    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.ellipse(0, bodyOffset, w * 0.4, h * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Head
    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.ellipse(w * 0.2, -h * 0.2 + bodyOffset, w * 0.3, h * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Ears
    ctx.beginPath();
    ctx.moveTo(w * 0.05, -h * 0.45 + bodyOffset);
    ctx.lineTo(w * 0.15, -h * 0.25 + bodyOffset);
    ctx.lineTo(w * 0.25, -h * 0.4 + bodyOffset);
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(w * 0.25, -h * 0.45 + bodyOffset);
    ctx.lineTo(w * 0.35, -h * 0.25 + bodyOffset);
    ctx.lineTo(w * 0.45, -h * 0.4 + bodyOffset);
    ctx.fill();
    
    // Inner ears
    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.moveTo(w * 0.1, -h * 0.4 + bodyOffset);
    ctx.lineTo(w * 0.15, -h * 0.28 + bodyOffset);
    ctx.lineTo(w * 0.2, -h * 0.38 + bodyOffset);
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(w * 0.3, -h * 0.4 + bodyOffset);
    ctx.lineTo(w * 0.35, -h * 0.28 + bodyOffset);
    ctx.lineTo(w * 0.4, -h * 0.38 + bodyOffset);
    ctx.fill();
    
    // Eyes
    const eyeSize = w * 0.1;
    const eyeY = -h * 0.22 + bodyOffset;
    const eyeOffsetX = catState.eyeDirection.x * 2;
    const eyeOffsetY = catState.eyeDirection.y * 2;
    
    // Eye whites
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.ellipse(w * 0.1, eyeY, eyeSize, eyeSize * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.3, eyeY, eyeSize, eyeSize * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Pupils
    ctx.fillStyle = '#333';
    const pupilSize = catState.state === 'excited' ? eyeSize * 0.8 : eyeSize * 0.5;
    ctx.beginPath();
    ctx.ellipse(w * 0.1 + eyeOffsetX, eyeY + eyeOffsetY, pupilSize, pupilSize * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.3 + eyeOffsetX, eyeY + eyeOffsetY, pupilSize, pupilSize * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye shine
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(w * 0.08, eyeY - eyeSize * 0.3, eyeSize * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.28, eyeY - eyeSize * 0.3, eyeSize * 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Nose
    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.moveTo(w * 0.2, -h * 0.08 + bodyOffset);
    ctx.lineTo(w * 0.17, -h * 0.02 + bodyOffset);
    ctx.lineTo(w * 0.23, -h * 0.02 + bodyOffset);
    ctx.fill();
    
    // Mouth
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    if (catState.state === 'eating') {
        // Open mouth
        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.ellipse(w * 0.2, h * 0.02 + bodyOffset, w * 0.08, h * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
    } else if (catState.state === 'excited') {
        // Happy mouth
        ctx.beginPath();
        ctx.arc(w * 0.2, -h * 0.02 + bodyOffset, w * 0.06, 0.1, Math.PI - 0.1);
        ctx.stroke();
    } else {
        // Neutral mouth
        ctx.beginPath();
        ctx.moveTo(w * 0.14, h * 0.02 + bodyOffset);
        ctx.quadraticCurveTo(w * 0.17, h * 0.05 + bodyOffset, w * 0.2, h * 0.02 + bodyOffset);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w * 0.2, h * 0.02 + bodyOffset);
        ctx.quadraticCurveTo(w * 0.23, h * 0.05 + bodyOffset, w * 0.26, h * 0.02 + bodyOffset);
        ctx.stroke();
    }
    
    // Whiskers
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    
    // Left whiskers
    ctx.beginPath();
    ctx.moveTo(w * 0.05, -h * 0.05 + bodyOffset);
    ctx.lineTo(-w * 0.15, -h * 0.1 + bodyOffset);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.05, 0 + bodyOffset);
    ctx.lineTo(-w * 0.15, 0 + bodyOffset);
    ctx.stroke();
    
    // Right whiskers
    ctx.beginPath();
    ctx.moveTo(w * 0.35, -h * 0.05 + bodyOffset);
    ctx.lineTo(w * 0.55, -h * 0.1 + bodyOffset);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.35, 0 + bodyOffset);
    ctx.lineTo(w * 0.55, 0 + bodyOffset);
    ctx.stroke();
    
    ctx.restore();
}

function drawFish() {
    const x = fish.x;
    const y = fish.y;
    const r = fish.radius;
    
    ctx.save();
    ctx.translate(x, y);
    
    // Rotation based on velocity
    if (fish.active) {
        const angle = Math.atan2(fish.vy, fish.vx);
        ctx.rotate(angle);
    }
    
    // Fish body
    ctx.fillStyle = '#4FC3F7';
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Fish tail
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, 0);
    ctx.lineTo(-r * 1.4, -r * 0.5);
    ctx.lineTo(-r * 1.4, r * 0.5);
    ctx.closePath();
    ctx.fill();
    
    // Fish fin
    ctx.fillStyle = '#29B6F6';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.3);
    ctx.lineTo(-r * 0.2, -r * 0.7);
    ctx.lineTo(r * 0.2, -r * 0.3);
    ctx.closePath();
    ctx.fill();
    
    // Fish eye
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(r * 0.4, -r * 0.1, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(r * 0.45, -r * 0.1, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    // Scales pattern
    ctx.strokeStyle = '#29B6F6';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-r * 0.2 + i * r * 0.25, 0, r * 0.15, Math.PI * 0.3, Math.PI * 0.7);
        ctx.stroke();
    }
    
    ctx.restore();
}

function completeLevel() {
    // Calculate stars based on ink efficiency
    const level = levels[gameState.currentLevel - 1];
    const inkUsed = gameState.inkUsed;
    let stars = 1;
    
    if (inkUsed <= level.stars.three) {
        stars = 3;
    } else if (inkUsed <= level.stars.two) {
        stars = 2;
    }
    
    // Update progress
    const prevStars = gameState.levelStars[gameState.currentLevel] || 0;
    if (stars > prevStars) {
        gameState.levelStars[gameState.currentLevel] = stars;
    }
    
    if (gameState.currentLevel >= gameState.unlockedLevel && gameState.currentLevel < TOTAL_LEVELS) {
        gameState.unlockedLevel = gameState.currentLevel + 1;
    }
    
    saveProgress();
    
    // Show complete screen
    showCompleteScreen(stars);
}

function showCompleteScreen(stars) {
    const messages = [
        "The cat enjoyed that fish!",
        "Purrfect delivery!",
        "The cat is so happy!"
    ];
    
    document.getElementById('complete-message').textContent = messages[stars - 1];
    
    const starsDisplay = document.querySelectorAll('#stars-display .star');
    starsDisplay.forEach((star, i) => {
        star.classList.remove('earned');
        if (i < stars) {
            setTimeout(() => star.classList.add('earned'), i * 200);
        }
    });
    
    // Hide next button on last level
    const nextBtn = document.getElementById('next-level-btn');
    nextBtn.style.display = gameState.currentLevel >= TOTAL_LEVELS ? 'none' : 'inline-block';
    
    showScreen('complete-screen');
}
