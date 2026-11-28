// códigos promocionais (loja)
      const PROMO_CODES = {
        TTT: { collection: "triple-t" },
        CATACLYSM: { cases: 1 },
      };
      let promoMsg = "";
      function promoHTML() {
        const m = promoMsg;
        promoMsg = "";
        return (
          '<div class="shop-code"><div class="shop-code-info"><b>RESGATAR CÓDIGO</b><small>Digite um código para receber itens ou coleções.</small></div><form data-redeem-form autocomplete="off"><input id="promoCode" maxlength="24" placeholder="CÓDIGO"><button type="submit" class="inv-store-buy" style="margin:0">RESGATAR</button></form></div>' +
          (m ? '<div class="shop-code-message">' + m + "</div>" : "")
        );
      }
      function redeemCode(raw) {
        const code = String(raw || "")
            .trim()
            .toUpperCase(),
          promo = PROMO_CODES[code];
        if (!code) {
          promoMsg = "Digite um código.";
          renderInventory();
          return;
        }
        if (!promo) {
          promoMsg = "Código inválido.";
          renderInventory();
          return;
        }
        if (accountInv.redeemedCodes.includes(code)) {
          promoMsg = "Código já resgatado.";
          renderInventory();
          return;
        }
        if (promo.cases) {
          if (accountInv.cases >= 999) {
            promoMsg = "Limite de caixas atingido.";
            renderInventory();
            return;
          }
          const previousCases = accountInv.cases,
            previousCodes = accountInv.redeemedCodes.length;
          accountInv.cases += promo.cases;
          accountInv.redeemedCodes.push(code);
          if (!saveInventory()) {
            accountInv.cases = previousCases;
            accountInv.redeemedCodes.length = previousCodes;
            renderInventory();
            return;
          }
          promoMsg = "Código resgatado! Você ganhou uma caixa Operação: Cataclysm.";
          renderInventory();
          return;
        }
        const col = CASE_COLLECTIONS.find((c) => c.id === promo.collection),
          fresh = col.items.filter(
            (i) =>
              !accountInv.skins.some(
                (x) => x.weapon === i[1] && x.skin === i[0],
              ),
          );
        if (!fresh.length) {
          promoMsg =
            "Código já resgatado: você já possui a coleção " + col.name + ".";
          renderInventory();
          return;
        }
        if (accountInv.skins.length + fresh.length > 200) {
          promoMsg = "Inventário de skins cheio (máximo 200).";
          renderInventory();
          return;
        }
        const before = accountInv.skins.length,
          previousCodes = accountInv.redeemedCodes.length;
        fresh.forEach((i) =>
          accountInv.skins.push({
            uid:
              Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
            weapon: i[1],
            skin: i[0],
          }),
        );
        accountInv.redeemedCodes.push(code);
        if (!saveInventory()) {
          accountInv.skins.length = before;
          accountInv.redeemedCodes.length = previousCodes;
          renderInventory();
          return;
        }
        promoMsg =
          "Código resgatado! Coleção " +
          col.name +
          ": " +
          fresh.map((i) => i[2]).join(", ") +
          ".";
        renderInventory();
      }
      $("inventoryScreen").addEventListener("submit", (e) => {
        const f = e.target.closest("[data-redeem-form]");
        if (!f) return;
        e.preventDefault();
        redeemCode(f.querySelector("input").value);
      });
