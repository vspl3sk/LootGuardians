// ---------- ПУЛ ПРОКЛЯТИЙ (РАЗНООБРАЗНЫЕ МЕХАНИКИ) ----------
const cursePool = [
    // Лёгкие проклятия (частые)
    { 
        name: "🦶 Проклятие скользких ног", 
        desc: "Ты постоянно поскальзываешься", 
        penalty: 1, 
        type: "slippery", 
        effect: "power_small",
        rarity: "common"
    },
    { 
        name: "🧠 Проклятие рассеянности", 
        desc: "Ты забываешь использовать предметы в бою", 
        penalty: 0, 
        type: "forget", 
        effect: "no_items",
        rarity: "common"
    },
    { 
        name: "👁️ Проклятие близорукости", 
        desc: "Монстры кажутся сильнее (+2 к их силе)", 
        penalty: 0, 
        type: "myopia", 
        effect: "monster_power_up",
        monsterPowerBonus: 2,
        rarity: "common"
    },
    { 
        name: "🎒 Проклятие тяжёлой сумки", 
        desc: "Инвентарь весит тонну (-1 к силе)", 
        penalty: 1, 
        type: "heavy_bag", 
        effect: "power_small",
        rarity: "common"
    },
    
    // Средние проклятия
    { 
        name: "👻 Проклятие страха", 
        desc: "Ты боишься нежити! Автоматическое бегство от призраков", 
        penalty: 0, 
        type: "fear", 
        effect: "auto_flee",
        rarity: "medium"
    },
    { 
        name: "🔄 Проклятие слабой воли", 
        desc: "При побеге ты теряешь предмет (случайный)", 
        penalty: 0, 
        type: "weak_will", 
        effect: "lose_item_on_flee",
        rarity: "medium"
    },
    { 
        name: "💰 Проклятие пустого кошелька", 
        desc: "Теряешь 15% золота при открытии двери", 
        penalty: 0, 
        type: "empty_purse", 
        effect: "gold_loss",
        goldLossPercent: 15,
        rarity: "medium"
    },
    { 
        name: "🛡️ Проклятие хрупкой брони", 
        desc: "Твоя броня ослаблена (-2 к силе)", 
        penalty: 2, 
        type: "weak_armor", 
        effect: "power_medium",
        rarity: "medium"
    },
    
    // Тяжёлые проклятия (редкие)
    { 
        name: "🦶 Проклятие хромоты", 
        desc: "Нельзя убежать + штраф -1 к силе", 
        penalty: 1, 
        type: "lameness", 
        effect: "cannot_run",
        rarity: "rare"
    },
    { 
        name: "🗡️ Проклятие ржавого оружия", 
        desc: "Твоё оружие тупое (-3 к силе)", 
        penalty: 3, 
        type: "rusty_weapon", 
        effect: "power_big",
        rarity: "rare"
    },
    { 
        name: "🎲 Проклятие невезения", 
        desc: "В начале боя с вероятностью 30% ты теряешь 1 уровень", 
        penalty: 0, 
        type: "bad_luck", 
        effect: "level_loss_chance",
        levelLossChance: 30,
        rarity: "rare"
    },
    { 
        name: "👥 Проклятие двойника", 
        desc: "В бою появляется слабая копия монстра (+50% к силе)", 
        penalty: 0, 
        type: "double", 
        effect: "monster_copy",
        rarity: "epic"
    },
    { 
        name: "🌀 Проклятие ослабления", 
        desc: "Все бонусы от предметов уменьшены вдвое", 
        penalty: 0, 
        type: "weakening", 
        effect: "half_bonus",
        rarity: "epic"
    }
];

// ---------- РАРЫТЕТЫ ДЛЯ ШАНСОВ ----------
const curseRarities = {
    common: 0.55,   // 55% шанс получить лёгкое проклятие
    medium: 0.30,   // 30% шанс получить среднее
    rare: 0.10,     // 10% шанс получить тяжёлое
    epic: 0.05      // 5% шанс получить эпическое
};

// ---------- ФУНКЦИЯ ПОЛУЧЕНИЯ СЛУЧАЙНОГО ПРОКЛЯТИЯ С УЧЁТОМ РЕДКОСТИ ----------
function getRandomCurse() {
    const roll = Math.random();
    let cumulative = 0;
    let selectedRarity = "common";
    
    for (const [rarity, chance] of Object.entries(curseRarities)) {
        cumulative += chance;
        if (roll < cumulative) {
            selectedRarity = rarity;
            break;
        }
    }
    
    const availableCurses = cursePool.filter(c => c.rarity === selectedRarity);
    const curse = { ...availableCurses[Math.floor(Math.random() * availableCurses.length)] };
    
    // Добавляем уникальные параметры
    if (curse.type === "myopia") curse.monsterPowerBonus = curse.monsterPowerBonus || 2;
    if (curse.type === "empty_purse") curse.goldLossPercent = curse.goldLossPercent || 15;
    if (curse.type === "bad_luck") curse.levelLossChance = curse.levelLossChance || 30;
    
    return curse;
}

// Для обратной совместимости (addRandomCurse будет использовать getRandomCurse)