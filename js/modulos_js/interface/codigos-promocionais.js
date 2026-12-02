// códigos promocionais (loja)
      const PROMO_CODES = window.AERO_PROMO_CODES;
      const PROMO_SALT = "AERO-PROMO:v1:";
      async function promoHash(code) {
        if (!window.crypto || !crypto.subtle) return null;
        const bytes = new TextEncoder().encode(PROMO_SALT + code.toLowerCase());
        const digest = await crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(digest), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join("");
      }
      if (!PROMO_CODES || typeof PROMO_CODES !== "object") {
        throw new Error("Códigos promocionais não foram carregados.");
      }
      Object.entries(PROMO_CODES).forEach(([hash, promo]) => {
        if (
          !/^[a-f0-9]{64}$/.test(hash) ||
          !promo ||
          typeof promo !== "object" ||
          Array.isArray(promo)
        ) {
          throw new Error("Configuração inválida para o código promocional " + hash);
        }
        const grantsCases = Number.isInteger(promo.cases) && promo.cases > 0,
          grantsCollection =
            typeof promo.collection === "string" &&
            CASE_COLLECTIONS.some((collection) => collection.id === promo.collection),
          grantsCoins =
            Number.isInteger(promo.coins) && promo.coins > 0 && promo.coins <= 10000;
        if ([grantsCases, grantsCollection, grantsCoins].filter(Boolean).length !== 1) {
          throw new Error("Recompensa inválida para o código promocional " + hash);
        }
      });
      let promoMsg = "";
      function renderPromoResult() {
        if ($("shopScreen").classList.contains("show")) renderShop();
        else renderInventory();
      }
      function promoHTML() {
        const m = promoMsg;
        promoMsg = "";
        return (
          '<div class="shop-code"><div class="shop-code-info"><b>RESGATAR CÓDIGO</b><small>Digite um código para receber itens ou coleções.</small></div><form data-redeem-form autocomplete="off"><input id="promoCode" maxlength="24" placeholder="CÓDIGO"><button type="submit" class="inv-store-buy" style="margin:0">RESGATAR</button></form></div>' +
          (m
            ? '<div class="shop-code-message">' + escapeHTML(m) + "</div>"
            : "")
        );
      }
      async function redeemCode(raw) {
        const code = String(raw || "").trim().toUpperCase();
        if (!code) {
          promoMsg = "Digite um código.";
          renderPromoResult();
          return;
        }
        const hash = await promoHash(code);
        if (!hash) {
          promoMsg = "Navegador incompatível com a proteção dos códigos.";
          renderPromoResult();
          return;
        }
        const promo = PROMO_CODES[hash];
        if (!promo) {
          promoMsg = "Código inválido.";
          renderPromoResult();
          return;
        }
        if (accountInv.redeemedCodes.includes(hash)) {
          promoMsg = "Código já resgatado.";
          renderPromoResult();
          return;
        }
        if (promo.cases) {
          if (totalCaseCount() + promo.cases > 999) {
            promoMsg = "Limite de caixas atingido.";
            renderPromoResult();
            return;
          }
          const operationId = DEFAULT_CASE_OPERATION.id,
            previousCases = caseCount(operationId),
            previousCodes = accountInv.redeemedCodes.length;
          accountInv.caseCounts[operationId] += promo.cases;
          accountInv.redeemedCodes.push(hash);
          if (!saveInventory()) {
            accountInv.caseCounts[operationId] = previousCases;
            accountInv.redeemedCodes.length = previousCodes;
          } else {
            promoMsg =
              "Código resgatado! Você ganhou " +
              promo.cases +
              (promo.cases > 1 ? " caixas da " : " caixa da ") +
              DEFAULT_CASE_OPERATION.name +
              ".";
          }
          renderPromoResult();
          return;
        }
        if (promo.coins) {
          const previousCoins = accountInv.coins,
            previousCodes = accountInv.redeemedCodes.length;
          accountInv.coins = Math.min(999999999, accountInv.coins + promo.coins);
          accountInv.redeemedCodes.push(hash);
          if (!saveInventory()) {
            accountInv.coins = previousCoins;
            accountInv.redeemedCodes.length = previousCodes;
          } else {
            promoMsg = "Código resgatado! Você ganhou " + promo.coins + " moedas.";
          }
          renderPromoResult();
          return;
        }
        const col = CASE_COLLECTIONS.find((c) => c.id === promo.collection),
          fresh = col.items.filter((i) =>
            !accountInv.skins.some((x) => x.weapon === i[1] && x.skin === i[0]),
          );
        if (!fresh.length) {
          promoMsg = "Código já resgatado: você já possui a coleção " + col.name + ".";
          renderPromoResult();
          return;
        }
        if (accountInv.skins.length + fresh.length > 200) {
          promoMsg = "Inventário de skins cheio (máximo 200).";
          renderPromoResult();
          return;
        }
        const before = accountInv.skins.length,
          previousCodes = accountInv.redeemedCodes.length;
        fresh.forEach((i) => accountInv.skins.push({
          uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
          weapon: i[1],
          skin: i[0],
        }));
        accountInv.redeemedCodes.push(hash);
        if (!saveInventory()) {
          accountInv.skins.length = before;
          accountInv.redeemedCodes.length = previousCodes;
        } else {
          promoMsg = "Código resgatado! Coleção " + col.name + ": " + fresh.map((i) => i[2]).join(", ") + ".";
        }
        renderPromoResult();
      }
      $("inventoryScreen").addEventListener("submit", (e) => {
        const f = e.target.closest("[data-redeem-form]");
        if (!f) return;
        e.preventDefault();
        redeemCode(f.querySelector("input").value);
      });
      $("shopScreen").addEventListener("submit", (e) => {
        const f = e.target.closest("[data-redeem-form]");
        if (!f) return;
        e.preventDefault();
        redeemCode(f.querySelector("input").value);
      });
