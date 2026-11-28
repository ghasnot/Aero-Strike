// mira personalizada
      const chk = (k, l) =>
        "<label><span>" +
        l +
        '</span><input type="checkbox" data-k="' +
        k +
        '"' +
        (CFG[k] ? " checked" : "") +
        "></label>";
      function crossHTML(o) {
        const c = o.c,
          l = +o.l,
          w = +o.w,
          g = +o.g,
          ol = o.o ? "0 0 0 1px rgba(0,0,0,.9)" : "none",
          bar = (x, y, ww, hh, r) =>
            '<i style="margin:0;left:calc(50% + ' +
            x +
            "px);top:calc(50% + " +
            y +
            "px);width:" +
            ww +
            "px;height:" +
            hh +
            "px;background:" +
            c +
            ";box-shadow:" +
            ol +
            (r ? ";border-radius:50%" : "") +
            '"></i>';
        let h = "";
        if (o.s === "cruz")
          h =
            bar(-w / 2, -g - l, w, l) +
            bar(-w / 2, g, w, l) +
            bar(-g - l, -w / 2, l, w) +
            bar(g, -w / 2, l, w);
        else if (o.s === "t")
          h =
            bar(-w / 2, g, w, l) +
            bar(-g - l, -w / 2, l, w) +
            bar(g, -w / 2, l, w);
        else if (o.s === "circulo") {
          const d = 2 * g + l;
          h =
            '<i style="margin:0;left:calc(50% + ' +
            -d / 2 +
            "px);top:calc(50% + " +
            -d / 2 +
            "px);width:" +
            d +
            "px;height:" +
            d +
            "px;border:" +
            w +
            "px solid " +
            c +
            ";border-radius:50%;box-sizing:border-box;background:transparent;box-shadow:" +
            ol +
            '"></i>';
        }
        if (o.dot || o.s === "ponto") h += bar(-1.5, -1.5, 3, 3, 1);
        return h;
      }
      const applyCross = () => {
        $("cross").innerHTML = crossHTML(CFG.ch);
      };
      function chEd() {
        const o = CFG.ch,
          sw = [
            "#ffffff",
            "#7dff5a",
            "#4ff0ff",
            "#ff7ab8",
            "#ffd23f",
            "#ff4d4d",
          ],
          rg = (k, l, mn, mx) =>
            "<label>" +
            l +
            '<input type="range" data-c="' +
            k +
            '" min="' +
            mn +
            '" max="' +
            mx +
            '" step="1" value="' +
            o[k] +
            '"><b class="val">' +
            fmtK(k, o[k]) +
            "</b></label>",
          ck = (k, l) =>
            "<label><span>" +
            l +
            '</span><input type="checkbox" data-c="' +
            k +
            '"' +
            (o[k] ? " checked" : "") +
            "></label>";
        return (
          '<h4>Mira personalizada</h4><div class="chp">' +
          crossHTML(o) +
          '</div><div class="r">' +
          [
            ["cruz", "Cruz"],
            ["t", "T"],
            ["circulo", "Círculo"],
            ["ponto", "Ponto"],
          ]
            .map(
              (a) =>
                '<button data-cs="' +
                a[0] +
                '" class="' +
                (o.s === a[0] ? "on" : "") +
                '">' +
                a[1] +
                "</button>",
            )
            .join("") +
          '</div><div class="r">' +
          sw
            .map(
              (c) =>
                '<button data-cc="' +
                c +
                '" class="sw' +
                (o.c === c ? " on" : "") +
                '" style="background:' +
                c +
                '"></button>',
            )
            .join("") +
          "</div>" +
          rg("l", "Comprimento", 1, 24) +
          rg("w", "Espessura", 1, 6) +
          rg("g", "Abertura", 0, 16) +
          ck("o", "Contorno") +
          ck("dot", "Ponto central")
        );
      }
      $("cfg").addEventListener("click", (e) => {
        const d = e.target.dataset;
        if (d.cs) CFG.ch.s = d.cs;
        else if (d.cc) CFG.ch.c = d.cc;
        else return;
        saveCfg();
        applyCross();
        renderCfg();
      });
      $("cfg").addEventListener("input", (e) => {
        const t = e.target,
          c = t.dataset.c;
        if (!c) return;
        CFG.ch[c] = t.type === "checkbox" ? (t.checked ? 1 : 0) : +t.value;
        saveCfg();
        applyCross();
        const p = $("cfg").querySelector(".chp");
        if (p) p.innerHTML = crossHTML(CFG.ch);
      });
      CFG.ch = Object.assign({}, CD.ch, CFG.ch);
      applyCross();
      renderOn();
