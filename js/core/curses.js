// ---------- ФУНКЦИИ ПРОКЛЯТИЙ ----------
function updateCurseEffects() {
    hasFearCurse = activeCurses.some(c => c.type === 'fear');
    hasForgetCurse = activeCurses.some(c => c.type === 'forget');
    hasLamenessCurse = activeCurses.some(c => c.type === 'lameness');
    hasEmptyPurseCurse = activeCurses.some(c => c.type === 'empty_purse');
    hasMyopiaCurse = activeCurses.some(c => c.type === 'myopia');
    hasWeakWillCurse = activeCurses.some(c => c.type === 'weak_will');
    hasBadLuckCurse = activeCurses.some(c => c.type === 'bad_luck');
    hasWeakeningCurse = activeCurses.some(c => c.type === 'weakening');
}

function getTotalCursePenalty() {
    return activeCurses.reduce((sum, c) => sum + (c.penalty || 0), 0);
}

// Получение модификатора силы монстра от проклятия "близорукость"
function getMonsterPowerBonusFromCurses() {
    let bonus = 0;
    for (const curse of activeCurses) {
        if (curse.type === 'myopia') {
            bonus += (curse.monsterPowerBonus || 2);
        }
    }
    return bonus;
}


// Проверка на потерю уровня от проклятия невезения
async function checkBadLuckCurse() {
    if (!hasBadLuckCurse) return false;
    const curse = activeCurses.find(c => c.type === 'bad_luck');
    const chance = curse?.levelLossChance || 30;
    if (Math.random() < chance / 100) {
        player.level = Math.max(1, player.level - 1);
        updateUI();
        await printMessage(`🎲 Проклятие невезения! Ты потерял уровень (теперь ${player.level})!`);
        return true;
    }
    return false;
}

// Получение множителя бонусов от проклятия ослабления
function getBonusMultiplier() {
    if (hasWeakeningCurse) return 0.5;
    return 1;
}

function addRandomCurse() {
    const curse = getRandomCurse();
    activeCurses.push(curse);
    updateCurseEffects();
    updateUI();
    return curse;
}

function removeAllCurses() {
    activeCurses = [];
    updateCurseEffects();
    updateUI();
}

// Функция для применения эффекта проклятия пустого кошелька
function applyEmptyPurseCurse() {
    if (!hasEmptyPurseCurse) return false;
    const curse = activeCurses.find(c => c.type === 'empty_purse');
    const percent = curse?.goldLossPercent || 15;
    const goldLoss = Math.floor(player.gold * percent / 100);
    if (goldLoss > 0) {
        player.gold -= goldLoss;
        updateUI();
        printMessage(`💰 Проклятие пустого кошелька! Ты потерял ${goldLoss} золота!`);
        return true;
    }
    return false;
}

// Функция проверки, можно ли убежать
function canRunAway() {
    if (hasLamenessCurse) {
        printMessage(`🦶 Проклятие хромоты мешает тебе убежать! Придётся сражаться!`);
        return false;
    }
    return true;
}

// Функция потери предмета при побеге
async function applyWeakWillCurse() {
    if (!hasWeakWillCurse) return false;
    if (player.inventory.length === 0) return false;
    const randomIndex = Math.floor(Math.random() * player.inventory.length);
    const lostItem = player.inventory[randomIndex];
    player.inventory.splice(randomIndex, 1);
    await printMessage(`😰 Проклятие слабой воли! Ты потерял ${lostItem.name} при побеге!`);
    updateUI();
    return true;
}


