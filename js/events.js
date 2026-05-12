// ---------- DOM ЭЛЕМЕНТЫ ----------
function initDom() {
    dom = {
        levelSpan: document.getElementById('levelValue'),
        powerSpan: document.getElementById('powerValue'),
        curseSpan: document.getElementById('curseValue'),
        inventoryCountSpan: document.getElementById('inventoryCount'),
        monstersCountSpan: document.getElementById('monstersCount'),
        goldSpan: document.getElementById('goldValue'),
        inventoryBtn: document.getElementById('inventoryStat'),
        monstersStatBtn: document.getElementById('monstersStat'),
        curseStatBtn: document.getElementById('curseStat'),
        doorCard: document.getElementById('doorCard'),
        doorIcon: document.getElementById('doorIcon'),
        monsterIcon: document.getElementById('monsterIcon'),
        monsterNameBadge: document.getElementById('monsterNameBadge'),
        monsterNameText: document.getElementById('monsterNameText'),
        monsterPowerBadge: document.getElementById('monsterPowerBadge'),
        monsterPowerValue: document.getElementById('monsterPowerValue'),
        monsterFlavor: document.getElementById('monsterFlavor'),
        monsterFailure: document.getElementById('monsterFailure'),
        chestsContainer: document.getElementById('chestsContainer'),
        chestsGrid: document.getElementById('chestsGrid'),
        claimRewardsBtn: document.getElementById('claimRewardsBtn'),
        startGearPanel: document.getElementById('startGearPanel'),
        gearSelection: document.getElementById('gearSelection'),
        doorSelection: document.getElementById('doorSelection'),
        startDungeonBtn: document.getElementById('startDungeonBtn'),
        messageBox: document.getElementById('messageBox'),
        fightButtonsDiv: document.getElementById('fightButtons'),
        fightBtn: document.getElementById('fightBtn'),
        runBtn: document.getElementById('runBtn'),
        quickMonsters: document.getElementById('quickMonsters'),
        selectionCounter: document.getElementById('selectionCounter'),
        rewardModal: document.getElementById('rewardModal'),
        rewardsList: document.getElementById('rewardsList'),
        modalCloseBtn: document.getElementById('modalCloseBtn'),
        inventoryModal: document.getElementById('inventoryModal'),
        inventoryList: document.getElementById('inventoryList'),
        inventoryBonusDisplay: document.getElementById('inventoryBonusDisplay'),
        inventoryCloseBtn: document.getElementById('inventoryCloseBtn'),
        cursesModal: document.getElementById('cursesModal'),
        cursesList: document.getElementById('cursesList'),
        cursesTotalPenalty: document.getElementById('cursesTotalPenalty'),
        cursesCloseBtn: document.getElementById('cursesCloseBtn'),
        forceModal: document.getElementById('forceModal'),
        forceTitle: document.getElementById('forceTitle'),
        forceDesc: document.getElementById('forceDesc'),
        forceCloseBtn: document.getElementById('forceCloseBtn'),
        equipmentPanel: document.getElementById('equipmentPanel'),
        traderModal: document.getElementById('traderModal'),
        traderCloseBtn: document.getElementById('traderCloseBtn'),
        ringSlotModal: document.getElementById('ringSlotModal'),
        ringSlot1Btn: document.getElementById('ringSlot1Btn'),
        ringSlot2Btn: document.getElementById('ringSlot2Btn'),
        ringSlotCloseBtn: document.getElementById('ringSlotCloseBtn')
    };
}

