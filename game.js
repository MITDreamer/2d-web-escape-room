const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const dialogue = document.getElementById('dialogue-box');
const inventoryBar = document.getElementById('inventory-bar')
const puzzleModal = document.getElementById('puzzle-modal')
const puzzlePrompt = document.getElementById('puzzle-prompt')
const puzzleInput = document.getElementById('puzzle-input')
const puzzleSubmit = document.getElementById('puzzle-submit')
const puzzleClose = document.getElementById('puzzle-close')
const memoryModal = document.getElementById('memory-modal')
const memoryClose = document.getElementById('memory-close')
const memoryStatus = document.getElementById('memory-status')
const memoryButtons = document.querySelectorAll('.mem-btn')
const borderWalls = [{color: '#292931', x: 0, y: 0, width: 960, height: 32}, {color: '#2c2c36', x: 0, y: 508, width: 960, height: 32}, {color: '#2c2c36', x: 0, y: 0, width: 32, height: 540}, {color: '#2c2c36', x: 928, y: 0, width: 32, height: 540}];
let patternTimers = [];
function stopMemoryTimers() {
    patternTimers.forEach((id) => clearTimeout(id));
    patternTimers = [];
    showingPattern = false;
    memoryButtons.forEach((btn) => btn.classList.remove('active'));
    
}
let memorySolved = false;
let clockZoomed = false;
let minuteAngle = Math.PI / 2;
let draggingMinuteHand = false;
let inventory = [];
let keyUnlocked = false;
let codeUnlocked = false;
let currentLevel = 1;
let pattern = [];
let steps = 0;
let showingPattern = false;
let patternLength = 3;
const player = {x: 450, y: 470, width: 32, height: 32, speed: 3};
const keys = {};
const blockedKeys = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']
let lightsOn = false;
let usedLights = false;
const audioCtx = new(window.AudioContext || window.webkitAudioContext)();
const mouseSound = new Audio("squeak.mp3")
const unlockDoor = new Audio("unlock.mp3")
 inventoryBar.textContent = 'Inventory:'
function playSwitchClick() {
    if (audioCtx.state === 'suspended')
        audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(900, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.04);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.04);
}
    let humOsc = null;
    function toggleLightHum(turnOn) {
        if(turnOn && !humOsc) {
            humOsc = audioCtx.createOscillator();
            const humGain = audioCtx.createGain();
            humOsc.type = 'sawtooth';
            humOsc.frequency.setValueAtTime(65, audioCtx.currentTime);
            humGain.gain.setValueAtTime(0.03, audioCtx.currentTime);
            humOsc.connect(humGain);
            humGain.connect(audioCtx.destination);
            humOsc.start();
        } else if (!turnOn && humOsc) {
            humOsc.stop();
            humOsc = null;
        }
    }
    function playButtonBeep() {
         if (audioCtx.state === 'suspended')
        audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.04);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.03);
    }
