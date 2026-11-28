let BM = {},
        ggOn = false,
        ggLv = 0,
        ffT = -9,
        specHp = null;
      const GGL_BASE = [
        "rolha",
        "canudo",
        "cola",
        "mola",
        "deagle",
        "rev",
        "mini",
        "mp7",
        "ump",
        "confete",
        "nova",
        "xm",
        "cano",
        "ak",
        "m4",
        "m4s",
        "pipoca",
        "ssg",
        "luneta",
        "awp",
        "teco",
        "mang",
        "neg",
        "faca",
      ];
      let GGL = GGL_BASE.slice();
      function ggFixedOrder() {
        return GGL_BASE.slice();
      }
      function ggSetFixedOrder() {
        GGL = GGL_BASE.slice();
      }
      const FO = {
        mini: 1.4,
        mp7: 1.1,
        ump: 0.9,
        confete: 1.4,
        nova: 5,
        xm: 4.5,
        cano: 6,
        rolha: 1.2,
        canudo: 0.8,
        cola: 0.9,
        mola: 1.4,
        deagle: 0.5,
        rev: 0.3,
        ak: 0.3,
        m4: 0.3,
        m4s: 0.25,
        pipoca: 0.5,
        luneta: 0.2,
        mang: 0.6,
        neg: 0.7,
      };
      const FALL = (w, d) =>
        Math.max(
          0.35,
          1 - ((FO[w.id] || 0) * Math.max(0, (d || 0) - 10)) / 100,
        );
      const ICBL = killfeedIcon("blind", "sm");
      const moneyOf = (n) => {
        if (n === "Você") return money;
        const r =
          Object.values(rem).find((x) => x.n === n) ||
          Object.values(rb).find((x) => x.n === n);
        return r ? r.mn || 0 : BM[n] || 0;
      };
      function ffWarn() {
        if (t - ffT > 4) {
          ffT = t;
          addChat("⚠ Aviso", "T", "Evite causar dano em seus aliados");
        }
      }
      function botBuy() {
        ROS.forEach((r) => {
          if (r.name !== "Você" && r.tm && BM[r.name] === undefined)
            BM[r.name] = 800;
        });
        bots.forEach((b) => {
          if (isClassicGame() && classicModifier === "knife") {
            b.w = "faca";
            return;
          }
          if (rnd === 13) {
            b.w =
              isClassicGame() && classicModifier === "sniper" ? "ssg" : "rolha";
            return;
          }
          const m = BM[b.name] ?? 800,
            pool = BW.filter(
              (id) =>
                (!isClassicGame() ||
                  classicModifier !== "sniper" ||
                  WP[id].c === 4) &&
                WP[id].cost <= m,
            );
          b.w = pool.length
            ? pool[Math.floor(Math.random() * pool.length)]
            : isClassicGame() && classicModifier === "sniper"
              ? "ssg"
              : "rolha";
          const c = WP[b.w].cost;
          if (BM[b.name] >= c) BM[b.name] -= c;
        });
      }
      function resetHalfLoadout() {
        clearDrops();
        wk = startPistol();
        inv = { p: null, s: wk };
        applyClassicModifierLoadout();
        AM = {};
        ammo = WP[wk].mag;
        reloading = false;
        scoped = false;
        arm = 0;
        GN = { fumaca: 0, he: 0, flash: 0, inc: 0, barreira: 0, gelo: 0 };
        kit = false;
        setGun();
      }
      function swapSides() {
        myTeam = myTeam === "T" ? "CT" : "T";
        hostSideSwapped = true;
        [tW, cW] = [cW, tW];
        money = 800;
        loss = 0;
        resetHalfLoadout();
        diedLast = false;
        BM = {};
        banner("INTERVALO · TROCA DE LADOS", 3500);
        if (room && hostNet) room.presence({ tm: myTeam, tmReady: 1 });
      }
      function ggGive() {
        inv = { p: GGL[ggLv], s: GGL[ggLv] };
        AM = {};
        wk = GGL[ggLv];
        ammo = WP[wk].mag;
        reloading = false;
        setGun();
        arm = 100;
        banner(
          "NÍVEL " + (ggLv + 1) + "/" + GGL.length + " · " + WP[wk].n,
          1800,
        );
      }
      function ggWin(n) {
        const won = n === myName,
          reward = grantMatchRewards(won);
        state = "over";
        document.exitPointerLock && document.exitPointerLock();
        showOv(
          "FIM DE JOGO",
          (won ? "Você venceu" : esc(n) + " venceu") +
            " o Gun Game!" +
            (reward ? " · " + reward : ""),
          [["MENU", toMenu]],
        );
      }
      function ggAdv() {
        ggLv++;
        if (ggLv >= GGL.length) {
          ggWin(myName);
          if (room) room.emit("gg", { w: myName });
        } else {
          ggGive();
          if (room) room.presence({ gl: ggLv });
        }
      }
      function ggKill(d) {
        if (
          ggOn &&
          mode === "online" &&
          esc(d.a) === myName &&
          esc(d.v) !== myName
        )
          ggAdv();
      }
      function checkGo() {
        if (!room || amHost || state !== "menu") return;
        const h = room.peers().find((p) => p.presence.host && !p.sameTab);
        if (h && h.presence.go && h.presence.go !== lastGo) {
          lastGo = h.presence.go;
          startFromHost(h.presence);
        }
      }
      setInterval(checkGo, 400);
      const fmtK = (k, v) => {
        v = +v;
        if (k === "sens") return (v * 1000).toFixed(2).replace(/\.?0+$/, "");
        return v < 0.1 && v > 0
          ? v.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")
          : v.toFixed(2).replace(/\.?0+$/, "") || "0";
      };
      $("cfg").addEventListener("input", (e) => {
        const t = e.target;
        if (t.type !== "range") return;
        const o = t.parentNode.querySelector(".val");
        if (o) o.textContent = fmtK(t.dataset.k || t.dataset.c, t.value);
      });
