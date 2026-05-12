// ---------- ГЕНЕРАЦИЯ СОДЕРЖИМОГО ДВЕРИ ----------
function generateRandomDoorContent() {
    let roll = Math.floor(Math.random() * 100);
    
// НОВЫЕ ШАНСЫ:
    // 45% монстр, 15% проклятие, 20% предмет, 15% пусто, 5% торговец (уже отдельно)
    if (roll < 45) {        // 45% монстры
        let filtered = monsters.filter(m => m.power <= player.level + 8);
        if (filtered.length === 0) filtered = monsters;
        let monster = { ...filtered[Math.floor(Math.random() * filtered.length)] };
        return { type: "monster", monster: monster };
    } 
    else if (roll < 60) {   // 15% проклятия (было 25)
        let curse = getRandomCurse();
        return { type: "curse", curse: curse };
    } 
    else if (roll < 80) {   // 20% предметы (свитки/зелья)
        let item = getRandomItem();
        return { type: "scroll", item: item };
    } 
    else {                  // 20% пустая комната (было 15)
        return { type: "empty" };
    }
}

// ---------- ОТКРЫТИЕ ДВЕРИ ----------
async function openDoor() {
    if (waitingFight || isAnimating) {
        if (waitingFight) await printMessage("⚠️ Сначала закончи бой!");
        return;
    }
    
    isAnimating = true;
    blockInput(true);
    
    // Применяем проклятие пустого кошелька при открытии двери
    if (hasEmptyPurseCurse) {
        applyEmptyPurseCurse();
    }

    // 10% шанс встретить торговца
    const traderChance = Math.random() < 0.08;
    
    if (traderChance) {
        if (dom.doorCard) dom.doorCard.classList.add('door-open');
        await printMessage("🔓 Открываю дверь...");
        await new Promise(r => setTimeout(r, 800));
        
        await printMessage("🧙‍♂️ Ты встретил Странствующего Торговца!");
        await printMessage("💰 Он предлагает купить или продать снаряжение.");
        
        showTraderModal();
        
        if (dom.doorCard) dom.doorCard.classList.remove('door-open');
        isAnimating = false;
        blockInput(false);
        return;
    }
    
    // Генерируем содержимое двери
    const doorContent = generateRandomDoorContent();
    
    if (dom.doorCard) dom.doorCard.classList.add('door-open');
    await printMessage("🔓 Открываю дверь...");
    await new Promise(r => setTimeout(r, 800));
    
    if (doorContent.type === "monster") {
        // ВСТРЕТИЛ МОНСТРА
        currentMonster = doorContent.monster;
        
        // После того как показан монстр, перед кнопками боя:
        if (pendingConsumableBonus > 0) {
            const bonusDiv = document.createElement('div');
            bonusDiv.className = 'active-bonus-badge';
            bonusDiv.innerHTML = `✨ Активный бонус: +${pendingConsumableBonus} к силе!`;
            if (dom.monsterFlavor && dom.monsterFlavor.parentNode) {
                dom.monsterFlavor.parentNode.insertBefore(bonusDiv, dom.monsterFlavor);
                setTimeout(() => bonusDiv.remove(), 3000);
            }
        }

        // Применяем проклятие близорукости (увеличивает силу монстра)
        let monsterBonus = 0;
        for (const curse of activeCurses) {
            if (curse.type === 'myopia') {
                monsterBonus += (curse.monsterPowerBonus || 2);
            }
        }
        let displayMonsterPower = currentMonster.power + monsterBonus;

        if (dom.monsterPowerValue) dom.monsterPowerValue.innerText = displayMonsterPower;
        if (dom.monsterPowerBadge) dom.monsterPowerBadge.style.display = 'flex';
        
        if (dom.doorIcon) dom.doorIcon.style.display = 'none';
        if (dom.monsterIcon) {
            dom.monsterIcon.style.display = 'flex';
            dom.monsterIcon.innerHTML = monsterIcons[currentMonster.name] || "👾";
        }
        if (dom.monsterNameText) dom.monsterNameText.innerText = currentMonster.name;
        if (dom.monsterNameBadge) dom.monsterNameBadge.style.display = 'flex';
        if (dom.monsterPowerValue) dom.monsterPowerValue.innerText = displayMonsterPower;
        if (dom.monsterPowerBadge) dom.monsterPowerBadge.style.display = 'flex';
        if (dom.monsterFlavor) {
            dom.monsterFlavor.innerHTML = currentMonster.flavor;
            dom.monsterFlavor.style.display = 'block';
        }
        if (dom.monsterFailure) {
            dom.monsterFailure.innerHTML = `⚠️ При побеге/поражении: ${currentMonster.failure}`;
            dom.monsterFailure.style.display = 'block';
        }
        
        // Если есть бонус от близорукости, показываем иконку
        if (monsterBonus > 0) {
            const myopiaDiv = document.createElement('div');
            myopiaDiv.className = 'myopia-badge';
            myopiaDiv.innerHTML = `👁️ Близорукость: монстр сильнее на +${monsterBonus}`;
            if (dom.monsterFlavor && dom.monsterFlavor.parentNode) {
                dom.monsterFlavor.parentNode.insertBefore(myopiaDiv, dom.monsterFlavor);
                setTimeout(() => myopiaDiv.remove(), 5000);
            }
        }




        
        if (dom.doorCard) dom.doorCard.classList.add('monster-appear');
        await printMessage(`⚠️ МОНСТР: ${currentMonster.name} (сила ${displayMonsterPower})!`);
        await printMessage(currentMonster.flavor);
        
        // Проверка на проклятие невезения
        await checkBadLuckCurse();
        
        // Форс-мажор (20% шанс)
        // Форс-мажор (20% шанс)
        if (Math.random() < 0.2) {
            let events = [
                { name: "💥 Обвал", desc: "-2 к силе", penalty: -2 },      // штраф = -2
                { name: "✨ Фонтан", desc: "+2 к силе", penalty: 2 }       // бонус = +2
            ];
            let event = events[Math.floor(Math.random() * events.length)];
            
            if (dom.forceTitle) dom.forceTitle.innerText = event.name;
            if (dom.forceDesc) dom.forceDesc.innerText = event.desc;
            if (dom.forceModal) dom.forceModal.style.display = 'flex';
            
            await new Promise(resolve => {
                let check = setInterval(() => {
                    if (dom.forceModal && dom.forceModal.style.display === 'none') {
                        clearInterval(check);
                        resolve();
                    }
                }, 100);
                setTimeout(() => {
                    clearInterval(check);
                    if (dom.forceModal) dom.forceModal.style.display = 'none';
                    resolve();
                }, 3000);
            });
            
            // ПРЯМОЕ ПРИСВОЕНИЕ: штраф отрицательный, бонус положительный
            currentForcePenalty = event.penalty;
            
            // Показываем эффект на карточке монстра
            const forceEffectDiv = document.createElement('div');
            forceEffectDiv.className = 'force-effect-badge';
            forceEffectDiv.innerHTML = event.penalty < 0 ? `⚠️ ${event.name} ${event.penalty} к силе` : `✨ ${event.name} +${event.penalty} к силе`;
            if (dom.monsterFlavor && dom.monsterFlavor.parentNode) {
                dom.monsterFlavor.parentNode.insertBefore(forceEffectDiv, dom.monsterFlavor.nextSibling);
                setTimeout(() => forceEffectDiv.remove(), 5000);
            }
            
            await printMessage(`⚠️ ${event.desc} ${event.penalty < 0 ? event.penalty : '+' + event.penalty} к силе!`);
            
            // ОБНОВЛЯЕМ UI
            updateUI();
        }
        
        await printMessage(`⚔️ Выбери действие: сражайся или беги! Карта монстра внизу поможет.`);
        await new Promise(r => setTimeout(r, 300));
        if (dom.doorCard) dom.doorCard.classList.remove('monster-appear');
        
        waitingFight = true;
        if (dom.fightButtonsDiv) dom.fightButtonsDiv.style.display = "flex";
        
    } else if (doorContent.type === "curse") {
        // ВСТРЕТИЛ ПРОКЛЯТИЕ
        if (dom.doorIcon) dom.doorIcon.style.display = 'none';
        if (dom.monsterIcon) {
            dom.monsterIcon.style.display = 'flex';
            dom.monsterIcon.innerHTML = "😈";
        }
        if (dom.monsterNameText) dom.monsterNameText.innerText = doorContent.curse.name;
        if (dom.monsterNameBadge) dom.monsterNameBadge.style.display = 'flex';
        if (dom.monsterFlavor) {
            dom.monsterFlavor.innerHTML = doorContent.curse.desc;
            dom.monsterFlavor.style.display = 'block';
        }
        if (dom.monsterFailure) {
            dom.monsterFailure.style.display = 'none';
        }
        if (dom.monsterPowerBadge) dom.monsterPowerBadge.style.display = 'none';
        
        if (dom.doorCard) dom.doorCard.classList.add('monster-appear');
        await printMessage(`😈 ${doorContent.curse.name}!`);
        await printMessage(doorContent.curse.desc);
        
        // Применяем проклятие
        activeCurses.push({ ...doorContent.curse });
        updateCurseEffects();
        updateUI();
        
        let penaltyText = doorContent.curse.penalty ? `-${doorContent.curse.penalty} к силе` : "";
        await printMessage(`😭 Ты получил проклятие! ${doorContent.curse.name} ${penaltyText}`);
        await new Promise(r => setTimeout(r, 800));
        if (dom.doorCard) dom.doorCard.classList.remove('monster-appear');
        
        // Возвращаем дверь
        resetDoorDisplay();
        
    } else if (doorContent.type === "scroll") {
        // ВСТРЕТИЛ СВИТОК/ЗЕЛЬЕ
        if (dom.doorIcon) dom.doorIcon.style.display = 'none';
        if (dom.monsterIcon) {
            dom.monsterIcon.style.display = 'flex';
            dom.monsterIcon.innerHTML = "📦";
        }
        if (dom.monsterNameText) dom.monsterNameText.innerText = doorContent.item.name;
        if (dom.monsterNameBadge) dom.monsterNameBadge.style.display = 'flex';
        if (dom.monsterFlavor) {
            dom.monsterFlavor.innerHTML = doorContent.item.desc;
            dom.monsterFlavor.style.display = 'block';
        }
        if (dom.monsterFailure) {
            dom.monsterFailure.style.display = 'none';
        }
        if (dom.monsterPowerBadge) dom.monsterPowerBadge.style.display = 'none';
        
        if (dom.doorCard) dom.doorCard.classList.add('monster-appear');
        await printMessage(`📜 Ты нашёл ${doorContent.item.name}!`);
        await printMessage(doorContent.item.desc);
        
        // Добавляем в инвентарь
        player.inventory.push({ ...doorContent.item });
        updateUI();
        
        await printMessage(`✨ ${doorContent.item.name} добавлен в инвентарь!`);
        await new Promise(r => setTimeout(r, 800));
        if (dom.doorCard) dom.doorCard.classList.remove('monster-appear');
        
        // Возвращаем дверь
        resetDoorDisplay();
        
    } else {
        // ПУСТАЯ КОМНАТА
        if (dom.doorIcon) dom.doorIcon.style.display = 'none';
        if (dom.monsterIcon) {
            dom.monsterIcon.style.display = 'flex';
            dom.monsterIcon.innerHTML = "🍂";
        }
        if (dom.monsterNameText) dom.monsterNameText.innerText = "Пустая комната";
        if (dom.monsterNameBadge) dom.monsterNameBadge.style.display = 'flex';
        if (dom.monsterFlavor) {
            dom.monsterFlavor.innerHTML = "Здесь никого нет...";
            dom.monsterFlavor.style.display = 'block';
        }
        if (dom.monsterFailure) {
            dom.monsterFailure.style.display = 'none';
        }
        if (dom.monsterPowerBadge) dom.monsterPowerBadge.style.display = 'none';
        
        if (dom.doorCard) dom.doorCard.classList.add('monster-appear');
        await printMessage(`🍂 Пустая комната...`);
        await printMessage(`Ничего не произошло.`);
        await new Promise(r => setTimeout(r, 600));
        if (dom.doorCard) dom.doorCard.classList.remove('monster-appear');
        
        // Возвращаем дверь
        resetDoorDisplay();
    }
    
    if (dom.doorCard) dom.doorCard.classList.remove('door-open');
    isAnimating = false;
    blockInput(false);
}