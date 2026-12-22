const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const dialogue = document.getElementById('dialogue-box');
const player = {x: 450, y: 250, width: 32, height: 32, speed: 4};
const keys = {};
const blockedKeys = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']
const walls = [{x: 0, y: 0, width: 960, height: 32}, {x: 0, y: 508, width: 960, height: 32}, {x: 0, y: 0, width: 32, height: 540}, {x: 928, y: 0, width: 32, height: 540}]
function draw() {ctx.clearRect(0, 0, canvas.width, canvas.height);
   ctx.fillRect(player.x, player.y, player.width, player.height);
    for (const wall of walls) {
    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
}}
    window.addEventListener('keydown', (e) => {keys[e.key.toLowerCase()] = true; if (blockedKeys.includes(e.key.toLowerCase())) {e.preventDefault();}});
window.addEventListener('keyup', (e) => {keys[e.key.toLowerCase()] = false;});
function update() {if (keys['w']|| keys['arrowup']){player.y -= player.speed;} if (keys['s']||keys[ 'arrowdown']) {player.y += player.speed;} if (keys['a']||keys[ 'arrowleft']) {player.x -= player.speed;} if(keys['d']|| keys['arrowright']) {player.x += player.speed;}};
function gameLoop() {update(); draw(); requestAnimationFrame(gameLoop);}
gameLoop();