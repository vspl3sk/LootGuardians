// ---------- ПРИМЕНЕНИЕ НЕУДАЧИ МОНСТРА ----------
async function applyMonsterFailure(monster) {
    const e = monster.failureEffect;
    switch(e.type) {
        case "lose_random_consumable":
            let ci = player.inventory.findIndex(i => i.consumable);
            if (ci !== -1) { 
                let lost = player.inventory[ci]; 
                player.inventory.splice(ci, 1); 
                await printMessage(`😭 ${monster.failure} Ты потерял ${lost.name}!`); 
            } else await printMessage(`😅 ${monster.failure} Но расходников не было!`);
            break;
        case "lose_random_item":
            if (player.inventory.length) { 
                let ri = Math.floor(Math.random() * player.inventory.length), lost = player.inventory[ri]; 
                player.inventory.splice(ri, 1); 
                await printMessage(`😭 ${monster.failure} Ты потерял ${lost.name}!`); 
            }
            break;
        case "lose_tag":
            let ti = player.inventory.findIndex(i => i.tag === e.tag);
            if (ti !== -1) { 
                let lost = player.inventory[ti]; 
                player.inventory.splice(ti, 1); 
                await printMessage(`😭 ${monster.failure} Ты потерял ${lost.name}!`); 
            }
            break;
        case "lose_level":
            player.level = Math.max(1, player.level - (e.amount || 1));
            await printMessage(`😭 ${monster.failure}`);
            break;
        case "add_curse":
            addRandomCurse();
            await printMessage(`😭 ${monster.failure}`);
            break;
        case "lose_all_consumables":
            let cc = player.inventory.filter(i => i.consumable).length;
            player.inventory = player.inventory.filter(i => !i.consumable);
            await printMessage(`😭 ${monster.failure} Потеряно ${cc} расходников!`);
            break;
        case "lose_all_equipment_and_levels":
            let ec = player.inventory.filter(i => !i.consumable).length;
            player.inventory = player.inventory.filter(i => i.consumable);
            player.level = Math.max(1, player.level - e.amount);
            await printMessage(`😭 ${monster.failure} Потеряно ${ec} предметов и ${e.amount} уровней!`);
            break;
        case "double_curse_and_levels":
            for (let i = 0; i < e.curseCount; i++) addRandomCurse();
            player.level = Math.max(1, player.level - e.levelAmount);
            await printMessage(`😭 ${monster.failure}`);
            break;
        case "power_penalty":
            currentForcePenalty = e.amount;
            await printMessage(`😭 ${monster.failure} -${e.amount} к силе!`);
            break;
        case "lose_gold":
            const loseAmount = e.amount || 20;
            player.gold = Math.max(0, player.gold - loseAmount);
            await printMessage(`😭 ${monster.failure} Ты потерял ${loseAmount} золота!`);
            break;
        case "lose_tag_and_level":
            const tagIdx = player.inventory.findIndex(i => i.tag === e.tag);
            if (tagIdx !== -1) {
                const lost = player.inventory[tagIdx];
                player.inventory.splice(tagIdx, 1);
                await printMessage(`😭 ${monster.failure} Ты потерял ${lost.name}!`);
            }
            player.level = Math.max(1, player.level - (e.levelAmount || 1));
            break;
        case "nothing":
            await printMessage(`😄 ${monster.failure}`);
            break;
        default:
            await printMessage(`😭 ${monster.failure}`);
    }
    updateUI();
}

