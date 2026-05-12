// ========== O'YIN HOLATI ==========
let cubes = 0;
let clickPower = 1;
let totalClicks = 0;
let totalCubes = 0;
let bestScore = 0;
let bestCPS = 0;
let lastClaimDate = null;
let currentSkin = '🧊';
let playerName = '';


// ========== ENERGIYA TIZIMI ==========
let energy = 500;
let energyLevel = 1;
let maxEnergy = 500;
let baseEnergy = 500;
let energyUpgradeStep = 300;
let nextEnergyCost = 200;
let energyRegenInterval = null;

function upgradeEnergy() {
    if (cubes >= nextEnergyCost) {
        cubes -= nextEnergyCost;
        energyLevel++;
        maxEnergy = baseEnergy + (energyLevel - 1) * energyUpgradeStep;
        energy = maxEnergy;
        nextEnergyCost = Math.floor(200 * Math.pow(1.8, energyLevel - 1));
        
        playUpgradeSound();
        createParticle(window.innerWidth/2, window.innerHeight/2, `⚡ Energiya ${maxEnergy} ga oshdi!`);
        
        updateUI();
        updateEnergyUI();
        saveGame();
    } else {
        createParticle(window.innerWidth/2, window.innerHeight/2, '💰 Yetarli kub yo\'q!');
    }
}

function updateEnergyUI() {
    const energyElem = document.getElementById('energyValue');
    if (energyElem) {
        energyElem.innerText = Math.floor(energy);
        if (energy < maxEnergy * 0.2) {
            energyElem.classList.add('energy-low');
        } else {
            energyElem.classList.remove('energy-low');
        }
    }
    
    const costElem = document.getElementById('nextEnergyCost');
    if (costElem) costElem.innerText = Math.floor(nextEnergyCost).toLocaleString();
    
    const btn = document.getElementById('upgradeEnergyBtn');
    if (btn) {
        if (cubes < nextEnergyCost) btn.classList.add('disabled');
        else btn.classList.remove('disabled');
    }
}

function startEnergyRegen() {
    if (energyRegenInterval) clearInterval(energyRegenInterval);
    
    energyRegenInterval = setInterval(() => {
        if (gameActive && energy < maxEnergy) {
            let regenAmount = 5 + Math.floor(energyLevel / 5);
            energy = Math.min(maxEnergy, energy + regenAmount);
            updateEnergyUI();
            saveGame();
        }
    }, 5000);
}

// Achievementlar
let achievements = {
    firstClick: { name: "👆 Birinchi qadam", desc: "Birinchi marta bosing", goal: 1, current: 0, unlocked: false, reward: 10 },
    clickMaster: { name: "🎯 Klik ustasi", desc: "100 marta bosing", goal: 100, current: 0, unlocked: false, reward: 50 },
    millionaire: { name: "💰 Kub millioner", desc: "1,000,000 kub to'pla", goal: 1000000, current: 0, unlocked: false, reward: 500 },
    upgradeMaster: { name: "🔧 Yangilanish ustasi", desc: "10 ta yangilanish sotib ol", goal: 10, current: 0, unlocked: false, reward: 200 },
    cpsMaster: { name: "⚡ Tezlik ustasi", desc: "50 CPS ga erish", goal: 50, current: 0, unlocked: false, reward: 300 },
    autoClicker: { name: "🤖 Avto-kliker", desc: "Avto-kliker sotib ol", goal: 1, current: 0, unlocked: false, reward: 100 },
    skinCollector: { name: "🎨 Kollektsioner", desc: "2 ta skin och", goal: 2, current: 0, unlocked: false, reward: 150 },
    dailyPlayer: { name: "📅 Doimiy o'yinchi", desc: "3 kunlik bonus olish", goal: 3, current: 0, unlocked: false, reward: 500 },
    hyperMaster: { name: "🚀 Hiper tezlik", desc: "Hiper tezlikni 5-darajagacha oshir", goal: 5, current: 0, unlocked: false, reward: 1000 },
    godOfCubes: { name: "👑 Kublar xudosi", desc: "10,000,000 kub to'pla", goal: 10000000, current: 0, unlocked: false, reward: 5000 }
};

