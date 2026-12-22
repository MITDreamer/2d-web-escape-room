const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const dialogue = document.getElementById('dialogue-box');
const player = {x: 450, y: 470, width: 32, height: 32, speed: 3};
const keys = {};
const blockedKeys = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']
const walls = [{color: '#4a4a5e', x: 0, y: 0, width: 960, height: 32}, {color: '#4a4a5e', x: 0, y: 508, width: 960, height: 32}, {color: '#4a4a5e', x: 0, y: 0, width: 32, height: 540}, {color: '#4a4a5e', x: 928, y: 0, width: 32, height: 540}, {color: '#78350f', x: 260, y: 220, width: 120, height: 70}];
let lightsOn = false;
const objects = [
    { id: 'note', x: 345, y: 245, width: 24, height: 18, color: '#fef08a', text:" ,gnidnecsa ,edoc ehT 7 7 4 1 si"}
]
function draw() {ctx.clearRect(0, 0, canvas.width, canvas.height);
   ctx.fillStyle = '#dab655';
    ctx.beginPath();
    ctx.arc(player.x + 16, player.y + 16, 16, 0, Math.PI * 2);
    ctx.fill()
    for (const wall of walls) {
    ctx.fillStyle = wall.color;
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    }
   for (const obj of objects) {
    ctx.fillStyle = obj.color;
    ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
   }
    if (!lightsOn) {const centerX = player.x + player.width / 2; const centerY = player.y + player.height / 2; const darkness = ctx.createRadialGradient(centerX, centerY, 25, centerX, centerY, 100); 
    darkness.addColorStop(0, 'rgba(0, 0, 0, 0)'); 
    darkness.addColorStop(1, 'rgba(0, 0, 0, 0.98)'); 
    ctx.fillStyle = darkness; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);}}
    window.addEventListener('keydown', (e) => {keys[e.key.toLowerCase()] = true; if (blockedKeys.includes(e.key.toLowerCase())) {e.preventDefault();} if(e.key.toLowerCase() === 'e') {checkInteraction(); }});
window.addEventListener('keyup', (e) => {keys[e.key.toLowerCase()] = false;});
function isColliding(a, b) {return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y}
function checkInteraction() {const reachBox = {x: player.x - 24, y: player.y - 24, width: player.width + 48, height: player.height + 48} 
for(const obj of objects) {
    if (isColliding(reachBox, obj)) {
        dialogue.textContent = obj.text;
    }
}
}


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