const levels = [{
    passcode: '1477',
    walls:[...borderWalls, {color: '#78350f', x: 150, y: 175, width: 120, height: 70}],
objects: [
    { id: 'note', x: 230, y: 220, width: 24, height: 18, color: '#fef08a', text:"Sort least to greatest: 7 1 4 7"},
    { id: 'mousehole', x: 565, y: 497, width: 18, height: 36, color: '#09090b',},
    { id: 'door', x: 455, y: 30, width: 80, height: 32, color: '#9ba0a0'},
    { id: 'keypad', x: 542, y: 34, width: 14, height: 20, color: '#1e293b'},
    { id: 'lightswitch', x: 225, y: 510, width: 14, height: 20, color: '#bebdbd'},
    { id: 'cheese', x: 160, y: 190, width: 18, height: 14, color: '#facc15'}
]},
 {passcode: '2222',
    walls:[...borderWalls, {color: '#78350f', x: 650, y: 72, width: 120, height: 70}],
    objects: [
        { id: 'memorybox', x: 750, y: 505, width: 32, height: 22, color: '#334155'},
        { id: 'lightswitch', x: 225, y: 510, width: 14, height: 20, color: '#bebdbd'},
        { id: 'room2note', x: 700, y: 115, width: 24, height: 18, color: '#fef08a', text:"Turn off the lights, and search."},
        { id: 'door', x: 455, y: 30, width: 80, height: 32, color: '#9ba0a0'},     
]},
      {passcode: '1230',
    walls:[...borderWalls,{color: '#78350f', x: 300, y: 190, width: 120, height: 70}],
    objects: [
      { id: 'lightswitch', x: 225, y: 510, width: 14, height: 20, color: '#bebdbd'},
      { id: 'wallclock', x: 920, y: 400, width: 25, height: 25, color: '#804fce', text: 'The clock shows 12:30.'},
      { id: 'door', x: 455, y: 30, width: 80, height: 32, color: '#9ba0a0'},
      { id: 'note', x: 330, y: 235, width: 24, height: 18, color: '#fef08a', text:"Same as Room 2."},
      { id: 'room3note', x: 875, y: 60, width: 18, height: 12, color: '#5a4f15', text:"If 12:30 is halfway, what is one-fourth? Hint: 12:?? "},




    ]

}];
let walls = levels[currentLevel - 1].walls;
let objects = levels[currentLevel - 1].objects;
function draw() {ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const wall of walls) {
    ctx.fillStyle = wall.color;
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    }
   
    for (const obj of objects) {
  if(obj.id === 'door') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(obj.x - 4, obj.y - 2, obj.width + 8, obj.height + 4);
    ctx.fillStyle = obj.color;
    ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
    ctx.fillStyle = '#475569';
    ctx.fillRect(obj.x + 6, obj.y + 6, obj.width - 12, obj.height - 12);
  } else if (obj.id === 'cheese') {
        ctx.fillStyle = obj.color;
ctx.beginPath();
ctx.moveTo(obj.x, obj.y + obj.height);
ctx.lineTo(obj.x + obj.width / 2, obj.y);
ctx.lineTo(obj.x + obj.width, obj.y + obj.height);
ctx.closePath();
ctx.fill();
ctx.fillStyle = '#ca8a04';
ctx.beginPath();
ctx.moveTo(obj.x + obj.width / 2, obj.y);
ctx.lineTo(obj.x + obj.width, obj.y + obj.height);
ctx.lineTo(obj.x + obj.width + 4, obj.y + obj.height - 3);
ctx.lineTo(obj.x + obj.width / 2 + 4, obj.y - 2);
ctx.closePath();
ctx.fill();
    } else if (obj.id === 'mousehole') {
        const radius = Math.min(obj.width, obj.height) / 2;
        const cx = obj.x + obj.width / 2;
        const cy = obj.y + obj.height / 2;
        ctx.fillStyle = obj.color;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
    } else if (obj.id === 'room3note' && lightsOn) {
        continue;
    } else if (obj.id === 'room2note' || (obj.id === 'note') || (obj.id === 'room3note')) {
        ctx.fillStyle = obj.color;
        ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(obj.x + 4, obj.y + 5);
        ctx.lineTo(obj.x + obj.width - 4, obj.y + 5);
        ctx.moveTo(obj.x + 4, obj.y + 9);
        ctx.lineTo(obj.x + obj.width - 4, obj.y + 9);
        ctx.moveTo(obj.x + 4, obj.y + 13);
        ctx.lineTo(obj.x + obj.width - 8, obj.y + 13);
        ctx.stroke();

    } else if (obj.id === 'keypad') {
        ctx.fillStyle = obj.color;
        ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        const isKeypadGreen = keyUnlocked && codeUnlocked;
        ctx.fillStyle = isKeypadGreen ? '#22c55e' : '#ef4444';
        ctx.fillRect(obj.x + 3, obj.y + 3, obj.width - 6, 5);
  } else if (obj.id === 'memorybox') {
        ctx.fillStyle = obj.color; 
        ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        ctx.fillStyle = '#3b82f6'
        ctx.fillRect(obj.x + 4, obj.y + 4, obj.width - 8, obj.height - 8)
  } else if (obj.id === 'wallclock') {
    const cx = obj.x + obj.width / 2
    const cy = obj.y + obj.height / 2
    const radius = obj.width / 2
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.fillStyle = obj.color
    ctx.fill()
    ctx.strokeStyle = '#1e1b4b'
    ctx.lineWidth = 3;
    ctx.stroke()

    

  } else {
        ctx.fillStyle = obj.color;
        ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
    
}
    }
    if (currentLevel === 2 && !lightsOn) {
    ctx.font = 'bold 32px sans-serif'
    ctx.fillStyle = '#d946ef'
    ctx.fillText("Four 2's", 45, 110)
   } 
   ctx.fillStyle = '#d8b862';
    ctx.beginPath();
    ctx.arc(player.x + 16, player.y + 16, 16, 0, Math.PI * 2);
    ctx.fill()
    let lookX = 0; let lookY = 0;
    if(keys['a'] || keys['arrowleft'])
        lookX -= 3;
    if(keys['d'] || keys['arrowright'])
        lookX += 3;
    if(keys['w'] || keys['arrowup'])
        lookY -= 3;
    if(keys['s'] || keys['arrowdown'])
        lookY += 3;
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.rect(player.x + 10 + lookX, player.y + 9 + lookY, 3, 9);
    ctx.rect(player.x + 20 + lookX, player.y + 9 + lookY, 3, 9);
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(player.x + 12 + lookX, player.y + 24 + lookY)
    ctx.lineTo(player.x + 21 + lookX, player.y + 23.5 + lookY)
      ctx.stroke();
    if (currentLevel === 3 && !lightsOn === true) {
        ctx.font = "bold 10px sans-serif"
        ctx.fillStyle = '#8f55b6'



    }
    

    if (clockZoomed) {
    ctx.fillStyle = ('rgba(0, 0, 0, 0.75)')
    ctx.fillRect(0, 0, canvas.width, canvas.height)
   const cx = canvas.width / 2
   const cy = canvas.height / 2
   const radius = 115
   const handX = (cx + Math.cos(minuteAngle) * radius * 0.75)
   const handY = (cy + Math.sin(minuteAngle) * radius * 0.75)

    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.fillStyle = '#c2d1c3'
    ctx.fill()
    ctx.strokeStyle = '#101010'
    ctx.lineWidth = 2;
    ctx.beginPath()
    ctx.moveTo(cx, cy - radius + 12)
    ctx.lineTo(cx, cy - radius + 2)
    ctx.strokeStyle = '#101010'
    ctx.lineWidth = 2;
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx, cy + radius - 12)
    ctx.lineTo(cx, cy + radius - 2)
    ctx.stroke()
    ctx.strokeStyle = '#101010'
    ctx.lineWidth = 2;
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx + radius - 12, cy)
    ctx.lineTo(cx + radius - 2, cy)
    ctx.stroke()
    ctx.strokeStyle = '#101010'
    ctx.lineWidth = 2;
    ctx.beginPath()
    ctx.moveTo(cx - radius + 12, cy)
    ctx.lineTo(cx - radius + 2, cy)
    ctx.stroke()
    ctx.lineWidth = 2;
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx, cy - radius * 0.5)
    ctx.strokeStyle = '#101010'
    ctx.lineWidth = 5.5;
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(handX, handY)
    ctx.strokeStyle = '#101010'
    ctx.lineWidth = 3.5;
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx, cy, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#111111'
    ctx.fill()
}

    
  const playerX = player.x + player.width / 2
  const playerY = player.y + player.height / 2
  if (!lightsOn && !clockZoomed) {
  const darkness = ctx.createRadialGradient(playerX, playerY, 25, playerX, playerY, 125)
    darkness.addColorStop(0, 'rgba(0, 0, 0, 0)'); 
    darkness.addColorStop(1, 'rgba(0, 0, 0, 0.98)'); 
    ctx.fillStyle = darkness; 
    ctx.fillRect(0, 0, canvas.width, canvas.height); }
 const reachBox = getReachBox(); 
