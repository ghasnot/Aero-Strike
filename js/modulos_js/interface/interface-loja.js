const COLS = [
        [
          "Equipamento",
          [
            ["Colete", 650, "vest", 0],
            ["Kit de Desarme", 400, "kit", 0],
          ],
        ],
        [
          "Pistolas",
          W.filter((w) => w.c === 1).map((w) => [w.n, w.cost, w.id, 1]),
        ],
        [
          "Mid-Tier",
          W.filter((w) => w.c === 2 || w.c === 5).map((w) => [
            w.n,
            w.cost,
            w.id,
            w.c,
          ]),
        ],
        [
          "Rifles",
          W.filter((w) => w.c === 3 || w.c === 4).map((w) => [
            w.n,
            w.cost,
            w.id,
            w.c,
          ]),
        ],
        [
          "Granadas",
          [
            ["Cegante", 200, "flash", 0],
            ["Fumaça", 300, "fumaca", 0],
            ["Explosiva", 300, "he", 0],
            ["Incendiária", 600, "inc", 0],
            ["Parede", 500, "barreira", 0],
            ["Gelo", 400, "gelo", 0],
            ["Isca", 0, 0, 0],
          ],
        ],
      ];
      function marketItems(ci) {
        return COLS[ci - 1][1].filter(
          (it) =>
            !(it[2] === "kit" && myTeam !== "CT") &&
            (!WP[it[2]] ||
              mode === "train" ||
              allowedInShop(it[2])),
        );
      }
      function sbShow(on) {
        const b = $("sb");
        b.style.display = on ? "block" : "none";
        if (!on) return;
        const roster =
            soloDM && !ggOn
              ? [{ name: "Você", team: myTeam }].concat(
                  bots.map((bot) => ({ name: bot.name, team: bot.team })),
                  Object.values(rem)
                    .filter((player) => player.al)
                    .map((player) => ({ name: player.n, team: player.tm })),
                )
              : ROS,
          al = (n) =>
            n === "Você"
              ? alive
              : bots.some((x) => x.name === n) ||
                Object.values(rem).some((r) => r.n === n && r.al),
          row = (r) => {
            const s = stt(r.name),
              me = r.name === "Você";
            return (
              '<div class="sr' +
              (al(r.name) ? "" : " dd") +
              (me ? " me" : "") +
              '"><span>' +
              (imgSty(r.name)
                ? '<em class="ai"' + imgSty(r.name) + "></em>"
                : "") +
              r.name +
              "</span><span>" +
              (r.team === "T" ? "$" + moneyOf(r.name) : "") +
              "</span><span>" +
              s.k +
              "</span><span>" +
              s.d +
              "</span><span>" +
              (s.a || 0) +
              "</span><span>" +
              (s.k ? Math.round((s.h / s.k) * 100) : 0) +
              "%</span><span>" +
              Math.round(s.g) +
              "</span></div>"
            );
          },
          team = (t, sc) =>
            '<div class="tmh"><b class="sc ' +
            (t === "T" ? "tt" : "ct") +
            '">' +
            sc +
            "</b><span>" +
            (t === "T" ? "TERRORISTAS" : "CONTRA-TERRORISTAS") +
            "</span></div>" +
            roster.filter((r) => r.team === t)
              .slice(0, 10)
              .map(row)
              .join("");
        b.innerHTML =
          '<div class="stt">' +
          (mode === "surv" ? "Sobrevivência" : "Competitivo") +
          " · Dust Aero · Rodada " +
          rnd +
          '</div><div class="sr hd"><span></span><span>Dinheiro</span><span>Abates</span><span>Mortes</span><span>Assist.</span><span>%HS</span><span>Dano</span></div>' +
          team("CT", cW) +
          team("T", tW);
      }
      function drawMap() {
        const x = $("mm").getContext("2d"),
          s = rz ? 180 / (MI.N * 4) : 2.3;
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.clearRect(0, 0, 180, 180);
        x.save();
        x.translate(90, 90);
        if (!rz) x.rotate(yaw);
        x.scale(s, s);
        if (!rz) x.translate(-pos.x, -pos.z);
        G.forEach((row, r) =>
          [...row].forEach((ch, c) => {
            if (ch !== ".") {
              x.fillStyle = ch === "#" ? "rgba(255,255,255,.92)" : "#5ad1ff";
              x.fillRect(-MI.N * 2 + 4 * c, -MI.N * 2 + 4 * r, 4, 4);
            }
          }),
        );
        x.fillStyle = "#ffd23f";
        SITES.forEach((q) => {
          x.beginPath();
          x.arc(q.x, q.z, 3, 0, 7);
          x.fill();
        });
        const dot = (o, c) => {
          x.fillStyle = c;
          x.beginPath();
          x.arc(o.g.position.x, o.g.position.z, 2.2, 0, 7);
          x.fill();
        };
        bots.forEach((b) => {
          if (b.team === myTeam) dot(b, "#ff8a3d");
          else if (b.spot > t) dot(b, "#ff3b3b");
        });
        Object.values(rb).forEach((r) => {
          if (r.tm === myTeam) dot(r, "#7dff5a");
          else if (r.spot > t) dot(r, "#ff3b3b");
        });
        Object.values(rem).forEach((r) => {
          if (!r.al) return;
          if (r.tm === myTeam) dot(r, "#7dff5a");
          else if (r.spot > t) dot(r, "#ff3b3b");
        });
        if (planted) {
          x.fillStyle = "#f33";
          x.fillRect(bombPos.x - 2, bombPos.z - 2, 4, 4);
        }
        if (bdrop && !planted) {
          x.fillStyle = "#f33";
          x.fillRect(bdrop.x - 2, bdrop.z - 2, 4, 4);
        }
        if (rz) {
          x.fillStyle = "#fff";
          x.beginPath();
          x.arc(pos.x, pos.z, 2.6, 0, 7);
          x.fill();
        }
        x.restore();
        if (!rz) {
          x.fillStyle = "#fff";
          x.beginPath();
          x.moveTo(90, 80);
          x.lineTo(84, 97);
          x.lineTo(96, 97);
          x.fill();
        }
      }
      function callout() {
        if (MI.nm) {
          let b = "—",
            d = 1e9;
          MI.nm.forEach((a) => {
            const q = Math.hypot(pos.x - a[1], pos.z - a[2]);
            if (q < d) {
              d = q;
              b = a[0];
            }
          });
          return b;
        }
        const c = cellOf(pos.x),
          r = cellOf(pos.z);
        return r >= 19
          ? "Spawn T"
          : r >= 17
            ? "Saída T"
            : r <= 5
              ? c <= 7
                ? "Bomb B"
                : c >= 16
                  ? "Bomb A"
                  : "Spawn CT"
              : r <= 7
                ? c < 10
                  ? "Janela B"
                  : c > 13
                    ? "Short A"
                    : "Portas Mid"
                : c <= 4
                  ? "Túneis B"
                  : c >= 19
                    ? "Long A"
                    : c >= 10 && c <= 13
                      ? "Mid"
                      : "Pit";
      }
      function renderTop() {
        const showCarrier = !isClassicGame() || myTeam === "T",
          f = (t) =>
            ROS.filter((x) => x.team === t)
              .slice(0, 10)
              .map((x) => {
                const me = x.name === "Você",
                  b = bots.find((y) => y.name === x.name),
                  al = me
                    ? alive
                    : !!b ||
                      Object.values(rem).some((r) => r.n === x.name && r.al) ||
                      Object.values(rb).some((r) => r.n === x.name),
                  h = me
                    ? hp
                    : b
                      ? b.hp
                      : (
                          Object.values(rem).find((r) => r.n === x.name) ||
                          Object.values(rb).find((r) => r.n === x.name) ||
                          {}
                        ).hp || 0;
                return (
                  '<div class="pt ' +
                  (t === "T" ? "tt" : "ct") +
                  (al ? "" : " dead") +
                  (me ? " me" : "") +
                  '"><i' +
                  imgSty(x.name) +
                  "></i>" +
                  (showCarrier && isCarrier(x) && !planted
                    ? '<s class="bk">💣</s>'
                    : "") +
                  (t === myTeam && al ? "<b>" + Math.ceil(h) + "</b>" : "") +
                  "</div>"
                );
              })
              .join(""),
          a = f("T"),
          c =
            mode === "surv" || (mode === "cnet" && cgm === "surv")
              ? '<div class="cnt">☠ ' +
                (mode === "cnet" ? Object.keys(rb).length : bots.length) +
                "</div>"
              : f("CT");
        if ($("tl").dataset.h !== a) {
          $("tl").innerHTML = a;
          $("tl").dataset.h = a;
        }
        if ($("tr").dataset.h !== c) {
          $("tr").innerHTML = c;
          $("tr").dataset.h = c;
        }
      }
      function renderWL() {
        const h = [
            [inv.p, 1],
            [inv.s, 2],
            ["faca", 3],
            ...grenadeIds.filter((i) => GN[i] > 0).map((i) => [i, 4]),
          ]
            .filter((a) => a[0])
            .map((a) => {
              const w = WP[a[0]];
              return (
                '<div class="ws' +
                (a[0] === wk ? " on" : "") +
                '"><i>' +
                a[1] +
                "</i>" +
                (a[0] === wk ? "<span>" + w.n + "</span>" : "") +
                wico(w) +
                "</div>"
              );
            })
            .join(""),
          l = $("wl");
        if (l.dataset.h !== h) {
          l.innerHTML = h;
          l.dataset.h = h;
        }
      }
      function buyHTML() {
        const sec = (n) =>
          "00:" + String(Math.max(0, Math.ceil(n))).padStart(2, "0");
        let info = "Passe o mouse num item para ver detalhes";
        const cols = COLS.map(
          (c, ci) =>
            '<div><div class="bh"><i>' +
            (ci + 1) +
            "</i>" +
            c[0] +
            "</div>" +
            marketItems(ci + 1)
              .map((it, i) => {
                const w = WP[it[2]],
                  sel = hov && hov[0] === ci + 1 && hov[1] === i + 1;
                if (sel && w && !w.gr)
                  info =
                    "<b>" +
                    w.n +
                    "</b> · dano " +
                    w.d +
                    (w.p ? " ×" + w.p : "") +
                    " · " +
                    Math.round(10 / w.r) / 10 +
                    " tiros/s · pente " +
                    w.mag +
                    " · dificuldade " +
                    (w.k < 0.7 ? "★☆☆" : w.k < 1.2 ? "★★☆" : "★★★");
                else if (sel && it[2])
                  info =
                    "<b>" +
                    it[0] +
                    "</b> · " +
                    (it[2] === "vest"
                      ? "reduz 50% do dano recebido"
                      : it[2] === "kit"
                        ? "CT: desarma a bomba em 5s (em vez de 10s)"
                        : GI[it[2]]);
                const own =
                    it[2] &&
                    (inv.p === it[2] ||
                      inv.s === it[2] ||
                      (it[2] === "vest" && arm >= 100) ||
                      (it[2] === "kit" && kit) ||
                      (GR[it[2]] && GN[it[2]] >= GR[it[2]][2])),
                  ic =
                    it[2] === "vest"
                      ? ICS
                      : it[2] === "kit"
                        ? ICK
                        : GIC[it[2]] || (WP[it[2]] ? wico(WP[it[2]]) : ICG);
                return (
                  '<div data-c="' +
                  (ci + 1) +
                  '" data-b="' +
                  (i + 1) +
                  '" class="bc' +
                  (it[2] ? "" : " dis") +
                  (it[2] && money < it[1] ? " no" : "") +
                  (sel ? " sel" : "") +
                  (own ? " own" : "") +
                  '"><i>' +
                  (i + 1) +
                  "</i><span>" +
                  it[0] +
                  "<br><b>" +
                  (it[2] ? "$" + it[1] : "—") +
                  "</b></span>" +
                  ic +
                  "</div>"
                );
              })
              .join("") +
            "</div>",
        ).join("");
        return (
          '<div class="bt0"><span>' +
          (mode === "train"
            ? "Loja livre"
            : "Tempo de compra restante " + sec(pt)) +
          "</span><span>$" +
          money +
          '</span></div><div class="cols">' +
          cols +
          '</div><div class="bi">' +
          info +
          "</div><small>[B] fechar · ◀ ▶ coluna · 1-9 comprar · clique nos itens · direito: vender</small>"
        );
      }
