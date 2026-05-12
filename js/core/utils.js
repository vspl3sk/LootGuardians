// ---------- ПЕЧАТЬ СООБЩЕНИЙ ----------
async function printMessage(text, speed = 35) {
    while (isPrinting) await new Promise(r => setTimeout(r, 50));
    isPrinting = true;
    if (dom.messageBox) dom.messageBox.innerHTML = '';
    for (let i = 0; i < text.length; i++) {
        if (dom.messageBox) dom.messageBox.innerHTML += text[i];
        await new Promise(r => setTimeout(r, speed));
    }
    isPrinting = false;
    await new Promise(r => setTimeout(r, 300));
}

// ---------- БЛОКИРОВКА ВВОДА ----------
function blockInput(block) {
    const container = document.querySelector('.game-container');
    if (container) {
        if (block) container.classList.add('blocked');
        else container.classList.remove('blocked');
    }
}

// ---------- АНИМАЦИЯ СТАТИСТИКИ ----------
function animateStat(element) {
    if (!element) return;
    element.classList.add('stat-change');
    setTimeout(() => element.classList.remove('stat-change'), 400);
}

// ---------- ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ----------
// ---------- ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ----------
// ---------- ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ----------
// ---------- ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ----------
// ---------- ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ----------
function updateUI() {
    if (!dom.levelSpan || !dom.powerSpan || !dom.curseSpan || !dom.inventoryCountSpan || !dom.monstersCountSpan || !dom.goldSpan) return;
    
    // Подсчёт бонуса от экипировки
    let equipmentBonus = 0;
    for (let slot in equippedItems) {
        if (equippedItems[slot] && equippedItems[slot].powerBonus) {
            equipmentBonus += equippedItems[slot].powerBonus;
        }
    }
    
    // Базовые расчёты
    let cursePenalty = getTotalCursePenalty();
    let basePower = player.basePower + player.level - cursePenalty + player.temporaryBuff + equipmentBonus;
    
    // ИТОГОВАЯ СИЛА С УЧЁТОМ ФОРС-МАЖОРА
    let finalPower = basePower;
    let forceText = "";
    let consumableText = "";
    
    // Форс-мажор (currentForcePenalty может быть отрицательным или положительным)
    if (currentForcePenalty !== 0) {
        finalPower = basePower + currentForcePenalty;
        if (currentForcePenalty > 0) {
            forceText = ` 🔺+${currentForcePenalty}`;
        } else if (currentForcePenalty < 0) {
            forceText = ` 🔻${currentForcePenalty}`;
        }
    }
    
    // Бонус от зелий/свитков
    if (pendingConsumableBonus > 0) {
        consumableText = ` +${pendingConsumableBonus}⚡`;
        if (currentForcePenalty !== 0) {
            finalPower = basePower + currentForcePenalty + pendingConsumableBonus;
        } else {
            finalPower = basePower + pendingConsumableBonus;
        }
    }
    
    // Обновляем отображение
    dom.levelSpan.innerText = player.level;
    dom.powerSpan.innerText = finalPower + forceText + consumableText;
    dom.curseSpan.innerText = activeCurses.length;
    dom.inventoryCountSpan.innerText = player.inventory.length;
    dom.monstersCountSpan.innerText = player.monsterCards.length;
    if (dom.goldSpan) dom.goldSpan.innerText = player.gold;
    
    // Анимация
    animateStat(dom.levelSpan);
    animateStat(dom.powerSpan);
    animateStat(dom.curseSpan);
    animateStat(dom.inventoryCountSpan);
    animateStat(dom.monstersCountSpan);
    if (dom.goldSpan) animateStat(dom.goldSpan);
}

// ---------- СБРОС ОТОБРАЖЕНИЯ ДВЕРИ ----------
function resetDoorDisplay() {
    if (!dom.doorIcon || !dom.monsterIcon || !dom.monsterNameBadge || !dom.monsterPowerBadge || 
        !dom.monsterFlavor || !dom.monsterFailure) return;
    
    dom.doorIcon.style.display = 'flex';
    dom.monsterIcon.style.display = 'none';
    dom.monsterNameBadge.style.display = 'none';
    dom.monsterPowerBadge.style.display = 'none';
    dom.monsterFlavor.style.display = 'none';
    dom.monsterFailure.style.display = 'none';
    dom.doorIcon.innerHTML = "🚪";
}

