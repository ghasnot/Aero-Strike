const SFX_IDS = [
        "barrier-place",
        "bomb-tick",
        "bubble-pop",
        "bullet-impact",
        "case-spin",
        "case-win",
        "fire-ignite",
        "footstep",
        "grenade-explosion",
        "grenade-flash",
        "grenade-pin",
        "grenade-smoke",
        "gun-empty",
        "gun-heavy-pistol",
        "gun-other",
        "gun-pistol",
        "gun-rifle",
        "gun-shotgun",
        "gun-smg",
        "gun-sniper",
        "headshot",
        "hit",
        "ice-footstep",
        "ice-impact",
        "kill",
        "kill-headshot",
        "knife",
        "player-hurt",
        "reload",
        "spray",
        "teleport",
        "ui-click",
        "ui-click-high",
        "ui-purchase",
        "ui-success",
        "weapon-switch",
      ];
      const SFX_ECHO = new Set(["gun-shotgun", "gun-sniper"]);
      const SFX_EXTENSIONS = {
        "ice-footstep": "wav",
        "ice-impact": "wav",
      };
      const SFX_BUFFERS = Object.create(null);
      const SFX_PENDING = Object.create(null);
      let MASTER = null,
        ECH = null;
      function ax() {
        try {
          AC = AC || new AudioContext();
          if (AC.state === "suspended") AC.resume();
          if (!MASTER) {
            MASTER = AC.createGain();
            MASTER.gain.value = 1;
            MASTER.connect(AC.destination);
            const dl = AC.createDelay(0.5),
              fb = AC.createGain();
            dl.delayTime.value = 0.14;
            fb.gain.value = 0.28;
            ECH = AC.createGain();
            ECH.gain.value = 0.5;
            ECH.connect(dl);
            dl.connect(fb);
            fb.connect(dl);
            dl.connect(MASTER);
          }
          return true;
        } catch (e) {
          console.error("Não foi possível iniciar o áudio do jogo.", e);
          return false;
        }
      }
      function spatialBus(source, output) {
        const listener = cam.position,
          dx = source.x - listener.x,
          dz = source.z - listener.z,
          dy = (source.y || 0) - listener.y,
          d = Math.hypot(dx, dy, dz),
          atten = Math.max(0.025, 1 / (1 + d / 18)),
          right = dx * Math.cos(cam.rotation.y) - dz * Math.sin(cam.rotation.y),
          pan = d ? Math.max(-1, Math.min(1, right / d)) : 0,
          g = AC.createGain(),
          p = AC.createStereoPanner ? AC.createStereoPanner() : null;
        g.gain.value = atten;
        if (p) {
          p.pan.value = pan;
          g.connect(p);
          p.connect(output);
        } else g.connect(output);
        setTimeout(() => {
          g.disconnect();
          if (p) p.disconnect();
        }, 1800);
        return g;
      }
      function loadSfx(id) {
        if (!SFX_IDS.includes(id))
          return Promise.reject(new Error("Efeito sonoro desconhecido: " + id));
        if (SFX_BUFFERS[id]) return Promise.resolve(SFX_BUFFERS[id]);
        if (!SFX_PENDING[id]) {
          const extension = SFX_EXTENSIONS[id] || "mp3";
          SFX_PENDING[id] = fetch("sfx/" + id + "." + extension)
            .then((response) => {
              if (!response.ok)
                throw new Error(
                  "Falha ao carregar sfx/" +
                    id +
                    "." +
                    extension +
                    ": " +
                    response.status,
                );
              return response.arrayBuffer();
            })
            .then((data) => AC.decodeAudioData(data))
            .then((buffer) => {
              SFX_BUFFERS[id] = buffer;
              delete SFX_PENDING[id];
              return buffer;
            })
            .catch((error) => {
              delete SFX_PENDING[id];
              throw error;
            });
        }
        return SFX_PENDING[id];
      }
      function playSfx(
        id,
        volume = 1,
        footsteps = false,
        source = null,
        rate = 1,
      ) {
        if (!Number.isFinite(volume) || volume <= 0) return null;
        if (!ax()) return null;
        const play = (buffer) => {
          try {
            const player = AC.createBufferSource(),
              gain = AC.createGain(),
              level = volume * CFG.vm * (footsteps ? CFG.vf : CFG.vs);
            player.buffer = buffer;
            player.playbackRate.value = rate;
            gain.gain.value = level;
            player.connect(gain);
            gain.connect(source ? spatialBus(source, MASTER) : MASTER);
            if (SFX_ECHO.has(id) && !source) gain.connect(ECH);
            player.start();
          } catch (error) {
            console.error("Falha ao reproduzir sfx/" + id + ".mp3.", error);
          }
        };
        if (SFX_BUFFERS[id]) {
          play(SFX_BUFFERS[id]);
          return null;
        }
        loadSfx(id).then(play).catch((error) => {
          console.error("Falha ao carregar o efeito sonoro " + id + ".", error);
        });
        return null;
      }
      function preloadSfx() {
        if (!ax()) return;
        SFX_IDS.forEach((id) =>
          loadSfx(id).catch((error) => {
            console.error("Falha ao pré-carregar o efeito sonoro " + id + ".", error);
          }),
        );
      }
      addEventListener("pointerdown", preloadSfx, { once: true });
      function wfx(w, k, source) {
        if (k === undefined) k = 1;
        if (k < 0.02) return;
        const id =
          w.id === "deagle" || w.id === "rev"
            ? "gun-heavy-pistol"
            : w.p
              ? "gun-shotgun"
              : ({
                  1: "gun-pistol",
                  2: "gun-smg",
                  3: "gun-rifle",
                  4: "gun-sniper",
                  5: "gun-shotgun",
                }[w.c] || "gun-other");
        playSfx(
          id,
          k * 0.65,
          false,
          source,
          1 + (Math.random() - 0.5) * 0.14,
        );
      }
