// ---------- ТОРГОВЕЦ ----------
let traderItems = [];

function generateTraderItems() {
    traderItems = [];
    // 4-6 случайных предметов
    const itemCount = 4 + Math.floor(Math.random() * 3);
    
    // Смесь снаряжения и расходников
    const allItems = [...itemsPool.equipment, ...itemsPool.consumables];
    const shuffled = [...allItems].sort(() => 0.5 - Math.random());
    
    for (let i = 0; i < itemCount; i++) {
        let item = { ...shuffled[i] };
        item.price = getItemPrice(item);
        traderItems.push(item);
    }
}

function showTraderModal() {
    generateTraderItems();
    
    if (!dom.traderModal) return;
    
    // Отображаем предметы торговца
    const traderItemsContainer = document.getElementById('traderItemsList');
    if (traderItemsContainer) {
        traderItemsContainer.innerHTML = traderItems.map((item, idx) => `
            <div class="trader-item">
                <div class="trader-item-info">
                    <div class="trader-item-name">${item.name}</div>
                    <div class="trader-item-desc">${item.desc}</div>
                    <div class="trader-item-price">💰 ${item.price} золота</div>
                </div>
                <button class="trader-buy-btn" data-index="${idx}">Купить</button>
            </div>
        `).join('');
    }
    
    // Отображаем инвентарь игрока для продажи
    const playerInventoryContainer = document.getElementById('playerInventoryForSale');
    if (playerInventoryContainer) {
        if (player.inventory.length === 0) {
            playerInventoryContainer.innerHTML = '<div style="text-align:center; padding:20px;">Инвентарь пуст</div>';
        } else {
            playerInventoryContainer.innerHTML = player.inventory.map((item, idx) => `
                <div class="trader-item">
                    <div class="trader-item-info">
                        <div class="trader-item-name">${item.name}</div>
                        <div class="trader-item-desc">${item.desc}</div>
                        <div class="trader-item-price">💰 ${getItemPrice(item)} золота</div>
                    </div>
                    <button class="trader-sell-btn" data-index="${idx}">Продать</button>
                </div>
            `).join('');
        }
    }
    
    // Отображаем золото
    const goldDisplay = document.getElementById('traderGoldDisplay');
    if (goldDisplay) goldDisplay.innerText = player.gold;
    
    dom.traderModal.style.display = 'flex';
    
    // Обработчики покупки
    document.querySelectorAll('.trader-buy-btn').forEach(btn => {
        btn.onclick = () => {
            const idx = parseInt(btn.dataset.index);
            if (!isNaN(idx) && traderItems[idx]) {
                if (buyItem(traderItems[idx])) {
                    traderItems.splice(idx, 1);
                    showTraderModal(); // обновляем окно
                }
            }
        };
    });
    
    // Обработчики продажи
    document.querySelectorAll('.trader-sell-btn').forEach(btn => {
        btn.onclick = () => {
            const idx = parseInt(btn.dataset.index);
            if (!isNaN(idx) && player.inventory[idx]) {
                sellItem(player.inventory[idx], idx);
                showTraderModal(); // обновляем окно
            }
        };
    });
}

function closeTraderModal() {
    if (dom.traderModal) dom.traderModal.style.display = 'none';
    resetDoorDisplay();
    if (dom.doorCard) dom.doorCard.style.display = 'flex';
}