// Upgrade lar
let upgrades = {
    auto: { level: 0, baseCost: 10, power: 0.3, name: "🤖 Avto-Kliker", desc: "Sekundiga avtomatik 0.3 kub" },
    power: { level: 0, baseCost: 30, power: 1, name: "💪 Kuchaytirish", desc: "Bir bosish kuchini +1" },
    crit: { level: 0, baseCost: 150, power: 0.12, name: "⭐ Kritik zarba", desc: "12% kritik imkoniyat (x3)" },
    doubler: { level: 0, baseCost: 300, power: 0.3, name: "🔮 Kub ikki barobar", desc: "Ishlab chiqarishni 1.3x" },
    master: { level: 0, baseCost: 1400, power: 5, name: "👑 Usta klikeri", desc: "Bir bosish kuchiga +5" },
    hyper: { level: 0, baseCost: 7000, power: 0.07, name: "⚡ Hiper tezlik", desc: "Avto-kliker tezligi +7%" }
};

// Skinlar
let skins = [
    { emoji: '🧊', name: 'Muz kub', cost: 0, unlocked: true },
    { emoji: '🔥', name: 'Olov kub', cost: 1200, unlocked: false },
    { emoji: '💎', name: 'Olmos kub', cost: 4999, unlocked: false },
    { emoji: '⭐', name: 'Yulduz kub', cost: 9999, unlocked: false },
    { emoji: '🪐', name: 'Koinot kub', cost: 29999, unlocked: false },
    { emoji: '👑', name: 'Qirollik kub', cost: 99999, unlocked: false },
    { emoji: '💪', name: 'Yengib bo\'lmas', cost: 499999, unlocked: false },
    { emoji: '🦾', name: 'Reyting Humkdori', cost: 4999999, unlocked: false }
];

let autoInterval = null;
let gameActive = true;

// Global reyting (JSONBin.io API)
const API_URL = 'https://api.jsonbin.io/v3/b/67c8f9b1e41b4d34e4a1b1b1';
constAPI_KEY = '$2a$10$YourBinApiKey'; // Siz o'zingiz ro'yxatdan o'tib olishingiz kerak

// ========== OVOZ TIZIMI (TO'G'RILANGAN - HECH QACHON YO'QOLMAYDI) ==========
let audioCtx = null;
let soundQueue = [];
let isPlayingSound = false;

// AudioContext ni faqat bir marta yaratamiz (birinchi bosishda)
function initAudioContext() {
    if (!audioCtx) {
        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch(e) {}
    }
}

// Ovozlarni navbatda chiqarish
function playSound(type) {
    if (!audioCtx) {
        initAudioContext();
        if (!audioCtx) return;
    }
    
    // AudioContext ni davom ettirish (agar to'xtagan bo'lsa)
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    const now = audioCtx.currentTime;
    
    if (type === 'click') {
        // Qisqa "ding" ovozi - tez bosishlar uchun optimallashtirilgan
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = 0.15;
        gainNode.connect(audioCtx.destination);
        
        const oscillator = audioCtx.createOscillator();
        oscillator.connect(gainNode);
        oscillator.frequency.value = 880;
        
        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        oscillator.stop(now + 0.08);
        
    } else if (type === 'upgrade') {
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = 0.2;
        gainNode.connect(audioCtx.destination);
        
        const oscillator = audioCtx.createOscillator();
        oscillator.connect(gainNode);
        oscillator.frequency.value = 440;
        
        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        oscillator.stop(now + 0.2);
        
    } else if (type === 'achievement') {
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = 0.25;
        gainNode.connect(audioCtx.destination);
        
        const oscillator = audioCtx.createOscillator();
        oscillator.connect(gainNode);
        oscillator.frequency.value = 660;
        
        oscillator.start();
        oscillator.frequency.setValueAtTime(880, now + 0.15);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        oscillator.stop(now + 0.35);
    }
}

// Bosish ovozini maxsus - tez bosish uchun (QISQA VA TEZ)
let lastClickSoundTime = 0;
function playClickSoundFast() {
    if (!audioCtx) {
        initAudioContext();
        if (!audioCtx) return;
    }
    
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    // Juda qisqa ovoz - tez bosishlarga mos
    const now = audioCtx.currentTime;
    const gainNode = audioCtx.createGain();
    gainNode.gain.value = 0.12;
    gainNode.connect(audioCtx.destination);
    
    const oscillator = audioCtx.createOscillator();
    oscillator.connect(gainNode);
    oscillator.frequency.value = 880 + Math.random() * 50; // har safar biroz farqli
    
    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.00001, now + 0.05);
    oscillator.stop(now + 0.05);
}

