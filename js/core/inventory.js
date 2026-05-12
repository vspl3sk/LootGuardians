// ---------- ПЕРЕМЕННЫЕ ДЛЯ ВЫБОРА КОЛЬЦА ----------
let pendingRingItem = null;
let pendingRingIndex = null;

// ---------- ИНВЕНТАРЬ ----------
function renderInventory(filter = 'all') {
    if (!dom.inventoryList || !dom.inventoryBonusDisplay) return;
    
    renderEquipmentPanel();
    
    let filtered = player.inventory;
    if (filter === 'equipment') filtered = player.inventory.filter(i => !i.consumable);
    else if (filter === 'consumable') filtered = player.inventory.filter(i => i.consumable);
    else if (filter === 'monsters') {
        dom.inventoryBonusDisplay.innerHTML = `👾 Карты монстров: ${player.monsterCards.length} шт. | 💰 Золото: ${player.gold}`;
        if (player.monsterCards.length === 0) {
            dom.inventoryList.innerHTML = '<div style="text-align:center;">Нет карт монстров</div>';
        } else {
            dom.inventoryList.innerHTML = player.monsterCards.map(m => `
                <div class="inventory-item inventory-item-monster">
                    <div class="inventory-item-info">
                        <div class="inventory-item-name">${m.name}</div>
                        <div class="inventory-item-desc">${m.flavor}</div>
                        <div class="monster-power-badge-inv">💪 Сила ${m.power}</div>
                    </div>
                </div>
            `).join('');
        }
        return;
    }
    
    let eqBonus = getEquipmentBonus();
    dom.inventoryBonusDisplay.innerHTML = `📦 Бонус от снаряжения: +${eqBonus} силы | 💪 База: ${player.basePower + player.level} | 💰 Золото: ${player.gold}`;
    
    if (filtered.length === 0) {
        dom.inventoryList.innerHTML = '<div style="text-align:center;">Пусто...<br><button class="inventory-sell-all-btn" style="margin-top:10px;">🗑️ Продать всё</button></div>';
        const sellAllBtn = document.querySelector('.inventory-sell-all-btn');
        if (sellAllBtn) sellAllBtn.onclick = () => sellAllItems();
        return;
    }
    
    dom.inventoryList.innerHTML = filtered.map((item, idx) => {
        const originalIndex = player.inventory.findIndex(i => i === item);
        const price = getItemPrice(item);
        const isRing = item.tag === itemTags.RING;
        const canEquip = !item.consumable && item.slot && !isRing;
        
        return `
            <div class="inventory-item">
                <div class="inventory-item-info">
                    <div class="inventory-item-name">${item.name}</div>
                    <div class="inventory-item-tag">${item.tag}</div>
                    <div class="inventory-item-desc">${item.desc}</div>
                    <div class="inventory-item-price">💰 ${price} золота</div>
                </div>
                <div class="inventory-item-actions">
                    ${item.consumable ? `<button class="inventory-item-use" data-index="${originalIndex}">🧪 Использовать</button>` : ''}
                    ${canEquip ? `<button class="inventory-item-equip" data-index="${originalIndex}" data-slot="${item.slot}">⚔️ Экипировать</button>` : ''}
                    ${isRing ? `<button class="inventory-item-equip-ring" data-index="${originalIndex}">💍 Экипировать кольцо</button>` : ''}
                    <button class="inventory-item-sell" data-index="${originalIndex}">💰 Продать</button>
                </div>
            </div>
        `;
    }).join('');
    
    document.querySelectorAll('.inventory-item-use').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            let idx = parseInt(btn.dataset.index);
            if (!isNaN(idx)) useConsumable(idx);
        };
    });
    
    document.querySelectorAll('.inventory-item-equip').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            let idx = parseInt(btn.dataset.index);
            let slot = btn.dataset.slot;
            if (!isNaN(idx) && slot) {
                const item = player.inventory[idx];
                equipItem(item, slot);
                renderInventory(document.querySelector('.tab-btn.active')?.dataset.tab || 'all');
            }
        };
    });
    
    // Обработка колец - показываем красивое модальное окно
    document.querySelectorAll('.inventory-item-equip-ring').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            let idx = parseInt(btn.dataset.index);
            if (!isNaN(idx)) {
                pendingRingItem = player.inventory[idx];
                pendingRingIndex = idx;
                showRingSlotModal();
            }
        };
    });
    
    document.querySelectorAll('.inventory-item-sell').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            let idx = parseInt(btn.dataset.index);
            if (!isNaN(idx)) {
                sellItem(player.inventory[idx], idx);
                renderInventory(document.querySelector('.tab-btn.active')?.dataset.tab || 'all');
            }
        };
    });
}

// ---------- МОДАЛЬНОЕ ОКНО ДЛЯ ВЫБОРА СЛОТА КОЛЬЦА ----------
function showRingSlotModal() {
    if (dom.ringSlotModal) dom.ringSlotModal.style.display = 'flex';
}

