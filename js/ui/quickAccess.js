// ---------- БЫСТРЫЙ ДОСТУП (КАРТЫ МОНСТРОВ) ----------
function updateQuickAccess() {
    if (!dom.quickMonsters) return;
    
    if (player.monsterCards.length === 0) {
        dom.quickMonsters.innerHTML = '<div class="quick-empty">Нет карт монстров</div>';
        return;
    }
    
    dom.quickMonsters.innerHTML = player.monsterCards.map((monster, idx) => `
        <div class="quick-monster-card" data-monster="${idx}">
            <div class="quick-monster-icon">${monsterIcons[monster.name] || "👾"}</div>
            <div class="quick-monster-info">
                <div class="quick-monster-name">${monster.name}</div>
                <div class="quick-monster-power">💪 ${monster.power}</div>
            </div>
        </div>
    `).join('');
    
    document.querySelectorAll('.quick-monster-card').forEach(card => {
        card.removeEventListener('click', card._quickHandler);
        const handler = async () => {
            const idx = parseInt(card.dataset.monster);
            if (!isNaN(idx) && waitingFight && currentMonster) {
                await useQuickMonsterCard(idx);
            } else if (!waitingFight) {
                printMessage("⚠️ Открой дверь и встреть врага!");
            }
        };
        card.addEventListener('click', handler);
        card._quickHandler = handler;
    });
}

async function useQuickMonsterCard(idx) {
    if (!waitingFight || !currentMonster || isAnimating) return;
    
    isAnimating = true;
    blockInput(true);
    
    const usedMonster = player.monsterCards[idx];
    player.monsterCards.splice(idx, 1);
    updateUI();
    updateQuickAccess();
    
    await printMessage(`🃏 Ты призываешь ${usedMonster.name} против ${currentMonster.name}!`);
    await new Promise(r => setTimeout(r, 500));
    
    if (usedMonster.power >= currentMonster.power) {
        await printMessage(`✨ ${usedMonster.name} оказался сильнее! Победа без боя!`);
        
        const rewards = [];
        for (let i = 0; i < currentMonster.rewardsCount; i++) rewards.push(getRandomItem());
        await printMessage(`💀 Монстр повержен! Ты получаешь ${rewards.length} наград!`);
        
        if (dom.fightButtonsDiv) dom.fightButtonsDiv.style.display = 'none';
        if (dom.doorCard) dom.doorCard.style.display = 'none';
        showChests(rewards);
        
        waitingFight = false;
        currentMonster = null;
    } else {
        await printMessage(`💀 ${usedMonster.name} оказался слабее...`);
        await applyMonsterFailure(currentMonster);
        
        waitingFight = false;
        currentMonster = null;
        if (dom.fightButtonsDiv) dom.fightButtonsDiv.style.display = 'none';
        resetDoorDisplay();
    }
    
    isAnimating = false;
    blockInput(false);
}