/**
 * Личный кабинет покупателя SnekuiVisual (Frontend MVP на localStorage).
 *
 * ВАЖНО:
 * - Сейчас это клиентский макет/демо кабинета: проверка ключей, оплата и скрытые ссылки
 *   на скачивание в реальном магазине должны проверяться на сервере (например,
 *   Supabase / Cloudflare Workers + webhook платёжного провайдера: plata by mono,
 *   WayForPay, LiqPay, Lava.top, FreeKassa, CryptoBot).
 * - Сайт НЕ запрашивает и НЕ хранит номера карт, сроки (MM/YY) или CVV покупателей.
 */
(() => {
  const STORE_KEY = "snekui_cabinet_v1";
  const GH_DL = "https://github.com/777901/SnekuiVisual/releases/latest/download";

  const CAT = window.SNEKUI_CATALOG || { ITEMS: [], CATEGORIES: [], byId: {} };
  let activeShopCat = "pet";
  let shopQuery = "";
  let shopCur = "RUB";

  const MANUAL_DOWNLOADS = [
    { name: "SnekuiVisual.exe",         ver: "EXE",     meta: "Windows .exe (требует подписи кода для Smart App Control)" },
    { name: "SnekuiVisual-1.21.11.jar", ver: "1.21.11", meta: "Вручную в mods/ · 3D-оружие, 16 питомцев, 12 анимаций" },
    { name: "SnekuiVisual-1.21.4.jar",  ver: "1.21.4",  meta: "Вручную в mods/ · Fabric 1.21.4" },
    { name: "SnekuiVisual-1.19.2.jar",  ver: "1.19.2",  meta: "Вручную в mods/ · Fabric 1.19.2" },
    { name: "SnekuiVisual-1.16.5.jar",  ver: "1.16.5",  meta: "Вручную в mods/ · Fabric 1.16.5" }
  ];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      loggedIn: false,
      nick: "Player",
      planName: "",
      daysLeft: 0,
      uid: "SV-" + Math.floor(10000 + Math.random() * 89999),
      owned: [],
      equipped: [],
      orders: []
    };
  }
  function saveState(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch {}
  }

  let state = loadState();
  let activeTab = "profile";

  const overlay = document.getElementById("cabinetModal");
  const openBtns = () => document.querySelectorAll("[data-open-cabinet]");
  const closeBtn = document.getElementById("closeCabinet");

  function render() {
    const authView = document.getElementById("cabAuthView");
    const appView = document.getElementById("cabAppView");
    if (!authView || !appView) return;

    authView.style.display = state.loggedIn ? "none" : "block";
    appView.style.display = state.loggedIn ? "block" : "none";
    if (!state.loggedIn) return;

    document.getElementById("cabNickText").textContent = state.nick;
    document.getElementById("cabUidText").textContent = state.uid;
    document.getElementById("cabPlanText").textContent = state.planName || "Нет активной подписки";
    document.getElementById("cabDaysText").textContent = state.daysLeft >= 9999 ? "Навсегда" : (state.daysLeft > 0 ? `${state.daysLeft} дн.` : "0 дн.");
    document.getElementById("cabSvCode").textContent = `SV2-${state.nick.toUpperCase().slice(0, 6)}-${state.owned.length}`;
    const ownedCntEl = document.getElementById("cabOwnedCount");
    if (ownedCntEl) ownedCntEl.textContent = state.owned.includes("*") ? "Всё открыто" : `${state.owned.length} шт.`;
    document.getElementById("cabAvatarLetter").textContent = (state.nick || "P")[0].toUpperCase();

    document.querySelectorAll(".cab-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === activeTab));
    document.querySelectorAll(".cab-pane").forEach((p) => { p.style.display = p.dataset.pane === activeTab ? "block" : "none"; });

    // Downloads pane
    const dlBox = document.getElementById("cabDownloadsList");
    const hasAccess = state.daysLeft > 0;
    if (dlBox) {
      document.getElementById("cabDlLocked").style.display = hasAccess ? "none" : "block";
      dlBox.style.display = hasAccess ? "grid" : "none";
      if (hasAccess) {
        const apiBase = (window.SNEKUI_CONFIG?.apiBase || "").trim().replace(/\/$/, "");
        const isLocal = !apiBase && (location.hostname === "127.0.0.1" || location.hostname === "localhost");
        const dlUrlFor = (name) => {
          if (apiBase) return `${apiBase}/api/download/${encodeURIComponent(name)}?key=${encodeURIComponent(state.uid)}`;
          if (isLocal && (name === "SnekuiLauncher.jar" || name === "SnekuiVisual.exe")) return `downloads/${name}?v=103`;
          return `${GH_DL}/${name}`;
        };
        const launcherHref = dlUrlFor("SnekuiLauncher.jar");
        const manualRows = MANUAL_DOWNLOADS.map((d) => {
          const href = dlUrlFor(d.name);
          const sameOrigin = !apiBase && isLocal && d.name === "SnekuiVisual.exe";
          return `
          <div class="cab-dl-row">
            <div>
              <strong>${d.name}</strong>
              <span>${d.meta}</span>
            </div>
            <a class="btn btn-glass btn-sm" href="${href}" download="${d.name}" ${sameOrigin || apiBase ? "" : 'target="_blank" rel="noopener"'}>Скачать ↓</a>
          </div>
        `;
        }).join("");
        dlBox.innerHTML = `
          <div class="cab-dl-hero">
            <div class="cab-dl-hero-info">
              <img src="assets/icon-256.png" alt="SnekuiVisual" class="cab-dl-ico" />
              <div>
                <div class="cab-dl-badge mono">РЕКОМЕНДУЕМ · БЕЗ БЛОКИРОВОК WIN 11</div>
                <strong>SnekuiLauncher.jar</strong>
                <span>Один файл · не блокируется Windows, создаёт ярлык SV, ставит Fabric и сам обновляет мод</span>
              </div>
            </div>
            <a class="btn btn-primary" href="${launcherHref}" download="SnekuiLauncher.jar">Скачать лаунчер ↓</a>
          </div>
          <details class="cab-manual-details">
            <summary>Дополнительно (.exe и отдельные .jar для mods/)</summary>
            <div class="cab-manual-list">${manualRows}</div>
          </details>
        `;
      }
    }

    // Full paid catalog shop pane (pets, swords, bows, crossbows, axes, pickaxes, armor, wings, masks, gloves, bankai, totems, potions)
    const catsEl = document.getElementById("cabShopCats");
    const cosBox = document.getElementById("cabCosmeticsGrid");
    if (catsEl && CAT.CATEGORIES.length) {
      catsEl.innerHTML = CAT.CATEGORIES.map(([id, lbl]) =>
        `<button type="button" class="cab-shop-cat ${id === activeShopCat && !shopQuery ? "active" : ""}" data-shop-cat="${id}">${lbl}</button>`
      ).join("");
      catsEl.querySelectorAll("[data-shop-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeShopCat = btn.dataset.shopCat;
          shopQuery = "";
          const si = document.getElementById("cabShopSearch");
          if (si) si.value = "";
          render();
        });
      });
    }
    if (cosBox) {
      const q = shopQuery.trim().toLowerCase();
      const filtered = CAT.ITEMS.filter((item) =>
        q ? (item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q))
          : item.cat === activeShopCat
      );
      if (!filtered.length) {
        cosBox.innerHTML = `<div class="cab-empty" style="grid-column:1/-1;">Ничего не найдено.</div>`;
      } else {
        cosBox.innerHTML = filtered.map((item) => {
          const owned = state.owned.includes("*") || state.owned.includes(item.id);
          const pr = (item.prices && item.prices[shopCur]) || `${item.priceRub} ₽`;
          const thumb = item.img ? `<img class="cab-shop-thumb" src="${item.img}" alt="${item.name}" loading="lazy" />` : "";
          return `
            <div class="cab-cos-card ${owned ? "equipped" : ""}">
              <div class="cab-cos-top">
                <span class="cab-cos-cat mono">${item.id.split(":")[0].toUpperCase()}</span>
                <span class="cab-cos-price">${owned ? "✓ Куплено" : pr}</span>
              </div>
              <div class="cab-shop-head">
                ${thumb}
                <strong>${item.name}</strong>
              </div>
              <p>${item.desc}</p>
              ${owned
                ? `<span class="cab-owned-pill">Открыто в моде (.license)</span>`
                : `<button class="btn btn-primary btn-sm" data-buy-cos="${item.id}">Купить · ${pr}</button>`}
            </div>
          `;
        }).join("");
        cosBox.querySelectorAll("[data-buy-cos]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const item = CAT.byId[btn.dataset.buyCos];
            if (!item) return;
            closeCabinet();
            window.SnekuiOpenCustomOrder?.({ id: item.id, name: item.name, prices: item.prices });
          });
        });
      }
    }

    // Orders pane
    const ordBox = document.getElementById("cabOrdersList");
    if (ordBox) {
      if (!state.orders.length) {
        ordBox.innerHTML = `<div class="cab-empty">Пока нет заказов. Оформи подписку или активируй ключ после оплаты.</div>`;
      } else {
        ordBox.innerHTML = state.orders.map((o) => `
          <div class="cab-order-row">
            <div>
              <strong>${o.item}</strong>
              <span class="mono">${o.code} · ${o.date}</span>
            </div>
            <span class="cab-status">${o.status}</span>
          </div>
        `).join("");
      }
    }
  }

  function openCabinet(tab = "profile") {
    activeTab = tab;
    render();
    if (overlay) { overlay.classList.add("open"); overlay.setAttribute("aria-hidden", "false"); }
  }
  function closeCabinet() {
    if (overlay) { overlay.classList.remove("open"); overlay.setAttribute("aria-hidden", "true"); }
  }

  function unlockPurchase(opts) {
    const { key, nick, planId, planName, days, cosmeticId, orderCode } = opts || {};
    state.loggedIn = true;
    if (nick && (!state.loggedIn || !state.nick || state.nick === "Player")) state.nick = nick;
    else if (nick && days > 0) state.nick = nick;
    if (key && ((days && days > 0) || !/^SV-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(state.uid || ""))) {
      state.uid = key;
    }
    if (days && days > 0) {
      state.planName = planName || "SnekuiVisual";
      state.daysLeft = days >= 9999 ? 9999 : Math.max(state.daysLeft || 0, days);
    }
    if (cosmeticId && !state.owned.includes(cosmeticId)) {
      state.owned.push(cosmeticId);
      if (!state.equipped.includes(cosmeticId)) state.equipped.push(cosmeticId);
    }
    state.orders.unshift({
      code: orderCode || ("#" + (key || "sv")),
      item: planName || "Покупка SnekuiVisual",
      date: new Date().toLocaleDateString("ru-RU"),
      status: opts?.demo ? "Оплачено (демо)" : "Оплачено"
    });
    saveState(state);
    render();
  }

  // Expose helper so on-site checkout can unlock immediately on payment!
  window.SnekuiCabinet = {
    open: openCabinet,
    close: closeCabinet,
    unlockPurchase,
    setCurrency: (c) => { shopCur = (c || "RUB").toUpperCase(); if (overlay?.classList.contains("open")) render(); },
    getKey: () => (state.loggedIn && /^SV-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(state.uid || "")) ? state.uid : "",
    getNick: () => (state.loggedIn && state.nick) ? state.nick : ""
  };

  const shopSearchEl = document.getElementById("cabShopSearch");
  if (shopSearchEl) {
    shopSearchEl.addEventListener("input", () => {
      shopQuery = shopSearchEl.value || "";
      render();
    });
  }

  document.addEventListener("click", (e) => {
    const ob = e.target.closest("[data-open-cabinet]");
    if (ob) { openCabinet(ob.dataset.openCabinet || "profile"); return; }
    const tb = e.target.closest(".cab-tab");
    if (tb) { activeTab = tb.dataset.tab; render(); }
  });
  if (closeBtn) closeBtn.addEventListener("click", closeCabinet);
  if (overlay) overlay.addEventListener("click", (e) => { if (e.target === overlay) closeCabinet(); });

  // Demo login (preview buyer profile before connecting real backend!)
  const demoLoginBtn = document.getElementById("cabDemoLoginBtn");
  const nickInput = document.getElementById("cabNickInput");
  if (demoLoginBtn) {
    demoLoginBtn.addEventListener("click", () => {
      const n = (nickInput?.value || "").trim() || "SnekuiPlayer";
      state.loggedIn = true;
      state.nick = n;
      if (!state.planName) {
        state.planName = "Демо-режим (90 дней)";
        state.daysLeft = 90;
        state.orders = [{ code: "#svdemo01", item: "SnekuiVisual · 90 дней (превью)", date: new Date().toLocaleDateString("ru-RU"), status: "Активен (демо)" }];
      }
      saveState(state);
      render();
    });
  }

  const keyInput = document.getElementById("cabKeyInput");
  const keyBtn = document.getElementById("cabActivateKeyBtn");
  const keyMsg = document.getElementById("cabKeyMsg");
  if (keyBtn) {
    keyBtn.addEventListener("click", async () => {
      const k = (keyInput?.value || "").trim().toUpperCase();
      if (!/^SV-[A-Z0-9]{4,}-[A-Z0-9]{4,}$/.test(k)) {
        if (keyMsg) keyMsg.textContent = "Формат ключа: SV-XXXX-XXXX.";
        return;
      }
      const apiBase = (window.SNEKUI_CONFIG?.apiBase || "").trim().replace(/\/$/, "");
      if (apiBase) {
        if (keyMsg) keyMsg.textContent = "Проверка ключа…";
        try {
          const resp = await fetch(`${apiBase}/api/auth/key`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key: k })
          });
          const data = await resp.json();
          if (!resp.ok) {
            if (keyMsg) keyMsg.textContent = data.error || "Ключ не найден.";
            return;
          }
          state.loggedIn = true;
          state.uid = data.key;
          state.nick = data.nick || state.nick || "Player";
          state.planName = data.planName || "";
          state.daysLeft = Number(data.daysLeft || 0);
          state.owned = Array.isArray(data.owned) ? data.owned : [];
          state.orders = Array.isArray(data.orders) ? data.orders : [];
          saveState(state);
          if (keyMsg) keyMsg.textContent = "";
          render();
        } catch (err) {
          if (keyMsg) keyMsg.textContent = "Ошибка связи с сервером.";
        }
        return;
      }
      state.loggedIn = true;
      state.uid = k;
      state.nick = (nickInput?.value || state.nick || "Player").trim();
      state.planName = "Активирован (демо)";
      state.daysLeft = Math.max(state.daysLeft, 30);
      state.orders.unshift({ code: k, item: "Активация ключа (демо)", date: new Date().toLocaleDateString("ru-RU"), status: "Превью" });
      saveState(state);
      if (keyMsg) keyMsg.textContent = "";
      render();
    });
  }

  const logoutBtn = document.getElementById("cabLogoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", () => { state.loggedIn = false; saveState(state); render(); });

  const copySvBtn = document.getElementById("cabCopySvBtn");
  if (copySvBtn) {
    copySvBtn.addEventListener("click", () => {
      const code = document.getElementById("cabSvCode")?.textContent || "";
      navigator.clipboard?.writeText(code).catch(() => {});
      const old = copySvBtn.textContent; copySvBtn.textContent = "Скопировано!";
      setTimeout(() => { copySvBtn.textContent = old; }, 1200);
    });
  }
})();