for (const obj of objects) {
    if (isColliding(reachBox, obj)) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        let textY;
            if (obj.y < 48) {
                textY = obj.y + obj.height + 16;
            } else {
                textY = obj.y - 8;
            }
           const textX = Math.max(6, Math.min(obj.x, canvas.width + 10));
            if (obj.id !== 'keypad') {
                ctx.fillText('[E]', textX + obj.width * 1/4, textY)
 }
    }
}
}


    window.addEventListener('keydown', (e) => {
        if (!puzzleModal.classList.contains('hidden') || !memoryModal.classList.contains('hidden'))
            {return} 
        keys[e.key.toLowerCase()] = true; if (blockedKeys.includes(e.key.toLowerCase())) {e.preventDefault();} if(e.key.toLowerCase() === 'e') {e.preventDefault(); checkInteraction(); }});
window.addEventListener('keyup', (e) => {keys[e.key.toLowerCase()] = false;});
function isColliding(a, b) {return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y}
function getReachBox() 
{return{ x: player.x - 24, y: player.y - 24, width: player.width + 48, height: player.height + 48}}
function getBounding(e) {
    const rect = canvas.getBoundingClientRect()
   const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    return {mouseX, mouseY};
     
}
canvas.addEventListener('mousedown', (e) => 
  {  if (clockZoomed === false) {
        return;
}
      const boundingResult = getBounding(e)
      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      const radius = 115
      const startX = centerX
      const startY = centerY
      const endX = (centerX + Math.cos(minuteAngle) * radius * 0.75)
      const endY = (centerY + Math.sin(minuteAngle) * radius * 0.75)
      const lineX = endX - startX
      const lineY = endY - startY
      const mouseX = boundingResult.mouseX - startX
      const mouseY = boundingResult.mouseY - startY
      const lineLengthSquared = lineX * lineX + lineY * lineY
      const dotProduct =  mouseX * lineX + mouseY * lineY
      const projection = dotProduct / lineLengthSquared
      const clampedProjection = Math.max(0, Math.min(1, projection))
      const closestX = startX + clampedProjection * lineX
      const closestY = startY + clampedProjection * lineY
      const distanceX = boundingResult.mouseX - closestX
      const distanceY = boundingResult.mouseY - closestY
      const distance = Math.hypot(distanceX, distanceY)
      
     if (distance < 18) {
        draggingMinuteHand = true;
     }


})
canvas.addEventListener('mousemove', (e) =>
{ if (draggingMinuteHand && clockZoomed) {
    const mousePosition = getBounding(e)
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const newAngle = Math.atan2(mousePosition.mouseY - centerY, mousePosition.mouseX - centerX)
    minuteAngle = newAngle
}
})
window.addEventListener('mouseup', () =>
  draggingMinuteHand = false
)
    function checkInteraction() {
    if (clockZoomed) {
        clockZoomed = false;
        return;
    }
    const reachBox = getReachBox()
for(const obj of objects) {
    if (isColliding(reachBox, obj)) {
       if (obj.id === 'lightswitch') {
        lightsOn = !lightsOn;
        usedLights = true;
        if (lightsOn) { playSwitchClick();}
        toggleLightHum(lightsOn);
        dialogue.textContent = lightsOn ? "Lights turned on." : "Lights are off.";
       } else if (obj.id === 'cheese') {
        inventory.push('Cheese')
        inventoryBar.textContent = "Inventory: " + inventory.join(', ')
        objects = objects.filter(item => item.id !== 'cheese')
        dialogue.textContent = "You picked up a block of cheese."
    } else  if (obj.id === 'mousehole') {
            if (inventory.includes('Cheese')) {
                inventory = inventory.filter(item => item !== 'Cheese');
            inventory.push ('Rusty Key');
                inventoryBar.textContent = "Inventory: " + inventory.join(', ')
               mouseSound.play()
                dialogue.textContent = "The mouse got distracted with the cheese, and you took the Rusty Key!"
            } else if (!inventory.includes('Rusty Key') && !keyUnlocked) {
                dialogue.textContent = "You peek inside, and see a hungry mouse guarding a Rusty Key."
             }  else {
                dialogue.textContent = "The mouse is happily eating the block of cheese.";
             } 
            } else if (obj.id === 'door') {
                if (inventory.includes('Rusty Key') && !keyUnlocked) {
                    keyUnlocked = true;
                    inventoryBar.textContent = 'Inventory:'
                    dialogue.textContent = "You used the Rusty Key in the keyhole! Interact with [E] once you found the keypad code.";
                } else if ( keyUnlocked && !codeUnlocked) {
                    puzzlePrompt.textContent = "Enter the passcode: ";
                    puzzleModal.classList.remove('hidden')
                    puzzleInput.focus();
                } else if (keyUnlocked && codeUnlocked) {
                    if (currentLevel < levels.length) {
                        loadLevel(currentLevel + 1);
                        unlockDoor.play()
                        dialogue.textContent = "You unlocked the door, and step into Room " + currentLevel + "";
                     } else {
                        if (!usedLights) {
                   dialogue.innerHTML= "You escaped in the dark!  <strong> Hard Mode: No Lights. </strong>";
                 
                    } else {
                        dialogue.textContent = "You escaped the building! Try again with no lights at all.";
                    }
                     }
                    }  else {
                        dialogue.textContent = "The door is locked. Find the key of the room. "
                        
                    }
   }  else if (obj.id === 'keypad'){
                        
                    } else if(obj.id === 'memorybox'){
                 if (memorySolved === true) {
                    dialogue.textContent = "The memory box is already open."
                 } else {
         patternLength = 3;
         memoryModal.classList.remove('hidden')
        startMemoryGame();
        
    }
} else if (obj.id === 'wallclock') {
         clockZoomed = !clockZoomed;
         dialogue.textContent = "The clock oddly shows exactly 12:30."
              
    } else if (obj.id === 'note' || obj.id === 'room2note')
        dialogue.textContent = obj.text
     else if (obj.id === 'room3note' && !lightsOn) {
    dialogue.textContent = obj.text
}
    }

 } }






