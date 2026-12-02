const OVB = () => {
          if (hostNet && room) setTimeout(() => room.presence(hostSnap()), 0);
          return OVB2();
        },
        OVB2 = () => [
          ["JOGAR DE NOVO", () => begin(mode, curG)],
          ["MENU", toMenu],
        ];
      function lock() {
        try {
          R.domElement.requestPointerLock();
        } catch (e) {
          fb = true;
        }
      }
      function begin(m, g, net) {
        matchRewarded = false;
        pauseUI = false;
        if (m !== "online") {
          ggOn = false;
          soloDM = false;
          ctfOn = false;
          dmEndT = 0;
          clearCTFFlags();
        }
        if (m === "classic" && !net) classicModifier = "normal";
        clearSprays();
        clearBarriers();
        clearIceFields();
        hostNet = !!net;
        clearRem();
        clearDrops();
        Object.values(rb).forEach((r) => S.remove(r.g));
        rb = {};
        mode = m;
        curG = g;
        buildMap(g);
        $("ov").classList.remove("show");
        $("lb").classList.remove("show");
        $("ed").style.display = "none";
        $("bgm").style.display = "none";
        musicStop();
        if (m === "online") startOnline();
        else if (m === "cnet") startGuest();
        else newGame();
        state = "play";
        flushPendingSprays();
        lock();
      }
      function resume() {
        pauseUI = false;
        state = "play";
        $("ov").classList.remove("show");
        lock();
      }
      function toMenu() {
        pauseUI = false;
        spectator = false;
        state = "menu";
        lastGo = 0;
        hostNet = false;
        waitingSides = false;
        clearCTFFlags();
        pendingSprays.length = 0;
        clearSprays();
        clearBarriers();
        clearRem();
        Object.values(rb).forEach((r) => S.remove(r.g));
        rb = {};
        if (room)
          room.presence({
            m: null,
            al: 0,
            go: null,
            rs: null,
            bs: null,
            tmReady: 0,
            spec: 0,
          });
        document.exitPointerLock && document.exitPointerLock();
        showMenu();
      }
      const MP = [{ n: "Dust Aero", t: "", g: DUST }].concat(
          Object.entries({
            "Mirage Aero": [
              ".......#........#.......",
              ".......#........#.......",
              ".......#........#.......",
              ".......#........#.......",
              "........................",
              "........................",
              "........................",
              ".....####......####.....",
              "..xx.####......####.....",
              ".....####..x...####.....",
              ".....####......####.x...",
              "..x..####x....x####.....",
              ".....####......####.....",
              ".....####...x..####..x..",
              "...x.####......####.....",
              ".....####......####.....",
              ".....####......####xx...",
              ".......##......##.......",
              ".......##......##.......",
              "........................",
              "........................",
              "........................",
              "........................",
              "........................",
            ],
            "Inferno Aero": [
              ".......##......##.......",
              ".......##......##.......",
              ".......##......##.......",
              ".......##......##.......",
              "..........x.............",
              "........................",
              "........................",
              "...######....#####......",
              "...######....#####......",
              "...######....#####......",
              "...######....#####.xx...",
              "...######....#####.xx...",
              ".x.######xx..#####......",
              "...######....#####......",
              "...######....#####...xx.",
              "...######....#####......",
              "...######..xx#####......",
              "..x.....................",
              "......###.......##......",
              "......###.......##......",
              "........................",
              "........................",
              "........................",
              "........................",
            ],
            "Split Aero": [
              "........................",
              "........................",
              "........................",
              "........................",
              ".........x....x.........",
              "........................",
              "...........##...........",
              "........................",
              ".......####..####.......",
              ".......####..####....x..",
              ".....x.####.............",
              "....................x...",
              "..x..........####.......",
              ".......####..####.......",
              ".......####..####.x.....",
              "...x...####..####.......",
              ".......####..####.......",
              "......##........##......",
              "......##........##......",
              "......##........##......",
              "........................",
              "........................",
              "........................",
              "........................",
            ],
          }).map((a, i) => ({ n: a[0], t: "", g: a[1] })),
        ),
        CONTENT_MAPS = { value: null },
        maps = () => {
          if (!CONTENT_MAPS.value)
            CONTENT_MAPS.value = MAP_DEFINITIONS.map((map) => {
              const grid = map.grid.slice();
              grid.meta = map.meta;
              return { n: map.name, t: "CUSTOM", g: grid };
            });
          return MP.concat(CONTENT_MAPS.value).concat(
            CUS ? [{ n: "Meu mapa", t: "CUSTOM", g: CUS }] : [],
          );
        };
      const LD = {
        train:
          "Campo de tiro exclusivo com um dummy que reaparece para conferir o dano. Aperte [B] para testar qualquer arma e equipamento.",
        dm: "Mata-mata: 10 minutos, sozinho com 4 aliados robôs contra 5 inimigos que renascem. Loja liberada, colete e escudo ao renascer.",
        ctf: "Pega-Bandeira: capture a bandeira inimiga e leve-a até sua base. Devolva sua bandeira se ela for roubada. Primeiro time a 3 capturas vence.",
        gg: "Gun Game: você e 7 robôs, todos contra todos. Cada abate troca a sua arma; vence quem passar da faca.",
        spec: "Espectador: assista a uma partida clássica entre robôs. [V] muda a visão (1ª, 3ª, livre) e o clique troca de jogador.",
        online:
          "Online: o host envia um convite longo; o outro jogador devolve o código de resposta para conectar.",
        classic:
          "Clássico: 5x5. Compre armas e granadas, plante ou desarme a C4 e seja o primeiro a vencer 13 rodadas.",
        surv: "Sobrevivência: sozinho contra hordas crescentes de robôs. Compre equipamento entre as ondas e resista o máximo possível.",
      };
      function saveBest(n) {
        try {
          if (n > (+localStorage.getItem("aeroBest") || 0))
            localStorage.setItem("aeroBest", n);
        } catch (e) {}
      }
      function prevMap(g) {
        const c = $("lpv"),
          x = c.getContext("2d"),
          k = c.width / 24;
        x.clearRect(0, 0, c.width, c.width);
        g.forEach((row, r) =>
          [...row].forEach((ch, q) => {
            if (ch !== ".") {
              x.fillStyle = ch === "#" ? "#fff" : "#5ad1ff";
              x.fillRect(q * k, r * k, k, k);
            }
          }),
        );
        [
          ["A", 21.5, 4.5],
          ["B", 2.5, 4.5],
        ].forEach((a) => {
          x.fillStyle = "#ffd23f";
          x.beginPath();
          x.arc(a[1] * k, a[2] * k, k * 1.6, 0, 7);
          x.fill();
          x.fillStyle = "#06466e";
          x.font = "bold " + k * 1.7 + "px sans-serif";
          x.textAlign = "center";
          x.fillText(a[0], a[1] * k, a[2] * k + k * 0.6);
        });
        x.fillStyle = "#ff8a3d";
        x.beginPath();
        x.arc(12 * k, 21.5 * k, k, 0, 7);
        x.fill();
        x.fillStyle = "#2a5bd7";
        x.beginPath();
        x.arc(12 * k, 2.5 * k, k, 0, 7);
        x.fill();
      }
      function showMenu() {
        $("splash").style.display = "none";
        $("bgm").style.display = "none";
        if (lmode === "online" && room && !amHost) {
          const h = room.peers().find((p) => p.presence.host && !p.sameTab);
          if (h) {
            const i = maps().findIndex((x) => x.n === h.presence.mp);
            if (i >= 0) mi = i;
            if (h.presence.gm) ogm = h.presence.gm;
            if (h.presence.mod)
              classicModifier = normalizeClassicModifier(h.presence.mod);
          }
        }
        $("ed").style.display = "none";
        musicStart();
        $("ov").classList.remove("show");
        const ms = maps();
        mi = Math.min(mi, ms.length - 1);
        $("lb").classList.add("show");
        const T = [
            ["classic", "CLÁSSICO"],
            ["surv", "SOBREVIVÊNCIA"],
            ["dm", "MATA-MATA"],
            ["gg", "GUN GAME"],
            ["online", "ONLINE"],
            ["ctf", "PEGA-BANDEIRA"],
            ["train", "TREINAMENTO"],
          ],
          cl = lmode === "classic",
          sl = (t) =>
            '<div class="sl">' +
            (t
              ? typeof t === "object"
                ? '<i class="orb" style="--c:' +
                  PAL[t.av % 6] +
                  ";" +
                  imgBg(t.peer) +
                  '"></i><b>' +
                  t.n +
                  "</b><small>" +
                  (t.host ? "★ HOST · " : "") +
                  (t.tm || "") +
                  "</small>"
                : "<i>◍</i><b>" + t + "</b><small>IA</small>"
              : "<u>+</u>") +
            "</div>";
        let rc = 0;
        try {
          rc = +localStorage.getItem("aeroBest") || 0;
        } catch (e) {}
        $("lbm").innerHTML = T.map(
          (a) =>
            '<span class="' +
            (a[0] === lmode ? "on" : "") +
            (a[0] ? "" : " dis") +
            '" data-m="' +
            a[0] +
            '">' +
            a[1] +
            "</span>",
        ).join("");
        $("mpl").innerHTML =
          "◀ MAPA: <b>" +
          (lmode === "train" ? "Campo de Treinamento" : esc(ms[mi].n)) +
          "</b> ▶";
        $("mpl").style.pointerEvents = lmode === "train" ? "none" : "auto";
        $("rec").textContent = "RECORDE: ONDA " + rc;
        $("lbs").innerHTML =
          sl(cl ? "Aliado 1" : lmode === "online" ? onName(0) : 0) +
          sl(cl ? "Aliado 2" : lmode === "online" ? onName(1) : 0) +
          '<div class="sl me"><div class="av"><i style="--c:' +
          PAL[myAv] +
          ";" +
          (myImg ? "background:url(" + myImg + ") center/cover" : "") +
          '"></i><b class="cam">📷</b></div><em>PRONTO</em><strong>' +
          esc(myName || "Você") +
          "</strong></div>" +
          sl(cl ? "Aliado 3" : lmode === "online" ? onName(2) : 0) +
          sl(cl ? "Aliado 4" : lmode === "online" ? onName(3) : 0);
        $("lbd").textContent = LD[lmode];
        $("onl").style.display = lmode === "online" ? "flex" : "none";
        $("lb").classList.toggle("onl-on", lmode === "online");
        renderOn2();
        room && room.peers().length > 1
          ? ($("ost").textContent =
              (room.p2p ? "" : "Sala " + roomCode + " · ") +
              room.peers().length +
              " conectados" +
              (amHost ? " · toque em INICIAR" : ""))
          : !room
            ? ($("ost").textContent = "")
            : 0;
      }
      $("lbm").onclick = (e) => {
        const m = e.target.dataset.m;
        if (!m || m === "0") return;
        lmode = m;
        showMenu();
      };
      $("mpl").onclick = (e) => {
        if (
          lmode === "train" ||
          (lmode === "online" && room && !amHost)
        )
          return;
        const r = e.currentTarget.getBoundingClientRect();
        mi =
          (mi + (e.clientX < r.left + r.width / 2 ? -1 : 1) + maps().length) %
          maps().length;
        if (room && amHost) room.presence({ mp: maps()[mi].n });
        showMenu();
      };
      $("bGo").onclick = () => startBtn();
      $("bCt").onclick = () => {
        $("lb").classList.remove("show");
        showOv("CONTROLES", "Atalhos do jogo", [["VOLTAR", showMenu]]);
      };