// ---------- ПОКАЗ СИЛЫ МОНСТРА ----------
function showMonsterPower(power, show) {
    if (!dom.monsterPowerBadge || !dom.monsterPowerValue) return;
    if (show) {
        dom.monsterPowerValue.innerText = power;
        dom.monsterPowerBadge.style.display = 'flex';
    } else {
        dom.monsterPowerBadge.style.display = 'none';
    }
}

// ---------- СЛУЧАЙНЫЙ ПРЕДМЕТ ----------
function getRandomItem() {
    let roll = Math.random() * 100;
    if (roll < 45) {
        let item = { ...itemsPool.equipment[Math.floor(Math.random() * itemsPool.equipment.length)] };
        item.price = getItemPrice(item);
        return item;
    } else if (roll < 80) {
        const normalConsumables = itemsPool.consumables.filter(c => c.tag !== itemTags.CURSE_REMOVE);
        let item = { ...normalConsumables[Math.floor(Math.random() * normalConsumables.length)] };
        item.price = getItemPrice(item);
        return item;
    } else {
        const curseRemovals = itemsPool.consumables.filter(c => c.tag === itemTags.CURSE_REMOVE);
        let item = { ...curseRemovals[Math.floor(Math.random() * curseRemovals.length)] };
        item.price = getItemPrice(item);
        return item;
    }
}

// ---------- СЛУЧАЙНЫЙ МОНСТР ----------
function getRandomMonster() {
    let filtered = monsters.filter(m => m.power <= player.level + 8);
    if (filtered.length === 0) filtered = monsters;
    return { ...filtered[Math.floor(Math.random() * filtered.length)] };
}

// ---------- ФУНКЦИИ ДЛЯ ЗОЛОТА ----------
function addGold(amount) {
    player.gold += amount;
    updateUI();
    printMessage(`💰 Ты получил ${amount} золота!`);
}

function removeGold(amount) {
    if (player.gold >= amount) {
        player.gold -= amount;
        updateUI();
        return true;
    }
    return false;
}

// ---------- ФУНКЦИИ ЭКИПИРОВКИ ----------
function getEquipmentBonus() {
    let bonus = 0;
    for (let slot in equippedItems) {
        if (equippedItems[slot] && equippedItems[slot].powerBonus) {
            bonus += equippedItems[slot].powerBonus;
        }
    }
    return bonus;
}

function equipItem(item, slot) {
    // Снимаем предмет, если он уже в слоте
    if (equippedItems[slot]) {
        player.inventory.push(equippedItems[slot]);
    }
    equippedItems[slot] = item;
    // Удаляем из инвентаря
    const index = player.inventory.findIndex(i => i === item);
    if (index !== -1) player.inventory.splice(index, 1);
    updateUI();
    printMessage(`✨ Ты экипировал ${item.name}!`);
}

function unequipItem(slot) {
    if (equippedItems[slot]) {
        player.inventory.push(equippedItems[slot]);
        equippedItems[slot] = null;
        updateUI();
        printMessage(`📦 Ты снял предмет со слота ${slot}`);
    }
}

function sellItem(item, index) {
    const price = getItemPrice(item);
    player.gold += price;
    player.inventory.splice(index, 1);
    updateUI();
    printMessage(`💰 Ты продал ${item.name} за ${price} золота!`);
}

function buyItem(item) {
    const price = getItemPrice(item);
    if (player.gold >= price) {
        player.gold -= price;
        player.inventory.push({ ...item });
        updateUI();
        printMessage(`✨ Ты купил ${item.name} за ${price} золота!`);
        return true;
    } else {
        printMessage(`😅 Не хватает золота! Нужно ${price}, у тебя ${player.gold}`);
        return false;
    }
}

// ---------- ПРОКЛЯТИЕ ПУСТОГО КОШЕЛЬКА ----------
function applyEmptyPurseCurse() {
    if (!hasEmptyPurseCurse) return false;
    const goldLoss = Math.floor(player.gold * 0.2);
    if (goldLoss > 0) {
        player.gold -= goldLoss;
        updateUI();
        printMessage(`💰 Проклятие пустого кошелька! Ты потерял ${goldLoss} золота!`);
        return true;
    }
    return false;
}