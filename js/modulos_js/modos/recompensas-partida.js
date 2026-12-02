function matchMVP() {
        const participants = new Set(
            ["Você", myName]
              .concat((ROS || []).map((r) => r.name))
              .filter(Boolean),
          ),
          candidates = Array.from(participants)
            .filter((n) => ST[n] && !bots.some((b) => b.name === n))
            .map((name) => ({ name, stats: ST[name] }))
            .filter(
              (p) => (p.stats.k || 0) + (p.stats.g || 0) + (p.stats.a || 0) > 0,
            );
        candidates.sort(
          (a, b) =>
            (b.stats.k || 0) - (a.stats.k || 0) ||
            (b.stats.g || 0) - (a.stats.g || 0) ||
            (b.stats.a || 0) - (a.stats.a || 0),
        );
        return candidates;
      }
      function grantMatchRewards(won) {
        if (matchRewarded) return "";
        matchRewarded = true;
        const mvp = matchMVP(),
          top = mvp[0],
          local = ST["Você"] || ST[myName] || { k: 0, a: 0 },
          isMvp =
            !!top &&
            (top.name === "Você" || top.name === myName) &&
            mvp.some(
              (p) =>
                p.name === top.name &&
                (p.stats.k || 0) === (top.stats.k || 0) &&
                (p.stats.g || 0) === (top.stats.g || 0) &&
                (p.stats.a || 0) === (top.stats.a || 0),
            ),
          coins =
            (local.k || 0) * COIN_REWARDS.kill +
            (local.a || 0) * COIN_REWARDS.assist +
            (won ? COIN_REWARDS.win : 0) +
            (isMvp ? COIN_REWARDS.mvp : 0),
          map = (maps().find((m) => m.g === curG) || {}).n || "",
          freeCase =
            isMvp &&
            map === "Cataclysm" &&
            totalCaseCount() < 999;
        if (!coins && !freeCase) return "";
        const beforeCoins = accountInv.coins,
          operationId = DEFAULT_CASE_OPERATION.id,
          beforeCases = caseCount(operationId);
        accountInv.coins = Math.min(999999999, accountInv.coins + coins);
        if (freeCase) accountInv.caseCounts[operationId]++;
        if (!saveInventory()) {
          accountInv.coins = beforeCoins;
          accountInv.caseCounts[operationId] = beforeCases;
          return "Falha ao salvar as recompensas no inventário.";
        }
        inventoryNotice =
          "Recompensas da partida: +" +
          coins +
          " moedas" +
          (freeCase ? " e uma caixa grátis" : "");
        return (
          "Recompensas: +" +
          coins +
          " moedas" +
          (freeCase
            ? " e uma caixa grátis da " + DEFAULT_CASE_OPERATION.name + "."
            : "") +
          (isMvp ? " · MVP" : "")
        );
      }
      $("invOpen").onclick = openInventory;
      $("shopOpen").onclick = openShop;
      $("invClose").onclick = closeInventory;
      $("shopClose").onclick = closeShop;
      $("shopScreen").addEventListener("click", (e) => {
        const tab = e.target.closest("[data-shop-tab]"),
          buy = e.target.closest("[data-buy-case]"),
          buyItem = e.target.closest("[data-buy-item]"),
          equipItem = e.target.closest("[data-equip-item]"),
          unequipItem = e.target.closest("[data-unequip-item]");
        if (tab) {
          shopTab = tab.dataset.shopTab;
          inventoryNotice = "";
          renderShop();
        } else if (buyItem) buyBananaKatana();
        else if (equipItem) equipBananaKatana();
        else if (unequipItem) unequipBananaKatana();
        else if (buy) buyOperationCase(buy.dataset.buyCase);
      });
      $("inventoryScreen").addEventListener("click", (e) => {
        const tab = e.target.closest("[data-inv-tab]"),
          team = e.target.closest("[data-inv-team]"),
          skinBack = e.target.closest("[data-skin-back]"),
          skinTarget = e.target.closest("[data-skin-target]"),
          item = e.target.closest("[data-loadout-id]"),
          skin = e.target.closest("[data-equip-skin]"),
          unequip = e.target.closest("[data-unequip-skin]"),
          open = e.target.closest("[data-open-case]"),
          buy = e.target.closest("[data-buy-case]"),
          buyItem = e.target.closest("[data-buy-item]"),
          equipItem = e.target.closest("[data-equip-item]"),
          unequipItem = e.target.closest("[data-unequip-item]"),
          done = e.target.closest("[data-opening-done]");
        if (tab) {
          inventoryTab = tab.dataset.invTab;
          inventoryNotice = "";
          renderInventory();
        } else if (team) {
          inventoryTeam = team.dataset.invTeam;
          inventoryNotice = "";
          renderInventory();
        } else if (skinBack) {
          inventorySkinSelection = "";
          inventoryNotice = "";
          renderInventory();
        } else if (skinTarget) {
          inventorySkinSelection = skinTarget.dataset.skinTarget;
          inventoryNotice = "";
          renderInventory();
        } else if (item) toggleLoadoutItem(item.dataset.loadoutId);
        else if (unequip) {
          const weapon = unequip.dataset.unequipSkin,
            previous = accountInv.equipped[weapon];
          if (previous) {
            delete accountInv.equipped[weapon];
            inventoryNotice = "Skin desequipada.";
            if (!saveInventory()) accountInv.equipped[weapon] = previous;
            renderInventory();
          }
        } else if (skin) {
          const owned = accountInv.skins.find(
            (s) => s.uid === skin.dataset.equipSkin,
          );
          if (owned) {
            const previous = accountInv.equipped[owned.weapon],
              previousItem =
                owned.weapon === "faca"
                  ? accountInv.equippedItems.faca
                  : null;
            accountInv.equipped[owned.weapon] = owned.uid;
            if (owned.weapon === "faca")
              delete accountInv.equippedItems.faca;
            inventoryNotice =
              "Skin equipada em " +
              (WP[owned.weapon]
                ? WP[owned.weapon].n
                : owned.weapon === "agentCT"
                  ? "Agente CT"
                  : owned.weapon === "agentT"
                    ? "Agente TR"
                    : "Faca") +
              ".";
            if (!saveInventory()) {
              if (previous) accountInv.equipped[owned.weapon] = previous;
              else delete accountInv.equipped[owned.weapon];
              if (previousItem)
                accountInv.equippedItems.faca = previousItem;
            }
            renderInventory();
          }
        } else if (open) openSkinCase(open.dataset.openCase);
        else if (buyItem) buyBananaKatana();
        else if (equipItem) equipBananaKatana();
        else if (unequipItem) unequipBananaKatana();
        else if (buy) buyOperationCase(buy.dataset.buyCase);
        else if (done) {
          $("caseOpeningOverlay").hidden = true;
          renderInventory();
        }
      });
      $("inventoryScreen").addEventListener("change", (e) => {
        const select = e.target.closest("[data-case-operation]");
        if (!select) return;
        selectedCaseOperation = select.value;
        inventoryNotice = "";
        renderInventory();
      });
