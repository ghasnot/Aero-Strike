const pst = (t) => {
          $("ost").textContent = t;
        },
        clip = async (t) => {
          try {
            await navigator.clipboard.writeText(t);
            return true;
          } catch (e) {
            return false;
          }
        },
        paste = async () => {
          try {
            return await navigator.clipboard.readText();
          } catch (e) {
            return "";
          }
        };
      function renderOn() {
        $("omd").style.display = om === "q" ? "flex" : "none";
        $("p2p").style.display = om === "h" ? "flex" : "none";
        $("opn").style.display = om === "j" ? "flex" : "none";
        renderOn2();
      }
      async function onAct(a) {
        try {
          if (a === "host") {
            p2pName();
            if (!room || !amHost) {
              if (room) await room.leave();
              room = mkP2P(true);
              roomCode = "P2P";
              amHost = true;
              bindRoom(true);
            }
            pst("Gerando convite…");
            pend = await p2pInvite(room);
            $("hostOffer").value = pend.code;
            $("hostAnswer").value = "";
            om = "h";
            renderOn();
            pst(
              "Convite pronto. Envie ao jogador; ele pode gerar a resposta que você precisa aceitar.",
            );
            return;
          }
          if (a === "newInvite") {
            if (!room || !amHost)
              return pst("Crie uma sala antes de gerar outro convite.");
            pst("Gerando novo convite…");
            pend = await p2pInvite(room);
            $("hostOffer").value = pend.code;
            $("hostAnswer").value = "";
            om = "h";
            renderOn();
            pst(
              "Novo convite pronto. Os jogadores já conectados continuam na sala.",
            );
            return;
          }
          if (a === "join") {
            const offer = $("peerOffer").value.trim();
            if (!offer) return pst("Cole primeiro o convite do host.");
            p2pName();
            if (room) await room.leave();
            room = mkP2P(false);
            roomCode = "P2P";
            amHost = false;
            bindRoom(false);
            $("peerAnswer").value = await p2pAnswer(room, offer);
            om = "j";
            renderOn();
            pst("Envie o código de resposta ao host.");
            return;
          }
          if (a === "accept") {
            const answer = $("hostAnswer").value.trim();
            if (!pend) return pst("Crie uma sala antes de aceitar a resposta.");
            if (!answer)
              return pst("Cole primeiro o código de resposta do jogador.");
            await pend.accept(answer);
            pend = null;
            pst("Resposta aceita. Aguardando a conexão…");
            return;
          }
          if (a === "copyOffer") {
            if (!pend) return pst("Crie uma sala para gerar o convite.");
            pst(
              (await clip(pend.code))
                ? "Convite copiado."
                : "Não foi possível copiar; selecione e copie o código manualmente.",
            );
            return;
          }
          if (a === "copyAnswer") {
            const answer = $("peerAnswer").value.trim();
            if (!answer) return pst("Gere primeiro o código de resposta.");
            pst(
              (await clip(answer))
                ? "Resposta copiada."
                : "Não foi possível copiar; selecione e copie o código manualmente.",
            );
            return;
          }
          if (a === "pasteHostAnswer" || a === "pastePeerOffer") {
            const text = await paste();
            if (!text)
              return pst(
                "Não foi possível ler a área de transferência; cole o código manualmente.",
              );
            $(a === "pasteHostAnswer" ? "hostAnswer" : "peerOffer").value =
              text.trim();
            return;
          }
        } catch (e) {
          pst("Falha: " + ((e && e.message) || e));
        }
      }
      $("onl").addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.o) {
          om = b.dataset.o;
          renderOn();
          if (om === "h") onAct("host");
        } else if (b.dataset.a) onAct(b.dataset.a);
        else if (b.dataset.g) {
          if (room && !amHost) return;
          ogm = b.dataset.g;
          if (room && amHost) room.presence({ gm: ogm });
          renderOn2();
        } else if (b.dataset.modifier !== undefined) {
          if (!room || !amHost || ogm !== "classic") return;
          const i = CLASSIC_MODIFIERS.findIndex(
            (x) => x[0] === classicModifier,
          );
          classicModifier =
            CLASSIC_MODIFIERS[(i + 1) % CLASSIC_MODIFIERS.length][0];
          room.presence({ mod: classicModifier });
          renderOn2();
        } else if (b.dataset.v !== undefined) {
          myAv = +b.dataset.v;
          try {
            localStorage.setItem("aeroAv", myAv);
          } catch (e) {}
          if (room) room.presence({ av: myAv });
          renderOn2();
          showMenu();
        }
      });
      let pdm = {};
