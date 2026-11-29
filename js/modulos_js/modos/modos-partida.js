const CATJ = {
        g: [
          "###################.......##################",
          "###################.......##################",
          "###################.......##################",
          "###################...............##########",
          "########........###...............##########",
          "########........###...............##########",
          "########......#.###.#.............##########",
          "########......#.....#....#........##########",
          "#####.........#######....#........##########",
          "#####.........######................########",
          "#####..x......######...x............########",
          "#####.........######........x.......########",
          "#####.....x...######................########",
          "#####...x.....#######..........x....########",
          "#####.........############..........########",
          "#####.........############....x.....########",
          "####................######..........########",
          "####..........#.#...#......#######......####",
          "####.......................#######......####",
          "####..................x....#######..x...####",
          "####.......#......##.......#######......####",
          "#......#####......##.......#######......####",
          "##.....#####..x...##..........####......####",
          "##.....#####......######......####......####",
          "##.....#####....x.######......######........",
          "##.....#####......######......######........",
          "##.....#####......######....................",
          "##.....#######..............................",
          "####........##..........####...x....########",
          "####...##...##..........####.....x..########",
          "####...##...........................########",
          "####................................########",
          "####................##...##....#############",
          "############........##...##....#############",
          "##############.................#############",
          "##############.................#############",
          "#################............###############",
          "#################............###############",
          "#################...x....x...###############",
          "#################............###############",
          "#################............###############",
          "#################............###############",
          "#################............###############",
          "#################............###############",
        ],
        meta: {
          N: 44,
          T: [2.0, 70.0],
          C: [2.0, -74.0],
          A: [30.0, -38.0],
          B: [-54.0, -42.0],
          tp: [],
          nm: [
            ["Spawn CT", 2.0, -74.0],
            ["B Hall", -30.0, -66.0],
            ["Bomb B", -54.0, -42.0],
            ["Bomb A", 34.0, -38.0],
            ["A Tower", 34.0, -66.0],
            ["A Lamps", 6.0, -42.0],
            ["B Window", -34.0, -18.0],
            ["B Garden", -58.0, -14.0],
            ["B Long", -70.0, 10.0],
            ["B Fountain", -58.0, 34.0],
            ["B Exit", -18.0, -18.0],
            ["A Cubby", 6.0, -10.0],
            ["B Short", -26.0, 6.0],
            ["B Link", -22.0, 26.0],
            ["A Link", -6.0, 26.0],
            ["A Short", 18.0, 10.0],
            ["A Lobby", 38.0, 26.0],
            ["A Bath", 58.0, -6.0],
            ["A Exit", 74.0, 18.0],
            ["Caverna", 2.0, 42.0],
            ["Spawn T", 2.0, 74.0],
          ],
        },
      };
      let MI = {
          N: 24,
          T: [0, 38],
          C: [0, -38],
          A: [38, -30],
          B: [-38, -30],
          tp: [],
        },
        tpM = [],
        tpCool = 0,
        bid = 0,
        hostNet = false,
        cgm = "",
        rb = {},
        lastGo = 0,
        rix = 0,
        ogm = "classic",
        shT = 0,
        spectator = false,
        svw = 0,
        scp = new THREE.Vector3(),
        scy = 0,
        pings = {},
        fpsN = 0,
        fpsT = 0,
        fpsV = 0,
        nextPing = 0,
        myAv = 0;
      const PAL = [
          "#7fb8ff",
          "#ff9a5a",
          "#7dff5a",
          "#ff7ab8",
          "#b98cff",
          "#ffd23f",
        ],
        GG_COLORS = [
          0x35b9ff, 0xff694f, 0x55df75, 0xe06bff, 0xffc638, 0x39dfd4, 0xff5eb5,
          0xa2e443, 0x8c79ff, 0xff9040, 0x54a5ff, 0xd7e83e,
        ];
      function ggColor(key) {
        const s = String(key);
        if (s.indexOf("bot:") === 0) {
          const m = s.slice(4).match(/(\d+)$/);
          return GG_COLORS[(m ? Math.max(0, +m[1] - 1) : 0) % 7];
        }
        if (!room) return GG_COLORS[7];
        const ids = room
          .peers()
          .filter((p) => p.presence.rdy)
          .map((p) => p.peer)
          .sort();
        let i = ids.indexOf(key);
        if (i < 0) i = ids.length;
        return GG_COLORS[(7 + i) % GG_COLORS.length];
      }
      function ggHex(c) {
        return "#" + c.toString(16).padStart(6, "0");
      }
      function ggColorForName(n) {
        if (n === "Voc\u00ea" || n === myName)
          return ggColor(myPeerId() || "local");
        const b =
          bots.find((x) => x.name === n) ||
          Object.values(rb).find((x) => x.n === n);
        if (b) return ggColor("bot:" + b.name);
        const r = Object.values(rem).find((x) => x.n === n);
        if (r) return ggColor(r.peer);
        const p = room && room.peers().find((x) => esc(x.presence.n) === n);
        return p ? ggColor(p.peer) : null;
      }
      try {
        myAv = +localStorage.getItem("aeroAv") || 0;
      } catch (e) {}
      {
        const C = CATJ;
        C.g.meta = C.meta;
        MP.push({ n: "Cataclysm", t: "", g: C.g });
      }
      const DN = (n) => {
        if (!Object.keys(rem).length) return n;
        const r = Object.values(rem).find((x) => x.n === n);
        return r && r.tm !== myTeam ? "Oponente" + (r.ix || "") : n;
      };
      const rc = (t) =>
        Object.values(rem).filter((r) => r.al && r.tm === t).length;
      function nH(tm) {
        return room && hostNet
          ? room
              .peers()
              .filter(
                (p) =>
                  !p.sameTab &&
                  p.presence.rdy &&
                  p.presence.tm === tm &&
                  (mode !== "classic" || p.presence.tmReady),
              ).length
          : 0;
      }
      function classicSidesReady() {
        return (
          !room ||
          room
            .peers()
            .every(
              (p) =>
                p.sameTab ||
                !p.presence.rdy ||
                p.presence.spec ||
                (p.presence.tmReady && ["T", "CT"].includes(p.presence.tm)),
            )
        );
      }
      function isClassicGame() {
        return mode === "classic" || (mode === "cnet" && cgm === "classic");
      }
      function hasBomb() {
        return (
          carrier ===
          (netOn() ? "p:" + (myPeerId() || myName || "host") : "Você")
        );
      }
      function isCarrier(player) {
        return player.peer
          ? carrier === "p:" + player.peer
          : player.name === "Você"
            ? hasBomb()
            : carrier === player.name;
      }
      function teamOf(n) {
        if (n === "Você" || n === myName) return myTeam;
        const b = bots.find((x) => x.name === n),
          r =
            Object.values(rem).find((x) => x.n === n) ||
            Object.values(rb).find((x) => x.n === n);
        return b
          ? b.team
          : r
            ? r.tm
            : (ROS.find((x) => x.name === n) || {}).team;
      }
      function teamMapFor(names) {
        const m = {};
        (names || []).forEach((n) => {
          m[n] = teamOf(n);
        });
        return m;
      }
      function recordKill(killer, victim, kt, vt, killerId, victimId) {
        if (
          mode !== "classic" ||
          !["T", "CT"].includes(kt) ||
          !["T", "CT"].includes(vt) ||
          kt === vt
        )
          return;
        const id = killerId || killer,
          q =
            roundElims[id] ||
            (roundElims[id] = { name: killer, team: kt, victims: new Set() });
        q.victims.add(victimId || victim);
      }
      function nearH(p) {
        let b = { x: pos.x, z: pos.z },
          d = alive ? Math.hypot(p.x - pos.x, p.z - pos.z) : 1e9;
        Object.values(rem).forEach((r) => {
          if (r.al) {
            const q = Math.hypot(p.x - r.g.position.x, p.z - r.g.position.z);
            if (q < d) {
              d = q;
              b = { x: r.g.position.x, z: r.g.position.z };
            }
          }
        });
        return b;
      }
      function specList() {
        const A = [];
        bots.forEach((b) =>
          A.push({
            x: b.g.position.x,
            z: b.g.position.z,
            ry: b.g.rotation.y,
            n: b.name,
            hp: Math.round(b.hp),
            tm: b.team,
          }),
        );
        Object.values(rem).forEach((r) => {
          if (r.al)
            A.push({
              x: r.g.position.x,
              z: r.g.position.z,
              ry: r.g.rotation.y,
              n: r.n,
              hp: Math.round(r.hp || 0),
              tm: r.tm,
            });
        });
        Object.values(rb).forEach((r) =>
          A.push({
            x: r.g.position.x,
            z: r.g.position.z,
            ry: r.g.rotation.y,
            n: r.n,
            hp: Math.round(r.hp),
            tm: r.tm,
          }),
        );
        const al = A.filter((x) => x.tm === myTeam);
        return spectator ? A : al.length ? al : A;
      }
      function hostSnap() {
        if (!hostNet) return {};
        return {
          rs: [
            ph === "freeze" ? 0 : ph === "live" ? 1 : 2,
            Math.round(ph === "freeze" ? pt : rt),
            rnd,
            tW,
            cW,
            planted ? 1 : 0,
            Math.round(bombT),
            Math.round(bombPos.x),
            Math.round(bombPos.z),
            carrier || "",
            mode === "surv" ? 1 : 0,
            state === "over" ? 1 : 0,
            hostSideSwapped ? 1 : 0,
            waitingSides ? 1 : 0,
            lastRoundMessage,
          ],
          bs: bots
            .slice(0, 70)
            .map((b) => [
              b.id,
              +b.g.position.x.toFixed(1),
              +b.g.position.z.toFixed(1),
              +b.g.rotation.y.toFixed(2),
              Math.round(b.hp),
              b.team === "T" ? 0 : 1,
              b.name,
              Math.round(BM[b.name] || 0),
              b.w,
            ]),
        };
      }
      function startGuest() {
        clearBarriers();
        clearIceFields();
        bubbleReward = 0;
        guestSideState = null;
        ST = {};
        GN = { fumaca: 0, he: 0, flash: 0, inc: 0, barreira: 0, gelo: 0 };
        grenadesBoughtThisRound = 0;
        arm = 0;
        kit = false;
        ph = "freeze";
        rt = 115;
        pt = 10;
        rnd = 0;
        tW = cW = 0;
        planted = false;
        carrier = null;
        bots.forEach((b) => S.remove(b.g));
        bots.length = 0;
        ROS = [{ name: "Você", team: myTeam, peer: myPeerId() }];
        if (cgm === "surv") setTeam("T");
        else if (cgm !== "classic") balance();
        wk = startPistol();
        inv = { p: null, s: wk };
        applyClassicModifierLoadout();
        respawn();
        money = 800;
        banner(
          "Conectado ao host · " +
            (cgm === "surv" ? "SOBREVIVÊNCIA" : "CLÁSSICO"),
          2500,
        );
      }
      function guestRound(nr) {
        grenadesBoughtThisRound = 0;
        clearBarriers();
        clearIceFields();
        bubbleReward = 0;
        PB = [];
        roundElims = Object.create(null);
        lastRoundMessage = "";
        const m = money,
          wasA = alive,
          h0 = hp;
        if (cgm === "classic" && nr === 13) resetHalfLoadout();
        respawn();
        if (cgm === "surv" && nr > 1) hp = wasA ? Math.min(100, h0 + 30) : 50;
        money = nr <= 1 ? 800 : Math.min(16000, m + 2200);
        if (diedLast) {
          kit = false;
          inv.p = null;
          wk = startPistol();
          inv.s = wk;
          applyClassicModifierLoadout();
          ammo = WP[wk].mag;
          reloading = false;
          arm = 0;
          GN = { fumaca: 0, he: 0, flash: 0, inc: 0, barreira: 0, gelo: 0 };
          diedLast = false;
          setGun();
        }
        if (spectator) {
          alive = false;
          hp = 0;
          gun.visible = false;
        }
        banner(
          (cgm === "surv" ? "ONDA " : "RODADA ") + nr + " — COMPRE! [B]",
          2000,
        );
      }
      function applyHost(dt) {
        const h =
          room && room.peers().find((p) => p.presence.host && !p.sameTab);
        if (!h) return;
        const q = h.presence,
          r = q.rs;
        if (!r) return;
        const nph = ["freeze", "live", "end"][r[0]] || "live";
        if (r[11] && state === "play") {
          settleBubbleReward(alive);
          cgm = r[10] ? "surv" : "classic";
          const swapped = !!r[12],
            initial = guestInitialTeam || myTeam,
            endTeam =
              cgm === "classic" && swapped
                ? initial === "T"
                  ? "CT"
                  : "T"
                : initial,
            win = cgm === "classic" && (r[3] >= 13 ? "T" : "CT") === endTeam,
            reward = grantMatchRewards(win);
          state = "over";
          document.exitPointerLock && document.exitPointerLock();
          showOv(
            cgm === "surv" ? "FIM DE JOGO" : win ? "VITÓRIA!" : "DERROTA",
            cgm === "surv"
              ? "A equipe sobreviveu até a onda " + (r[2] - 1)
              : "Placar final: T " +
                  r[3] +
                  " x " +
                  r[4] +
                  " CT" +
                  (reward ? " · " + reward : ""),
            [["MENU", toMenu]],
          );
          return;
        }
        if (cgm === "classic" && r.length > 12) {
          const swapped = !!r[12],
            initial = guestInitialTeam || myTeam,
            desired = swapped ? (initial === "T" ? "CT" : "T") : initial;
          if (myTeam !== desired) setTeam(desired);
          guestSideState = swapped;
        }
        waitingSides = !!r[13];
        if (r[2] !== rnd || (nph === "freeze" && ph !== "freeze"))
          guestRound(r[2]);
        if (nph === "end" && ph !== "end") {
          clearDrops();
          settleBubbleReward(alive);
          lastRoundMessage = r[14] || "";
          banner(lastRoundMessage || "FIM DA RODADA", 3500);
        }
        ph = nph;
        if (nph === "freeze") pt = r[1];
        else rt = r[1];
        rnd = r[2];
        tW = r[3];
        cW = r[4];
        carrier = r[9] || null;
        cgm = r[10] ? "surv" : "classic";
        if (r[5] && !planted) {
          planted = true;
          bombPos.set(r[7], 0, r[8]);
          bombMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.3, 0.4),
            M(0xff3355, { emissive: 0x660011 }),
          );
          bombMesh.position.set(r[7], 0.15, r[8]);
          S.add(bombMesh);
        } else if (!r[5] && planted) {
          planted = false;
          if (bombMesh) {
            S.remove(bombMesh);
            bombMesh = null;
          }
        }
        if (planted) bombT = r[6];
        const seen = {};
        (q.bs || []).forEach((a) => {
          seen[a[0]] = 1;
          let o = rb[a[0]];
          if (!o) {
            o = rb[a[0]] = mkAvatar(
              String(a[6] || "Bot"),
              a[5] ? "CT" : "T",
              ggOn ? ggColor("bot:" + a[6]) : undefined,
            );
            o.body.userData.rb = o.head.userData.rb = a[0];
            o.head.userData.head = 1;
            o.g.position.set(a[1], 0, a[2]);
          }
          o.al = true;
          o.hp = a[4];
          o.tm = a[5] ? "CT" : "T";
          o.n = String(a[6]);
          o.mn = +a[7] || 0;
          o.lb.visible = !ggOn && o.tm === myTeam;
          setThirdPersonWeapon(o.weapon, a[8]);
          const previousX = o.g.position.x,
            previousZ = o.g.position.z;
          o.g.position.x += (a[1] - o.g.position.x) * 0.4;
          o.g.position.z += (a[2] - o.g.position.z) * 0.4;
          push(o.g.position, 0.6);
          const walking =
            Math.hypot(o.g.position.x - previousX, o.g.position.z - previousZ) >
            0.001;
          animateFeet(
            o.feet,
            walking,
            t * 9 + (+a[0] || 0),
          );
          animateThirdPersonWeapon(
            o.weapon,
            walking,
            t * 9 + (+a[0] || 0),
          );
          playIceFootstep(o, o.g.position, walking, dt);
          o.g.rotation.y = a[3];
        });
        Object.keys(rb).forEach((id) => {
          if (!seen[id]) {
            S.remove(rb[id].g);
            delete rb[id];
          }
        });
      }
      const bhHandler = (m) => {
        if (!hostNet || m.sameTab) return;
        const d = m.data;
        if (!d) return;
        const b = bots.find((x) => x.id === d.id);
        if (b && b.hp > 0)
          damage(
            b,
            Math.min(150, +d.d || 0),
            false,
            WP[d.w] ? d.w : "rolha",
            !!d.h,
            { name: esc(d.n) || "?", w: WP[d.w] ? d.w : "rolha" },
            !!d.ns,
          );
      };
      function startFromHost(q) {
        lmode = "online";
        classicModifier = normalizeClassicModifier(q.mod);
        const g = (maps().find((x) => x.n === q.mp) || MP[0]).g;
        if (q.gm === "online" || q.gm === "gg") {
          ggOn = q.gm === "gg";
          if (ggOn) ggSetFixedOrder();
          soloDM = false;
          ctfOn = false;
          if (ggOn) begin("online", g);
          else
            showTeamPick(g, (team, map) => {
              spectator = false;
              setTeam(team, true);
              begin("online", map);
            });
        } else if (q.gm === "ctf") {
          cgm = q.gm;
          showTeamPick(g, (team) => {
            setTeam(team, true);
            guestInitialTeam = team;
            soloDM = false;
            ctfOn = true;
            ctfCarry = false;
            ggOn = false;
            begin("online", g);
          });
        } else if (q.gm === "classic") {
          cgm = q.gm;
          showTeamPick(g, (team) => {
            spectator = false;
            room && room.presence({ spec: 0 });
            setTeam(team, true);
            guestInitialTeam = team;
            begin("cnet", g);
          }, true);
        } else {
          cgm = q.gm;
          begin("cnet", g);
        }
      }
      function perfTick() {
        const p = Object.values(pings),
          pv = p.length ? Math.max.apply(null, p) : 0;
        $("perf").textContent =
          (CFG.fps ? "FPS " + fpsV : "") +
          (CFG.pg && room && room.peers().length > 1 && pv
            ? (CFG.fps ? " · " : "") + "PING " + pv + " ms"
            : "");
      }
      function renderOn2() {
        const g = $("gmp"),
          a = $("avp");
        if (g) {
          const hp =
              room && !amHost
                ? (
                    room.peers().find((p) => p.presence.host && !p.sameTab) || {
                      presence: {},
                    }
                  ).presence
                : null,
            cur = (hp && hp.gm) || ogm,
            mod = amHost
              ? classicModifier
              : normalizeClassicModifier(hp && hp.mod);
          g.innerHTML = !room
            ? ""
            : "<small>Modo:</small>" +
              [
                ["classic", "CLÁSSICO"],
                ["surv", "SOBREVIVÊNCIA"],
                ["online", "MATA-MATA"],
                ["ctf", "PEGA-BANDEIRA"],
                ["gg", "GUN GAME"],
              ]
                .map(
                  (x) =>
                    '<button data-g="' +
                    x[0] +
                    '" class="' +
                    (x[0] === cur ? "on" : "") +
                    '">' +
                    x[1] +
                    "</button>",
                )
                .join("") +
              (cur === "classic"
                ? '<button data-modifier="1"' +
                  (amHost ? "" : " disabled") +
                  ">MODIFICADOR: " +
                  CLASSIC_MODIFIERS.find((x) => x[0] === mod)[1] +
                  (amHost ? " ↻" : "") +
                  "</button>"
                : "");
        }
        if (a)
          a.innerHTML =
            "<small>Perfil:</small>" +
            PAL.map(
              (c, i) =>
                '<button data-v="' +
                i +
                '" class="sw' +
                (i === myAv ? " on" : "") +
                '" style="background:' +
                c +
                '"></button>',
            ).join("");
      }
