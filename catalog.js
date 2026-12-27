/**
 * Единый каталог платных предметов SnekuiVisual (точные SKU, совпадают с server.js и StoreEntitlements.java!).
 * Покупка любого предмета (например pet:meliodas или skin:sword:lostvayne) разблокирует ТОЛЬКО его.
 */
(() => {
  const mkPrices = (rub) => ({
    RUB: `${rub} ₽`,
    UAH: `${Math.max(10, Math.round(rub * 0.45))} ₴`,
    EUR: `${(rub / 100).toFixed(2)} €`,
    USD: `$${(rub / 92).toFixed(2)}`
  });

  const BASE_22 = [
    ["crimson",   "Алый Клинок",     49],
    ["sacred",    "Sacred Heart",    59],
    ["brimstone", "Бримстоун",       59],
    ["d6",        "The D6",          49],
    ["void",      "Бездна",          59],
    ["ice",       "Ледяной Клык",    49],
    ["emerald",   "Изумруд",         39],
    ["sakura",    "Сакура",          49],
    ["solar",     "Солнечный",       49],
    ["ichigo",    "Зангецу",         59],
    ["rukia",     "Шираюки",         59],
    ["aizen",     "Кёка Суйгецу",    59],
    ["neon",      "Неон Кибер",      49],
    ["royal",     "Королевский",     49],
    ["toxic",     "Токсик",          39],
    ["copper",    "Стимпанк",        39],
    ["shadow",    "Тень",            39],
    ["prism",     "Призма",          49],
    ["dragon",    "Дракон",          59],
    ["magma",     "Вулкан",          49],
    ["ghost",     "Призрак",         39],
    ["bloodmoon", "Кровь Луны",      59]
  ];

  const EXTRA_SWORDS = [
    ["moms_knife",  "Нож Матери",     69],
    ["katana_gold", "Зол. Одати",     69],
    ["lostvayne",   "Лоствейн",       79],
    ["berserk",     "Берсерк",        69],
    ["vampire",     "Реки Крови",     59],
    ["warden",      "Скалк-Клинок",   69],
    ["midas",       "Рапира Мидаса",  69],
    ["frostbite",   "Морозный Палач", 59],
    ["saber_red",   "Алый Световой",  79],
    ["amethyst",    "Аметист",        49]
  ];

  const PETS = [
    ["meliodas",    "Мелиодас",   79, "7DS · 3D-клинок Lostvayne"],
    ["hawk",        "Хоук",       59, "7DS · розовый свин-капитан"],
    ["king",        "Кинг",       79, "7DS · подушка Chastiefol"],
    ["isaac",       "Айзек",      49, "Isaac · чиби со слезами"],
    ["magdalene",   "Магдалина",  49, "Isaac · золотые локоны"],
    ["eve",         "Ева",        59, "Isaac · ворон Dead Bird"],
    ["lilith",      "Лилит",      69, "Isaac · мини-Инкуб"],
    ["azazel",      "Азазель",    69, "Isaac · летающие крылья"],
    ["incubus",     "Инкуб",      59, "Isaac · алый фамильяр"],
    ["forgotten",   "Форготен",   59, "Isaac · череп и дубина"],
    ["guppy",       "Гаппи",      59, "Isaac · кот-смокинг"],
    ["kon",         "Кон",        49, "Bleach · плюшевый лев"],
    ["rukia",       "Рукия",      69, "Bleach · Sode no Shirayuki"],
    ["ichigo",      "Ичиго",      79, "Bleach · огромный Zangetsu"],
    ["hollow_mini", "Пустой",     69, "Bleach · маска Пустого"],
    ["aizen",       "Айзен",      79, "Bleach · плащ капитана"]
  ];

  const ITEMS = [];
  const push = (id, cat, name, priceRub, desc, img) => {
    ITEMS.push({ id, cat, name, priceRub, prices: mkPrices(priceRub), desc, img: img || "" });
  };

  // Pets (16)
  PETS.forEach(([id, name, rub, desc]) => {
    push(`pet:${id}`, "pet", name, rub, `${desc}. Открывает только этого питомца.`, `assets/pets/${id}.png`);
  });

  // Wings (6)
  [
    ["angel", "Крылья Ангела", 79], ["devil", "Крылья Дьявола", 79], ["butterfly", "Бабочка", 69],
    ["shinigami", "Синигами", 89], ["seraphim", "Крылья Серафима", 99], ["void_rift", "Разлом Бездны", 99]
  ].forEach(([id, name, rub]) => push(`wing:${id}`, "wing", name, rub, "3D-крылья за спиной с градиентом."));

  // Ears / Head (7)
  [
    ["cat", "Ушки котика", 49], ["bunny", "Ушки зайки", 49], ["devil_horns", "Рожки дьявола", 59],
    ["halo", "Нимб", 59], ["crown", "Корона", 69], ["china_hat", "Китай-шляпа", 59], ["snake_neck", "Змея на шее", 79]
  ].forEach(([id, name, rub]) => push(`ears:${id}`, "ears", name, rub, "3D-аксессуар головы / шеи."));

  // Masks (5)
  [
    ["hollow", "Маска Пустого", 79], ["kitsune", "Кицунэ", 69], ["isaac_cry", "Айзек (слёзы)", 59],
    ["visor", "Кибер-визор", 59], ["oni", "Демон Они", 79]
  ].forEach(([id, name, rub]) => push(`mask:${id}`, "mask", name, rub, "3D-маска на лице."));

  // Suits / Capes (4)
  [
    ["cape_sacred", "Плащ Sacred", 79], ["cape_brim", "Плащ Brimstone", 79],
    ["shinigami", "Костюм Синигами", 89], ["void", "Плащ Бездны", 89]
  ].forEach(([id, name, rub]) => push(`suit:${id}`, "suit", name, rub, "3D-плащ / накидка."));

  // Gloves (6)
  [
    ["glow_ring", "Энерго-кольца", 49], ["gauntlet", "Латные перчатки", 59], ["claws", "Когти", 69],
    ["bandage", "Бинты", 49], ["boxing", "Боксёрские", 59], ["sacred_cuff", "Ангельские", 69]
  ].forEach(([id, name, rub]) => push(`glove:${id}`, "glove", name, rub, "Видны от 1-го лица с градиентом."));

  // Bankai (3)
  [
    ["byakuya", "Банкай: Бьякуя", 89], ["ichigo", "Банкай: Ичиго", 89], ["mayuri", "Банкай: Маюри", 89]
  ].forEach(([id, name, rub]) => push(`bankai:${id}`, "bankai", name, rub, "Эффект активации Банкай (виден друзьям)."));

  // Swords (32)
  [...BASE_22, ...EXTRA_SWORDS].forEach(([id, name, rub]) => {
    push(`skin:sword:${id}`, "sword", name, rub, "3D-модель меча. Разблокирует только этот скин.", `assets/catalog/skin_sword_${id}.png`);
  });
  // Crossbows (22) — Bows, Axes, Pickaxes removed; Armor, Totems & Potions are FREE for everyone!
  BASE_22.forEach(([id, name, rub]) => {
    const p = Math.max(29, rub - 10);
    push(`skin:crossbow:${id}`, "crossbow", `Арбалет · ${name}`, p, "3D-модель арбалета (×6 состояний).", `assets/catalog/skin_crossbow_${id}_arrow.png`);
  });

  const CATEGORIES = [
    ["pet", "Питомцы (16)"],
    ["sword", "Мечи (32)"],
    ["crossbow", "Арбал. (22)"],
    ["wing", "Крылья (6)"],
    ["ears", "Голова (7)"],
    ["mask", "Маски (5)"],
    ["suit", "Плащи (4)"],
    ["glove", "Перчатки (6)"],
    ["bankai", "Банкай (3)"]
  ];

  const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  window.SNEKUI_CATALOG = { ITEMS, CATEGORIES, byId, mkPrices };
})();
