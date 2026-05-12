// ---------- СТАРТОВЫЙ ЭКРАН ----------
function initStartSelection() {
    allGearItems = [...itemsPool.equipment, ...itemsPool.consumables].sort(() => 0.5 - Math.random()).slice(0, 6);
    allMonsterCards = [...monsters].sort(() => 0.5 - Math.random()).slice(0, 2);
    
    selectedGearIndices.clear();
    selectedMonsterIndices.clear();
    selectedGearCount = 0;
    selectedMonsterCount = 0;
    renderGearSelection();
    renderDoorSelection();
    updateStartButton();
}

function renderGearSelection() {
    if (!dom.gearSelection) return;
    dom.gearSelection.innerHTML = allGearItems.map((item, idx) => `
        <div class="gear-card ${selectedGearIndices.has(idx) ? 'selected' : ''}" data-gear="${idx}">
            <div class="gear-icon">${itemIcons[item.name] || "📦"}</div>
            <div class="gear-name">${item.name}</div>
            <div class="gear-desc">${item.desc}</div>
        </div>
    `).join('');
    
    document.querySelectorAll('.gear-card').forEach(card => {
        card.removeEventListener('click', card._gearHandler);
        const handler = (e) => {
            e.stopPropagation();
            const idx = parseInt(card.dataset.gear);
            if (selectedGearIndices.has(idx)) {
                selectedGearIndices.delete(idx);
                selectedGearCount--;
                card.classList.remove('selected');
            } else if (selectedGearCount < 2) {
                selectedGearIndices.add(idx);
                selectedGearCount++;
                card.classList.add('selected');
            }
            updateStartButton();
        };
        card.addEventListener('click', handler);
        card._gearHandler = handler;
    });
}

function renderDoorSelection() {
    if (!dom.doorSelection) return;
    dom.doorSelection.innerHTML = allMonsterCards.map((monster, idx) => `
        <div class="door-card-start ${selectedMonsterIndices.has(idx) ? 'selected' : ''}" data-door="${idx}">
            <div class="gear-icon">${monsterIcons[monster.name] || "👾"}</div>
            <div class="gear-name">${monster.name}</div>
            <div class="gear-desc">💪 ${monster.power}</div>
        </div>
    `).join('');
    
    document.querySelectorAll('.door-card-start').forEach(card => {
        card.removeEventListener('click', card._monsterHandler);
        const handler = (e) => {
            e.stopPropagation();
            const idx = parseInt(card.dataset.door);
            if (selectedMonsterIndices.has(idx)) {
                selectedMonsterIndices.delete(idx);
                selectedMonsterCount--;
                card.classList.remove('selected');
            } else if (selectedMonsterCount < 1) {
                selectedMonsterIndices.add(idx);
                selectedMonsterCount++;
                card.classList.add('selected');
            }
            updateStartButton();
        };
        card.addEventListener('click', handler);
        card._monsterHandler = handler;
    });
}

function updateStartButton() {
    if (!dom.selectionCounter || !dom.startDungeonBtn) return;
    dom.selectionCounter.innerHTML = `Выбрано предметов: ${selectedGearCount}/2 | Монстров: ${selectedMonsterCount}/1`;
    dom.startDungeonBtn.disabled = !(selectedGearCount === 2 && selectedMonsterCount === 1);
}

function startDungeon() {
    selectedGearIndices.forEach(idx => player.inventory.push({ ...allGearItems[idx] }));
    selectedMonsterIndices.forEach(idx => player.monsterCards.push({ ...allMonsterCards[idx] }));
    updateUI();
    updateQuickAccess();
    if (dom.startGearPanel) dom.startGearPanel.style.display = 'none';
    if (dom.doorCard) dom.doorCard.style.display = 'flex';
    printMessage("🎒 Ты экипирован! Карта монстра внизу — используй как подкрепление. Нажми на дверь!");
}