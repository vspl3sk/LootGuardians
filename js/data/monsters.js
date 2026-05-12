// ---------- ИКОНКИ МОНСТРОВ ----------
const monsterIcons = {
    "Крысёныш-хулиган": "🐀", "Гнилой погань": "🍄", "Гоблин-недотёпа": "🐗",
    "Гоблин-разбойник": "🐗", "Крысо-воин": "🐀", "Гриб-поганка": "🍄",
    "Паучиха": "🕷️", "Тролль-амёба": "🧌", "Орк-разбойник": "⚔️",
    "Призрак": "👻", "Некромант": "🧙", "Эльф-лучник": "🏹",
    "Каменный голем": "🪨", "Дракон-детёныш": "🐉", "Крысиный король": "👑",
    "Механический страж": "🤖", "Древний ужас": "👁️", "Лич-повелитель": "💀"
};

// ---------- МОНСТРЫ (УСИЛЕНЫ) ----------
const monsters = [
    { 
        name: "🐀 Крысёныш-хулиган", power: 1, 
        flavor: "🐀 'Пи-пи-пи! Буду грызть твои ботинки!'", 
        failure: "😅 Крысёныш откусил шнурок! Ты потерял 5 золота", 
        failureEffect: { type: "lose_gold", amount: 5 }, 
        rewardsCount: 1 
    },
    { 
        name: "🍄 Гнилой погань", power: 1, 
        flavor: "🍄 'Я маленький, но вонючий!'", 
        failure: "🤧 Ты чихнул от запаха! Потеряй 1 зелье (если есть)", 
        failureEffect: { type: "lose_random_consumable" }, 
        rewardsCount: 1 
    },
    { 
        name: "🐗 Гоблин-недотёпа", power: 2, 
        flavor: "🐗 'Я щас... эээ... как дам!' (споткнулся)", 
        failure: "😂 Гоблин запутался в собственных ногах и убежал сам", 
        failureEffect: { type: "nothing" }, 
        rewardsCount: 1 
    },

    // Слабые (сила 4-8)
    { name: "Гоблин-разбойник", power: 4, flavor: "🫣 'Кошелёк или жизнь!'", failure: "Потеряй 20 золота", failureEffect: { type: "lose_gold", amount: 20 }, rewardsCount: 1 },
    { name: "Крысо-воин", power: 5, flavor: "⚔️ 'За сыр!'", failure: "Потеряй один расходник", failureEffect: { type: "lose_random_consumable" }, rewardsCount: 1 },
    { name: "Гриб-поганка", power: 6, flavor: "🍄 'Ядовитые споры!'", failure: "-2 к силе в следующем бою", failureEffect: { type: "power_penalty_next", amount: 2 }, rewardsCount: 1 },
    { name: "Паучиха", power: 8, flavor: "🫦 'Попался в сети!'", failure: "Потеряй сапоги", failureEffect: { type: "lose_tag", tag: itemTags.LEGS }, rewardsCount: 1 },
    
    // Средние (сила 10-15)
    { name: "Тролль-амёба", power: 10, flavor: "🤢 'Я везде!'", failure: "Потеряй шлем", failureEffect: { type: "lose_tag", tag: itemTags.HEAD }, rewardsCount: 1 },
    { name: "Орк-разбойник", power: 12, flavor: "📖 'Я читал про тебя!'", failure: "Потеряй уровень", failureEffect: { type: "lose_level", amount: 1 }, rewardsCount: 2 },
    { name: "Призрак", power: 13, flavor: "🌊 'Я был человеком...'", failure: "Проклятие страха", failureEffect: { type: "add_curse", curseType: "fear" }, rewardsCount: 2 },
    { name: "Некромант", power: 14, flavor: "📚 'Я выучил заклинание!'", failure: "Потеряй все расходники", failureEffect: { type: "lose_all_consumables" }, rewardsCount: 2 },
    { name: "Эльф-лучник", power: 15, flavor: "🎯 'Попал!'", failure: "Потеряй амулет", failureEffect: { type: "lose_tag", tag: itemTags.AMULET }, rewardsCount: 2 },
    
    // Сильные (сила 17-24)
    { name: "Каменный голем", power: 17, flavor: "🗿 'Ты не пройдёшь'", failure: "Потеряй перчатки и -1 уровень", failureEffect: { type: "lose_tag_and_level", tag: itemTags.HANDS, levelAmount: 1 }, rewardsCount: 2 },
    { name: "Дракон-детёныш", power: 20, flavor: "🐉 'Я ещё маленький!'", failure: "-2 уровня", failureEffect: { type: "lose_level", amount: 2 }, rewardsCount: 2 },
    { name: "Крысиный король", power: 22, flavor: "🐀 'Мои подданные!'", failure: "Потеряй 2 случайных предмета", failureEffect: { type: "lose_random_item", amount: 2 }, rewardsCount: 3 },
    
    // Боссы (сила 25-35)
    { name: "Механический страж", power: 25, flavor: "🔧 'Уничтожение!'", failure: "Потеряй всё снаряжение и 2 уровня", failureEffect: { type: "lose_all_equipment_and_levels", amount: 2 }, rewardsCount: 3 },
    { name: "Древний ужас", power: 30, flavor: "🌀 'Я вижу тебя...'", failure: "2 проклятия и -2 уровня", failureEffect: { type: "double_curse_and_levels", levelAmount: 2, curseCount: 2 }, rewardsCount: 3 },
    { name: "Лич-повелитель", power: 35, flavor: "📖 'Твоя душа моя!'", failure: "Потеряй всё снаряжение и 3 уровня", failureEffect: { type: "lose_all_equipment_and_levels", amount: 3 }, rewardsCount: 4 }
];