// ---- foto de perfil
      let myImg = "",
        mySpray = "",
        AVI = {},
        sprays = [],
        pendingSprays = [],
        sprayByPlayer = new Map(),
        sprayVersion = new Map(),
        sprayGeneration = 0,
        sprayCooldown = 0;
      try {
        myImg = localStorage.getItem("aeroImg") || "";
      } catch (e) {}

      const AVATAR_MAX = 1000000,
        SPRAY_MAX = 200000,
        dataImageOk = (s, max) =>
          typeof s === "string" &&
          s.length < max &&
          /^data:image\/(?:jpeg|png|gif);base64,[A-Za-z0-9+\/=]+$/.test(s),
        avatarOk = (s) => dataImageOk(s, AVATAR_MAX),
        imgOk = (s) => dataImageOk(s, SPRAY_MAX);
      let mySprays = ["", "", "", ""],
        sprSlot = 0;
      try {
        const j = JSON.parse(localStorage.getItem("aeroSprays") || "null");
        if (Array.isArray(j))
          j.slice(0, 4).forEach((x, k) => {
            if (imgOk(x)) mySprays[k] = x;
          });
        else {
          const o = localStorage.getItem("aeroSpray");
          if (imgOk(o)) mySprays[0] = o;
        }
      } catch (e) {}
      const saveSprays = () => {
        try {
          localStorage.setItem("aeroSprays", JSON.stringify(mySprays));
        } catch (e) {
          banner("Espaço insuficiente para salvar os sprays", 2200);
        }
      };
      const imgBg = (pr) => {
        const u = pr === "me" ? myImg : AVI[pr];
        return avatarOk(u) ? "background:url(" + u + ") center/cover" : "";
      };
      const imgSty = (n) => {
        let u = "";
        if (n === "Você") u = myImg;
        else {
          const r = Object.values(rem).find((x) => x.n === n);
          if (r && r.peer) u = AVI[r.peer];
        }
        return avatarOk(u)
          ? ' style="background:url(' + u + ') center/cover"'
          : "";
      };
      function sendAvatar() {
        if (room)
          room.emit("av", avatarOk(myImg) ? { i: myImg } : { clear: 1 });
      }
      const avHandler = (m) => {
        const d = m.data;
        if (!d || m.sameTab) return;
        if (d.clear) delete AVI[m.peer];
        else if (avatarOk(d.i)) AVI[m.peer] = d.i;
        else return;
        if (state === "menu" && lmode === "online") showMenu();
      };
      function refreshPlayerDisplay() {
        if ($("cfg").style.display === "block") renderCfg();
        else if (state === "menu") showMenu();
      }
      function encodeAvatar(im) {
        const c = document.createElement("canvas"),
          x = c.getContext("2d"),
          crop = Math.min(im.width, im.height);
        let side = Math.min(512, crop);
        while (side > 0) {
          c.width = c.height = side;
          x.drawImage(
            im,
            (im.width - crop) / 2,
            (im.height - crop) / 2,
            crop,
            crop,
            0,
            0,
            side,
            side,
          );
          for (const q of [0.9, 0.84, 0.78, 0.72, 0.66]) {
            const data = c.toDataURL("image/jpeg", q);
            if (data.length < AVATAR_MAX) return data;
          }
          side = Math.floor(side * 0.8);
        }
        return "";
      }
      $("imgf").onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onerror = () => banner("Não foi possível ler a imagem", 1800);
        rd.onload = () => {
          if (f.type === "image/gif" || /\.gif$/i.test(f.name)) {
            const u = String(rd.result || "");
            if (!avatarOk(u)) {
              banner("GIF muito grande (máximo 1 MB)", 2200);
              return;
            }
            myImg = u;
            try {
              localStorage.setItem("aeroImg", myImg);
            } catch (err) {}
            sendAvatar();
            refreshPlayerDisplay();
            return;
          }
          const im = new Image();
          im.onerror = () => banner("Formato de imagem inválido", 1800);
          im.onload = () => {
            myImg = encodeAvatar(im);
            if (!myImg) {
              banner("Não foi possível carregar a foto", 1800);
              return;
            }
            try {
              localStorage.setItem("aeroImg", myImg);
            } catch (err) {}
            sendAvatar();
            refreshPlayerDisplay();
          };
          im.src = String(rd.result || "");
        };
        rd.readAsDataURL(f);
        e.target.value = "";
      };
      function spraySettings() {
        return (
          "<h4>Spray</h4><p>Até 4 imagens. Aperte <b>T</b> para usar a 1ª. Segure <b>T</b>, mova o mouse para o lado do spray (cima, direita, baixo, esquerda) e solte.</p>" +
          mySprays
            .map(
              (x, i) =>
                '<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><b style="width:18px">' +
                (i + 1) +
                "</b>" +
                (imgOk(x)
                  ? '<img class="sprprev" src="' +
                    x +
                    '" alt="Spray ' +
                    (i + 1) +
                    '">'
                  : '<small style="width:56px">Vazio</small>') +
                '<button data-a="spr" data-i="' +
                i +
                '">ESCOLHER</button><button data-a="spr-clear" data-i="' +
                i +
                '">REMOVER</button></div>',
            )
            .join("")
        );
      }
      function removeSpray(m) {
        if (!m) return;
        S.remove(m);
        const i = sprays.indexOf(m);
        if (i >= 0) sprays.splice(i, 1);
        const owner = m.userData.sprayOwner;
        if (owner && sprayByPlayer.get(owner) === m)
          sprayByPlayer.delete(owner);
        m.geometry.dispose();
        if (m.material.map) m.material.map.dispose();
        m.material.dispose();
      }
      function playRemoteSpray(q) {
        addSpray(q.i, q.p, q.n, q.owner, q.r);
        playSfx(
          "spray",
          0.06,
          false,
          { x: q.p[0], y: q.p[1], z: q.p[2] },
        );
      }
      function flushPendingSprays() {
        const queued = pendingSprays.splice(0);
        queued.forEach((q) => {
          if (Date.now() - q.at < 5000) playRemoteSpray(q);
        });
      }
      function clearSprays() {
        sprayGeneration++;
        sprayVersion.forEach((v, owner) => sprayVersion.set(owner, v + 1));
        sprays.slice().forEach(removeSpray);
        sprayByPlayer.clear();
      }
      function expireSprays() {
        sprays.slice().forEach((m) => {
          if (
            Number.isInteger(m.userData.sprayRound) &&
            rnd - m.userData.sprayRound >= 2
          )
            removeSpray(m);
        });
      }
      function addSpray(src, p, n, owner, round = rnd) {
        if (
          !imgOk(src) ||
          !p.every(Number.isFinite) ||
          !n.every(Number.isFinite)
        )
          return;
        owner = String(owner || "local");
        const placedRound = Number.isInteger(round)
            ? Math.min(round, rnd)
            : rnd,
          generation = sprayGeneration,
          version = (sprayVersion.get(owner) || 0) + 1;
        sprayVersion.set(owner, version);
        const im = new Image();
        im.onerror = () =>
          banner("N\u00e3o foi poss\u00edvel carregar o spray", 1800);
        im.onload = () => {
          if (
            generation !== sprayGeneration ||
            sprayVersion.get(owner) !== version ||
            rnd - placedRound >= 2
          )
            return;
          const previous = sprayByPlayer.get(owner);
          if (previous) removeSpray(previous);
          const tex = new THREE.Texture(im);
          tex.needsUpdate = true;
          const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              side: THREE.DoubleSide,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -1,
            }),
            m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), mat),
            normal = new THREE.Vector3(n[0], n[1], n[2]).normalize();
          m.position.set(p[0], p[1], p[2]).addScaledVector(normal, 0.025);
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
          m.userData.sprayOwner = owner;
          m.userData.sprayRound = placedRound;
          S.add(m);
          sprays.push(m);
          sprayByPlayer.set(owner, m);
          if (sprays.length > 32) removeSpray(sprays[0]);
        };
        im.src = src;
      }
      function placeSpray(si = 0) {
        if (!alive || state !== "play" || t < sprayCooldown) return;
        const sp = mySprays[si];
        if (!imgOk(sp)) {
          banner(
            "Spray " +
              (si + 1) +
              " vazio: escolha uma imagem nas configurações",
            2200,
          );
          return;
        }
        ray.far = 8;
        ray.setFromCamera({ x: 0, y: 0 }, cam);
        const h = ray.intersectObjects(solid.concat([gnd]), false)[0];
        if (!h || !h.face) return;
        const normal = h.face.normal
            .clone()
            .applyMatrix3(
              new THREE.Matrix3().getNormalMatrix(h.object.matrixWorld),
            )
            .normalize(),
          point = h.point.toArray();
        sprayCooldown = t + 8;
        addSpray(sp, point, normal.toArray(), myPeerId() || "local", rnd);
        playSfx("spray", 0.06, false, h.point);
        if (netOn())
          room.emit("spray", { i: sp, p: point, n: normal.toArray(), r: rnd });
      }
      const sprayHandler = (m) => {
        const d = m.data;
        if (
          !d ||
          m.sameTab ||
          !Array.isArray(d.p) ||
          !Array.isArray(d.n) ||
          d.p.length !== 3 ||
          d.n.length !== 3 ||
          !imgOk(d.i) ||
          d.p.some((x) => !Number.isFinite(x) || Math.abs(x) > 200) ||
          d.n.some((x) => !Number.isFinite(x))
        )
          return;
        const round =
            Number.isInteger(d.r) && d.r > 0 ? Math.min(d.r, rnd) : rnd,
          q = {
            i: d.i,
            p: d.p,
            n: d.n,
            owner: m.peer,
            r: round,
            at: Date.now(),
          };
        if (state === "play") playRemoteSpray(q);
        else if (lmode === "online" && room && pendingSprays.length < 32)
          pendingSprays.push(q);
      };
      function encodeSpray(im) {
        const c = document.createElement("canvas"),
          x = c.getContext("2d"),
          crop = Math.min(im.width, im.height);
        let side = Math.min(256, crop);
        while (side > 16) {
          c.width = c.height = side;
          x.drawImage(
            im,
            (im.width - crop) / 2,
            (im.height - crop) / 2,
            crop,
            crop,
            0,
            0,
            side,
            side,
          );
          for (const q of [0.85, 0.7, 0.55]) {
            const d = c.toDataURL("image/jpeg", q);
            if (imgOk(d)) return d;
          }
          side = Math.floor(side * 0.75);
        }
        return "";
      }
      $("sprf").onchange = (e) => {
        const f = e.target.files && e.target.files[0],
          i = sprSlot;
        if (!f) return;
        const rd = new FileReader(),
          set = (u) => {
            mySprays[i] = u;
            saveSprays();
            renderCfg();
          };
        rd.onerror = () => banner("Não foi possível ler a imagem", 1800);
        rd.onload = () => {
          const u = String(rd.result || "");
          if (f.type === "image/gif" || /\.gif$/i.test(f.name)) {
            if (!imgOk(u)) {
              banner("Imagem muito grande (máximo 200 KB)", 2200);
              return;
            }
            set(u);
            return;
          }
          const im = new Image();
          im.onerror = () => banner("Formato de imagem inválido", 1800);
          im.onload = () => {
            const d = encodeSpray(im);
            if (!d) {
              banner("Não foi possível carregar a imagem", 1800);
              return;
            }
            set(d);
          };
          im.src = u;
        };
        rd.readAsDataURL(f);
        e.target.value = "";
      };