// ========== ACHIEVEMENT TEKSHIRISH ==========
function checkAchievements() {
    for (let key in achievements) {
        const ach = achievements[key];
        if (!ach.unlocked) {
            let completed = false;
            
            if (key === 'firstClick' && totalClicks >= ach.goal) completed = true;
            if (key === 'clickMaster' && totalClicks >= ach.goal) completed = true;
            if (key === 'millionaire' && totalCubes >= ach.goal) completed = true;
            if (key === 'upgradeMaster') {
                let totalUpgrades = 0;
                for (let u in upgrades) totalUpgrades += upgrades[u].level;
                if (totalUpgrades >= ach.goal) completed = true;
            }
            if (key === 'cpsMaster') {
                let cps = 0;
                if (upgrades.auto.level > 0) cps = upgrades.auto.level * 0.5 * (1 + upgrades.hyper.level * 0.1);
                cps *= (upgrades.doubler.level > 0 ? Math.pow(2, upgrades.doubler.level) : 1);
                if (cps >= ach.goal) completed = true;
            }
            if (key === 'autoClicker' && upgrades.auto.level > 0) completed = true;
            if (key === 'skinCollector') {
                let count = skins.filter(s => s.unlocked).length;
                if (count >= ach.goal) completed = true;
            }
            if (key === 'dailyPlayer' && ach.current >= ach.goal) completed = true;
            if (key === 'hyperMaster' && upgrades.hyper.level >= ach.goal) completed = true;
            if (key === 'godOfCubes' && totalCubes >= ach.goal) completed = true;
            
            if (completed) {
                ach.unlocked = true;
                cubes += ach.reward;
                playSound('achievement');
                createParticle(window.innerWidth/2, window.innerHeight/2, `🏆 ${ach.name} +${ach.reward}🔮`);
                updateUI();
            }
        }
    }
    updateAchievementsUI();
}

// ========== KUNDALIK BONUS ==========
function checkDailyBonus() {
    const today = new Date().toDateString();
    const last = localStorage.getItem('dailyBonusDate');
    
    if (last !== today) {
        document.getElementById('dailyBonus').classList.remove('hidden');
    }
}

function claimDailyBonus() {
    const today = new Date().toDateString();
    const streak = parseInt(localStorage.getItem('dailyStreak') || '0');
    let bonus = 100 + streak * 50;
    
    cubes += bonus;
    totalCubes += bonus;
    localStorage.setItem('dailyBonusDate', today);
    localStorage.setItem('dailyStreak', streak + 1);
    
    achievements.dailyPlayer.current++;
    checkAchievements();
    
    document.getElementById('dailyBonus').classList.add('hidden');
    playSound('upgrade');
    createParticle(window.innerWidth/2, window.innerHeight/2, `🎁 +${bonus} kub!`);
    updateUI();
    saveGame();
}

// ========== SKINLAR ==========
function updateSkinsUI() {
    const container = document.getElementById('skinsList');
    container.innerHTML = '';
    
    for (let i = 0; i < skins.length; i++) {
        const skin = skins[i];
        const div = document.createElement('div');
        div.className = `skin-item ${currentSkin === skin.emoji ? 'active' : ''}`;
        div.onclick = () => buySkin(i);
        div.innerHTML = `
            <span class="skin-emoji">${skin.emoji}</span>
            <span class="skin-name">${skin.name}</span>
            ${!skin.unlocked ? `<span style="font-size:10px;">💰${skin.cost}</span>` : ''}
        `;
        container.appendChild(div);
    }
}

function buySkin(index) {
    const skin = skins[index];
    if (!skin.unlocked) {
        if (cubes >= skin.cost) {
            cubes -= skin.cost;
            skin.unlocked = true;
            playSound('upgrade');
            createParticle(window.innerWidth/2, window.innerHeight/2, `🎨 ${skin.name} sotib olindi!`);
            checkAchievements();
        } else {
            createParticle(window.innerWidth/2, window.innerHeight/2, '💰 Yetarli kub yo\'q!');
            return;
        }
    }
    currentSkin = skin.emoji;
    document.getElementById('cubeEmoji').innerText = currentSkin;
    updateSkinsUI();
    saveGame();
}

