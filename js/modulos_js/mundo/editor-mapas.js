let EG = DUST.map((r) => r.split("")),
        painting = null;
      const ec = $("ec"),
        ex = ec.getContext("2d"),
        RES = (c, r) => {
          const x = -48 + 4 * (c + 0.5),
            z = -48 + 4 * (r + 0.5);
          return [
            [0, 38],
            [0, -38],
            [38, -30],
            [-38, -30],
          ].some((p) => Math.hypot(x - p[0], z - p[1]) < 8);
        };
      function drawEd() {
        ex.fillStyle = "#bfeeff";
        ex.fillRect(0, 0, 480, 480);
        EG.forEach((row, r) =>
          row.forEach((ch, c) => {
            if (ch !== ".") {
              ex.fillStyle = ch === "#" ? "#fff" : "#5ad1ff";
              ex.fillRect(c * 20, r * 20, 20, 20);
            }
            ex.strokeStyle = "rgba(0,100,160,.15)";
            ex.strokeRect(c * 20, r * 20, 20, 20);
          }),
        );
        [
          ["T", 0, 38],
          ["CT", 0, -38],
          ["A", 38, -30],
          ["B", -38, -30],
        ].forEach((a) => {
          ex.fillStyle = "#ffd23f";
          ex.beginPath();
          ex.arc((a[1] + 48) * 5, (a[2] + 48) * 5, 18, 0, 7);
          ex.fill();
          ex.fillStyle = "#06466e";
          ex.font = "bold 14px sans-serif";
          ex.textAlign = "center";
          ex.fillText(a[0], (a[1] + 48) * 5, (a[2] + 48) * 5 + 5);
        });
      }
      function paint(e) {
        const b = ec.getBoundingClientRect(),
          c = Math.floor(((e.clientX - b.left) / b.width) * 24),
          r = Math.floor(((e.clientY - b.top) / b.height) * 24);
        if (c < 0 || r < 0 || c > 23 || r > 23 || RES(c, r)) return;
        if (painting === null)
          painting = EG[r][c] === "." ? (e.shiftKey ? "x" : "#") : ".";
        EG[r][c] = painting;
        drawEd();
      }
      ec.onmousedown = (e) => {
        painting = null;
        paint(e);
        ec.onmousemove = paint;
      };
      addEventListener("mouseup", () => {
        painting = null;
        ec.onmousemove = null;
      });
      function openEd() {
        $("bgm").style.display = "block";
        $("cfg").style.display = "none";
        $("ov").classList.remove("show");
        $("lb").classList.remove("show");
        $("ed").style.display = "block";
        const eb = $("eb");
        eb.innerHTML = "";
        [
          [
            "DUST (base)",
            () => {
              EG = DUST.map((r) => r.split(""));
              drawEd();
            },
          ],
          [
            "LIMPAR",
            () => {
              EG = DUST.map((r) => r.replace(/./g, "."));
              drawEd();
            },
          ],
          [
            "JOGAR",
            () => {
              CUS = EG.map((r) => r.join(""));
              try {
                localStorage.setItem("aeroMap", JSON.stringify(CUS));
              } catch (e) {}
              showTeamPick(CUS);
            },
          ],
          [
            "CONFIGURAÇÕES",
            () => {
              $("ed").style.display = "none";
              cfgTab = 4;
              openCfg("lobby");
            },
          ],
        ].forEach((a) => {
          const b = document.createElement("button");
          b.textContent = a[0];
          b.onclick = a[1];
          eb.appendChild(b);
        });
        drawEd();
      }
