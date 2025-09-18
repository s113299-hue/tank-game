
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 40;
const MAP_WIDTH = canvas.width / TILE_SIZE;
const MAP_HEIGHT = canvas.height / TILE_SIZE;

const TILE = {
    EMPTY: 0,
    BRICK: 1,
    STEEL: 2
};

const level = [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0],
    [0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 1, 0],
    [0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0],
    [0, 1, 0, 1, 0, 2, 2, 0, 2, 2, 0, 1, 0, 1, 0],
    [0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0],
    [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0],
    [2, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 2],
    [0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 0],
    [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0],
    [0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 1, 0],
    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

class Tank {
    constructor(x, y, color, direction = 'up') {
        this.x = x;
        this.y = y;
        this.width = TILE_SIZE;
        this.height = TILE_SIZE;
        this.color = color;
        this.speed = 2;
        this.direction = direction;
        this.isMoving = false;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Draw turret based on direction
        ctx.fillStyle = 'grey';
        switch (this.direction) {
            case 'up':
                ctx.fillRect(this.x + TILE_SIZE / 2 - 5, this.y, 10, TILE_SIZE / 2);
                break;
            case 'down':
                ctx.fillRect(this.x + TILE_SIZE / 2 - 5, this.y + TILE_SIZE / 2, 10, TILE_SIZE / 2);
                break;
            case 'left':
                ctx.fillRect(this.x, this.y + TILE_SIZE / 2 - 5, TILE_SIZE / 2, 10);
                break;
            case 'right':
                ctx.fillRect(this.x + TILE_SIZE / 2, this.y + TILE_SIZE / 2 - 5, TILE_SIZE / 2, 10);
                break;
        }
    }
    
    move() {
        if (!this.isMoving) return;

        let newX = this.x;
        let newY = this.y;

        switch (this.direction) {
            case 'up': newY -= this.speed; break;
            case 'down': newY += this.speed; break;
            case 'left': newX -= this.speed; break;
            case 'right': newX += this.speed; break;
        }

        if (!checkCollision(newX, newY, this.width, this.height)) {
            this.x = newX;
            this.y = newY;
        }
    }
}

class Bullet {
    constructor(x, y, direction) {
        this.x = x;
        this.y = y;
        this.direction = direction;
        this.speed = 5;
        this.width = 8;
        this.height = 8;
        this.active = true;
    }

    update() {
        switch (this.direction) {
            case 'up': this.y -= this.speed; break;
            case 'down': this.y += this.speed; break;
            case 'left': this.x -= this.speed; break;
            case 'right': this.x += this.speed; break;
        }

        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
            this.active = false;
        }
        
        this.checkHit();
    }
    
    checkHit() {
        const gridX = Math.floor(this.x / TILE_SIZE);
        const gridY = Math.floor(this.y / TILE_SIZE);

        if (gridX >= 0 && gridX < MAP_WIDTH && gridY >= 0 && gridY < MAP_HEIGHT) {
            if (level[gridY][gridX] === TILE.BRICK) {
                level[gridY][gridX] = TILE.EMPTY;
                this.active = false;
            } else if (level[gridY][gridX] === TILE.STEEL) {
                this.active = false;
            }
        }
        
        // Check hit with enemies
        enemies.forEach(enemy => {
            if (this.x < enemy.x + enemy.width &&
                this.x + this.width > enemy.x &&
                this.y < enemy.y + enemy.height &&
                this.y + this.height > enemy.y) {
                enemy.isAlive = false;
                this.active = false;
            }
        });
    }

    draw() {
        ctx.fillStyle = 'yellow';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}


const player = new Tank(7 * TILE_SIZE, 13 * TILE_SIZE, 'green');
const enemies = [
    new Tank(1 * TILE_SIZE, 1 * TILE_SIZE, 'red', 'down'),
    new Tank(7 * TILE_SIZE, 1 * TILE_SIZE, 'red', 'down'),
    new Tank(13 * TILE_SIZE, 1 * TILE_SIZE, 'red', 'down')
];
enemies.forEach(e => e.isAlive = true);

const bullets = [];

const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    Space: false
};

window.addEventListener('keydown', (e) => {
    if (e.code in keys) keys[e.code] = true;
    
    if (e.code === 'Space') {
        fireBullet();
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code in keys) keys[e.code] = false;
});

function handleInput() {
    player.isMoving = false;
    if (keys.ArrowUp) {
        player.direction = 'up';
        player.isMoving = true;
    } else if (keys.ArrowDown) {
        player.direction = 'down';
        player.isMoving = true;
    } else if (keys.ArrowLeft) {
        player.direction = 'left';
        player.isMoving = true;
    } else if (keys.ArrowRight) {
        player.direction = 'right';
        player.isMoving = true;
    }
}

function fireBullet() {
    const bulletX = player.x + TILE_SIZE / 2 - 4;
    const bulletY = player.y + TILE_SIZE / 2 - 4;
    bullets.push(new Bullet(bulletX, bulletY, player.direction));
}

function drawMap() {
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            const tile = level[y][x];
            if (tile === TILE.BRICK) {
                ctx.fillStyle = '#8B4513'; // Brown
                ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            } else if (tile === TILE.STEEL) {
                ctx.fillStyle = '#A9A9A9'; // DarkGray
                ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                 ctx.strokeStyle = '#C0C0C0';
                ctx.lineWidth = 2;
                ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            }
        }
    }
}

function checkCollision(x, y, width, height) {
    const gridX1 = Math.floor(x / TILE_SIZE);
    const gridY1 = Math.floor(y / TILE_SIZE);
    const gridX2 = Math.floor((x + width -1) / TILE_SIZE);
    const gridY2 = Math.floor((y + height-1) / TILE_SIZE);

    if (x < 0 || x + width > canvas.width || y < 0 || y + height > canvas.height) {
        return true;
    }

    const tilesToCheck = [
        level[gridY1]?.[gridX1],
        level[gridY1]?.[gridX2],
        level[gridY2]?.[gridX1],
        level[gridY2]?.[gridX2]
    ];

    for (const tile of tilesToCheck) {
        if (tile === TILE.BRICK || tile === TILE.STEEL) {
            return true;
        }
    }

    return false;
}

function update() {
    handleInput();
    player.move();
    
    bullets.forEach(bullet => bullet.update());
    
    enemies.forEach(enemy => {
        if(enemy.isAlive) {
            // Simple AI: move randomly
            if (Math.random() < 0.02) {
                const directions = ['up', 'down', 'left', 'right'];
                enemy.direction = directions[Math.floor(Math.random() * 4)];
                enemy.isMoving = true;
            }
             if (Math.random() < 0.01) { // Randomly stop
                enemy.isMoving = false;
            }
            enemy.move();
        }
    });

}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMap();
    player.draw();
    
    bullets.forEach(bullet => bullet.draw());
    
    enemies.forEach(enemy => {
        if(enemy.isAlive) enemy.draw();
    });
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