// ---------- ОБРАБОТЧИКИ ----------
function initEvents() {
    // Табы инвентаря
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderInventory(btn.dataset.tab);
        });
    });
    
    // Кнопки
    if (dom.startDungeonBtn) dom.startDungeonBtn.addEventListener('click', startDungeon);
    if (dom.doorCard) dom.doorCard.addEventListener('click', openDoor);
    if (dom.fightBtn) dom.fightBtn.addEventListener('click', fight);
    if (dom.runBtn) dom.runBtn.addEventListener('click', runAway);
    if (dom.inventoryBtn) dom.inventoryBtn.addEventListener('click', () => { renderInventory('all'); renderEquipmentPanel(); if (dom.inventoryModal) dom.inventoryModal.style.display = 'flex'; });
    if (dom.monstersStatBtn) dom.monstersStatBtn.addEventListener('click', () => { renderInventory('monsters'); if (dom.inventoryModal) dom.inventoryModal.style.display = 'flex'; });
    if (dom.curseStatBtn) dom.curseStatBtn.addEventListener('click', showCursesModal);
    if (dom.claimRewardsBtn) dom.claimRewardsBtn.addEventListener('click', claimRewards);
    
    // Закрытие модальных окон
    if (dom.modalCloseBtn) dom.modalCloseBtn.onclick = () => { if (dom.rewardModal) dom.rewardModal.style.display = 'none'; };
    if (dom.forceCloseBtn) dom.forceCloseBtn.onclick = () => { if (dom.forceModal) dom.forceModal.style.display = 'none'; };
    if (dom.inventoryCloseBtn) dom.inventoryCloseBtn.onclick = () => { if (dom.inventoryModal) dom.inventoryModal.style.display = 'none'; };
    if (dom.cursesCloseBtn) dom.cursesCloseBtn.onclick = () => { if (dom.cursesModal) dom.cursesModal.style.display = 'none'; };
    if (dom.traderCloseBtn) dom.traderCloseBtn.onclick = () => { if (dom.traderModal) dom.traderModal.style.display = 'none'; resetDoorDisplay(); if (dom.doorCard) dom.doorCard.style.display = 'flex'; };
    
    // Закрытие по клику на фон
    const modals = [dom.rewardModal, dom.forceModal, dom.inventoryModal, dom.cursesModal, dom.traderModal];
    modals.forEach(m => {
        if (m) m.onclick = (e) => { if (e.target === m) m.style.display = 'none'; };
    });
    if (dom.ringSlot1Btn) dom.ringSlot1Btn.onclick = () => equipRingToSlot(equipmentSlots.RING1);
    if (dom.ringSlot2Btn) dom.ringSlot2Btn.onclick = () => equipRingToSlot(equipmentSlots.RING2);
    if (dom.ringSlotCloseBtn) dom.ringSlotCloseBtn.onclick = closeRingSlotModal;
    if (dom.ringSlotModal) dom.ringSlotModal.onclick = (e) => { if (e.target === dom.ringSlotModal) closeRingSlotModal(); };
}

// Делаем функции глобальными
window.renderGearSelection = renderGearSelection;
window.renderDoorSelection = renderDoorSelection;
window.updateStartButton = updateStartButton;
window.startDungeon = startDungeon;
window.updateQuickAccess = updateQuickAccess;
window.renderInventory = renderInventory;
window.renderEquipmentPanel = renderEquipmentPanel;
window.showCursesModal = showCursesModal;
window.claimRewards = claimRewards;
window.openDoor = openDoor;
window.fight = fight;
window.runAway = runAway;
window.useConsumable = useConsumable;
window.showTraderModal = showTraderModal;
window.closeTraderModal = closeTraderModal;

// ---------- ИНИЦИАЛИЗАЦИЯ ----------
function initGame() {
    initDom();
    
    // Проверка, что DOM элементы действительно существуют
    if (!dom.gearSelection || !dom.doorSelection) {
        console.error("DOM элементы не найдены!");
        return;
    }
    
    initEvents();
    initStartSelection();
    updateUI();
    updateQuickAccess();
    
    printMessage("🎮 Добро пожаловать! Выбери 5 предметов и 1 карту монстра, затем отправляйся в подземелье.");
}

// Запуск после полной загрузки DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    initGame();
}