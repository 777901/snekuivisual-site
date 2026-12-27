/**
 * Настройки сайта продаж SnekuiVisual — меняй цены, способы оплаты и контакты прямо здесь!
 *
 * ВАЖНО:
 * - НИКОГДА не вписывай сюда CVV, PIN или дату действия карты.
 * - Чтобы принимать оплату АВТОМАТИЧЕСКИ (СБП, МИР, Visa, ЕРИП, Криптобот),
 *   подключи платёжный агрегатор (например, Lava.top / FreeKassa / CryptoBot / Tribute / Millida)
 *   и вставь свою платёжную ссылку в поле `url` у нужного способа ниже.
 * - Для ручной оплаты можно указать `requisites` (номер карты / адрес кошелька) и `recipient`.
 */
window.SNEKUI_CONFIG = {
  brand: "SnekuiVisual",
  githubRepo: "777901/SnekuiVisual",
  fallbackVersion: "v1.0.2",
  versions: ["1.21.11", "1.21.4", "1.19.2", "1.16.5"],
  defaultCurrency: "RUB",

  // URL твоего бэкенда (из папки server/), например: "https://api.snekuivisual.fun".
  // Пока пусто — работает честный локальный Sandbox/демо-режим прямо на сайте (без ввода карт и без Telegram!).
  apiBase: "",

  // Контакты для выдачи ключа и поддержки
  links: {
    telegram: "https://t.me/your_snekui_shop",
    discord: "https://discord.gg/your_invite",
    funpay: "https://funpay.com/",
    boosty: "https://boosty.to/",
    github: "https://github.com/777901/SnekuiVisual/releases/latest"
  },

  // Способы оплаты в окне «Оплата заказа».
  // live: true — реально поддерживаются server/server.js (plata by mono + @CryptoBot).
  // Когда apiBase заполнен, в окне оплаты остаются только live: true способы (без мёртвых кнопок!).
  paymentMethods: [
    { id: "sbp",       name: "СБП",                  sub: "Быстрый перевод по номеру",        currency: "RUB", badges: [],                         live: false, url: "", requisites: "", recipient: "" },
    { id: "sbp2",      name: "СБП — запасной",       sub: "Резервный шлюз СБП",               currency: "RUB", badges: [],                         live: false, url: "", requisites: "", recipient: "" },
    { id: "rf_card",   name: "Карты РФ",             sub: "Т-Банк / Сбер / любой банк РФ",    currency: "RUB", badges: ["MIR", "VISA", "MC"],      live: false, url: "", requisites: "", recipient: "" },
    { id: "ua_card",   name: "Monobank / Карта Украины", sub: "plata by mono (Visa / MC / Apple Pay / GPay)", currency: "UAH", badges: ["UAH", "VISA", "MC"], live: true, url: "", requisites: "", recipient: "" },
    { id: "int_card",  name: "Зарубежная карта",     sub: "Visa / Mastercard / Apple Pay",    currency: "USD", badges: ["VISA", "MC"],             live: true, url: "", requisites: "", recipient: "" },
    { id: "by_card",   name: "Карта банка Беларуси", sub: "Беларусь · Visa / Mastercard",     currency: "EUR", badges: ["VISA", "MC"],             live: false, url: "", requisites: "", recipient: "" },
    { id: "erip",      name: "ЕРИП (Беларусь)",      sub: "Оплата через ЕРИП",                currency: "RUB", badges: [],                         live: false, url: "", requisites: "", recipient: "" },
    { id: "cryptobot", name: "Криптобот",            sub: "@CryptoBot · USDT / TON / BTC",    currency: "USD", badges: ["USDT","TON","BTC","SOL"], live: true, url: "", requisites: "", recipient: "" },
    { id: "crypto",    name: "Криптокошелёк",        sub: "USDT / BTC / ETH / TON через Crypto Pay", currency: "USD", badges: ["USDT","BTC","ETH","TON"], live: true, url: "", requisites: "", recipient: "" }
  ],

  // Тарифы и цены во всех 4 валютах
  plans: [
    {
      id: "month",
      name: "1 месяц",
      prices: { RUB: "149 ₽", UAH: "69 ₴", EUR: "1.50 €", USD: "$1.70" },
      period: "30 дней доступа",
      badge: "",
      desc: "Полный доступ на месяц — попробуй все 3D-скины, питомцев и анимации.",
      features: [
        "32 3D-меча и 22 3D-арбалета (×6)",
        "22 бесплатных сета брони, тотемы и зелья",
        "12 анимаций взмаха SwordAnim",
        "16 3D Minecraft-питомцев с подсказками",
        "Умный AutoSwap (Крушитель / Талисман)",
        "3D-косметика, Банкай и автообновление"
      ],
      highlight: false
    },
    {
      id: "quarter",
      name: "90 дней",
      prices: { RUB: "349 ₽", UAH: "159 ₴", EUR: "3.50 €", USD: "$3.90" },
      period: "3 месяца доступа",
      badge: "Хит продаж",
      desc: "Оптимальный выбор — экономия почти 100 ₽ и все обновления сезона.",
      features: [
        "Всё из доступа на 1 месяц",
        "Поддержка 1.21.11 / 1.21.4 / 1.19.2 / 1.16.5",
        "Синхронизация косметики и Банкая с друзьями",
        "Все новые скины, питомцы и KillEffects за 90 дней",
        "Приоритетная поддержка в Telegram / Discord"
      ],
      highlight: true
    },
    {
      id: "lifetime",
      name: "Навсегда",
      prices: { RUB: "749 ₽", UAH: "339 ₴", EUR: "7.50 €", USD: "$8.20" },
      period: "безлимитный доступ",
      badge: "Выгодно",
      desc: "Один платёж раз и навсегда — получай абсолютно все будущие обновления.",
      features: [
        "Полный доступ без ограничения по времени",
        "Все будущие версии, 3D-скины и питомцы бесплатно",
        "Личная помощь с установкой под твои моды",
        "VIP-роль покупателя в Discord",
        "Никаких продлений и доплат"
      ],
      highlight: false
    }
  ]
};