function closeRingSlotModal() {
    if (dom.ringSlotModal) dom.ringSlotModal.style.display = 'none';
    pendingRingItem = null;
    pendingRingIndex = null;
}

function equipRingToSlot(slot) {
    if (pendingRingItem && pendingRingIndex !== null) {
        // Удаляем из инвентаря
        player.inventory.splice(pendingRingIndex, 1);
        // Экипируем в выбранный слот
        equipItem(pendingRingItem, slot);
        closeRingSlotModal();
        renderInventory(document.querySelector('.tab-btn.active')?.dataset.tab || 'all');
        renderEquipmentPanel();
    }
}

// ---------- ОСТАЛЬНЫЕ ФУНКЦИИ (renderEquipmentPanel, sellAllItems, useConsumable) БЕЗ ИЗМЕНЕНИЙ ----------
function renderEquipmentPanel() {
    const container = document.getElementById('equipmentSlots');
    if (!container) return;
    
    const slotOrder = [
        equipmentSlots.HEAD,
        equipmentSlots.HANDS,
        equipmentSlots.LEGS,
        equipmentSlots.ARMOR,
        equipmentSlots.WEAPON,
        equipmentSlots.AMULET
    ];
    
    container.innerHTML = slotOrder.map(slot => {
        const item = equippedItems[slot];
        const hasItem = item !== null;
        return `
            <div class="equipment-slot">
                <div class="equipment-slot-name">${slotDisplayNames[slot]}</div>
                <div class="equipment-slot-item">
                    ${hasItem ? `
                        <div class="equipped-item">
                            ${item.name} ${item.powerBonus ? `+${item.powerBonus}` : ''}
                            <button class="unequip-btn" data-slot="${slot}">✖️</button>
                        </div>
                    ` : '<span class="empty-slot">пусто</span>'}
                </div>
            </div>
        `;
    }).join('');
    
    document.querySelectorAll('.unequip-btn').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            const slot = btn.dataset.slot;
            unequipItem(slot);
            renderInventory(document.querySelector('.tab-btn.active')?.dataset.tab || 'all');
            renderEquipmentPanel();
        };
    });
}

function sellAllItems() {
    if (player.inventory.length === 0) return;
    let totalGold = 0;
    for (let item of player.inventory) {
        totalGold += getItemPrice(item);
    }
    player.gold += totalGold;
    player.inventory = [];
    updateUI();
    printMessage(`💰 Ты продал всё за ${totalGold} золота!`);
    renderInventory(document.querySelector('.tab-btn.active')?.dataset.tab || 'all');
}

function useConsumable(index) {
    let item = player.inventory[index];
    if (!item || !item.consumable) return;
    if (isAnimating) { printMessage("⚠️ Подожди..."); return; }
    
    // Проверка на проклятие забывчивости
    if (hasForgetCurse) {
        printMessage("🧠 Проклятие рассеянности! Ты не можешь использовать предметы!");
        return;
    }
    
    if (item.tag === itemTags.CURSE_REMOVE) {
        isAnimating = true;
        if (item.removeCurse === "all") {
            let cnt = activeCurses.length;
            removeAllCurses();
            printMessage(`✨ ${item.name}! Снято ${cnt} проклятий!`);
        } else if (activeCurses.length > 0) {
            activeCurses.pop();
            updateCurseEffects();
            updateUI();
            printMessage(`✨ ${item.name}! Снято одно проклятие!`);
        } else {
            printMessage(`✨ ${item.name}! Но проклятий нет.`);
            isAnimating = false;
            player.inventory.splice(index, 1);
            updateUI();
            renderInventory(document.querySelector('.tab-btn.active')?.dataset.tab || 'all');
            return;
        }
        player.inventory.splice(index, 1);
        updateUI();
        renderInventory(document.querySelector('.tab-btn.active')?.dataset.tab || 'all');
        if (player.inventory.length === 0 && dom.inventoryModal) dom.inventoryModal.style.display = 'none';
        setTimeout(() => isAnimating = false, 300);
        return;
    }
    
    isAnimating = true;
    
    // Если мы в бою — добавляем в pendingConsumableBonus (бонус к текущему бою)
    if (waitingFight) {
        pendingConsumableBonus += item.powerBonus;
        printMessage(`✨ ${item.name}! +${item.powerBonus} к силе в этом бою!`);
        updateUI();  // ОБНОВЛЯЕМ UI СРАЗУ, ЧТОБЫ ВИДЕТЬ БОНУС
    } else {
        // Если не в бою — добавляем к temporaryBuff (бонус к следующему бою)
        player.temporaryBuff += item.powerBonus;
        printMessage(`✨ ${item.name}! +${item.powerBonus} к силе в следующем бою.`);
        updateUI();
    }
    
    player.inventory.splice(index, 1);
    updateUI();
    renderInventory(document.querySelector('.tab-btn.active')?.dataset.tab || 'all');
    if (player.inventory.length === 0 && dom.inventoryModal) dom.inventoryModal.style.display = 'none';
    setTimeout(() => isAnimating = false, 300);
}