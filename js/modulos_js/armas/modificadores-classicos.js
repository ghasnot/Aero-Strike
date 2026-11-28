let GN = {
          fumaca: 0,
          he: 0,
          flash: 0,
          inc: 0,
          barreira: 0,
          gelo: 0,
        },
        nades = [],
        fires = [],
        iceFields = [],
        flashT = 0,
        flashMax = 1,
        gAny = false,
        gBoth = false,
        gL = false,
        carrier = null,
        bdrop = null,
        dropMesh = null,
        bdN = null,
        alertS = -1,
        alertT = -9,
        specI = 0,
        mi = 0,
        lmode = "classic",
        grenadesBoughtThisRound = 0;
      const GR = {
          fumaca: ["Fumaça", 300, 1],
          he: ["Explosiva", 300, 1],
          flash: ["Cegante", 200, 2],
          inc: ["Incendiária", 600, 1],
          barreira: ["Granada de Parede", 500, 1],
          gelo: ["Granada de Gelo", 400, 1],
        },
        FZ = {
          fumaca: 0.1,
          he: 1,
          flash: 0.9,
          inc: 0,
          barreira: 0.2,
          gelo: 0.8,
        },
        GI = {
          fumaca: "nuvem densa que bloqueia a visão por 18s",
          he: "explosão: até 110 de dano e dissipa a fumaça por instantes",
          flash: "cega quem estiver olhando para ela (leve 2)",
          inc: "fogo por 7s: queima quem ficar dentro",
          barreira:
            "cria uma parede da cor do seu time por 18s; destrua-a com 300 de dano",
          gelo: "desacelera quem passar pela área por 7s",
        };
      const CLASSIC_MODIFIERS = [
        ["normal", "Normal"],
        ["sniper", "Só Sniper"],
        ["knife", "Só Faca"],
        ["bighead", "Cabeça Grande"],
      ];
      let classicModifier = "normal";
      function normalizeClassicModifier(id) {
        return CLASSIC_MODIFIERS.some((m) => m[0] === id) ? id : "normal";
      }
      function modifierAllowsWeapon(id) {
        if (!isClassicGame()) return true;
        const w = WP[id];
        if (!w || w.gr) return true;
        if (classicModifier === "sniper") return w.c === 4;
        if (classicModifier === "knife") return !!w.kn;
        return true;
      }
      function applyClassicModifierLoadout() {
        if (!isClassicGame()) return;
        if (classicModifier === "sniper") {
          wk = "ssg";
          inv = { p: "ssg", s: null };
        } else if (classicModifier === "knife") {
          wk = "faca";
          inv = { p: null, s: null };
        }
      }
