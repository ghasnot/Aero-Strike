// roda de spray (segurar T)
      let sprW = { on: false, open: false, x: 0, y: 0, sel: -1, h: 0 };
      function sprayDown() {
        if (!alive || sprW.on) return;
        sprW = {
          on: true,
          open: false,
          x: 0,
          y: 0,
          sel: -1,
          h: setTimeout(sprayWheelOpen, 250),
        };
      }
      function sprayWheelOpen() {
        if (!sprW.on) return;
        sprW.open = true;
        sprW.sel = -1;
        $("sprw").innerHTML = ["top", "right", "bottom", "left"]
          .map(
            (p, i) =>
              '<div class="sq ' +
              p +
              (imgOk(mySprays[i]) ? "" : " no") +
              '">' +
              (imgOk(mySprays[i])
                ? '<img src="' + mySprays[i] + '" alt="">'
                : i + 1) +
              "</div>",
          )
          .join("");
        $("sprw").style.display = "block";
      }
      function sprayMove(e) {
        if (!sprW.open) return false;
        sprW.x = Math.max(-90, Math.min(90, sprW.x + e.movementX));
        sprW.y = Math.max(-90, Math.min(90, sprW.y + e.movementY));
        let n = -1;
        if (Math.hypot(sprW.x, sprW.y) > 25)
          n =
            Math.abs(sprW.x) > Math.abs(sprW.y)
              ? sprW.x > 0
                ? 1
                : 3
              : sprW.y < 0
                ? 0
                : 2;
        if (n !== sprW.sel) {
          sprW.sel = n;
          [...$("sprw").children].forEach((c, i) =>
            c.classList.toggle("on", i === n),
          );
        }
        return true;
      }
      function sprayCancel() {
        clearTimeout(sprW.h);
        sprW.on = sprW.open = false;
        $("sprw").style.display = "none";
      }
      function sprayUp() {
        if (!sprW.on) return;
        const open = sprW.open,
          sel = sprW.sel;
        sprayCancel();
        if (!open) placeSpray(0);
        else if (sel >= 0) placeSpray(sel);
      }
