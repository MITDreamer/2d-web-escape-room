const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const dialogue = document.getElementById('dialogue-box');
const player = {x: 450, y: 250, width: 32, height: 32, speed: 3};
const keys = {};
const blockedKeys = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']
const walls = [{x: 0, y: 0, width: 960, height: 32}, {x: 0, y: 508, width: 960, height: 32}, {x: 0, y: 0, width: 32, height: 540}, {x: 928, y: 0, width: 32, height: 540}]
let lightsOn = false;
function draw() {ctx.clearRect(0, 0, canvas.width, canvas.height);
   ctx.fillStyle = '#dab655';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.fillStyle = '#4a4a5e'
    for (const wall of walls) {
    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
}if (!lightsOn) {const centerX = player.x + player.width / 2; const centerY = player.y + player.height / 2; const darkness = ctx.createRadialGradient(centerX, centerY, 25, centerX, centerY, 110); 
    darkness.addColorStop(0, 'rgba(0, 0, 0, 0)'); 
    darkness.addColorStop(1, 'rgba(0, 0, 0, 0.98)'); 
    ctx.fillStyle = darkness; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);}}
    window.addEventListener('keydown', (e) => {keys[e.key.toLowerCase()] = true; if (blockedKeys.includes(e.key.toLowerCase())) {e.preventDefault();}});
window.addEventListener('keyup', (e) => {keys[e.key.toLowerCase()] = false;});
function isColliding(a, b) {return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y}
function update() {let dx = 0; let dy = 0; if (keys['w']|| keys['arrowup']){dy -= player.speed;} 
if (keys['s']||keys[ 'arrowdown']) {dy += player.speed;} 
if (keys['a']||keys[ 'arrowleft']) {dx -= player.speed;} 
if(keys['d']|| keys['arrowright']) {dx += player.speed;};
player.x += dx;
for (const wall of walls) {
    if (isColliding(player, wall)) {
        player.x -= dx;
        }
}
player.y += dy;
for (const wall of walls) {
    if (isColliding(player, wall)) {
        player.y-= dy;
    }
}
}
function gameLoop() {update(); draw(); requestAnimationFrame(gameLoop);}
gameLoop();