// ---------- БОЙ ----------
async function fight() {
    if (!waitingFight || !currentMonster || isAnimating) return;
    
    if (hasFearCurse && (currentMonster.name.includes("Призрак") || currentMonster.name.includes("Лич") || currentMonster.name.includes("Ужас"))) {
        await printMessage(`😨 Проклятие страха! Не можешь сражаться! Бегство...`);
        await runAway();
        return;
    }
    
    isAnimating = true;
    blockInput(true);
    if (dom.fightButtonsDiv) dom.fightButtonsDiv.style.display = 'none';
    
    // РАСЧЁТ СИЛЫ ИГРОКА
    let equipmentBonus = getEquipmentBonus();
    let cursePenalty = getTotalCursePenalty();
    let playerTotal = player.basePower + player.level - cursePenalty + player.temporaryBuff + equipmentBonus + pendingConsumableBonus;
    
    // УЧЁТ ФОРС-МАЖОРА
    if (currentForcePenalty !== 0) {
        playerTotal += currentForcePenalty;
        let sign = currentForcePenalty > 0 ? '+' : '';
        await printMessage(`⚠️ Форс-мажор: ${sign}${currentForcePenalty} к силе!`);
        currentForcePenalty = 0;
    }
    
    // ПРИМЕНЯЕМ ПРОКЛЯТИЕ БЛИЗОРУКОСТИ - УВЕЛИЧИВАЕМ СИЛУ МОНСТРА
    let monsterBonus = 0;
    for (const curse of activeCurses) {
        if (curse.type === 'myopia') {
            monsterBonus += (curse.monsterPowerBonus || 2);
        }
    }
    let actualMonsterPower = currentMonster.power + monsterBonus;
    
    // Если есть бонус от близорукости, показываем сообщение
    if (monsterBonus > 0) {
        await printMessage(`👁️ Проклятие близорукости! Монстр кажется сильнее (+${monsterBonus})!`);
    }
    
    // АНИМАЦИЯ УДАРА
    if (dom.doorCard) dom.doorCard.classList.add('hit-effect');
    await printMessage(`⚡ Твоя сила: ${playerTotal} против ${actualMonsterPower} у монстра!`);
    await new Promise(r => setTimeout(r, 500));
    if (dom.doorCard) dom.doorCard.classList.remove('hit-effect');
    
    // ПОБЕДА ИЛИ ПОРАЖЕНИЕ
    if (playerTotal >= actualMonsterPower) {
        // ПОБЕДА
        if (dom.doorCard) dom.doorCard.classList.add('victory-effect');
        player.level++;
        player.temporaryBuff = 0;
        pendingConsumableBonus = 0;
        updateUI();
        await printMessage(`🏆 ПОБЕДА! +1 уровень (теперь ${player.level})!`);
        
        // НАГРАДЫ
        let rewards = [];
        for (let i = 0; i < currentMonster.rewardsCount; i++) {
            rewards.push(getRandomItem());
        }
        await printMessage(`💀 ${currentMonster.name} повержен! Ты получаешь ${rewards.length} предметов!`);
        
        if (dom.doorCard) dom.doorCard.style.display = 'none';
        showChests(rewards);
    } else {
        // ПОРАЖЕНИЕ
        if (dom.doorCard) dom.doorCard.classList.add('defeat-effect');
        await applyMonsterFailure(currentMonster);
        player.temporaryBuff = 0;
        pendingConsumableBonus = 0;
        updateUI();
        await new Promise(r => setTimeout(r, 600));
        if (dom.doorCard) dom.doorCard.classList.remove('defeat-effect');
        await printMessage(`😔 Ты не смог победить... Нажми на дверь снова.`);
        resetDoorDisplay();
    }
    
    // СБРОС СОСТОЯНИЯ
    waitingFight = false;
    currentMonster = null;
    isAnimating = false;
    blockInput(false);
    if (dom.doorCard) dom.doorCard.classList.remove('victory-effect', 'defeat-effect');
    if (dom.fightButtonsDiv) dom.fightButtonsDiv.style.display = 'none';
}

// ---------- ПОБЕГ ----------
async function runAway() {
    if (!waitingFight || !currentMonster || isAnimating) return;
    
    // Проверка на проклятие хромоты (нельзя убежать)
    if (hasLamenessCurse) {
        await printMessage(`🦶 Проклятие хромоты! Ты не можешь убежать! Придётся сражаться!`);
        return;
    }
    
    isAnimating = true;
    blockInput(true);
    if (dom.fightButtonsDiv) dom.fightButtonsDiv.style.display = 'none';
    
    await printMessage("🏃‍♂️ Ты пытаешься сбежать...");
    
    // БРОСОК КУБИКА (1-6)
    const diceRoll = Math.floor(Math.random() * 6) + 1;
    
    // ВИЗУАЛЬНАЯ АНИМАЦИЯ КУБИКА
    if (messageBox) {
        const diceDiv = document.createElement('div');
        diceDiv.className = 'dice-roll';
        diceDiv.innerHTML = `🎲 ${diceRoll}`;
        messageBox.appendChild(diceDiv);
        setTimeout(() => diceDiv.remove(), 1500);
    }
    
    await printMessage(`🎲 Бросок кубика: ${diceRoll}`);
    
    // Успешный побег на 5 и 6
    if (diceRoll >= 5) {
        await printMessage(`✨ Чудо! Тебе удалось сбежать без потерь!`);
        
        // Сбрасываем временные бонусы
        player.temporaryBuff = 0;
        pendingConsumableBonus = 0;
        currentForcePenalty = 0;
        updateUI();
        
        waitingFight = false;
        currentMonster = null;
        resetDoorDisplay();
    } else {
        // Неудачный побег - применяем неудачу монстра
        await printMessage(`😰 Тебе не удалось сбежать! ${currentMonster.name} атакует!`);
        await applyMonsterFailure(currentMonster);
        
        player.temporaryBuff = 0;
        pendingConsumableBonus = 0;
        currentForcePenalty = 0;
        updateUI();
        
        waitingFight = false;
        currentMonster = null;
        resetDoorDisplay();
        
        await printMessage(`🏃‍♂️ Тебе всё же удалось оторваться, но ты понёс потери!`);
    }
    
    isAnimating = false;
    blockInput(false);
    if (dom.fightButtonsDiv) dom.fightButtonsDiv.style.display = 'none';
}