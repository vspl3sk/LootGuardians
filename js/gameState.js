// ---------- ИГРОВОЕ СОСТОЯНИЕ ----------
let player = { 
    level: 1, 
    basePower: 1, 
    temporaryBuff: 0, 
    inventory: [], 
    monsterCards: [],
    gold: 200  // было 500
};

// Экипировка по слотам (6 слотов, без колец)
let equippedItems = {
    head: null,
    hands: null,
    legs: null,
    armor: null,
    weapon: null,
    amulet: null
};

let currentMonster = null;
let waitingFight = false;
let isAnimating = false;
let isPrinting = false;
let currentForcePenalty = 0;
let pendingConsumableBonus = 0;
let pendingRewards = [];
let activeCurses = [];
let hasFearCurse = false;
let hasForgetCurse = false;
let hasLamenessCurse = false;
let hasEmptyPurseCurse = false;

let selectedGearCount = 0;
let selectedMonsterCount = 0;
let selectedGearIndices = new Set();
let selectedMonsterIndices = new Set();

let allGearItems = [];
let allMonsterCards = [];

let dom = {};

let isTraderEvent = false;

let hasMyopiaCurse = false;
let hasWeakWillCurse = false;
let hasBadLuckCurse = false;
let hasWeakeningCurse = false;

// Экспорт в глобальную область
window.player = player;
window.equippedItems = equippedItems;
window.activeCurses = activeCurses;
window.hasFearCurse = hasFearCurse;
window.hasForgetCurse = hasForgetCurse;
window.hasLamenessCurse = hasLamenessCurse;
window.hasEmptyPurseCurse = hasEmptyPurseCurse;
window.waitingFight = waitingFight;
window.currentMonster = currentMonster;
window.isAnimating = isAnimating;
window.pendingConsumableBonus = pendingConsumableBonus;
window.pendingRewards = pendingRewards;
window.currentForcePenalty = currentForcePenalty;
window.selectedGearCount = selectedGearCount;
window.selectedMonsterCount = selectedMonsterCount;
window.selectedGearIndices = selectedGearIndices;
window.selectedMonsterIndices = selectedMonsterIndices;
window.allGearItems = allGearItems;
window.allMonsterCards = allMonsterCards;
window.dom = dom;
window.isTraderEvent = isTraderEvent;

// И добавить в экспорт:
window.hasMyopiaCurse = hasMyopiaCurse;
window.hasWeakWillCurse = hasWeakWillCurse;
window.hasBadLuckCurse = hasBadLuckCurse;
window.hasWeakeningCurse = hasWeakeningCurse;