// ========== GLOBAL REYTING ==========
async function submitToGlobalLeaderboard() {
    try {
        const data = {
            name: playerName || `Player_${Math.floor(Math.random() * 10000)}`,
            score: Math.floor(totalCubes),
            clicks: totalClicks,
            date: new Date().toISOString()
        };
        
        // JSONBin ga yozish (API kaliti kerak)
        // const response = await fetch(API_URL, {
        //     method: 'PUT',
        //     headers: { 'Content-Type': 'application/json', 'X-Master-Key': API_KEY },
        //     body: JSON.stringify(data)
        // });
    } catch(e) {
        console.log('Global reyting vaqtincha mavjud emas');
    }
}

async function loadGlobalLeaderboard() {
    const container = document.getElementById('rankList');
    container.innerHTML = '<div style="color:#aaa; text-align:center;">Yuklanmoqda...</div>';
    
    try {
        // Vaqtincha demo ma'lumotlar
        const demoRanks = [
            { name: "👑 CubeMaster", score: 15234000, clicks: 45000 },
            { name: "⚡ FastClicker", score: 8752000, clicks: 28000 },
            { name: "🔥 FireCube", score: 3421000, clicks: 15000 },
            { name: "💎 DiamondHand", score: 2100000, clicks: 8900 },
            { name: "⭐ StarPlayer", score: 950000, clicks: 4500 },
            { name: playerName || "Siz", score: Math.floor(totalCubes), clicks: totalClicks, isMe: true }
        ];
        demoRanks.sort((a,b) => b.score - a.score);
        
        container.innerHTML = '';
        for (let i = 0; i < demoRanks.length; i++) {
            const r = demoRanks[i];
            const div = document.createElement('div');
            div.className = 'rank-item';
            div.innerHTML = `
                <span class="rank">${i+1}</span>
                <span>${r.name}</span>
                <span class="score">${Math.floor(r.score).toLocaleString()} 🔮</span>
            `;
            container.appendChild(div);
        }
    } catch(e) {
        container.innerHTML = '<div style="color:#aaa;">Reyting yuklanmadi</div>';
    }
}

// ========== ASOSIY FUNKSIYALAR ==========
function clickCube() {
    if (!gameActive) return;
    
    // TEZ BOSISHLAR UCHUN OVOZ (HAR DOIM CHIQADI)
    playClickSoundFast();
    
    let earned = clickPower;
    
    if (upgrades.crit.level > 0) {
        const critChance = upgrades.crit.level * 0.12;
        if (Math.random() < critChance) {
            earned *= 3;
            createParticle(Math.random() * window.innerWidth, Math.random() * window.innerHeight, '⭐ KRITIK! x3');
            // Kritik zarba uchun alohida ovoz
            playSound('achievement');
        }
    }
    
    cubes += earned;
    totalCubes += earned;
    totalClicks++;
    
    if (cubes > bestScore) bestScore = cubes;
    
    createParticleForClick();
    
    const cube = document.getElementById('clickCube');
    cube.style.transform = 'scale(0.96)';
    setTimeout(() => { cube.style.transform = ''; }, 80);
    
    checkAchievements();
    updateUI();
    updateUpgradeButtons();
    saveGame();
}

function buyUpgrade(upgradeKey) {
    const upgrade = upgrades[upgradeKey];
    let cost = Math.floor(upgrade.baseCost * Math.pow(1.5, upgrade.level));
    
    if (cubes >= cost) {
        cubes -= cost;
        upgrade.level++;
        
        if (upgradeKey === 'power') clickPower += upgrade.power;
        if (upgradeKey === 'master') clickPower += upgrade.power;
        if (upgradeKey === 'auto' || upgradeKey === 'hyper') calculateCPS();
        
        playSound('upgrade');
        createParticle(window.innerWidth/2, window.innerHeight/2, `✅ ${upgrade.name} Lv.${upgrade.level}`);
        
        checkAchievements();
        updateUI();
        updateUpgradeButtons();
        saveGame();
        calculateCPS();
    } else {
        createParticle(window.innerWidth/2, window.innerHeight/2, '💰 Yetarli kub yo\'q!');
    }
}

