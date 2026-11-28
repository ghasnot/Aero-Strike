// Trilha original do jogo fornecida na pasta OST.
      const OST_TRACKS = [
        { n: "Cloud 9", src: "ost/cloud%209.mp3" },
        { n: "Levitate", src: "ost/levitate.mp3" },
        {
          n: "Through the White Cloud",
          src: "ost/through%20the%20white%20cloud.mp3",
        },
        { n: "Bubbling Lights", src: "ost/bubbling%20lights.mp3" },
        { n: "Changes", src: "ost/changes.mp3" },
        { n: "A Moment Apart", src: "ost/a%20moment%20apart.mp3" },
      ];
      let mu = {
        on: false,
        want: true,
        armed: false,
        i: 0,
        order: [],
        pos: 0,
        audio: null,
        src: "",
      };
      function shuffleMusicOrder(avoidIndex) {
        mu.order = OST_TRACKS.map((_, index) => index);
        for (let i = mu.order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [mu.order[i], mu.order[j]] = [mu.order[j], mu.order[i]];
        }
        if (mu.order.length > 1 && mu.order[0] === avoidIndex)
          [mu.order[0], mu.order[1]] = [mu.order[1], mu.order[0]];
        if (
          mu.order.length > 1 &&
          mu.order[mu.order.length - 1] === avoidIndex
        ) {
          const last = mu.order.length - 1;
          [mu.order[last], mu.order[last - 1]] = [
            mu.order[last - 1],
            mu.order[last],
          ];
        }
        mu.pos = 0;
        mu.i = mu.order[0];
      }
      function advanceMusic(direction) {
        if (mu.order.length !== OST_TRACKS.length) shuffleMusicOrder(mu.i);
        const next = mu.pos + direction;
        if (next < 0 || next >= mu.order.length) {
          const current = mu.i;
          shuffleMusicOrder(current);
          mu.pos = direction > 0 ? 0 : mu.order.length - 1;
        } else mu.pos = next;
        mu.i = mu.order[mu.pos];
      }
      function musicStart() {
        if (!mu.armed || !mu.want || mu.on) return;
        if (mu.order.length !== OST_TRACKS.length) shuffleMusicOrder();
        const track = OST_TRACKS[mu.i];
        let audio = mu.audio;
        if (!audio || mu.src !== track.src) {
          if (audio) {
            audio.pause();
            audio.onended = null;
            audio.onerror = null;
          }
          audio = new Audio(track.src);
          audio.preload = "none";
          mu.audio = audio;
          mu.src = track.src;
          audio.onended = () => {
            mu.on = false;
            if (mu.want) {
              advanceMusic(1);
              musicStart();
            }
          };
          audio.onerror = () => {
            mu.on = false;
            $("mtn").textContent = "♪ erro: " + track.n;
            console.error(
              "Não foi possível carregar a faixa da OST.",
              track.src,
              audio.error,
            );
          };
        }
        audio.volume = Math.min(1, CFG.vm * CFG.vmu * 1.3);
        $("mtn").textContent = "♪ " + track.n;
        const playback = audio.play();
        mu.on = true;
        if (playback && typeof playback.catch === "function")
          playback.catch((error) => {
            if (mu.audio !== audio || error.name === "AbortError") return;
            mu.on = false;
            $("mtn").textContent = "♪ indisponível: " + track.n;
            console.error(
              "Não foi possível reproduzir a faixa da OST.",
              track.src,
              error,
            );
          });
      }
      function musicStop() {
        if (mu.audio) mu.audio.pause();
        mu.on = false;
      }
      setInterval(() => {
        if (mu.audio) mu.audio.volume = Math.min(1, CFG.vm * CFG.vmu * 1.3);
      }, 250);
      $("mus").onclick = (e) => {
        const m = e.target.dataset.m;
        if (!m) return;
        mu.armed = true;
        if (m === "t") {
          mu.want = !mu.want;
          if (mu.want) musicStart();
          else {
            musicStop();
            $("mtn").textContent = "♪ (pausada)";
          }
        } else {
          musicStop();
          advanceMusic(m === "n" ? 1 : -1);
          mu.want = true;
          musicStart();
        }
      };
      addEventListener("pointerdown", () => {
        if (!mu.armed) {
          mu.armed = true;
          if (state === "menu") musicStart();
        }
      });
