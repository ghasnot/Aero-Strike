const BD = {
          fwd: "KeyW",
          back: "KeyS",
          left: "KeyA",
          right: "KeyD",
          jump: "Space",
          crouch: "KeyC",
          walk: "ShiftLeft",
          reload: "KeyR",
          use: "KeyE",
          buy: "KeyB",
          drop: "KeyG",
          team: "KeyM",
          chatA: "KeyY",
          chatT: "KeyU",
        },
        BL = {
          fwd: "Andar para frente",
          back: "Andar para trás",
          left: "Esquerda",
          right: "Direita",
          jump: "Pular",
          crouch: "Agachar",
          walk: "Andar devagar (sem som)",
          reload: "Recarregar",
          use: "Usar / plantar",
          buy: "Menu de compra",
          drop: "Soltar arma",
          team: "Trocar de equipe (online)",
          chatA: "Chat geral",
          chatT: "Chat da equipe",
        },
        CD = {
          vmu: 0.5,
          vm: 0.8,
          vs: 1,
          vf: 1,
          sens: 0.0022,
          ssens: 0.35,
          inv: 0,
          fov: 75,
          ff: true,
          fps: false,
          pg: false,
          ch: { s: "cruz", c: "#ffffff", l: 8, w: 2, g: 5, o: 1, dot: 0 },
        };
      let CFG = Object.assign({}, CD),
        BIND = Object.assign({}, BD),
        rebind = null,
        cfgTab = 0,
        cfgBack = "lobby",
        typing = false,
        chatAll = true,
        stepT = 0,
        stepN = 0,
        myTeam = "T";
      const INV_KEY = "aeroInventoryV1",
        INV_GROUPS = ["pistols", "mid", "rifles", "knife", "equipment"],
        CASE_PRICE = 300,
        COIN_REWARDS = { kill: 2, assist: 1, win: 10, mvp: 25 },
        DUPLICATE_SKIN_COINS = {
          Comum: 10,
          Incomum: 20,
          Rara: 40,
          Épica: 80,
          Lendária: 150,
          Especial: 300,
        },
        CASE_COLLECTIONS = [
          {
            id: "leopardo",
            name: "Leopardo",
            rarity: "Comum",
            weight: 45,
            color: 0xe87920,
            accent: 0x111111,
            pattern: "leopardo",
            items: [
              ["leo-rolha", "rolha", "Rolha-18", "img/skins/rolha-18/leopardo.webp"],
              ["leo-mini", "mini", "Mini-Spray", "img/skins/mini spray/leopardo.webp"],
              ["leo-nova", "nova", "Bolhão Nova", "img/skins/bolhão nova/leopardo.webp"],
              ["leo-neg", "neg", "Mangueirão Negev", "img/skins/mangueirão negev/leopardo.webp"],
              ["leo-ak", "ak", "Fuzil de Borracha", "img/skins/fuzil de borracha/leopardo.webp"],
            ],
          },
          {
            id: "blueprint",
            name: "Blueprint",
            rarity: "Incomum",
            weight: 25,
            color: 0x102e66,
            accent: 0xe9f3ff,
            pattern: "blueprint",
            items: [
              ["bp-canudo", "canudo", "Canudo-S"],
              ["bp-mp7", "mp7", "Bolinha MP7"],
              ["bp-confete", "confete", "Metralhadora de Confete"],
              ["bp-cano", "cano", "Cano Serrado"],
              ["bp-m4s", "m4s", "M4 Silenciosa"],
            ],
          },
          {
            id: "minimalist",
            name: "Minimalist",
            rarity: "Rara",
            weight: 15,
            color: 0x777777,
            accent: 0xd5d5d5,
            pattern: "minimalist",
            items: [
              ["min-cola", "cola", "Pistola de Cola Quente"],
              ["min-rev", "rev", "Revólver de Espoleta"],
              ["min-ump", "ump", "UMP de Brinquedo"],
              ["min-m4", "m4", "Fuzil de Espuma"],
              ["min-luneta", "luneta", "Fuzil Luneta"],
            ],
          },
          {
            id: "portrait",
            name: "Portrait",
            rarity: "Épica",
            weight: 9,
            color: 0x58bff2,
            accent: 0xffe26b,
            pattern: "portrait",
            items: [
              ["por-mola", "mola", "Pistola de Mola"],
              ["por-mang", "mang", "Mangueirão"],
              ["por-xm", "xm", "Bolhão Auto"],
              ["por-pipoca", "pipoca", "Fuzil de Pipoca"],
              ["por-ssg", "ssg", "Zarabatana Leve"],
            ],
          },
          {
            id: "red-outline",
            name: "Red Outline",
            rarity: "Lendária",
            weight: 5,
            color: 0x101010,
            accent: 0xed2233,
            pattern: "red-outline",
            items: [
              ["red-deagle", "deagle", "Deagle de Plástico"],
              ["red-awp", "awp", "Super Zarabatana"],
              ["red-teco", "teco", "Teco-Teco de Bolha"],
            ],
          },
          {
            id: "triple-t",
            name: "Triple T",
            rarity: "Especial",
            weight: 1,
            color: 0x754421,
            accent: 0x302018,
            pattern: "triple-t",
            items: [
              ["tt-ct", "agentCT", "Camisa Marrom — CT"],
              ["tt-tr", "agentT", "Camisa Marrom — TR"],
              ["tt-bat", "faca", "Taco de Beisebol"],
            ],
          },
        ],
        SKIN_DEFS = CASE_COLLECTIONS.reduce(
          (all, c) =>
            all.concat(
              c.items.map((i) => ({
                id: i[0],
                weapon: i[1],
                name: i[2],
                collection: c.id,
                collectionName: c.name,
                rarity: c.rarity,
                color: c.color,
                accent: c.accent,
                pattern: c.pattern,
                texture: i[3] || null,
              })),
            ),
          [],
        ).concat([
          {
            id: "gel",
            weapon: "rolha",
            name: "Gel Neon",
            collection: "legacy",
            collectionName: "Aero Básica",
            rarity: "Comum",
            color: 0x47d7ff,
            accent: 0x1473c8,
            pattern: "minimalist",
          },
          {
            id: "folha",
            weapon: "rolha",
            name: "Folha Viva",
            collection: "legacy",
            collectionName: "Aero Básica",
            rarity: "Incomum",
            color: 0x7dff5a,
            accent: 0x247b43,
            pattern: "leopardo",
          },
          {
            id: "aurora",
            weapon: "rolha",
            name: "Aurora Rosa",
            collection: "legacy",
            collectionName: "Aero Básica",
            rarity: "Rara",
            color: 0xff7ab8,
            accent: 0x8c3a9c,
            pattern: "portrait",
          },
          {
            id: "dourada",
            weapon: "rolha",
            name: "Ouro Aero",
            collection: "legacy",
            collectionName: "Aero Básica",
            rarity: "Lendária",
            color: 0xffd23f,
            accent: 0xc46b12,
            pattern: "blueprint",
          },
        ]);
      for (const skin of SKIN_DEFS) {
        if (
          !WP[skin.weapon] &&
          skin.weapon !== "agentCT" &&
          skin.weapon !== "agentT"
        ) {
          throw new Error(
            "Alvo inválido para a skin " + skin.id + ": " + skin.weapon,
          );
        }
      }
      function loadoutGroup(id) {
        const w = WP[id];
        return !w
          ? null
          : w.kn
            ? "knife"
            : w.gr
              ? "equipment"
              : w.c === 1
                ? "pistols"
                : w.c === 2 || w.c === 5
                  ? "mid"
                  : "rifles";
      }
      function defaultLoadouts() {
        const base = {
          pistols: W.filter((w) => w.c === 1)
            .slice(0, 5)
            .map((w) => w.id),
          mid: W.filter((w) => w.c === 2 || w.c === 5)
            .slice(0, 5)
            .map((w) => w.id),
          rifles: W.filter((w) => w.c === 3 || w.c === 4)
            .slice(0, 5)
            .map((w) => w.id),
          knife: W.filter((w) => w.kn)
            .slice(0, 5)
            .map((w) => w.id),
          equipment: W.filter((w) => w.gr)
            .slice(0, 5)
            .map((w) => w.id),
        };
        return {
          CT: Object.fromEntries(INV_GROUPS.map((g) => [g, base[g].slice()])),
          T: Object.fromEntries(INV_GROUPS.map((g) => [g, base[g].slice()])),
        };
      }
      function validInventorySlot(slot) {
        return !!WP[slot] || slot === "agentCT" || slot === "agentT";
      }
      function normalizeInventory(raw) {
        const defaults = defaultLoadouts(),
          data = raw && typeof raw === "object" ? raw : {},
          loadouts = {};
        for (const team of ["CT", "T"]) {
          const src = (data.loadouts && data.loadouts[team]) || {};
          loadouts[team] = {};
          for (const group of INV_GROUPS) {
            const list = Array.isArray(src[group])
                ? src[group]
                : defaults[team][group],
              seen = new Set();
            loadouts[team][group] = list
              .filter(
                (id) =>
                  typeof id === "string" &&
                  WP[id] &&
                  loadoutGroup(id) === group &&
                  !seen.has(id) &&
                  seen.add(id),
              )
              .slice(0, 5);
            if (group === "pistols" && !loadouts[team][group].length)
              loadouts[team][group] = defaults[team][group].slice(0, 1);
          }
        }
        const skins = Array.isArray(data.skins)
            ? data.skins
                .filter(
                  (s) =>
                    s &&
                    typeof s.uid === "string" &&
                    validInventorySlot(s.weapon) &&
                    skinDefinition(s.skin),
                )
                .slice(0, 200)
            : [],
          equipped = {};
        if (data.equipped && typeof data.equipped === "object")
          for (const [weapon, uid] of Object.entries(data.equipped)) {
            if (
              validInventorySlot(weapon) &&
              skins.some((s) => s.uid === uid && s.weapon === weapon)
            )
              equipped[weapon] = uid;
          }
        const purchasedItems = Array.isArray(data.items)
            ? [...new Set(data.items.filter((id) => id === "banana-katana"))]
            : [],
          equippedItems = {};
        if (data.equippedItems && typeof data.equippedItems === "object") {
          for (const [slot, id] of Object.entries(data.equippedItems)) {
            if (slot === "faca" && id === "banana-katana" && purchasedItems.includes(id))
              equippedItems[slot] = id;
          }
        }
        return {
          loadouts,
          skins,
          equipped,
          items: purchasedItems,
          equippedItems,
          cases: Number.isFinite(+data.cases)
            ? Math.max(0, Math.min(999, Math.floor(+data.cases)))
            : data.caseCounts && typeof data.caseCounts === "object"
              ? Math.min(
                  999,
                  Object.values(data.caseCounts).reduce(
                    (total, count) =>
                      total +
                      (Number.isFinite(+count)
                        ? Math.max(0, Math.floor(+count))
                        : 0),
                    0,
                  ),
                )
              : 1,
          redeemedCodes: Array.isArray(data.redeemedCodes)
            ? [
                ...new Set(
                  data.redeemedCodes.filter(
                    (code) =>
                      typeof code === "string" &&
                      (/^[A-Z0-9_-]{1,24}$/.test(code) ||
                        /^[a-f0-9]{64}$/.test(code)),
                  ),
                ),
              ].slice(0, 100)
            : [],
          coins: Number.isFinite(+data.coins)
            ? Math.max(0, Math.floor(+data.coins))
            : 0,
        };
      }
      function readInventory() {
        try {
          const raw = localStorage.getItem(INV_KEY);
          return raw
            ? normalizeInventory(JSON.parse(raw))
            : normalizeInventory(null);
        } catch (error) {
          console.warn("Não foi possível carregar o inventário salvo.", error);
          return normalizeInventory(null);
        }
      }
      let accountInv = readInventory(),
        inventoryTab = "case",
        shopTab = "case",
        inventoryTeam = "CT",
        inventorySkinSelection = "",
        inventoryNotice = "",
        matchRewarded = false,
        caseOpening = false;
      function saveInventory() {
        try {
          localStorage.setItem(INV_KEY, JSON.stringify(accountInv));
          return true;
        } catch (error) {
          console.error("Não foi possível salvar o inventário.", error);
          inventoryNotice =
            "Falha ao salvar no navegador. Verifique o espaço disponível e as permissões.";
          return false;
        }
      }
      function teamLoadout(team = myTeam) {
        return accountInv.loadouts[team === "CT" ? "CT" : "T"];
      }
      function startPistol(team = myTeam) {
        return teamLoadout(team).pistols[0] || "rolha";
      }
      function startPrimary(team = myTeam) {
        return teamLoadout(team).rifles[0] || null;
      }
      function allowedInShop(id, team = myTeam) {
        const w = WP[id];
        if (
          isClassicGame() &&
          classicModifier === "sniper" &&
          w &&
          !w.gr &&
          !w.kn
        )
          return w.c === 4;
        if (!modifierAllowsWeapon(id)) return false;
        const group = loadoutGroup(id);
        return !group || teamLoadout(team)[group].includes(id);
      }
      function skinDefinition(id) {
        return SKIN_DEFS.find((s) => s.id === id);
      }
      function equippedSkin(weapon) {
        const uid = accountInv.equipped[weapon];
        return (
          accountInv.skins.find((s) => s.uid === uid && s.weapon === weapon) ||
          null
        );
      }
      function equippedAgentSkin(team) {
        const s = equippedSkin(team === "CT" ? "agentCT" : "agentT");
        return (s && s.skin) || "";
      }
      const SKIN_TEXTURES = new Map();
      function skinTexture(def) {
        const sharedCollectionTexture =
            def.collection === "leopardo" ? "img/skins/leopardo.webp" : null,
          texturePath = sharedCollectionTexture || def.texture,
          key = texturePath || def.collection + ":" + def.pattern;
        if (SKIN_TEXTURES.has(key)) return SKIN_TEXTURES.get(key);
        const hx = (n) => "#" + n.toString(16).padStart(6, "0"),
          tex = texturePath
            ? new THREE.TextureLoader().load(
                texturePath,
                undefined,
                undefined,
                (error) =>
                  console.error("Falha ao carregar textura da skin:", error),
              )
            : cv(512, 256, (g, w, h) => {
            g.fillStyle = hx(def.color);
            g.fillRect(0, 0, w, h);
            if (def.pattern === "leopardo") {
              g.fillStyle = hx(def.accent);
              for (let y = 10; y < h; y += 32)
                for (let x = 10; x < w; x += 40) {
                  g.beginPath();
                  g.ellipse(x, y, 7, 5, Math.PI / 4, 0, Math.PI * 2);
                  g.fill();
                  g.beginPath();
                  g.ellipse(x + 12, y + 7, 3, 2, 0, 0, Math.PI * 2);
                  g.fill();
                }
            } else if (def.pattern === "blueprint") {
              g.strokeStyle = hx(def.accent);
              g.lineWidth = 2;
              for (let x = 0; x < w; x += 24) {
                g.beginPath();
                g.moveTo(x, 0);
                g.lineTo(x, h);
                g.stroke();
              }
              for (let y = 0; y < h; y += 24) {
                g.beginPath();
                g.moveTo(0, y);
                g.lineTo(w, y);
                g.stroke();
              }
              g.lineWidth = 1;
              g.strokeRect(12, 12, w - 24, h - 24);
            } else if (def.pattern === "minimalist") {
              g.fillStyle = "#d7d7d7";
              g.fillRect(0, 0, w, 18);
              g.fillStyle = "#414141";
              g.fillRect(0, 82, w, 46);
              g.fillStyle = "#a5a5a5";
              for (let x = 14; x < w; x += 36) g.fillRect(x, 27, 17, 45);
            } else if (def.pattern === "portrait") {
              g.fillStyle = hx(def.accent);
              g.beginPath();
              g.arc(210, 30, 18, 0, Math.PI * 2);
              g.fill();
              g.fillStyle = "#f2fbff";
              [
                [45, 55, 22],
                [64, 48, 18],
                [79, 57, 20],
                [158, 79, 18],
                [176, 71, 16],
              ].forEach((p) => {
                g.beginPath();
                g.arc(p[0], p[1], p[2], 0, Math.PI * 2);
                g.fill();
              });
            } else if (def.pattern === "red-outline") {
              g.strokeStyle = hx(def.accent);
              g.lineWidth = 6;
              for (let x = -100; x < w + 120; x += 40) {
                g.beginPath();
                g.moveTo(x, 0);
                g.lineTo(x + 96, h);
                g.stroke();
              }
              g.strokeStyle = "#000000";
              g.lineWidth = 2;
              g.strokeRect(6, 6, w - 12, h - 12);
            } else if (def.pattern === "triple-t") {
              g.strokeStyle = "rgba(34,18,10,.5)";
              g.lineWidth = 2;
              for (let y = 8; y < h; y += 12) {
                g.beginPath();
                g.moveTo(0, y);
                g.lineTo(w, y + 4);
                g.stroke();
              }
              g.fillStyle = hx(def.accent);
              g.fillRect(24, 18, 54, 30);
              g.fillRect(176, 74, 56, 30);
            }
            // Acabamento de material: granulação fina, desgaste e costuras.
            const base = hx(def.color);
            g.save();
            g.globalAlpha = 0.13;
            for (let i = 0; i < 2600; i++) {
              const x = Math.random() * w,
                y = Math.random() * h;
              g.fillStyle = i % 2 ? "#ffffff" : "#071522";
              g.fillRect(x, y, 1 + Math.random() * 2, 1);
            }
            g.restore();
            g.save();
            g.globalAlpha = 0.28;
            g.strokeStyle = hx(def.accent);
            g.lineWidth = 2;
            g.strokeRect(5, 5, w - 10, h - 10);
            g.globalAlpha = 0.18;
            g.setLineDash([5, 7]);
            g.lineWidth = 1;
            g.strokeRect(12, 12, w - 24, h - 24);
            g.setLineDash([]);
            g.restore();
            const shade = g.createLinearGradient(0, 0, 0, h);
            shade.addColorStop(0, "rgba(255,255,255,.2)");
            shade.addColorStop(0.48, "rgba(255,255,255,0)");
            shade.addColorStop(1, "rgba(0,0,0,.24)");
            g.fillStyle = shade;
            g.fillRect(0, 0, w, h);
          });
        tex.encoding = THREE.sRGBEncoding;
        if (def.texture) tex.flipY = false;
        tex.anisotropy = R.capabilities.getMaxAnisotropy();
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        SKIN_TEXTURES.set(key, tex);
        return tex;
      }
      try {
        const j = JSON.parse(localStorage.getItem("aeroCfg"));
        if (j) {
          Object.assign(CFG, j.c);
          Object.assign(BIND, j.b);
        }
      } catch (e) {}
      const saveCfg = () => {
          try {
            localStorage.setItem(
              "aeroCfg",
              JSON.stringify({ c: CFG, b: BIND }),
            );
          } catch (e) {}
        },
        kn = (c) =>
          c
            .replace("ControlLeft", "Ctrl Esq")
            .replace("ShiftLeft", "Shift Esq")
            .replace("Space", "Espaço")
            .replace(/^Key/, "")
            .replace(/^Digit/, "");
      if (BIND.crouch === "ControlLeft") {
        BIND.crouch = BD.crouch;
        saveCfg();
      }
      function renderCfg() {
        const sl = (k, l, mn, mx, st) =>
          "<label>" +
          l +
          '<input type="range" data-k="' +
          k +
          '" min="' +
          mn +
          '" max="' +
          mx +
          '" step="' +
          st +
          '" value="' +
          CFG[k] +
          '"><b class="val">' +
          fmtK(k, CFG[k]) +
          "</b></label>";
        let b;
        if (cfgTab === 0)
          b =
            sl("vm", "Volume geral", 0, 1, 0.05) +
            sl("vmu", "Música do menu", 0, 1, 0.05) +
            sl("vs", "Efeitos (tiros, explosões)", 0, 1, 0.05) +
            sl("vf", "Passos", 0, 1, 0.05);
        else if (cfgTab === 1)
          b =
            '<div class="kg">' +
            Object.keys(BD)
              .map(
                (k) =>
                  "<span>" +
                  BL[k] +
                  '</span><button data-b="' +
                  k +
                  '">' +
                  (rebind === k ? "pressione uma tecla…" : kn(BIND[k])) +
                  "</button>",
              )
              .join("") +
            '</div><button data-a="fs">TELA CHEIA + BLOQUEAR ATALHOS DO NAVEGADOR</button>';
        else if (cfgTab === 3)
          b =
            chk("fps", "Mostrar FPS") +
            chk("pg", "Mostrar ping (só online com outros jogadores)");
        else if (cfgTab === 4)
          b =
            '<h4>Mapas</h4><button type="button" data-a="map-editor">CRIAR MAPA</button>' +
            chk("ff", "Fogo amigo (tiros e utilitários afetam aliados)");
        else if (cfgTab === 5)
          b =
            '<h4>Perfil do jogador</h4><label>Nickname<input id="playerName" maxlength="12" value="' +
            esc(myName) +
            '" placeholder="Seu apelido"></label><button type="button" data-a="player-save">SALVAR NICKNAME</button>' +
            '<h4>Foto de perfil</h4><div style="display:flex;align-items:center;gap:12px;margin:10px 0"><i style="display:block;width:52px;height:52px;border-radius:50%;background-color:' +
            PAL[myAv] +
            ";" +
            (avatarOk(myImg) ? "background-image:url(" + myImg + ");background-size:cover;background-position:center" : "") +
            '"></i><button type="button" data-a="player-photo">ESCOLHER FOTO</button><button type="button" data-a="player-photo-clear">REMOVER FOTO</button></div>' +
            "<small>Cor do perfil</small><div style=\"display:flex;gap:8px;margin:8px 0\">" +
            PAL.map(
              (color, index) =>
                '<button type="button" aria-label="Cor do perfil ' +
                (index + 1) +
                '" data-player-av="' +
                index +
                '" style="width:28px;height:28px;padding:0;border-radius:50%;background:' +
                color +
                ";border:2px solid " +
                (index === myAv ? "#ffffff" : "transparent") +
                '"></button>',
            ).join("") +
            "</div>" +
            spraySettings() +
            '<h4>Conta local</h4><p>Apaga inventário, moedas, recorde e dados locais do perfil. Configurações e mapas criados serão preservados.</p><button type="button" class="cfg-reset-account" data-a="reset-account">RESETAR CONTA LOCAL</button>';
        else
          b =
            sl("sens", "Sensibilidade", 0.0008, 0.006, 0.0001) +
            sl("ssens", "Sensibilidade da mira (multiplicador)", 0.1, 1, 0.05) +
            sl("fov", "Campo de visão", 60, 100, 1) +
            '<label><span>Inverter eixo Y</span><input type="checkbox" data-k="inv"' +
            (CFG.inv ? " checked" : "") +
            "></label><p>Mouse: esquerdo atira · direito mira ou lança curto · meio marca ping.</p>" +
            chEd();
        $("cfg").innerHTML =
          '<div class="ct">' +
          ["VOLUME", "TECLADO", "MOUSE", "EXIBIÇÃO", "JOGO", "PLAYER"]
            .map(
              (x, i) =>
                '<span data-t="' +
                i +
                '" class="' +
                (i === cfgTab ? "on" : "") +
                '">' +
                x +
                "</span>",
            )
            .join("") +
          "</div>" +
          b +
          '<div class="cf"><button data-a="rs">RESTAURAR PADRÃO</button><button data-a="x">FECHAR</button></div>';
      }
      function resetLocalAccount() {
        if (
          !confirm(
            "Resetar a conta local? Isso apaga inventário, moedas, recorde, nome e personalização do perfil. Configurações e mapas criados serão mantidos.",
          )
        )
          return;
        const keys = [
            "aeroInventoryV1",
            "aeroBest",
            "aeroNick",
            "aeroAv",
            "aeroImg",
            "aeroSpray",
            "aeroSprays",
          ],
          snapshot = [];
        try {
          keys.forEach((key) =>
            snapshot.push([key, localStorage.getItem(key)]),
          );
          keys.forEach((key) => localStorage.removeItem(key));
        } catch (error) {
          console.error("Não foi possível resetar a conta local.", error);
          try {
            snapshot.forEach((pair) => {
              if (pair[1] === null) localStorage.removeItem(pair[0]);
              else localStorage.setItem(pair[0], pair[1]);
            });
          } catch (restoreError) {
            console.error(
              "Não foi possível restaurar todos os dados após a falha no reset.",
              restoreError,
            );
          }
          banner("Falha ao resetar a conta local", 2500);
          return;
        }
        accountInv = normalizeInventory(null);
        inventoryNotice = "";
        myName = "";
        myAv = 0;
        myImg = "";
        mySprays = ["", "", "", ""];
        sendAvatar();
        if (room) room.presence({ n: "Jogador", av: 0 });
        closeCfg();
        banner("Conta local resetada", 2500);
      }
      $("cfg").addEventListener("click", (e) => {
        const d = e.target.dataset;
        if (d.t !== undefined) {
          cfgTab = +d.t;
          rebind = null;
        } else if (d.playerAv !== undefined) {
          myAv = +d.playerAv;
          try {
            localStorage.setItem("aeroAv", myAv);
          } catch (error) {}
          if (room) room.presence({ av: myAv });
          renderCfg();
          return;
        } else if (d.b) rebind = d.b;
        else if (d.a === "player-save") {
          const name = esc($("playerName").value).trim().slice(0, 12);
          if (!name) {
            banner("Digite um nickname válido", 1800);
            return;
          }
          myName = name;
          try {
            localStorage.setItem("aeroNick", myName);
          } catch (error) {}
          if (room) room.presence({ n: myName });
        } else if (d.a === "player-photo") {
          $("imgf").click();
          return;
        } else if (d.a === "player-photo-clear") {
          myImg = "";
          try {
            localStorage.removeItem("aeroImg");
          } catch (error) {}
          sendAvatar();
        }
        else if (d.a === "x") {
          closeCfg();
          return;
        } else if (d.a === "rs") {
          CFG = Object.assign({}, CD);
          CFG.ch = Object.assign({}, CD.ch);
          BIND = Object.assign({}, BD);
          saveCfg();
        } else if (d.a === "fs") {
          try {
            document.documentElement
              .requestFullscreen()
              .then(
                () =>
                  navigator.keyboard &&
                  navigator.keyboard.lock &&
                  navigator.keyboard.lock(),
              )
              .catch(() => {});
          } catch (x) {}
        } else if (d.a === "map-editor") {
          openEd();
          return;
        } else if (d.a === "reset-account") {
          resetLocalAccount();
          return;
        } else if (d.a === "spr") {
          sprSlot = +d.i || 0;
          $("sprf").click();
          return;
        } else if (d.a === "spr-clear") {
          mySprays[+d.i || 0] = "";
          saveSprays();
          renderCfg();
          return;
        } else return;
        renderCfg();
      });
      $("cfg").addEventListener("input", (e) => {
        const t = e.target,
          k = t.dataset.k;
        if (!k) return;
        CFG[k] = t.type === "checkbox" ? (t.checked ? 1 : 0) : +t.value;
        saveCfg();
        if (k[0] === "v") playSfx("ui-click", 0.1, k === "vf");
      });
      function openCfg(from) {
        cfgBack = from;
        $("bgm").style.display = "block";
        $("lb").classList.remove("show");
        $("ov").classList.remove("show");
        $("cfg").style.display = "block";
        renderCfg();
      }
      function closeCfg() {
        $("cfg").style.display = "none";
        $("bgm").style.display = "none";
        rebind = null;
        if (cfgBack === "pause") pauseOv();
        else showMenu();
      }
      $("cfgb").onclick = () => openCfg("lobby");