function calculateCPS() {
    if (autoInterval) clearInterval(autoInterval);
    
    let cps = 0;
    if (upgrades.auto.level > 0) {
        let autoPower = upgrades.auto.level * 0.3; // 0.3 kub/sek
        const hyperBonus = 1 + (upgrades.hyper.level * 0.08);
        cps += autoPower * hyperBonus;
    }
    
    // Doubler endi 1.5x (2x emas)
    let multiplier = upgrades.doubler.level > 0 ? Math.pow(1.5, upgrades.doubler.level) : 1;
    
    if (cps > 0) {
        autoInterval = setInterval(() => {
            if (gameActive) {
                let earn = cps * multiplier;
                cubes += earn;
                totalCubes += earn;
                if (cubes > bestScore) bestScore = cubes;
                updateUI();
                updateUpgradeButtons();
                saveGame();
                checkAchievements();
            }
        }, 1000);
    }
    
    const finalCPS = cps * multiplier;
    document.getElementById('cpsValue').innerText = finalCPS.toFixed(2);
    if (finalCPS > bestCPS) bestCPS = finalCPS;
}

// ========== UI YANGILASH ==========
function updateUI() {
    document.getElementById('cubesValue').innerText = Math.floor(cubes).toLocaleString();
    document.getElementById('powerValue').innerText = clickPower;
    document.getElementById('totalCubes').innerText = Math.floor(totalCubes).toLocaleString();
    document.getElementById('totalClicks').innerText = totalClicks.toLocaleString();
    document.getElementById('bestScore').innerText = Math.floor(bestScore).toLocaleString();
    document.getElementById('bestCPS').innerText = bestCPS.toFixed(1);
    
    let totalUpgrades = 0;
    for (let key in upgrades) totalUpgrades += upgrades[key].level;
    document.getElementById('totalUpgrades').innerText = totalUpgrades;
    
    let unlockedCount = Object.values(achievements).filter(a => a.unlocked).length;
    document.getElementById('achievementCount').innerText = unlockedCount;
}

function updateUpgradeButtons() {
    const container = document.getElementById('upgradesList');
    container.innerHTML = '';
    
    for (let [key, upgrade] of Object.entries(upgrades)) {
        const cost = Math.floor(upgrade.baseCost * Math.pow(1.5, upgrade.level));
        const div = document.createElement('div');
        div.className = `upgrade-item ${cubes < cost ? 'disabled' : ''}`;
        div.onclick = () => buyUpgrade(key);
        
        div.innerHTML = `
            <div>
                <div class="upgrade-name">${upgrade.name} Lv.${upgrade.level}</div>
                <div class="upgrade-desc">${upgrade.desc}</div>
            </div>
            <div class="cost-value">💰 ${Math.floor(cost).toLocaleString()}</div>
        `;
        container.appendChild(div);
    }
}

function updateAchievementsUI() {
    const container = document.getElementById('achievementsList');
    container.innerHTML = '';
    
    for (let [key, ach] of Object.entries(achievements)) {
        const div = document.createElement('div');
        div.className = `achievement-item ${ach.unlocked ? 'unlocked' : ''}`;
        div.innerHTML = `${ach.name} ${ach.unlocked ? '✅' : '🔒'}`;
        container.appendChild(div);
    }
}

// ========== PARTIKLLAR (TO'G'RILANGAN VERSIYA) ==========
let activeParticles = [];

function createParticleForClick() {
    const rect = document.getElementById('clickCube').getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 6;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        
        activeParticles.push({
            x: centerX,
            y: centerY,
            vx: vx,
            vy: vy,
            size: 4 + Math.random() * 8,
            opacity: 1,
            color: `hsl(${30 + Math.random() * 30}, 100%, 60%)`,
            life: 1
        });
    }
}

function createParticle(x, y, text) {
    activeParticles.push({
        x: x,
        y: y,
        text: text,
        vx: (Math.random() - 0.5) * 2,
        vy: -2 - Math.random() * 2,
        opacity: 1,
        life: 1,
        isText: true
    });
}

function updateParticles() {
    for (let i = 0; i < activeParticles.length; i++) {
        const p = activeParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.life -= 0.02;
        p.opacity = p.life;
        
        if (p.life <= 0) {
            activeParticles.splice(i, 1);
            i--;
        }
    }
}

function drawParticles() {
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Canvasni tozalash (MUHIM!)
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let p of activeParticles) {
        if (p.isText) {
            ctx.fillStyle = `rgba(255, 200, 100, ${p.opacity})`;
            ctx.font = 'bold 20px monospace';
            ctx.shadowBlur = 0;
            ctx.fillText(p.text, p.x, p.y);
        } else {
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 5;
            ctx.shadowColor = '#ffaa44';
            ctx.fillRect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
        }
    }
    ctx.shadowBlur = 0;
}

