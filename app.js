(() => {
  const cfg = window.SNEKUI_CONFIG || { plans: [], links: {}, fallbackVersion: "v1.0.2" };

  // Bind links (hide dead placeholder links automatically if not configured yet)
  const setHref = (id, url) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!url || /your_snekui_shop|your_invite/.test(url)) {
      el.style.display = "none";
      return;
    }
    el.href = url;
  };
  ["navDiscord", "footDc", "payDiscord"].forEach((id) => setHref(id, cfg.links.discord));
  ["footTg", "payTelegram", "ctaTelegram"].forEach((id) => setHref(id, cfg.links.telegram));
  ["footFp", "payFunpay"].forEach((id) => setHref(id, cfg.links.funpay));
  setHref("payBoosty", cfg.links.boosty);
  setHref("footGh", cfg.links.github);

  // Latest GitHub release version
  const tagEl = document.getElementById("latestTag");
  const navVer = document.getElementById("navVer");
  const annTag = document.getElementById("annTag");
  const setVer = (v) => {
    if (tagEl) tagEl.textContent = v;
    if (navVer) navVer.textContent = v;
    if (annTag) annTag.textContent = v;
  };
  setVer(cfg.fallbackVersion || "v1.0.2");
  if (cfg.githubRepo) {
    fetch(`https://api.github.com/repos/${cfg.githubRepo}/releases/latest`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.tag_name) setVer(d.tag_name); })
      .catch(() => {});
  }

  // Navbar scroll & mobile burger
  const navWrap = document.getElementById("navWrap");
  window.addEventListener("scroll", () => navWrap && navWrap.classList.toggle("scrolled", window.scrollY > 18), { passive: true });
  const burgerBtn = document.getElementById("burgerBtn");
  const navLinks = document.getElementById("navLinks");
  if (burgerBtn && navLinks) {
    burgerBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a, button").forEach((el) => el.addEventListener("click", () => navLinks.classList.remove("open")));
  }

  // Ambient Canvas Particles matching active theme
  let particleRgb = "245,158,11";
  const canvas = document.getElementById("bgParticles");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const pts = [];
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    for (let i = 0; i < 42; i++) {
      pts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.0 + Math.random() * 2.2,
        vy: 0.18 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.22,
        a: 0.2 + Math.random() * 0.5
      });
    }
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pts) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -8) { p.y = canvas.height + 8; p.x = Math.random() * canvas.width; }
        if (p.x < -8) p.x = canvas.width + 8;
        if (p.x > canvas.width + 8) p.x = -8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${particleRgb}, ${p.a})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(tick);
  }

  // Theme switcher
  const bgLayer = document.getElementById("bgLayer");
  const stageWp = document.getElementById("stageWp");
  document.querySelectorAll(".theme-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".theme-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const bg = btn.dataset.bg;
      const acc = btn.dataset.accent;
      const acc2 = btn.dataset.accent2;
      const rgb = btn.dataset.rgb;
      if (bgLayer && bg) bgLayer.style.backgroundImage = `url('${bg}')`;
      if (stageWp && bg) stageWp.src = bg;
      if (acc) document.documentElement.style.setProperty("--accent", acc);
      if (acc2) document.documentElement.style.setProperty("--accent-2", acc2);
      if (rgb) {
        document.documentElement.style.setProperty("--accent-rgb", rgb);
        particleRgb = rgb;
      }
    });
  });

  // Hero 3D tilt + weapon switcher
  const stage = document.getElementById("heroStage");
  const stageCard = document.getElementById("stageCard");
  if (stage && stageCard) {
    stage.addEventListener("mousemove", (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      stageCard.style.transform = `rotateY(${(px * 9).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg)`;
    });
    stage.addEventListener("mouseleave", () => {
      stageCard.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }
  const heroWeaponImg = document.getElementById("heroWeaponImg");
  const heroWeaponName = document.getElementById("heroWeaponName");
  document.querySelectorAll("#heroWeaponBtns button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#heroWeaponBtns button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (heroWeaponImg) heroWeaponImg.src = btn.dataset.img;
      if (heroWeaponName) heroWeaponName.textContent = btn.dataset.name;
    });
  });

  // Spotlight radial tracking
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".spotlight");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });

  // SwordAnim interactive demo
  const demoWeapon = document.getElementById("demoWeapon");
  const slashArc = document.getElementById("slashArc");
  let activeAnim = "classic";
  const playSwing = (anim = activeAnim) => {
    if (!demoWeapon) return;
    demoWeapon.className = "";
    if (slashArc) slashArc.classList.remove("play");
    void demoWeapon.offsetWidth;
    demoWeapon.classList.add(`sw-${anim}`);
    if (slashArc) slashArc.classList.add("play");
  };
  document.querySelectorAll("#animPills button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#animPills button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeAnim = btn.dataset.anim;
      playSwing(activeAnim);
    });
  });
  document.querySelectorAll("#demoWeaponToggle button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#demoWeaponToggle button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (demoWeapon) demoWeapon.src = btn.dataset.src;
      playSwing(activeAnim);
    });
  });
  const replayAnimBtn = document.getElementById("replayAnimBtn");
  const animArena = document.getElementById("animArena");
  if (replayAnimBtn) replayAnimBtn.addEventListener("click", (e) => { e.stopPropagation(); playSwing(); });
  if (animArena) animArena.addEventListener("click", () => playSwing());

  // AutoSwap interactive demo (real pixel-art Minecraft Crusher totem, Edge totem & Chaos Sphere!)
  const swapStates = {
    "crusher-orb": [
      { name: "Талисман Крушителя", sub: "Приоритет #3 · Круш", cls: "glint-gold", img: "assets/swap/talisman_crusher.png" },
      { name: "Сфера Хаоса", sub: "Именная сфера", cls: "glint-purple", img: "assets/swap/sphere_chaos.png" }
    ],
    "crusher-talisman": [
      { name: "Талисман Крушителя", sub: "Строго по названию/лору", cls: "glint-gold", img: "assets/swap/talisman_crusher.png" },
      { name: "Талисман Грани", sub: "Именной талисман", cls: "glint-cyan", img: "assets/swap/talisman_edge.png" }
    ]
  };
  let swapMode = "crusher-orb";
  let swapped = false;
  const renderSwap = (animate = false) => {
    const pair = swapStates[swapMode];
    const off = swapped ? pair[1] : pair[0];
    const inv = swapped ? pair[0] : pair[1];
    const apply = (prefix, d) => {
      document.getElementById(`${prefix}Name`).textContent = d.name;
      document.getElementById(`${prefix}Sub`).textContent = d.sub;
      document.getElementById(`${prefix}Icon`).className = `slot-icon ${d.cls}`;
      const im = document.getElementById(`${prefix}Img`);
      if (im) { im.src = d.img; im.alt = d.name; }
    };
    apply("offhand", off);
    apply("inv", inv);
    const toast = document.getElementById("swapToast");
    if (toast) toast.textContent = `⇄ В руке: ${off.name}`;
    if (animate) {
      ["offhandSlot", "invSlot"].forEach((id) => {
        const el = document.getElementById(id);
        el.classList.add("pop");
        setTimeout(() => el.classList.remove("pop"), 170);
      });
    }
  };
  document.querySelectorAll("#swapModes button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#swapModes button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      swapMode = btn.dataset.mode;
      swapped = false;
      renderSwap(true);
    });
  });
  const swapBtn = document.getElementById("swapTriggerBtn");
  if (swapBtn) swapBtn.addEventListener("click", () => { swapped = !swapped; renderSwap(true); });

  // 26 Real 3D Weapon Arsenal
  const WEAPONS = [
    ["sword", "Crimson Scythe", "3D Коса", "skin_sword_crimson.png"],
    ["sword", "Bloodmoon Scythe", "3D Двойная коса", "skin_sword_bloodmoon.png"],
    ["sword", "Sacred Halberd", "3D Алебарда", "skin_sword_sacred.png"],
    ["sword", "Brimstone Flamberge", "3D Огненный меч", "skin_sword_brimstone.png"],
    ["sword", "D6 Lightsaber", "3D Плазма-клинок", "skin_sword_d6.png"],
    ["sword", "Void Split", "3D Двуклинок", "skin_sword_void.png"],
    ["sword", "Zangetsu", "3D Банкай-тесак", "skin_sword_ichigo.png"],
    ["sword", "Gold Odachi", "3D Катана", "skin_sword_katana_gold.png"],
    ["sword", "Lostvayne", "3D Меч Мелиодаса", "skin_sword_lostvayne.png"],
    ["sword", "Dragonslayer", "3D Двуручник", "skin_sword_berserk.png"],
    ["sword", "Warden Claymore", "3D Скалк-клеймор", "skin_sword_warden.png"],
    ["sword", "Red Cross Saber", "3D Крест-клинок", "skin_sword_saber_red.png"],
    ["crossbow", "Sacred Arbalest", "3D Крылатый ×6", "skin_crossbow_sacred_arrow.png"],
    ["crossbow", "D6 Railgun", "3D Фейерверк ×6", "skin_crossbow_d6_firework.png"],
    ["crossbow", "Crimson Reaper", "3D Коса-арбалет ×6", "skin_crossbow_crimson_arrow.png"],
    ["crossbow", "Void Railgun", "3D Фейерверк ×6", "skin_crossbow_void_firework.png"]
  ];
  const weaponGrid = document.getElementById("weaponGrid");
  if (weaponGrid) {
    weaponGrid.innerHTML = WEAPONS.map(([cat, name, sub, img]) => `
      <div class="weapon-card spotlight" data-cat="${cat}">
        <img src="assets/weapons/${img}" alt="${name}" loading="lazy" />
        <strong>${name}</strong>
        <span>${sub}</span>
      </div>
    `).join("");
    const wCards = Array.from(weaponGrid.querySelectorAll(".weapon-card"));
    document.querySelectorAll("#weaponTabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#weaponTabs button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.cat;
        wCards.forEach((c) => c.classList.toggle("hidden", cat !== "all" && c.dataset.cat !== cat));
      });
    });
  }

  // Interactive 16 Pets Showcase
  const QUOTES = [
    "«Чарка откатилась — можно жать!»",
    "«Мало HP! Пора отхилиться!»",
    "«Сила заканчивается через 4с!»",
    "«Зелье скорости готово!»",
    "«Пёрка готова к бою!»"
  ];
  const PETS = [
    ["meliodas", "Мелиодас", "7DS", "Ходит", "Фирменная чёлка с ахоге, жилетка, красный галстук и 3D-клинок Lostvayne за спиной."],
    ["hawk", "Хоук", "7DS", "Ходит", "Розовый свин-капитан с 3D-пятачком, ушками, копытцами и зелёной биркой на ухе."],
    ["king", "Кинг", "7DS", "Летает", "Летает на плюшевой подушке Chastiefol с золотыми кисточками и мини-копьём."],
    ["isaac", "Айзек", "Isaac", "Ходит", "Классический чиби-Айзек со слезами, румянцем и летающим рядом сердцем."],
    ["magdalene", "Магдалина", "Isaac", "Ходит", "Золотые локоны, объёмный красный бант с лентами и светлое платье."],
    ["eve", "Ева", "Isaac", "Ходит", "Готическое платье, фиолетовые слёзы, красный бант и ворон Dead Bird на голове."],
    ["lilith", "Лилит", "Isaac", "Ходит", "Повязка на глазах, кровавые слёзы, рожки и парящий мини-Инкуб с крыльями."],
    ["azazel", "Азазель", "Isaac", "Летает", "Тёмные кожистые крылья, сломанный красный рог, хвост и пылающий взгляд."],
    ["incubus", "Инкуб", "Isaac", "Летает", "Демонический фамильяр с алыми когтями, огненными глазами и крыльями."],
    ["forgotten", "Форготен", "Isaac", "Ходит", "Детализированный череп с бирюзовыми искрами душ, рёбрами и костяной дубиной."],
    ["guppy", "Гаппи", "Isaac", "Летает", "Кот-смокинг с зелёными глазами, ошейником с золотым бубенцом и хвостом."],
    ["kon", "Кон", "Bleach", "Ходит", "Плюшевый лев с пышной многослойной рыжей гривой, ушками и пушистым хвостом."],
    ["rukia", "Рукия", "Bleach", "Ходит", "Чёрное каре с прядью на лбу, сихакусё с белым оби и Sode no Shirayuki."],
    ["ichigo", "Ичиго", "Bleach", "Ходит", "Взъерошенные рыжие волосы, красный воротник, белый пояс и массивный Zangetsu."],
    ["hollow_mini", "Пустой", "Bleach", "Ходит", "Белая костяная маска Пустого с алой полосой, рыжими волосами и сферой Серо."],
    ["aizen", "Айзен", "Bleach", "Ходит", "Белый плащ капитана с фиолетовым поясом, спадающая прядь и Кёка Суйгэцу."]
  ];
  // Live 360° interactive 3D Minecraft pet viewers (Hero + Pedestal!)
  const heroPetViewer = window.SnekuiPet3DViewer?.createViewer(document.getElementById("heroPetCanvas"), {
    petId: "meliodas", yaw: 24, pitch: -10, scale: 140, oy: 148, interactive: true, autoSpin: true
  });
  const pedestalViewer = window.SnekuiPet3DViewer?.createViewer(document.getElementById("pet3dCanvas"), {
    petId: "meliodas", yaw: 28, pitch: -11, scale: 140, oy: 148, interactive: true, autoSpin: true
  });

  let qIdx = 0;
  const petGrid = document.getElementById("petGrid");
  let currentCur = (cfg.defaultCurrency || "RUB").toUpperCase();
  const buySelectedPetBtn = document.getElementById("buySelectedPetBtn");
  let selectedPetId = "meliodas";
  const selectPet = (id) => {
    const p = PETS.find((x) => x[0] === id) || PETS[0];
    selectedPetId = p[0];
    pedestalViewer?.setPet(p[0]);
    heroPetViewer?.setPet(p[0]);
    document.getElementById("petHeroName").textContent = p[1];
    document.getElementById("petUni").textContent = p[2] === "7DS" ? "Seven Deadly Sins" : (p[2] === "Isaac" ? "The Binding of Isaac" : "Bleach");
    document.getElementById("petMove").textContent = p[3];
    document.getElementById("petHeroDesc").textContent = p[4];
    document.querySelectorAll(".pet-tile").forEach((t) => t.classList.toggle("active", t.dataset.id === p[0]));
    if (buySelectedPetBtn) {
      const item = window.SNEKUI_CATALOG?.byId?.[`pet:${p[0]}`];
      const pr = item ? (item.prices[currentCur] || item.prices.RUB) : "59 ₽";
      buySelectedPetBtn.textContent = `Купить ${p[1]} · ${pr}`;
    }
  };
  if (buySelectedPetBtn) {
    buySelectedPetBtn.addEventListener("click", () => {
      const item = window.SNEKUI_CATALOG?.byId?.[`pet:${selectedPetId}`];
      if (item && window.SnekuiOpenCustomOrder) {
        window.SnekuiOpenCustomOrder({ id: item.id, name: `Питомец: ${item.name}`, prices: item.prices });
      }
    });
  }
  if (petGrid) {
    petGrid.innerHTML = PETS.map(([id, name]) => `
      <button class="pet-tile ${id === "meliodas" ? "active" : ""}" data-id="${id}">
        <img src="assets/pets/${id}.png" alt="${name}" loading="lazy" />
        <span>${name}</span>
      </button>
    `).join("");
    petGrid.querySelectorAll(".pet-tile").forEach((btn) => btn.addEventListener("click", () => selectPet(btn.dataset.id)));
    selectPet("meliodas");
  }
  const petNextQuote = document.getElementById("petNextQuote");
  if (petNextQuote) {
    petNextQuote.addEventListener("click", () => {
      qIdx = (qIdx + 1) % QUOTES.length;
      document.getElementById("petSpeech").textContent = QUOTES[qIdx];
    });
  }

  // Animated Stats Counters
  const countIo = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count || "0", 10);
      if (!target) return;
      const start = performance.now();
      const dur = 820;
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countIo.unobserve(el);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll(".stat-item strong[data-count]").forEach((el) => countIo.observe(el));

  // Interactive Loadout Builder
  const bld = { theme: "Sacred Heart", weapon: "Crimson Scythe", pet: "Мелиодас", fx: "K.O. Монумент" };
  const updateBldSum = () => {
    const el = document.getElementById("bldSumText");
    if (el) el.textContent = `${bld.weapon} · ${bld.pet} · ${bld.fx}`;
  };
  document.querySelectorAll(".bld-pills").forEach((group) => {
    const kind = group.dataset.bld;
    group.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        group.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        bld[kind] = btn.dataset.lbl;
        if (kind === "theme") {
          document.getElementById("bldBg").src = btn.dataset.val;
          document.getElementById("bldThemeLbl").textContent = btn.dataset.lbl;
        } else if (kind === "weapon") {
          document.getElementById("bldWeaponImg").src = btn.dataset.val;
        } else if (kind === "pet") {
          document.getElementById("bldPetImg").src = btn.dataset.val;
        } else if (kind === "fx") {
          document.getElementById("bldFxLbl").textContent = `FX: ${btn.dataset.lbl}`;
        }
        updateBldSum();
      });
    });
  });

  // Floating quick-buy pill: show after hero, auto-hide over #pricing so it never overlaps tariff buttons!
  const floatCta = document.getElementById("floatingCta");
  let pricingVisible = false;
  const pricingSec = document.getElementById("pricing");
  const updateFloat = () => {
    if (floatCta) floatCta.classList.toggle("show", window.scrollY > 560 && !pricingVisible);
  };
  if (pricingSec) {
    const pIo = new IntersectionObserver((entries) => {
      pricingVisible = entries[0]?.isIntersecting || false;
      updateFloat();
    }, { threshold: 0.12 });
    pIo.observe(pricingSec);
  }
  window.addEventListener("scroll", updateFloat, { passive: true });

  // Multi-currency pricing cards + checkout modal (RUB / UAH / EUR / USD)
  const PER_DAY = {
    month: { RUB: "≈ 5 ₽ / день", UAH: "≈ 2.3 ₴ / день", EUR: "≈ 0.05 € / день", USD: "≈ $0.06 / день" },
    quarter: { RUB: "≈ 3.9 ₽ / день · скидка 22%", UAH: "≈ 1.8 ₴ / день · выгодно", EUR: "≈ 0.04 € / день · выгодно", USD: "≈ $0.04 / день · выгодно" },
    lifetime: { RUB: "Окупается за 5 мес.", UAH: "Окупается за 5 мес.", EUR: "Окупается за 5 мес.", USD: "Окупается за 5 мес." }
  };
  let activePlanId = "quarter";
  let selectedMethodId = "sbp";
  let currentOrderCode = "sv" + Math.random().toString(36).slice(2, 10);
  let timerSec = 23 * 3600 + 59 * 60;
  let timerInterval = null;

  const METHOD_ICONS = {
    sbp: `<svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 4l7 5-3 3-4-8z" fill="#5b2c91"/><path d="M5 4l4 8-4 8V4z" fill="#e11d48"/><path d="M5 20l4-8 3 3-7 5z" fill="#f59e0b"/><path d="M12 9l7-3-7 9V9z" fill="#16a34a"/><path d="M12 15l7 3-7-9v6z" fill="#0ea5e9"/><path d="M12 9l7 3-7 3V9z" fill="#2563eb"/></svg>`,
    sbp2: `<svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 4l7 5-3 3-4-8z" fill="#5b2c91"/><path d="M5 4l4 8-4 8V4z" fill="#e11d48"/><path d="M5 20l4-8 3 3-7 5z" fill="#f59e0b"/><path d="M12 9l7-3-7 9V9z" fill="#16a34a"/><path d="M12 15l7 3-7-9v6z" fill="#0ea5e9"/><path d="M12 9l7 3-7 3V9z" fill="#2563eb"/></svg>`,
    rf_card: `<span style="color:#0b8a42;font-weight:900;font-size:0.74rem;letter-spacing:-0.02em;">МИР</span>`,
    ua_card: `<span style="color:#fff;background:#0a0a0c;width:100%;height:100%;display:grid;place-items:center;font-weight:900;font-size:0.62rem;letter-spacing:-0.02em;">mono</span>`,
    int_card: `<span style="color:#1a1f71;font-weight:900;font-style:italic;font-size:0.78rem;">VISA</span>`,
    by_card: `<span style="color:#1a1f71;font-weight:900;font-style:italic;font-size:0.78rem;">VISA</span>`,
    erip: `<span style="font-weight:900;font-size:0.68rem;">ЕРИП</span>`,
    cryptobot: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 6l8 12 8-12h-4l-4 6-4-6H4z" fill="#fff"/></svg>`,
    crypto: `<span style="font-weight:900;font-size:1.1rem;">₮</span>`
  };
  const icoClass = (id) => id === "erip" ? "pm-ico pm-ico-green" : (id === "cryptobot" ? "pm-ico pm-ico-blue" : (id === "crypto" ? "pm-ico pm-ico-usdt" : "pm-ico"));
  const badgeHtml = (b) => {
    if (b === "MIR") return `<span class="pm-chip mir">МИР</span>`;
    if (b === "VISA") return `<span class="pm-chip">VISA</span>`;
    if (b === "MC") return `<span class="pm-chip mc">●●</span>`;
    if (b === "UAH") return `<span class="pm-chip uah">Mono · Приват</span>`;
    const cls = b.toLowerCase();
    const sym = b === "USDT" ? "₮" : (b === "TON" ? "▾" : (b === "BTC" ? "₿" : (b === "ETH" ? "♦" : "≡")));
    return `<span class="pm-coin ${cls}" title="${b}">${sym}</span>`;
  };

  const getPlanPrice = (plan, cur) => {
    if (!plan) return "";
    if (plan.prices && plan.prices[cur]) return plan.prices[cur];
    if (plan.prices && plan.prices.RUB) return plan.prices.RUB;
    return plan.price || "";
  };
  const getMethods = () => {
    const all = Array.isArray(cfg.paymentMethods) ? cfg.paymentMethods : [];
    const liveMode = Boolean((cfg.apiBase || "").trim());
    return liveMode ? all.filter((m) => m.live) : all;
  };
  let customPlanOverride = null;
  const getActivePlan = () => customPlanOverride || (cfg.plans || []).find((p) => p.id === activePlanId) || (cfg.plans || [])[1] || (cfg.plans || [])[0];
  window.SnekuiOpenCustomOrder = (planObj) => {
    customPlanOverride = planObj;
    currentOrderCode = "sv" + Math.random().toString(36).slice(2, 10);
    timerSec = 23 * 3600 + 59 * 60;
    updateTimer();
    clearInterval(timerInterval);
    timerInterval = setInterval(() => { if (timerSec > 0) { timerSec--; updateTimer(); } }, 60000);
    showStep(1);
    renderModal();
    if (modal) { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); }
  };
  const getActiveMethod = () => getMethods().find((m) => m.id === selectedMethodId) || getMethods()[0];

  const pricingGrid = document.getElementById("pricingGrid");
  const renderPricing = () => {
    const floatPrice = document.getElementById("floatPrice");
    if (floatPrice && cfg.plans && cfg.plans[0]) floatPrice.textContent = getPlanPrice(cfg.plans[0], currentCur);
    if (!pricingGrid || !Array.isArray(cfg.plans)) return;
    pricingGrid.innerHTML = cfg.plans.map((p) => {
      const hint = (PER_DAY[p.id] && PER_DAY[p.id][currentCur]) || "";
      return `
      <div class="price-card spotlight ${p.highlight ? "featured" : ""}">
        ${p.badge ? `<span class="price-badge">${p.badge}</span>` : ""}
        <h3>${p.name}</h3>
        <p class="price-desc">${p.desc}</p>
        <div class="price-val">${getPlanPrice(p, currentCur)}</div>
        <div class="price-period">${p.period} · ${currentCur}</div>
        ${hint ? `<span class="price-per-day">${hint}</span>` : ""}
        <ul class="price-list">${p.features.map((f) => `<li>${f}</li>`).join("")}</ul>
        <button class="btn ${p.highlight ? "btn-primary" : "btn-glass"}" data-open-buy="${p.id}">Купить ${p.name}</button>
      </div>
    `;
    }).join("");
  };

  const syncCurrencyBars = () => {
    document.querySelectorAll(".cur-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.cur === currentCur);
    });
  };

  const modal = document.getElementById("buyModal");
  const payAmountHero = document.getElementById("payAmountHero");
  const payOrderSub = document.getElementById("payOrderSub");
  const payTimerText = document.getElementById("payTimerText");
  const payMethodsList = document.getElementById("payMethodsList");
  const payStepList = document.getElementById("payStepList");
  const payStepDetail = document.getElementById("payStepDetail");
  const payStepSuccess = document.getElementById("payStepSuccess");
  const payContinueBtn = document.getElementById("payContinueBtn");
  const payBackBtn = document.getElementById("payBackBtn");
  const paySimulateBtn = document.getElementById("paySimulateBtn");
  const paySandboxBox = document.getElementById("paySandboxBox");
  const payLiveBox = document.getElementById("payLiveBox");
  const payIframeWrap = document.getElementById("payIframeWrap");
  const payErrorText = document.getElementById("payErrorText");
  const payNickInput = document.getElementById("payNickInput");
  const directPayLinkBtn = document.getElementById("directPayLinkBtn");
  const issuedKeyDisplay = document.getElementById("issuedKeyDisplay");
  const copyIssuedKeyBtn = document.getElementById("copyIssuedKeyBtn");
  const openCabAfterPayBtn = document.getElementById("openCabAfterPayBtn");
  const closeModal = document.getElementById("closeModal");
  let pollInterval = null;
  let lastPurchasedTab = "downloads";

  const updateTimer = () => {
    if (!payTimerText) return;
    const h = Math.floor(timerSec / 3600);
    const m = Math.floor((timerSec % 3600) / 60);
    payTimerText.textContent = `Ещё ${h} ч ${String(m).padStart(2, "0")} мин`;
  };

  const genDemoKey = () => {
    const seg = () => Math.random().toString(16).slice(2, 6).toUpperCase().padEnd(4, "X");
    return `SV-${seg()}-${seg()}`;
  };

  const renderModal = () => {
    const plan = getActivePlan();
    const price = getPlanPrice(plan, currentCur);
    if (payAmountHero) payAmountHero.textContent = price;
    if (payOrderSub && plan) payOrderSub.textContent = `SnekuiVisual · ${plan.name} · Заказ #${currentOrderCode}`;

    const methods = getMethods();
    if (methods.length && !methods.some((m) => m.id === selectedMethodId)) {
      selectedMethodId = methods[0].id;
    }
    if (payMethodsList) {
      payMethodsList.innerHTML = methods.map((m) => {
        const showInlinePrice = (m.id === "int_card" || m.id === "ua_card" || m.id === "cryptobot") && plan;
        const inlinePrice = showInlinePrice ? `<span class="pm-price-inline">${getPlanPrice(plan, m.currency)}</span>` : "";
        const badges = (m.badges || []).map(badgeHtml).join("");
        const meta = (inlinePrice || badges) ? `<div class="pm-meta">${inlinePrice}${badges}</div>` : "";
        return `
          <button type="button" class="pm-row ${m.id === selectedMethodId ? "active" : ""}" data-pm="${m.id}">
            <div class="${icoClass(m.id)}">${METHOD_ICONS[m.id] || ""}</div>
            <div class="pm-body">
              <strong>${m.name}</strong>
              ${meta}
            </div>
          </button>
        `;
      }).join("");
      payMethodsList.querySelectorAll(".pm-row").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedMethodId = btn.dataset.pm;
          payMethodsList.querySelectorAll(".pm-row").forEach((r) => r.classList.toggle("active", r.dataset.pm === selectedMethodId));
        });
      });
    }

    const active = getActiveMethod();
    if (active && plan) {
      const mPrice = getPlanPrice(plan, active.currency || currentCur);
      const dIco = document.getElementById("detailIco");
      if (dIco) { dIco.className = icoClass(active.id); dIco.innerHTML = METHOD_ICONS[active.id] || ""; }
      const dn = document.getElementById("detailName");
      const ds = document.getElementById("detailSub");
      const da = document.getElementById("detailAmount");
      const dc = document.getElementById("detailCode");
      if (dn) dn.textContent = active.name;
      if (ds) ds.textContent = active.sub || "";
      if (da) da.textContent = mPrice;
      if (dc) dc.textContent = `#${currentOrderCode}`;
    }
  };

  const showStep = (step) => {
    if (payStepList) payStepList.style.display = step === 1 ? "block" : "none";
    if (payStepDetail) payStepDetail.style.display = step === 2 ? "block" : "none";
    if (payStepSuccess) payStepSuccess.style.display = step === 3 ? "block" : "none";
    if (payErrorText) { payErrorText.style.display = "none"; payErrorText.textContent = ""; }
  };

  const completeOnSite = (issuedKey, isDemo) => {
    clearInterval(pollInterval);
    const plan = getActivePlan();
    const nick = (payNickInput?.value || "").trim() || "SnekuiPlayer";
    const planIdStr = String(plan?.id || "");
    const isPlan = planIdStr === "month" || planIdStr === "quarter" || planIdStr === "lifetime";
    const isCos = !isPlan && planIdStr.length > 0;
    const days = isPlan ? (planIdStr === "lifetime" ? 9999 : (planIdStr === "quarter" ? 90 : 30)) : 0;
    const cosId = isCos ? planIdStr.replace(/^cos_/, "") : null;
    lastPurchasedTab = isCos ? "cosmetics" : "downloads";

    const existingKey = window.SnekuiCabinet?.getKey?.() || "";
    const shownKey = (isCos && existingKey) ? existingKey : issuedKey;
    if (issuedKeyDisplay) issuedKeyDisplay.textContent = shownKey;
    const okSub = document.getElementById("payOkSub");
    if (okSub) {
      okSub.textContent = isCos
        ? `${plan.name} добавлено в твой кабинет${isDemo ? " (демо)" : ""}.`
        : `Тариф «${plan.name}» активирован${isDemo ? " (демо)" : ""} — можно сразу скачивать визуалы!`;
    }
    window.SnekuiCabinet?.unlockPurchase({
      key: shownKey, nick: payNickInput?.value?.trim() || window.SnekuiCabinet?.getNick?.() || "SnekuiPlayer", planId: plan?.id, planName: plan?.name,
      days, cosmeticId: cosId, orderCode: `#${currentOrderCode}`, demo: isDemo
    });
    showStep(3);
  };

  const startStep2 = async () => {
    if (payNickInput && !payNickInput.value.trim()) {
      const savedNick = window.SnekuiCabinet?.getNick?.() || "";
      if (savedNick) payNickInput.value = savedNick;
    }
    renderModal();
    showStep(2);
    clearInterval(pollInterval);
    const apiBase = (cfg.apiBase || "").trim().replace(/\/$/, "");
    const active = getActiveMethod();
    const plan = getActivePlan();
    if (!apiBase) {
      if (paySandboxBox) paySandboxBox.style.display = "block";
      if (payLiveBox) payLiveBox.style.display = "none";
      return;
    }
    // Live backend mode: create real invoice via official provider API!
    if (paySandboxBox) paySandboxBox.style.display = "none";
    if (payLiveBox) payLiveBox.style.display = "block";
    if (payIframeWrap) payIframeWrap.innerHTML = `<div style="padding:18px;text-align:center;color:#9ca3af;">Создание защищённого счёта…</div>`;
    try {
      const resp = await fetch(`${apiBase}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan?.id,
          method: active?.id,
          currency: currentCur,
          nick: (payNickInput?.value || "Player").trim(),
          licenseKey: window.SnekuiCabinet?.getKey?.() || ""
        })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);
      currentOrderCode = data.orderId || currentOrderCode;
      document.getElementById("detailCode").textContent = `#${currentOrderCode}`;
      if (data.checkoutUrl) {
        if (payIframeWrap) payIframeWrap.innerHTML = `<iframe src="${data.checkoutUrl}" title="Оплата" allow="payment"></iframe>`;
        if (directPayLinkBtn) { directPayLinkBtn.style.display = "block"; directPayLinkBtn.href = data.checkoutUrl; }
      }
      pollInterval = setInterval(async () => {
        try {
          const pr = await fetch(`${apiBase}/api/orders/${currentOrderCode}`);
          const pd = await pr.json();
          if (pd.status === "PAID" && pd.licenseKey) completeOnSite(pd.licenseKey, false);
          else if (pd.status === "FAILED") {
            clearInterval(pollInterval);
            if (payErrorText) { payErrorText.style.display = "block"; payErrorText.textContent = "Счёт отклонён или истёк — попробуй снова."; }
          }
        } catch {}
      }, 3000);
    } catch (err) {
      if (payErrorText) {
        payErrorText.style.display = "block";
        payErrorText.textContent = `Ошибка шлюза: ${err.message}`;
      }
    }
  };

  const setCurrency = (cur) => {
    if (!cur) return;
    currentCur = cur.toUpperCase();
    syncCurrencyBars();
    renderPricing();
    renderModal();
    if (buySelectedPetBtn) {
      const item = window.SNEKUI_CATALOG?.byId?.[`pet:${selectedPetId}`];
      const p = PETS.find((x) => x[0] === selectedPetId) || PETS[0];
      const pr = item ? (item.prices[currentCur] || item.prices.RUB) : "59 ₽";
      buySelectedPetBtn.textContent = `Купить ${p[1]} · ${pr}`;
    }
    window.SnekuiCabinet?.setCurrency?.(currentCur);
  };

  document.addEventListener("click", (e) => {
    const cBtn = e.target.closest(".cur-btn");
    if (cBtn) { setCurrency(cBtn.dataset.cur); return; }
    const bBtn = e.target.closest("[data-open-buy]");
    if (bBtn) {
      customPlanOverride = null;
      activePlanId = bBtn.getAttribute("data-open-buy") || "quarter";
      currentOrderCode = "sv" + Math.random().toString(36).slice(2, 10);
      timerSec = 23 * 3600 + 59 * 60;
      updateTimer();
      clearInterval(timerInterval);
      clearInterval(pollInterval);
      timerInterval = setInterval(() => { if (timerSec > 0) { timerSec--; updateTimer(); } }, 60000);
      showStep(1);
      renderModal();
      if (modal) { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); }
    }
  });
  if (payContinueBtn) payContinueBtn.addEventListener("click", startStep2);
  if (payBackBtn) payBackBtn.addEventListener("click", () => { clearInterval(pollInterval); showStep(1); });
  if (paySimulateBtn) paySimulateBtn.addEventListener("click", () => completeOnSite(genDemoKey(), true));
  if (copyIssuedKeyBtn && issuedKeyDisplay) {
    copyIssuedKeyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(issuedKeyDisplay.textContent).catch(() => {});
      const old = copyIssuedKeyBtn.textContent; copyIssuedKeyBtn.textContent = "Скопировано!";
      setTimeout(() => { copyIssuedKeyBtn.textContent = old; }, 1300);
    });
  }
  if (openCabAfterPayBtn) {
    openCabAfterPayBtn.addEventListener("click", () => {
      hideBuy();
      window.SnekuiCabinet?.open(lastPurchasedTab);
    });
  }

  renderPricing();
  syncCurrencyBars();

  // Auto-check paid order when returning from Monobank / CryptoBot redirect (?order=sv...)
  const urlOrder = new URLSearchParams(location.search).get("order");
  const apiBaseInit = (cfg.apiBase || "").trim().replace(/\/$/, "");
  if (urlOrder && apiBaseInit && /^sv[a-z0-9]+$/i.test(urlOrder)) {
    currentOrderCode = urlOrder;
    history.replaceState({}, "", location.pathname + location.hash);
    if (modal) { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); }
    showStep(2);
    if (paySandboxBox) paySandboxBox.style.display = "none";
    if (payLiveBox) payLiveBox.style.display = "block";
    if (payIframeWrap) payIframeWrap.innerHTML = `<div style="padding:18px;text-align:center;color:#d1d5db;">Проверяем оплату заказа #${urlOrder}…</div>`;
    let tries = 0;
    const checkReturn = async () => {
      tries++;
      try {
        const pr = await fetch(`${apiBaseInit}/api/orders/${encodeURIComponent(urlOrder)}`);
        const pd = await pr.json();
        if (pd.status === "PAID" && pd.licenseKey) {
          if (pd.planId && !String(pd.planId).startsWith("cos_")) activePlanId = pd.planId;
          else if (pd.planId) customPlanOverride = { id: pd.planId, name: "Косметика SnekuiVisual" };
          completeOnSite(pd.licenseKey, false);
          return;
        }
        if (pd.status === "FAILED" || tries >= 12) {
          clearInterval(pollInterval);
          if (payErrorText) { payErrorText.style.display = "block"; payErrorText.textContent = "Оплата ещё не подтверждена. Обнови страницу через минуту или напиши в поддержку с номером #" + urlOrder; }
        }
      } catch {}
    };
    checkReturn();
    pollInterval = setInterval(checkReturn, 3000);
  }

  // Scroll reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  const hideBuy = () => {
    clearInterval(timerInterval);
    clearInterval(pollInterval);
    if (modal) { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); }
  };
  if (closeModal) closeModal.addEventListener("click", hideBuy);
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) hideBuy(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideBuy(); });
})();
