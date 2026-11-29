let pendingTeamMap = null,
        pendingTeamStart = null,
        pendingSpectateAllowed = false;
      function renderTeamPickPlayers() {
        const onlineClassic =
          lmode === "online" &&
          (amHost ? ogm === "classic" : cgm === "classic");
        $("teamPick").classList.toggle("online-classic", onlineClassic);
        ["CT", "T"].forEach((team) => {
          const names =
            onlineClassic && room
              ? room
                  .peers()
                  .filter(
                    (p) =>
                      p.presence.tmReady &&
                      !p.presence.spec &&
                      p.presence.tm === team,
                  )
                  .map((p) =>
                    esc(p.sameTab ? myName || p.presence.n : p.presence.n) ||
                    "Jogador",
                  )
              : [];
          $("teamPick")
            .querySelector('.tpSide[data-team="' + team + '"] .tpPlayers')
            .textContent = names.join(" · ");
        });
      }
      function showTeamPick(g, onPick, allowSpectate = false) {
        pendingTeamMap = g;
        pendingTeamStart = onPick || null;
        pendingSpectateAllowed = allowSpectate;
        renderTeamPickPlayers();
        $("teamSpectate").hidden = !allowSpectate;
        $("lb").classList.remove("show");
        $("ed").style.display = "none";
        $("teamPick").classList.add("show");
      }
      $("teamPick").addEventListener("click", (e) => {
        const team = e.target.closest("[data-team]");
        if (e.target.closest("#teamSpectate") && pendingSpectateAllowed) {
          const onlineSpectator = room && lmode === "online" && !amHost;
          const localSpectator = lmode === "classic";
          if (!onlineSpectator && !localSpectator) return;
          const g = pendingTeamMap;
          $("teamPick").classList.remove("show");
          pendingTeamMap = null;
          pendingTeamStart = null;
          pendingSpectateAllowed = false;
          spectator = true;
          specI = 0;
          scp.set(0, 0, 0);
          if (onlineSpectator) {
            room.presence({ spec: 1, tmReady: 0 });
            begin("cnet", g);
            alive = false;
            hp = 0;
            gun.visible = false;
            room.presence({ spec: 1, tmReady: 0, al: 0, m: 1 });
          } else {
            begin("classic", g);
            alive = false;
            hp = 0;
            gun.visible = false;
          }
          return;
        }
        if (team) {
          myTeam = team.dataset.team;
          const g = pendingTeamMap,
            onPick = pendingTeamStart;
          $("teamPick").classList.remove("show");
          pendingTeamMap = null;
          pendingTeamStart = null;
          pendingSpectateAllowed = false;
          spectator = false;
          room && room.presence({ spec: 0 });
          if (onPick) onPick(myTeam, g);
          else begin("classic", g);
        }
      });
      $("teamBack").onclick = () => {
        $("teamPick").classList.remove("show");
        pendingTeamMap = null;
        pendingTeamStart = null;
        pendingSpectateAllowed = false;
        showMenu();
      };
      function startBtn() {
        spectator = lmode === "spec";
        if (lmode === "dm" || lmode === "ctf") {
          const ctfMode = lmode === "ctf";
          showTeamPick(maps()[mi].g, (team, map) => {
            spectator = false;
            soloDM = true;
            ctfOn = ctfMode;
            ctfCarry = false;
            ggOn = false;
            setTeam(team, true);
            begin("online", map);
          });
          return;
        }
        if (lmode === "gg") {
          spectator = false;
          soloDM = true;
          ctfOn = false;
          myTeam = "T";
          ggOn = true;
          GGL = ggFixedOrder();
          begin("online", maps()[mi].g);
          return;
        }
        if (lmode === "train") {
          spectator = false;
          begin("train", TRAINING_MAP);
          return;
        }
        if (lmode === "online") {
          if (!room) {
            pst("Crie uma sala (HOST) ou entre com o código do host (PEER).");
            return;
          }
          if (!amHost) {
            pst("Aguarde: só o host inicia a partida.");
            return;
          }
          const gm = ogm,
            g = maps()[mi].g,
            peers = true;
          if (gm === "classic") {
            showTeamPick(g, (team, map) => {
              spectator = false;
              room.presence({ spec: 0 });
              setTeam(team, true);
              const go = Date.now();
              room.presence({ go, gm, mp: maps()[mi].n, mod: classicModifier });
              waitingSides = !classicSidesReady();
              begin(gm, map, peers);
              if (waitingSides) banner("AGUARDANDO ESCOLHA DE TIME", 60000);
            });
            return;
          }
          if (gm === "online") {
            showTeamPick(g, (team, map) => {
              spectator = false;
              setTeam(team, true);
              soloDM = false;
              ctfOn = false;
              ggOn = false;
              room.presence({ go: Date.now(), gm, mp: maps()[mi].n });
              begin("online", map, peers);
            });
            return;
          }
          if (gm === "ctf") {
            showTeamPick(g, (team, map) => {
              setTeam(team, true);
              soloDM = false;
              ctfOn = true;
              ctfCarry = false;
              ggOn = false;
              room.presence({ go: Date.now(), gm, mp: maps()[mi].n });
              begin("online", map);
            });
            return;
          }
          balance();
          if (gm === "gg") {
            ggOn = true;
            soloDM = false;
            ctfOn = false;
            GGL = ggFixedOrder();
            const presence = { go: Date.now(), gm, mp: maps()[mi].n };
            presence.ggs = GGL.slice();
            room.presence(presence);
            begin("online", g);
          } else {
            room.presence({ go: Date.now(), gm, mp: maps()[mi].n });
            setTeam("T");
            begin(gm, g, peers);
          }
          return;
        }
        if (lmode === "classic") {
          showTeamPick(maps()[mi].g, null, true);
          return;
        }
        begin(lmode, maps()[mi].g);
      }
