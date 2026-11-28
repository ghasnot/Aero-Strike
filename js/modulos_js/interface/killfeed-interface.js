function kf(a, wid, v, hs, as, sm, bl, teams, ns = false) {
        const w = WP[wid] || WP.rolha,
          d = document.createElement("div"),
          col = (n) => {
            const tm = (teams && teams[n]) || teamOf(n);
            return tm === "T"
              ? "tn"
              : tm === "CT"
                ? "cn"
                : n === "Você" || n.startsWith("Aliado")
                  ? "tn"
                  : "cn";
          },
          style = (n) => {
            const c = ggOn ? ggColorForName(n) : null;
            return c == null ? "" : ' style="color:' + ggHex(c) + ';"';
          },
          A = (as || [])
            .filter(
              (n) =>
                n !== a &&
                !(
                  (n === "Você" || n === myName) &&
                  (a === "Você" || a === myName)
                ),
            )
            .slice(0, 2);
        d.className =
          "ki" +
          (a === "Você" || v === "Você" || A.includes("Você") ? " me" : "");
        d.innerHTML =
          '<span class="' +
          col(a) +
          '"' +
          style(a) +
          ">" +
          a +
          "</span>" +
          A.map(
            (x) =>
              '<i class="as">+</i><span class="' +
              col(x) +
              '"' +
              style(x) +
              ">" +
              x +
              "</span>",
          ).join("") +
          wico(w) +
          (ns ? killfeedIcon("noscope", "ns") : "") +
          (sm ? ICSM : "") +
          (bl ? ICBL : "") +
          (hs ? killfeedIcon("headshot", "hs") : "") +
          '<span class="' +
          col(v) +
          '"' +
          style(v) +
          ">" +
          v +
          "</span>";
        $("kf").appendChild(d);
        stt(a).k++;
        if (hs) stt(a).h++;
        stt(v).d++;
        A.forEach((x) => {
          const q = stt(x);
          q.a = (q.a || 0) + 1;
        });
        setTimeout(() => d.remove(), 5000);
        if ($("kf").children.length > 6) $("kf").firstChild.remove();
      }
      function bloop(c, v = 0.08) {
        playSfx("ui-click", v, false, null, 0.9 + c * 0.04);
        setTimeout(() => playSfx("ui-click-high", v * 0.5), 30);
      }
      $("inventoryScreen").addEventListener("click", (e) => {
        const button = e.target.closest("button");
        if (!button) return;
        if (button.matches("[data-open-case]")) {
          if (caseOpening) playSfx("case-spin", 0.06);
        } else bloop(1, 0.035);
      });
