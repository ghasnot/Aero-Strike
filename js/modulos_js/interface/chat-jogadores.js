function addChat(n, tm, txt, team, peer) {
        const d = document.createElement("div"),
          a = document.createElement("b"),
          s = document.createElement("span");
        d.className = "cm";
        a.className = tm === "CT" ? "cn" : "tn";
        const color = ggOn ? (peer ? ggColor(peer) : ggColorForName(n)) : null;
        if (color !== null) a.style.color = ggHex(color);
        a.textContent = (team ? "[EQUIPE] " : "") + n + ": ";
        s.textContent = txt;
        d.append(a, s);
        $("chl").appendChild(d);
        setTimeout(() => d.remove(), 12000);
        while ($("chl").children.length > 7) $("chl").firstChild.remove();
      }
      function openChat(all) {
        if (state !== "play" || typing) return;
        typing = true;
        chatAll = all;
        for (const k in keys) keys[k] = 0;
        const i = $("chi");
        i.style.display = "block";
        i.placeholder = all ? "Todos:" : "Equipe:";
        i.value = "";
        i.focus();
      }
      function closeChat(send) {
        const i = $("chi"),
          v = i.value
            .replace(/[\u0000-\u001f\u007f]/g, "")
            .trim()
            .slice(0, 120);
        typing = false;
        i.style.display = "none";
        i.blur();
        if (send && v) {
          const tm = room && netOn() ? myTeam : "T";
          addChat(myName || "Você", tm, v, !chatAll, myPeerId());
          if (netOn())
            room.emit("chat", { n: myName, tm, t: v, te: chatAll ? 0 : 1 });
        }
      }
      function setTeam(x, ready = true) {
        myTeam = x;
        if (room) room.presence({ tm: x, tmReady: ready ? 1 : 0 });
      }
      function balance() {
        const c = { T: 0, CT: 0 };
        room &&
          room.peers().forEach((p) => {
            if (!p.sameTab && ["T", "CT"].includes(p.presence.tm))
              c[p.presence.tm]++;
          });
        const o = myTeam === "T" ? "CT" : "T";
        if (c[myTeam] + 1 > c[o] + 1) setTeam(o, false);
      }
      function swapTeam() {
        if (mode !== "online" || state !== "play") return;
        setTeam(myTeam === "T" ? "CT" : "T");
        wk = startPistol();
        inv = { p: null, s: wk };
        AM = {};
        setGun();
        banner(
          "Equipe: " + (myTeam === "T" ? "Terroristas" : "Contra-Terroristas"),
          1500,
        );
        respawn();
      }
