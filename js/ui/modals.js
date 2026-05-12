// ---------- МОДАЛЬНЫЕ ОКНА ----------
function showChests(rewards) {
    pendingRewards = rewards;
    if (dom.chestsGrid) {
        dom.chestsGrid.innerHTML = rewards.map((_, i) => `
            <div class="chest-item">
                <div class="chest-icon">🎁</div>
                <div class="chest-label">Сундук ${i+1}</div>
            </div>
        `).join('');
    }
    if (dom.chestsContainer) dom.chestsContainer.style.display = 'block';
    if (dom.doorCard) dom.doorCard.style.display = 'none';
}

async function claimRewards() {
    if (isAnimating || pendingRewards.length === 0) return;
    isAnimating = true;
    blockInput(true);
    
    await printMessage("📦 Забираю награды...");
    for (const reward of pendingRewards) player.inventory.push(reward);
    await printMessage(`✨ Получено ${pendingRewards.length} предметов!`);
    updateUI();
    
    // Показать список наград
    if (dom.rewardsList) {
        dom.rewardsList.innerHTML = pendingRewards.map(r => `
            <div class="reward-item">
                <strong>${r.name}</strong> — ${r.desc}
            </div>
        `).join('');
    }
    if (dom.rewardModal) dom.rewardModal.style.display = 'flex';
    
    await new Promise(resolve => {
        let check = setInterval(() => {
            if (dom.rewardModal && dom.rewardModal.style.display === 'none') {
                clearInterval(check);
                resolve();
            }
        }, 100);
    });
    
    pendingRewards = [];
    if (dom.chestsContainer) dom.chestsContainer.style.display = 'none';
    resetDoorDisplay();
    if (dom.doorCard) dom.doorCard.style.display = 'flex';
    isAnimating = false;
    blockInput(false);
}

function showCursesModal() {
    if (!dom.cursesList || !dom.cursesTotalPenalty) return;
    
    if (activeCurses.length === 0) {
        dom.cursesList.innerHTML = '<div style="text-align:center;">Нет проклятий ✨</div>';
        dom.cursesTotalPenalty.innerHTML = 'Общий штраф: 0';
    } else {
        dom.cursesList.innerHTML = activeCurses.map(c => `
            <div class="curse-item">
                <div class="curse-name">${c.name}</div>
                <div class="curse-desc">${c.desc}</div>
                ${c.penalty ? `<div class="curse-penalty">Штраф: -${c.penalty} к силе</div>` : ''}
            </div>
        `).join('');
        dom.cursesTotalPenalty.innerHTML = `😈 Общий штраф: -${getTotalCursePenalty()} к силе`;
    }
    if (dom.cursesModal) dom.cursesModal.style.display = 'flex';
}