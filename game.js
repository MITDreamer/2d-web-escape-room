const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const dialogue = document.getElementById('dialogue-box');
const player = {x: 450, y: 250, width: 32, height: 32, speed: 4};

function draw() {ctx.clearRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#4ade80';
ctx.fillRect(player.x, player.y, player.width, player.height);}
draw()