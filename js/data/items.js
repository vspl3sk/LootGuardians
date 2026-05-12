// ---------- ТИПЫ ПРЕДМЕТОВ ----------
const itemTags = {
    HEAD: "голова", HANDS: "руки", LEGS: "ноги", ARMOR: "броня",
    WEAPON: "оружие", AMULET: "амулет",
    CONSUMABLE: "расходник", CURSE_REMOVE: "снятие проклятий"
};

// ---------- СЛОТЫ ЭКИПИРОВКИ (6 слотов, убраны кольца) ----------
const equipmentSlots = {
    HEAD: "head",
    HANDS: "hands",
    LEGS: "legs",
    ARMOR: "armor",
    WEAPON: "weapon",
    AMULET: "amulet"
};

const slotDisplayNames = {
    [equipmentSlots.HEAD]: "🧢 Шлем",
    [equipmentSlots.HANDS]: "🧤 Перчатки",
    [equipmentSlots.LEGS]: "👢 Сапоги",
    [equipmentSlots.ARMOR]: "🛡️ Броня",
    [equipmentSlots.WEAPON]: "⚔️ Оружие",
    [equipmentSlots.AMULET]: "📿 Амулет"
};

// НОВЫЕ ЦЕНЫ
function getItemPrice(item) {
    if (item.price) return item.price;
    const prices = { 0: 50, 1: 150, 2: 350 };
    return prices[item.powerBonus] || 50;
}

// ---------- ИКОНКИ ПРЕДМЕТОВ ----------
const itemIcons = {
    "Ржавый меч": "🗡️", "Стальной меч": "🗡️", "Кожаная броня": "🧥",
    "Кольчуга": "🛡️", "Шлем новичка": "🧢", "Шлем храбреца": "🧢",
    "Поножи": "🧤", "Сапоги": "👢", "Сапоги скорости": "👢",
    "Медный амулет": "📿", "Амулет воина": "📿",
    "Малое зелье силы": "🧪", "Большое зелье силы": "🧪",
    "Свиток ярости": "📜", "Эликсир грома": "⚡",
    "Свиток очищения": "📜", "Великий свиток очищения": "📜"
};

// ---------- ПУЛ ПРЕДМЕТОВ (ОСЛАБЛЕННЫЕ БОНУСЫ) ----------
const itemsPool = {
    equipment: [
        // Оружие (только +1/+2)
        { name: "Ржавый меч", tag: itemTags.WEAPON, powerBonus: 1, desc: "+1 к силе", slot: equipmentSlots.WEAPON, price: 150 },
        { name: "Стальной меч", tag: itemTags.WEAPON, powerBonus: 2, desc: "+2 к силе", slot: equipmentSlots.WEAPON, price: 350 },
        
        // Броня (только +1/+2)
        { name: "Кожаная броня", tag: itemTags.ARMOR, powerBonus: 1, desc: "+1 к силе", slot: equipmentSlots.ARMOR, price: 150 },
        { name: "Кольчуга", tag: itemTags.ARMOR, powerBonus: 2, desc: "+2 к силе", slot: equipmentSlots.ARMOR, price: 350 },
        
        // Шлемы
        { name: "Шлем новичка", tag: itemTags.HEAD, powerBonus: 0, desc: "без бонуса", slot: equipmentSlots.HEAD, price: 50 },
        { name: "Шлем храбреца", tag: itemTags.HEAD, powerBonus: 1, desc: "+1 к силе", slot: equipmentSlots.HEAD, price: 150 },
        
        // Перчатки
        { name: "Перчатки", tag: itemTags.HANDS, powerBonus: 0, desc: "без бонуса", slot: equipmentSlots.HANDS, price: 50 },
        
        // Сапоги
        { name: "Сапоги", tag: itemTags.LEGS, powerBonus: 0, desc: "без бонуса", slot: equipmentSlots.LEGS, price: 50 },
        { name: "Сапоги скорости", tag: itemTags.LEGS, powerBonus: 1, desc: "+1 к силе", slot: equipmentSlots.LEGS, price: 150 },
        
        // Амулеты
        { name: "Медный амулет", tag: itemTags.AMULET, powerBonus: 0, desc: "без бонуса", slot: equipmentSlots.AMULET, price: 50 },
        { name: "Амулет воина", tag: itemTags.AMULET, powerBonus: 1, desc: "+1 к силе", slot: equipmentSlots.AMULET, price: 150 },
        
        // Бесполезные вещи (только на продажу)
        { name: "Плащ теней", tag: null, powerBonus: 0, desc: "Не даёт бонуса", slot: null, price: 30 }
    ],
    consumables: [
        { name: "Малое зелье силы", tag: itemTags.CONSUMABLE, powerBonus: 2, desc: "+2 к силе на бой", consumable: true, price: 100 },
        { name: "Большое зелье силы", tag: itemTags.CONSUMABLE, powerBonus: 3, desc: "+3 к силе на бой", consumable: true, price: 200 },
        { name: "Свиток ярости", tag: itemTags.CONSUMABLE, powerBonus: 3, desc: "+3 к силе на бой", consumable: true, price: 180 },
        { name: "Эликсир грома", tag: itemTags.CONSUMABLE, powerBonus: 4, desc: "+4 к силе на бой", consumable: true, price: 300 },
        { name: "Свиток очищения", tag: itemTags.CURSE_REMOVE, powerBonus: 0, desc: "Снимает одно проклятие", consumable: true, removeCurse: "single", price: 250 },
        { name: "Великий свиток очищения", tag: itemTags.CURSE_REMOVE, powerBonus: 0, desc: "Снимает ВСЕ проклятия", consumable: true, removeCurse: "all", price: 600 }
    ]
};