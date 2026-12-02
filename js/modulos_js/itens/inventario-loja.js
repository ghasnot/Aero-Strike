const SHP = new Set([
          "rolha", "canudo", "cola", "mola", "deagle", "rev", "mini",
          "mp7", "ump", "confete", "ak", "m4", "m4s", "pipoca", "luneta",
          "awp", "ssg", "teco", "nova", "xm", "cano", "mang", "neg",
        ]),
        GIC = {
          fumaca: weaponSymbol("equipment-fumaca"),
          he: weaponSymbol("equipment-he"),
          flash: weaponSymbol("equipment-flash"),
          inc: weaponSymbol("equipment-inc"),
          barreira: weaponSymbol("equipment-barreira"),
          gelo: '<svg viewBox="0 0 44 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M22 1v14m-5-12 10 10m0-10-10 10m-8-5h26m-17-4 2-3 2 3m8 0 2-3 2 3m-14 8 2 3 2-3m8 0 2 3 2-3"/></svg>',
        },
        killfeedIcon = (id, cls = "") =>
          '<img class="' +
          cls +
          '" src="img/icons/killfeed/' +
          id +
          '.webp" alt="" aria-hidden="true" onerror="this.onerror=null;this.src=\'img/icons/weapons/class-0.webp\'">',
        ICSM = killfeedIcon("smoke", "sm"),
        wico = (w) =>
          w.gr
            ? GIC[w.id] || weaponSymbol("class-" + w.c)
            : SHP.has(w.id)
              ? weaponSymbol("weapon-" + w.id, "class-" + w.c)
              : ico(w.c);
      const invHex = (n) => "#" + n.toString(16).padStart(6, "0"),
        invGroupNames = {
          pistols: "PISTOLAS",
          mid: "INTERMEDIÁRIAS",
          rifles: "RIFLES",
          knife: "FACA",
          equipment: "EQUIPAMENTOS",
        },
        inventoryWeapons = (group) =>
          W.filter((w) => loadoutGroup(w.id) === group);
      function inventoryLoadoutHTML() {
        const cols = INV_GROUPS.map((group) => {
          const current =
            inventoryTeam === "BOTH"
              ? accountInv.loadouts.CT[group].filter((id) =>
                  accountInv.loadouts.T[group].includes(id),
                )
              : teamLoadout(inventoryTeam)[group];
          return (
            '<section class="inv-category"><h3>' +
            invGroupNames[group] +
            " <small>(" +
            current.length +
            '/5)</small></h3><div class="inv-items">' +
            inventoryWeapons(group)
              .map((w) => {
                const selected = current.includes(w.id);
                return (
                  '<button type="button" class="inv-item' +
                  (selected ? " selected" : "") +
                  '" data-loadout-id="' +
                  w.id +
                  '"><span class="inv-name">' +
                  w.n +
                  "</span>" +
                  wico(w) +
                  "<small>" +
                  (w.gr ? "EQUIPAMENTO" : w.cost ? "$" + w.cost : "INICIAL") +
                  '</small><i class="inv-check">' +
                  (selected ? "✓" : "") +
                  "</i></button>"
                );
              })
              .join("") +
            "</div></section>"
          );
        }).join("");
        return (
          '<div class="inv-toolbar"><div class="inv-team-tabs"><button type="button" data-inv-team="CT" class="' +
          (inventoryTeam === "CT" ? "active" : "") +
          '">CT</button><button type="button" data-inv-team="T" class="' +
          (inventoryTeam === "T" ? "active" : "") +
          '">TR</button><button type="button" data-inv-team="BOTH" class="' +
          (inventoryTeam === "BOTH" ? "active" : "") +
          '">AMBOS</button></div><div><b>LOADOUT DA EQUIPE</b><br><small>Escolha até 5 itens por categoria. Apenas estes aparecem na loja [B] do lado selecionado.</small></div></div><div class="inv-loadouts">' +
          cols +
          '</div><div class="inv-footer"><span class="inv-note">A pistola inicial será a primeira selecionada. Camisas usam o lado CT/TR; o Taco substitui a faca equipada.</span><span class="inv-note">' +
          escapeHTML(inventoryNotice) +
          "</span></div>"
        );
      }
      function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, (character) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[character],
        );
      }
      function caseArtHTML(operation) {
        return (
          '<div class="inv-case-art"><img src="' +
          escapeHTML(operation.artwork) +
          '" alt="' +
          escapeHTML(operation.name) +
          '"></div>'
        );
      }
      function inventorySkinGroups() {
        return [
          { name: "PISTOLAS", items: W.filter((w) => w.c === 1) },
          { name: "SMGS", items: W.filter((w) => w.c === 2) },
          {
            name: "RIFLES",
            items: W.filter((w) => w.c === 3 || w.c === 4),
          },
          { name: "PESADAS", items: W.filter((w) => w.c === 5) },
          { name: "FACA", items: W.filter((w) => w.kn) },
          { name: "JOGADORES", items: ["agentCT", "agentT"] },
        ];
      }
      function inventorySkinTargetName(target) {
        return WP[target]
          ? WP[target].n
          : target === "agentCT"
            ? "Agente CT"
            : "Agente TR";
      }
      function inventorySkinTargetIcon(target) {
        if (WP[target]) return wico(WP[target]);
        const team = target === "agentCT" ? "ct" : "tr";
        return (
          '<svg class="inv-agent-icon ' +
          team +
          '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"></circle><path d="M4 22v-3a8 8 0 0 1 16 0v3z"></path></svg>'
        );
      }
      function inventorySkinTargetDescription(target) {
        if (target === "agentCT")
          return "Visual cosmético aplicado ao personagem do lado Contra-Terrorista.";
        if (target === "agentT")
          return "Visual cosmético aplicado ao personagem do lado Terrorista.";
        const weapon = WP[target];
        if (weapon.gr)
          return GI[weapon.id] || "Equipamento tático disponível durante a partida.";
        if (weapon.kn)
          return "Arma corpo a corpo · dano " + weapon.d + " por golpe.";
        return (
          "Dano " +
          weapon.d +
          (weapon.p ? " ×" + weapon.p : "") +
          " · " +
          Math.round(10 / weapon.r) / 10 +
          " tiros/s · pente " +
          weapon.mag +
          " · dificuldade " +
          (weapon.k < 0.7 ? "★☆☆" : weapon.k < 1.2 ? "★★☆" : "★★★")
        );
      }
      function inventorySkinsHTML() {
        const toolbar =
            '<div class="inv-toolbar"><div><b>SKINS DA CONTA</b><br><small>Selecione uma arma ou jogador para consultar e equipar os visuais desbloqueados.</small></div><span class="inv-note">' +
            accountInv.skins.length +
            " item(ns)</span></div>",
          footer =
            '<div class="inv-footer"><span class="inv-note">Skins e loadouts ficam salvos neste navegador.</span><span class="inv-note">' +
            escapeHTML(inventoryNotice) +
            "</span></div>";
        if (!inventorySkinSelection) {
          const groups = inventorySkinGroups()
            .map(
              (group) =>
                '<section class="inv-skin-group"><h3>' +
                group.name +
                '</h3><div class="inv-skin-targets">' +
                group.items
                  .map((item) => {
                    const id = typeof item === "string" ? item : item.id,
                      itemName = inventorySkinTargetName(id),
                      count =
                        accountInv.skins.filter(
                          (skin) => skin.weapon === id,
                        ).length +
                        (id === "faca" && accountInv.items.includes("banana-katana")
                          ? 1
                          : 0);
                    return (
                      '<button type="button" class="inv-skin-target" data-skin-target="' +
                      id +
                      '"><span class="inv-skin-target-icon">' +
                      inventorySkinTargetIcon(id) +
                      '</span><span class="inv-skin-target-name">' +
                      itemName +
                      '</span><small class="inv-skin-count">' +
                      count +
                      "</small></button>"
                    );
                  })
                  .join("") +
                "</div></section>",
            )
            .join("");
          return (
            toolbar +
            '<div class="inv-skin-catalog">' +
            groups +
            "</div>" +
            footer
          );
        }
        const target = inventorySkinSelection,
          name = inventorySkinTargetName(target),
          weaponSkins = accountInv.skins.filter((s) => s.weapon === target),
          cards = weaponSkins
            .map((s) => {
            const def = skinDefinition(s.skin),
              active = accountInv.equipped[s.weapon] === s.uid;
            return (
              '<article class="inv-skin"><div class="inv-swatch ' +
              escapeHTML(def.pattern) +
              '" style="--skin:' +
              invHex(def.color) +
              ";--accent:" +
              invHex(def.accent) +
              '"></div><b>' +
              escapeHTML(def.name) +
              "</b><br><small>" +
              escapeHTML(def.collectionName) +
              " · " +
              escapeHTML(def.rarity) +
              '</small><button type="button" ' +
              (active
                ? 'data-unequip-skin="' + s.weapon + '"'
                : 'data-equip-skin="' + s.uid + '"') +
              ">" +
              (active ? "DESEQUIPAR" : "EQUIPAR") +
              "</button></article>"
            );
            })
            .join("") +
            (target === "faca" && accountInv.items.includes("banana-katana")
              ? '<article class="inv-skin"><div class="inv-swatch banana-katana"></div><b>Banana Katana</b><br><small>Skin especial · faca</small><button type="button" ' +
                (accountInv.equippedItems.faca === "banana-katana"
                  ? 'data-unequip-item="banana-katana"'
                  : 'data-equip-item="banana-katana"') +
                ">" +
                (accountInv.equippedItems.faca === "banana-katana"
                  ? "DESEQUIPAR"
                  : "EQUIPAR") +
                "</button></article>"
              : "");
        return (
          toolbar +
          '<section class="inv-skin-detail"><div class="inv-skin-detail-head"><div class="inv-skin-detail-icon">' +
          inventorySkinTargetIcon(target) +
          "</div><div><small>ITEM SELECIONADO</small><h3>" +
          name +
          "</h3><p>" +
          inventorySkinTargetDescription(target) +
          '</p></div><button type="button" class="inv-skin-back" data-skin-back>VOLTAR</button></div><div class="inv-skin-owned"><h4>SKINS DESBLOQUEADAS · ' +
          (weaponSkins.length +
            (target === "faca" && accountInv.items.includes("banana-katana")
              ? 1
              : 0)) +
          "</h4>" +
          (cards
            ? '<div class="inv-skins">' + cards + "</div>"
            : '<div class="inv-skin-empty">Você ainda não desbloqueou skins para este item.</div>') +
          "</div></section>" +
          footer
        );
      }
      function caseOpeningHTML(operation) {
        return (
          '<div id="caseOpeningOverlay" class="case-opening-overlay" hidden><div class="case-opening-panel"><h3>' +
          escapeHTML(operation.name) +
          '</h3><div class="opening-window" id="openingWindow"><div class="opening-track" id="openingTrack"></div><i class="opening-marker"></i></div><div class="opening-result" id="openingResult"></div><button type="button" id="openingDone" data-opening-done hidden>CONTINUAR</button></div></div>'
        );
      }
      function inventoryCaseHTML() {
        const operation = caseOperation(selectedCaseOperation),
          collections = operation.collections.map((id) =>
            CASE_COLLECTIONS.find((collection) => collection.id === id),
          ),
          rewards = collections.map(
          (c) =>
            '<div class="inv-drop" style="--skin:' +
            invHex(c.color) +
            '"><span class="inv-swatch ' +
            c.pattern +
            '"></span><b>' +
            escapeHTML(c.name) +
            "</b><small>" +
            escapeHTML(c.rarity) +
            " · " +
            c.weight +
            "%</small>" +
            c.items
              .map((i) => "<small>" + escapeHTML(i[2]) + "</small>")
              .join("") +
            "</div>",
        ).join("");
        return (
          '<label class="inv-case-choice">Caixa de operação<select data-case-operation>' +
          CASE_OPERATIONS.map(
            (item) =>
              '<option value="' +
              escapeHTML(item.id) +
              '"' +
              (item.id === operation.id ? " selected" : "") +
              ">" +
              escapeHTML(item.name) +
              "</option>",
          ).join("") +
          '</select></label><div class="inv-case-row"><div class="inv-case-open"><small>' +
          escapeHTML(operation.caseName.toUpperCase()) +
          "</small><h3>" +
          escapeHTML(operation.name) +
          '</h3><span class="inv-note">Disponíveis: ' +
          caseCount(operation.id) +
          '</span><small class="inv-note">Skins repetidas viram moedas conforme a raridade.</small><button type="button" data-open-case="' +
          escapeHTML(operation.id) +
          '" ' +
          (caseCount(operation.id) ? "" : "disabled") +
          ">ABRIR CAIXA</button></div>" +
          caseArtHTML(operation) +
          "</div>" +
          (inventoryNotice
            ? '<div class="inv-result">' + escapeHTML(inventoryNotice) + "</div>"
            : "") +
          '<div class="inv-drops">' +
          rewards +
          "</div>" +
          caseOpeningHTML(operation)
        );
      }
      function inventoryShopHTML() {
        const operations = CASE_OPERATIONS.map(
          (operation) =>
            '<div class="inv-case-row"><div class="inv-case-open"><small>' +
            escapeHTML(operation.caseName.toUpperCase()) +
            "</small><h3>" +
            escapeHTML(operation.name) +
            '</h3><span class="inv-price">' +
            operation.price +
            ' moedas</span><button class="inv-store-buy" type="button" data-buy-case="' +
            escapeHTML(operation.id) +
            '" ' +
            (accountInv.coins < operation.price || totalCaseCount() >= 999
              ? "disabled"
              : "") +
            '>COMPRAR CAIXA</button><div class="inv-note">Disponíveis: ' +
            caseCount(operation.id) +
            "</div></div>" +
            caseArtHTML(operation) +
            "</div>",
        ).join("");
        return (
          '<div class="inv-toolbar"><div><b>LOJA DE CAIXAS</b><br><small>Use moedas ganhas nas partidas para adquirir caixas.</small></div><span class="inv-price">◉ ' +
          accountInv.coins +
          " moedas</span></div>" +
          promoHTML() +
          '<div class="inv-operation-list">' +
          operations +
          '</div><div class="inv-shop-note">Abates +2 · Assistências +1 · Vitória +10 · MVP +25 moedas. MVP em Cataclysm também recebe uma caixa grátis.</div>' +
          (inventoryNotice
            ? '<div class="inv-result">' + escapeHTML(inventoryNotice) + "</div>"
            : "")
        );
      }
      function renderInventory() {
        document
          .querySelectorAll("[data-inv-tab]")
          .forEach((b) =>
            b.classList.toggle("active", b.dataset.invTab === inventoryTab),
          );
        $("invContent").innerHTML =
          inventoryTab === "loadout"
            ? inventoryLoadoutHTML()
            : inventoryTab === "skins"
              ? inventorySkinsHTML()
              : inventoryCaseHTML();
      }
      function renderShop() {
        document
          .querySelectorAll("[data-shop-tab]")
          .forEach((b) =>
            b.classList.toggle("active", b.dataset.shopTab === shopTab),
          );
        $("shopContent").innerHTML =
          shopTab === "items"
            ? inventoryItemsHTML()
            : inventoryShopHTML();
      }
      function openInventory() {
        if (state !== "menu") return;
        $("lb").classList.remove("show");
        $("shopScreen").classList.remove("show");
        $("inventoryScreen").classList.add("show");
        inventoryNotice = "";
        renderInventory();
      }
      function openShop() {
        if (state !== "menu") return;
        $("lb").classList.remove("show");
        $("inventoryScreen").classList.remove("show");
        $("shopScreen").classList.add("show");
        inventoryNotice = "";
        renderShop();
      }
      function closeInventory() {
        if (caseOpening) return;
        $("inventoryScreen").classList.remove("show");
        showMenu();
      }
      function closeShop() {
        $("shopScreen").classList.remove("show");
        showMenu();
      }
      function toggleLoadoutItem(id) {
        const group = loadoutGroup(id),
          teams = inventoryTeam === "BOTH" ? ["CT", "T"] : [inventoryTeam],
          lists = teams.map((team) => accountInv.loadouts[team][group]),
          selected = lists.every((items) => items.includes(id)),
          previous = lists.map((items) => items.slice());
        if (selected) {
          if (
            (group === "pistols" || group === "knife") &&
            lists.some((items) => items.length === 1)
          ) {
            inventoryNotice =
              group === "knife"
                ? "A faca padrão permanece disponível."
                : "Mantenha pelo menos uma pistola inicial.";
            renderInventory();
            return;
          }
          lists.forEach((items) => items.splice(items.indexOf(id), 1));
        } else {
          if (lists.some((items) => !items.includes(id) && items.length >= 5)) {
            inventoryNotice =
              "Limite de 5 itens nesta categoria em um dos lados.";
            renderInventory();
            return;
          }
          lists.forEach((items) => {
            if (!items.includes(id)) items.push(id);
          });
        }
        inventoryNotice =
          "Loadout " +
          (inventoryTeam === "BOTH" ? "CT e TR" : inventoryTeam) +
          " salvo.";
        if (!saveInventory())
          teams.forEach((team, index) => {
            accountInv.loadouts[team][group] = previous[index];
          });
        renderInventory();
      }
      function buyOperationCase(operationId) {
        const operation = caseOperation(operationId);
        if (!operation) {
          inventoryNotice = "Caixa de operação inválida.";
          renderShop();
          return;
        }
        if (accountInv.coins < operation.price) {
          inventoryNotice =
            "Moedas insuficientes. A caixa custa " +
            operation.price +
            " moedas.";
          renderShop();
          return;
        }
        if (totalCaseCount() >= 999) {
          inventoryNotice = "Limite de caixas atingido.";
          renderShop();
          return;
        }
        accountInv.coins -= operation.price;
        accountInv.caseCounts[operation.id]++;
        inventoryNotice = operation.caseName + " comprada.";
        if (!saveInventory()) {
          accountInv.coins += operation.price;
          accountInv.caseCounts[operation.id]--;
          renderShop();
          return;
        }
        renderShop();
      }
      function openingCardHTML(id, isWinner = false) {
        const def = skinDefinition(id);
        if (
          isWinner &&
          ["agentCT", "agentT", "faca"].includes(def.weapon)
        )
          return '<div class="opening-item opening-mystery" aria-label="Item especial">?</div>';
        return (
          '<div class="opening-item"><div class="opening-thumb inv-swatch ' +
          escapeHTML(def.pattern) +
          '" style="--skin:' +
          invHex(def.color) +
          ";--accent:" +
          invHex(def.accent) +
          '"></div><b>' +
          escapeHTML(def.name) +
          "</b></div>"
        );
      }
      function openSkinCase(operationId) {
        if (caseOpening) return;
        const operation = caseOperation(operationId);
        if (!operation) {
          inventoryNotice = "Caixa de operação inválida.";
          renderInventory();
          return;
        }
        if (caseCount(operation.id) < 1) {
          inventoryNotice = "Você não tem caixas desta operação.";
          renderInventory();
          return;
        }
        const collections = operation.collections.map((id) =>
            CASE_COLLECTIONS.find((collection) => collection.id === id),
          ),
          all = collections.flatMap((c) => c.items.map((i) => i[0])),
          totalWeight = collections.reduce((sum, c) => sum + c.weight, 0);
        let roll = Math.random() * totalWeight,
          collection = collections[collections.length - 1];
        for (const candidate of collections) {
          roll -= candidate.weight;
          if (roll < 0) {
            collection = candidate;
            break;
          }
        }
        const item =
            collection.items[
              Math.floor(Math.random() * collection.items.length)
            ],
          def = skinDefinition(item[0]),
          duplicate = accountInv.skins.some(
            (s) => s.weapon === item[1] && s.skin === def.id,
          ),
          overlay = $("caseOpeningOverlay"),
          track = $("openingTrack");
        if (accountInv.skins.length >= 200 && !duplicate) {
          inventoryNotice =
            "Inventário de skins cheio. Remova skins antes de abrir outra caixa.";
          renderInventory();
          return;
        }
        if (!overlay || !track) {
          inventoryNotice = "Não foi possível iniciar a animação da caixa.";
          renderInventory();
          return;
        }
        caseOpening = true;
        overlay.hidden = false;
        const targetIndex = 27,
          total = 35,
          cards = Array.from({ length: total }, (_, i) =>
            i === targetIndex
              ? def.id
              : all[Math.floor(Math.random() * all.length)],
          );
        track.innerHTML = cards
          .map((id, index) => openingCardHTML(id, index === targetIndex))
          .join("");
        track.style.transition = "none";
        track.style.transform = "translateX(0px)";
        $("openingResult").textContent = "A caixa está girando…";
        $("openingDone").hidden = true;
        let finished = false,
          timer = 0;
        const finish = () => {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          caseOpening = false;
          if (caseCount(operation.id) < 1) {
            inventoryNotice = "Você não tem caixas desta operação.";
            $("openingResult").textContent = inventoryNotice;
          } else {
            const isDuplicate = accountInv.skins.some(
              (s) => s.weapon === item[1] && s.skin === def.id,
            );
            if (!isDuplicate && accountInv.skins.length >= 200) {
              inventoryNotice =
                "Inventário de skins cheio. Remova skins antes de abrir outra caixa.";
              $("openingResult").textContent = inventoryNotice;
            } else {
              const beforeCoins = accountInv.coins;
              accountInv.caseCounts[operation.id]--;
              if (isDuplicate) {
                const coins = DUPLICATE_SKIN_COINS[def.rarity] || 0;
                accountInv.coins = Math.min(
                  999999999,
                  accountInv.coins + coins,
                );
                inventoryNotice =
                  "Skin repetida: " +
                  def.name +
                  " convertida em " +
                  coins +
                  " moedas.";
              } else {
                const skin = {
                  uid:
                    Date.now().toString(36) +
                    Math.random().toString(36).slice(2, 8),
                  weapon: item[1],
                  skin: def.id,
                };
                accountInv.skins.push(skin);
                inventoryNotice =
                  "Recebida: " +
                  def.name +
                  " · " +
                  def.rarity +
                  " (" +
                  collection.name +
                  ")";
              }
              if (!saveInventory()) {
                accountInv.caseCounts[operation.id]++;
                accountInv.coins = beforeCoins;
                if (!isDuplicate) accountInv.skins.pop();
                inventoryNotice = "Falha ao salvar a recompensa no inventário.";
              } else playSfx("case-win", 0.11);
              $("openingResult").textContent = inventoryNotice;
            }
          }
          $("openingDone").hidden = false;
        };
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const windowRect = $("openingWindow").getBoundingClientRect(),
              cardRect = track.children[targetIndex].getBoundingClientRect(),
              shift =
                windowRect.left +
                windowRect.width / 2 -
                cardRect.left -
                cardRect.width / 2;
            track.style.transition =
              "transform 6500ms cubic-bezier(.08,.72,.12,1)";
            track.style.transform = "translateX(" + shift + "px)";
            track.addEventListener(
              "transitionend",
              (e) => {
                if (e.propertyName === "transform") finish();
              },
              { once: true },
            );
            timer = setTimeout(finish, 7000);
          }),
        );
      }
      function inventoryItemsHTML() {
        const owned = accountInv.items.includes("banana-katana"),
          equipped = accountInv.equippedItems.faca === "banana-katana";
        return (
          '<div class="inv-toolbar"><div><b>ITEMS DA CONTA</b><br><small>Compre items especiais e equipe-os no seu inventário.</small></div><span class="inv-price">◉ ' +
          accountInv.coins +
          " moedas</span></div>" +
          '<section class="inv-skin-catalog"><section class="inv-skin-group"><h3>ARMAS ESPECIAIS</h3><div class="inv-skin-targets"><article class="inv-skin"><div class="inv-swatch banana-katana"></div><b>Banana Katana</b><br><small>Item corpo a corpo · especial</small>' +
          (owned
            ? '<button type="button" ' +
              (equipped
                ? 'data-unequip-item="banana-katana"'
                : 'data-equip-item="banana-katana"') +
              ">" +
              (equipped ? "DESEQUIPAR" : "EQUIPAR") +
              "</button>"
            : '<button type="button" data-buy-item="banana-katana" ' +
              (accountInv.coins < 500 ? "disabled" : "") +
              '>500 MOEDAS</button>') +
          "</article></div></section></section>" +
          (inventoryNotice
            ? '<div class="inv-result">' + escapeHTML(inventoryNotice) + "</div>"
            : "")
        );
      }
      function buyBananaKatana() {
        if (accountInv.items.includes("banana-katana")) return;
        if (accountInv.coins < 500) {
          inventoryNotice = "Moedas insuficientes. A Banana Katana custa 500 moedas.";
          renderShop();
          return;
        }
        accountInv.coins -= 500;
        accountInv.items.push("banana-katana");
        inventoryNotice = "Banana Katana comprada.";
        if (!saveInventory()) {
          accountInv.coins += 500;
          accountInv.items.pop();
          inventoryNotice = "Falha ao salvar a compra.";
        }
        renderShop();
      }
      function equipBananaKatana() {
        if (!accountInv.items.includes("banana-katana")) return;
        const previous = accountInv.equippedItems.faca,
          previousSkin = accountInv.equipped.faca;
        accountInv.equippedItems.faca = "banana-katana";
        delete accountInv.equipped.faca;
        inventoryNotice = "Banana Katana equipada.";
        if (!saveInventory()) {
          if (previous) accountInv.equippedItems.faca = previous;
          else delete accountInv.equippedItems.faca;
          if (previousSkin) accountInv.equipped.faca = previousSkin;
        }
        if ($("inventoryScreen").classList.contains("show")) renderInventory();
        else renderShop();
      }
      function unequipBananaKatana() {
        const previous = accountInv.equippedItems.faca;
        delete accountInv.equippedItems.faca;
        inventoryNotice = "Banana Katana desequipada.";
        if (!saveInventory() && previous)
          accountInv.equippedItems.faca = previous;
        if ($("inventoryScreen").classList.contains("show")) renderInventory();
        else renderShop();
      }