// Partikllarni yangilash uchun setInterval
setInterval(() => {
    updateParticles();
    drawParticles();
}, 16);

// ========== YUKLASH VA SAQLASH ==========
function loadGame() {
    const saved = localStorage.getItem('cubeClickerComplete');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            cubes = data.cubes || 0;
            clickPower = data.clickPower || 1;
            totalClicks = data.totalClicks || 0;
            totalCubes = data.totalCubes || 0;
            bestScore = data.bestScore || 0;
            bestCPS = data.bestCPS || 0;
            currentSkin = data.currentSkin || '🧊';
            playerName = data.playerName || `Player_${Math.floor(Math.random() * 10000)}`;
            
            if (data.upgrades) {
                for (let key in upgrades) {
                    if (data.upgrades[key]) upgrades[key].level = data.upgrades[key].level || 0;
                }
            }
            if (data.skins) {
                for (let i = 0; i < data.skins.length; i++) {
                    if (skins[i]) skins[i].unlocked = data.skins[i].unlocked;
                }
            }
            if (data.achievements) {
                for (let key in achievements) {
                    if (data.achievements[key]) {
                        achievements[key].unlocked = data.achievements[key].unlocked;
                        achievements[key].current = data.achievements[key].current || 0;
                    }
                }
            }
        } catch(e) {}
    }
    
    document.getElementById('cubeEmoji').innerText = currentSkin;
    updateSkinsUI();
    updateUI();
    updateUpgradeButtons();
    updateAchievementsUI();
    calculateCPS();
    checkDailyBonus();
}

function saveGame() {
    const saveData = {
        cubes: cubes,
        clickPower: clickPower,
        totalClicks: totalClicks,
        totalCubes: totalCubes,
        bestScore: bestScore,
        bestCPS: bestCPS,
        currentSkin: currentSkin,
        playerName: playerName,
        upgrades: {},
        skins: skins.map(s => ({ unlocked: s.unlocked })),
        achievements: {}
    };
    
    for (let key in upgrades) {
        saveData.upgrades[key] = { level: upgrades[key].level };
    }
    for (let key in achievements) {
        saveData.achievements[key] = { 
            unlocked: achievements[key].unlocked,
            current: achievements[key].current 
        };
    }
    
    localStorage.setItem('cubeClickerComplete', JSON.stringify(saveData));
}

function resetGame() {
    cubes = 0;
    clickPower = 1;
    totalClicks = 0;
    totalCubes = 0;
    
    for (let key in upgrades) upgrades[key].level = 0;
    for (let i = 1; i < skins.length; i++) skins[i].unlocked = false;
    for (let key in achievements) {
        achievements[key].unlocked = false;
        achievements[key].current = 0;
    }
    
    currentSkin = '🧊';
    document.getElementById('cubeEmoji').innerText = currentSkin;
    
    calculateCPS();
    updateUI();
    updateUpgradeButtons();
    updateAchievementsUI();
    updateSkinsUI();
    saveGame();
}

// ========== MODALAR ==========
function showStats() { document.getElementById('statsModal').classList.remove('hidden'); }
function hideStats() { document.getElementById('statsModal').classList.add('hidden'); }
function showGlobalRank() { 
    loadGlobalLeaderboard();
    document.getElementById('globalRankModal').classList.remove('hidden'); 
}
function hideGlobalRank() { document.getElementById('globalRankModal').classList.add('hidden'); }
function showResetConfirm() { document.getElementById('resetModal').classList.remove('hidden'); }
function hideResetConfirm() { document.getElementById('resetModal').classList.add('hidden'); }
function confirmReset() { resetGame(); hideResetConfirm(); }

// ========== EVENTLAR ==========
document.getElementById('clickCube').addEventListener('click', clickCube);
document.getElementById('statsBtn').addEventListener('click', showStats);
document.getElementById('globalRankBtn').addEventListener('click', showGlobalRank);
document.getElementById('resetBtn').addEventListener('click', showResetConfirm);
document.getElementById('closeStatsBtn').addEventListener('click', hideStats);
document.getElementById('closeRankBtn').addEventListener('click', hideGlobalRank);
document.getElementById('confirmResetBtn').addEventListener('click', confirmReset);
document.getElementById('cancelResetBtn').addEventListener('click', hideResetConfirm);
document.getElementById('claimBonusBtn').addEventListener('click', claimDailyBonus);

// ========== O'YINNI BOSHLASH ==========
loadGame();