function update() {
    if (!puzzleModal.classList.contains('hidden') || !memoryModal.classList.contains('hidden') || clockZoomed) 
        {return} 
    let dx = 0; let dy = 0; if (keys['w']|| keys['arrowup']){dy -= player.speed;} 
if (keys['s']||keys[ 'arrowdown']) {dy += player.speed;} 
if (keys['a']||keys[ 'arrowleft']) {dx -= player.speed;} 
if(keys['d']|| keys['arrowright']) {dx += player.speed;};
 if (dx !== 0 && dy !== 0) {
    dx = dx * Math.SQRT1_2
    dy = dy * Math.SQRT1_2
 }
player.x += dx;
for (const wall of walls) {
    if (isColliding(player, wall)) {
        player.x -= dx;
        }
    }
        for (const obj of objects) {
            if (obj.id === 'door' && !(keyUnlocked && codeUnlocked) && isColliding(player, obj))
                player.x -= dx;
        }

player.y += dy;
for (const wall of walls) {
    if (isColliding(player, wall)) {
        player.y-= dy;
    }
}
    for (const obj of objects) {
            if (obj.id === 'door' && !(keyUnlocked && codeUnlocked) && isColliding(player, obj))
                player.y -= dy;
}
}

puzzleClose.addEventListener('click', () => {
    playButtonBeep()
    puzzleModal.classList.add('hidden');
});
puzzleSubmit.addEventListener('click', () => {
    playButtonBeep();
    if (puzzleInput.value === levels[currentLevel - 1].passcode) {
        codeUnlocked = true;
        puzzleModal.classList.add('hidden');
        if (currentLevel < levels.length) {
            loadLevel(currentLevel + 1)
            unlockDoor.play();
            if (currentLevel === 3) {
                dialogue.textContent = "You unlocked the door and stepped into Room 3."
              }  else{
dialogue.textContent = "You unlocked the door and stepped into Room 2."
             }  
            
        }
    } else {
        puzzleInput.value = '';
       puzzlePrompt.textContent = "ACCESS DENIED. Try Again:"
    }
});
puzzleInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        puzzleSubmit.click();
    }
});
memoryClose.addEventListener('click', () =>{
    memoryModal.classList.add('hidden')
    stopMemoryTimers()
})
memoryButtons.forEach(button => {
    button.addEventListener('click',() => {
         if  (showingPattern) return; 
         playButtonBeep()
         const pressed = Number(button.dataset.index);
    if(pressed === pattern[steps]){
        steps += 1;
     if (steps === pattern.length) {
        if (patternLength >= 5) {
        inventory.push('Rusty Key');
        memorySolved = true;
      inventoryBar.textContent = "Inventory: " + inventory.join(', ');    
      dialogue.textContent = "The memory box opened safe-style, and inside it was a Rusty Key."
        memoryModal.classList.add('hidden')
        }else {
            patternLength += 1;
            memoryStatus.textContent = "Next pattern launching:"
           patternTimers.push(setTimeout(startMemoryGame, 800))
        }
     }
    } else {
    steps = 0;
    memoryStatus.textContent = "Bypass failed, try again."
}

})})
puzzleSubmit.addEventListener('mouseenter', playButtonBeep)
puzzleClose.addEventListener('mouseenter', playButtonBeep)
    function loadLevel(levelNum) {
        currentLevel = levelNum;
        walls = levels[currentLevel - 1 ].walls;
        objects = levels[currentLevel - 1].objects;
        player.x=450;
        player.y = 470;
        keyUnlocked = false;
        codeUnlocked = false;
        memorySolved = false;
        inventory = [];
        inventoryBar.textContent = "";
        puzzleInput.value = "";
    }

   
 
     function startMemoryGame() {
       stopMemoryTimers()
     pattern = [];
    steps = 0;
    for (let i = 0; i < patternLength; i++) {
        pattern.push(Math.floor(Math.random() * 9))
        
    }
        playPattern();
    
     }
    
     function playPattern() {
        showingPattern = true;
        memoryStatus.textContent = "Watch the pattern..."
        for (let i = 0; i < pattern.length; i++) {
            patternTimers.push(setTimeout(() => {memoryButtons[pattern[i]].classList.add('active'); playButtonBeep(); patternTimers.push(setTimeout(() => {memoryButtons[pattern[i]].classList.remove('active')}, 400))
}, (i + 1) * 700))
        }
         patternTimers.push(setTimeout(() => {showingPattern = false; memoryStatus.textContent = "Your turn."}, (pattern.length + 1) * 700))

    }
        
function gameLoop() {update(); draw(); requestAnimationFrame(gameLoop);}
gameLoop();
