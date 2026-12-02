// estado
      const W = [],
        WP = {},
        A = (c, id, n, cost, d, r, mag, k, o = {}) => {
          const w = { c, id, n, cost, d, r, mag, k, ...o };
          W.push(w);
          WP[id] = w;
        };
      A(1, "rolha", "Rolha-18 (rajada)", 0, 20, 0.45, 20, 0.5, { b: 3 });
      A(1, "canudo", "Canudo-S (one-tap)", 200, 32, 0.2, 12, 0.5, { hm: 4.5 });
      A(1, "cola", "Pistola de Cola Quente", 300, 34, 0.22, 13, 0.6);
      A(1, "mola", "Pistola de Mola", 500, 22, 0.11, 18, 0.6);
      A(1, "deagle", "Deagle de Plástico", 700, 60, 0.5, 7, 1.6, { hm: 4 });
      A(1, "rev", "Revólver de Espoleta", 600, 95, 0.8, 8, 2, { dl: 0.3 });
      A(2, "mini", "Mini-Spray", 1050, 17, 0.065, 30, 0.8);
      A(2, "mp7", "Bolinha MP7", 1500, 21, 0.08, 30, 0.7);
      A(2, "ump", "UMP de Brinquedo", 1200, 27, 0.1, 25, 0.8);
      A(2, "confete", "Metralha de Confete", 2350, 18, 0.07, 50, 0.7);
      A(3, "ak", "Fuzil de Borracha", 2700, 36, 0.1, 30, 1);
      A(3, "m4", "Fuzil de Espuma", 3100, 32, 0.09, 30, 0.9);
      A(3, "m4s", "M4 Silenciosa", 2900, 29, 0.1, 25, 0.7);
      A(3, "pipoca", "Fuzil de Pipoca", 1900, 24, 0.09, 35, 1.1);
      A(3, "luneta", "Fuzil Luneta", 3200, 31, 0.1, 30, 0.9, { sc: 1 });
      A(4, "awp", "Super Zarabatana", 4750, 118, 1.5, 5, 2.2, {
        sc: 1,
        pm: 0.6,
      });
      A(4, "ssg", "Zarabatana Leve", 1700, 88, 1.1, 10, 1.2, { sc: 1 });
      A(4, "teco", "Teco-Teco de Bolha", 5000, 48, 0.25, 20, 1.3, {
        sc: 1,
        pm: 0.8,
      });
      A(5, "nova", "Bolhão Nova", 1050, 9, 0.9, 8, 1.5, { p: 8 });
      A(5, "xm", "Bolhão Auto", 2000, 8, 0.35, 7, 1.2, { p: 6 });
      A(5, "cano", "Cano Serrado", 1300, 11, 0.8, 7, 1.6, { p: 9 });
      A(5, "mang", "Mangueirão", 5200, 28, 0.08, 100, 0.8, { pm: 0.75 });
      A(5, "neg", "Mangueirão Negev", 1700, 24, 0.06, 150, 0.7, { pm: 0.75 });
      A(0, "faca", "Faca", 0, 40, 0.5, 1, 0, { kn: 1, pm: 1.12 });
      A(0, "fumaca", "Fumaça", 0, 0, 0.5, 1, 0, { gr: 1 });
      A(0, "he", "Granada Explosiva", 0, 0, 0.5, 1, 0, { gr: 1 });
      A(0, "flash", "Cegante", 0, 0, 0.5, 1, 0, { gr: 1 });
      A(0, "inc", "Incendiária", 0, 0, 0.5, 1, 0, { gr: 1 });
      A(0, "barreira", "Granada de Parede", 0, 0, 0.5, 1, 0, { gr: 1 });
      A(0, "gelo", "Granada de Gelo", 0, 0, 0.5, 1, 0, { gr: 1 });
      const PMC = [1, 1, 0.95, 0.9, 0.8, 0.75];
      const CN = [
          "",
          "Pistolas",
          "SMGs",
          "Fuzis",
          "Snipers",
          "Pesadas",
          "Equipamento",
        ],
        CC = [0xdfefff, 0xffffff, 0x7dff5a, 0x1fb4f5, 0xff7ab8, 0xffd23f],
        SITES = [
          { n: "A", x: 38, z: -30 },
          { n: "B", x: -38, z: -30 },
        ];
      let state = "menu",
        ph = "freeze",
        pt = 10,
        rt = 115,
        t = 0,
        hp = 100,
        arm = 0,
        money = 800,
        bubbleReward = 0,
        wk = "rolha",
        ammo = 20,
        reloading = false,
        reloadEnd = 0,
        nextShot = 0,
        si = 0,
        lastShot = -9,
        kick = 0,
        vy = 0,
        bob = 0,
        yaw = 0,
        pitch = 0,
        moving = false,
        crouch = false,
        alive = true,
        fb = false,
        locked = false,
        lmb = false,
        rmb = false,
        rnd = 1,
        tW = 0,
        cW = 0,
        loss = 0,
        planted = false,
        bombT = 0,
        plantP = 0,
        defP = 0,
        bombMesh = null,
        beep = 0,
        diedLast = false,
        eye = 1.7,
        cat = 0,
        scoped = false,
        tSi = 0,
        bombPos = new THREE.Vector3(),
        hostSideSwapped = false,
        guestSideState = null,
        guestInitialTeam = null,
        waitingSides = false,
        roundElims = Object.create(null),
        lastRoundMessage = "";
      const pos = new THREE.Vector3(0, 1.7, 38),
        pv = new THREE.Vector3(),
        bots = [],
        fx = [],
        smokes = [],
        keys = {};
      const ray = new THREE.Raycaster(),
        bray = new THREE.Raycaster();
      SITES.forEach((s) => {
        const r = new THREE.Mesh(
          new THREE.TorusGeometry(4, 0.12, 8, 40),
          new THREE.MeshBasicMaterial({ color: 0xffd23f }),
        );
        r.rotation.x = Math.PI / 2;
        r.position.set(s.x, 0.1, s.z);
        S.add(r);
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: cv(64, 64, (x) => {
              x.font = "bold 52px sans-serif";
              x.textAlign = "center";
              x.fillStyle = "#fff";
              x.strokeStyle = "#0a8ee0";
              x.lineWidth = 6;
              x.strokeText(s.n, 32, 50);
              x.fillText(s.n, 32, 50);
            }),
            fog: false,
            transparent: true,
          }),
        );
        sp.scale.set(3, 3, 1);
        sp.position.set(s.x, 3.5, s.z);
        S.add(sp);
        s.r = r;
        s.sp = sp;
      });
      let AC;
      const BOT_BODY_GEOMETRY = (() => {
        const w = 0.76,
          h = 0.9,
          r = 0.16,
          hw = w / 2,
          hh = h / 2,
          shape = new THREE.Shape();
        shape.moveTo(-hw + r, -hh);
        shape.lineTo(hw - r, -hh);
        shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
        shape.lineTo(hw, hh - r);
        shape.quadraticCurveTo(hw, hh, hw - r, hh);
        shape.lineTo(-hw + r, hh);
        shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
        shape.lineTo(-hw, -hh + r);
        shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
        const geometry = new THREE.ExtrudeGeometry(shape, {
          depth: 0.42,
          bevelEnabled: true,
          bevelSegments: 3,
          steps: 1,
          bevelSize: 0.06,
          bevelThickness: 0.06,
          curveSegments: 4,
        });
        geometry.translate(0, 0, -0.21);
        return geometry;
      })();
      const BOT_FOOT_GEOMETRY = new THREE.SphereGeometry(0.16, 16, 12);
      function animateFeet(feet, walking, phase) {
        if (!feet) return;
        const stride = walking ? Math.sin(phase) : 0;
        feet.forEach((foot, index) => {
          const step = stride * (index === 0 ? 1 : -1);
          foot.rotation.x = step * 0.45;
          foot.position.y = 0.208 + Math.max(0, step) * 0.06;
        });
      }
      function createThirdPersonWeapon(color) {
        const weapon = new THREE.Group(),
          gun = new THREE.Group(),
          knife = new THREE.Group();
        const barrel = new THREE.Mesh(
            new THREE.BoxGeometry(0.11, 0.12, 0.55),
            M(color),
          ),
          grip = new THREE.Mesh(
            new THREE.BoxGeometry(0.09, 0.28, 0.1),
            M(0x243b4a),
          ),
          blade = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.012, 0.5, 12),
            M(0xdff7ff, { metalness: 0.25, shininess: 120 }),
          ),
          bat = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035, 0.055, 0.75, 12),
            M(0xc18448),
          );
        barrel.position.z = 0.08;
        grip.position.set(0, -0.16, -0.08);
        gun.add(barrel, grip);
        blade.position.y = -0.16;
        blade.rotation.z = 0.08;
        knife.add(blade);
        bat.position.y = -0.22;
        bat.rotation.z = -0.18;
        knife.add(bat);
        weapon.add(gun, knife);
        weapon.position.set(0.38, 1.28, 0.28);
        weapon.userData.gun = gun;
        weapon.userData.knife = knife;
        return weapon;
      }
      function setThirdPersonWeapon(weapon, weaponId) {
        if (!weapon) return;
        const w = WP[weaponId];
        weapon.visible = !!w;
        weapon.userData.gun.visible = !!w && !w.kn;
        weapon.userData.knife.visible = !!w && !!w.kn;
      }
      function animateThirdPersonWeapon(weapon, walking, phase) {
        if (!weapon) return;
        const sway = walking ? Math.sin(phase) : 0;
        weapon.position.y = 1.28 + sway * 0.035;
        weapon.position.x = 0.38 + Math.cos(phase) * (walking ? 0.018 : 0);
        weapon.rotation.z = sway * 0.035;
      }
      function mkBot(x, z, team, site, pl) {
        const T = team === "T",
          color = T ? 0xff8a3d : 0x2a5bd7,
          g = new THREE.Group(),
          body = new THREE.Mesh(
            BOT_BODY_GEOMETRY,
            M(color, {
              transparent: true,
              opacity: 0.82,
              depthWrite: false,
            }),
          ),
          head = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 20, 14),
            M(0xffffff, {
              transparent: true,
              opacity: 0.82,
              depthWrite: false,
            }),
          );
          const feet = [-1, 1].map((side) => {
            const foot = new THREE.Mesh(
              BOT_FOOT_GEOMETRY,
              M(color, { transparent: true, opacity: 0.82, depthWrite: false }),
            );
            foot.scale.set(0.9, 1.3, 1.2);
            foot.position.set(side * 0.2, 0.208, 0.12);
            return foot;
          });
        body.position.y = 1;
        head.position.y = 1.85;
        if (isClassicGame() && classicModifier === "bighead")
          head.scale.setScalar(2.5);
        const vis = new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 12, 10),
          M(0x063a5c, {
            transparent: true,
            opacity: 0.82,
            depthWrite: false,
          }),
        );
        vis.scale.set(1, 0.6, 0.5);
        vis.position.set(0, 1.86, 0.17);
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.42, 0.05, 8, 24),
          new THREE.MeshBasicMaterial({
            color: T ? 0xffd23f : 0x7dff5a,
            transparent: true,
            opacity: 0.78,
            depthWrite: false,
          }),
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 2.35;
        const thirdPersonWeapon = createThirdPersonWeapon(color);
        g.add(body, head, vis, ring, ...feet, thirdPersonWeapon);
        g.position.set(x, 0, z);
        S.add(g);
        const b = {
          kit: team === "CT" && Math.random() < 0.55,
          id: ++bid,
          g,
          body,
          head,
          feet,
          weapon: thirdPersonWeapon,
          hp: 100,
          tx: x,
          tz: z,
          t: 0,
          cd: 1 + Math.random() * 1.5,
          fl: 0,
          fa: 0,
          ph: Math.random() * 6,
          site,
          team,
          pl,
          pp: 0,
          name:
            (team === myTeam
              ? "Aliado "
              : mode === "surv"
                ? "Robô "
                : "Inimigo ") + ++nm,
          w: BW[Math.floor(Math.random() * BW.length)],
          gn: {
            fumaca: Math.random() < 0.55 ? 1 : 0,
            he: Math.random() < 0.45 ? 1 : 0,
            flash: Math.random() < 0.65 ? 1 : 0,
            inc: Math.random() < 0.4 ? 1 : 0,
          },
          gt: 0,
          strafe: 1,
          st: 0,
          last: null,
          lastT: -9,
          tgt: null,
          skill: 0.85 + Math.random() * 0.35,
          rot: Math.random() < 0.5,
        };
        body.userData.bot = head.userData.bot = b;
        head.userData.head = 1;
        setThirdPersonWeapon(b.weapon, b.w);
        bots.push(b);
        ROS.push({ name: b.name, team, tm: team });
      }
      function tracer(a, b, c) {
        const l = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([a, b]),
          new THREE.LineBasicMaterial({ color: c, transparent: true }),
        );
        S.add(l);
        fx.push({ o: l, l: 0.12, m: 0.12, line: 1 });
      }
      function impact(p, c) {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.1, 8, 6),
          new THREE.MeshBasicMaterial({ color: c, transparent: true }),
        );
        m.position.copy(p);
        S.add(m);
        fx.push({ o: m, l: 0.2, m: 0.2 });
      }
      function banner(s, ms = 1800) {
        const b = $("banner");
        b.textContent = s;
        b.style.opacity = 1;
        clearTimeout(b.h);
        b.h = setTimeout(() => (b.style.opacity = 0), ms);
      }
      function hitmark(kill) {
        const h = $("hm");
        h.style.borderColor = kill ? "#ff4d6d" : "#fff";
        h.style.transition = "none";
        h.style.opacity = 1;
        requestAnimationFrame(() => {
          h.style.transition = "opacity .25s";
          h.style.opacity = 0;
        });
      }
      function showOv(a, m, b) {
        $("ov").classList.toggle("ctl", a === "CONTROLES");
        $("ot").textContent = a;
        $("om").textContent = m;
        const c = $("bt");
        c.innerHTML = "";
        b.forEach((x) => {
          const e = document.createElement("button");
          e.textContent = x[0];
          e.onclick = x[1];
          c.appendChild(e);
        });
        $("ov").classList.add("show");
      }
      function applyWeaponModelSkin(holder, texture) {
        holder.traverse((part) => {
          if (!part.isMesh) return;
          const data = part.userData;
          if (!data.baseSkinMaterial) data.baseSkinMaterial = part.material;
          if (!texture) {
            part.material = data.baseSkinMaterial;
            return;
          }
          if (!data.skinMaterial) {
            const clone = (material) => {
              const copy = material.clone();
              if (copy.color) copy.color.setHex(0xffffff);
              return copy;
            };
            data.skinMaterial = Array.isArray(data.baseSkinMaterial)
              ? data.baseSkinMaterial.map(clone)
              : clone(data.baseSkinMaterial);
          }
          const materials = Array.isArray(data.skinMaterial)
            ? data.skinMaterial
            : [data.skinMaterial];
          materials.forEach((material) => {
            material.map = texture;
            material.needsUpdate = true;
          });
          part.material = data.skinMaterial;
        });
      }
      function setGun() {
        const w = WP[wk],
          skin = equippedSkin(wk),
          def = skin && skinDefinition(skin.skin),
          map = def ? skinTexture(def) : null,
          modelHolder = weaponModelHolders.get(wk),
          useWeaponModel = !!modelHolder && modelHolder.children.length > 0;
        weaponModelHolders.forEach((holder, weapon) => {
          const selected = weapon === wk && useWeaponModel;
          holder.visible = selected;
          applyWeaponModelSkin(holder, selected ? map : null);
        });
        gunParts.forEach((part, i) => {
          part.visible = !useWeaponModel;
          part.material.map = map && i === 0 ? map : null;
          part.material.color.setHex(
            map
              ? i === 0
                ? 0xffffff
                : def.accent
              : i === 0
                ? CC[w.c]
                : i === 1
                  ? 0x1fb4f5
                  : 0x7dff5a,
          );
          part.material.needsUpdate = true;
        });
        if (typeof knifeBladeG !== "undefined") {
          const bat = equippedSkin("faca"),
            baseball = !!(bat && bat.skin === "tt-bat"),
            banana = accountInv.equippedItems.faca === "banana-katana";
          knifeBladeG.visible = !baseball && !banana;
          batG.visible = baseball && !banana;
          bananaG.visible = banana;
        }
        gun.scale.set(
          1,
          1,
          wk === "rolha" ? 1 : w.c ? [0.8, 0.9, 1.1, 1.5, 1.3][w.c - 1] : 0.4,
        );
        scoped = false;
      }
      function hurt(d, by) {
        if (!alive || (shT && t < shT)) return;
        if (by) {
          stt(by.name).g += d;
          pdm[by.name] = (pdm[by.name] || 0) + d;
        }
        if (arm > 0) {
          d *= 0.5;
          arm = Math.max(0, arm - d);
        }
        hp = Math.max(0, hp - d);
        $("vig").style.opacity = 1;
        setTimeout(() => ($("vig").style.opacity = 0), 200);
        playSfx("player-hurt", 0.1);
        if (hp <= 0) {
          const asx = by
            ? Object.keys(pdm).filter((n) => n !== by.name && pdm[n] >= 20)
            : [];
          by &&
            kf(
              by.name,
              by.w,
              "Você",
              !!by.hs,
              asx,
              !!(
                by.g &&
                !(WP[by.w] && WP[by.w].gr) &&
                smoked(by.g.position, pos)
              ),
              !!(by.blind > 0),
              Object.assign({ Você: myTeam }, teamMapFor(asx)),
              !!by.ns,
            );
          pdm = {};
          if (ctfOn && ctfCarry && ctfFlags) {
            const carried = ctfFlags[myTeam === "T" ? "CT" : "T"];
            resetCTFFlag(carried);
            ctfCarry = false;
            banner("BANDEIRA PERDIDA · ELA VOLTOU À BASE", 1600);
          }
          if (hasBomb() && !planted && mode !== "surv") dropBomb(pos.x, pos.z);
          alive = false;
          diedLast = true;
          dieT = t + 3;
          if (!ggOn && !soloDM && mode !== "online" && mode !== "train")
            dropAll(pos.x, pos.z);
          if (mode === "online" || hostNet || mode === "cnet") netKill(by, asx);
          scoped = false;
          gun.visible = false;
          banner("VOCÊ MORREU", 2500);
        }
      }
      function damage(b, d, byP, wid, hs, by, ns = false) {
        if (!b || b.hp <= 0) return;
        stt(byP ? "Você" : by ? by.name : "?").g += d;
        if (byP && !ggOn && b.team === myTeam && WP[wid] && !WP[wid].gr)
          ffWarn();
        b.hp -= d;
        b.fl = 0.1;
        {
          const an = byP ? "Você" : by ? by.name : null;
          if (an) {
            b.dm = b.dm || {};
            b.dm[an] = (b.dm[an] || 0) + d;
          }
        }
        if (byP) {
          b.g.rotation.y = Math.atan2(
            pos.x - b.g.position.x,
            pos.z - b.g.position.z,
          );
          b.fa = 0.6;
        } else if (by && by.g) {
          b.g.rotation.y = Math.atan2(
            by.g.position.x - b.g.position.x,
            by.g.position.z - b.g.position.z,
          );
          b.fa = 0.6;
        }
        const k = b.hp <= 0;
        if (byP) {
          hitmark(k);
          playSfx(
            k ? (hs ? "kill-headshot" : "kill") : hs ? "headshot" : "hit",
            0.4,
          );
        }
        if (k) {
          {
            const kn = byP ? "Você" : by.name,
              wi = wid || by.w,
              ks = byP
                ? { x: pos.x, z: pos.z }
                : by.g
                  ? { x: by.g.position.x, z: by.g.position.z }
                  : null,
              kt = byP ? myTeam : (by && by.tm) || teamOf(kn),
              AS = Object.keys(b.dm || {}).filter(
                (n) => n !== kn && b.dm[n] >= 20,
              ),
              SM = !!(ks && !(WP[wi] && WP[wi].gr) && smoked(ks, b.g.position));
            const BL = byP ? flashT > 0.3 : !!(by && by.blind > 0);
            recordKill(
              kn === "Você" ? myName || "Você" : kn,
              b.name,
              kt,
              b.team,
              byP ? myPeerId() : by && by.peer,
              b.peer || b.name,
            );
            kf(
              kn,
              wi,
              b.name,
              hs,
              AS,
              SM,
              BL,
              Object.assign({ [kn]: kt, [b.name]: b.team }, teamMapFor(AS)),
              ns || !!(by && by.ns),
            );
            if (ggOn && soloDM) {
              if (byP) ggAdv();
              else if (by && by.g) {
                by.gl = (by.gl || 0) + 1;
                if (by.gl >= GGL.length) ggWin(by.name);
                else by.w = GGL[by.gl];
              }
            }
            if (hostNet && room)
              room.emit("kill", {
                a: kn === "Você" ? myName : kn,
                w: wi,
                v: b.name,
                h: hs ? 1 : 0,
                as: AS.map((x) => (x === "Você" ? myName : x)),
                sm: SM ? 1 : 0,
                bl: BL ? 1 : 0,
                ns: ns || !!(by && by.ns) ? 1 : 0,
                tm: kt,
                vt: b.team,
                ats: AS.map((x) => teamOf(x)),
                rn: rnd,
              });
          }
          if (b.name === carrier && !planted)
            dropBomb(b.g.position.x, b.g.position.z);
          spawnDeathBubbles(b);
          if (mode === "train" && b.dummy) {
            b.dead = true;
            b.respawnAt = t + 1.25;
            S.remove(b.g);
          } else {
            S.remove(b.g);
            const botIndex = bots.indexOf(b);
            if (botIndex >= 0) bots.splice(botIndex, 1);
          }
          if (soloDM)
            rq.push({
              t: t + 3.5,
              team: b.team,
              name: b.name,
              w: b.w,
              gl: b.gl,
            });
          if (byP)
            money = Math.max(
              0,
              Math.min(16000, money + (b.team === myTeam ? -300 : 300)),
            );
        }
      }
      function smoked(a, b) {
        for (const s of smokes) {
          if (!s.g) continue;
          const dx = b.x - a.x,
            dz = b.z - a.z,
            L = dx * dx + dz * dz || 1;
          let u = ((s.x - a.x) * dx + (s.z - a.z) * dz) / L;
          u = Math.max(0, Math.min(1, u));
          if (Math.hypot(a.x + dx * u - s.x, a.z + dz * u - s.z) < (s.r || 0))
            return true;
        }
        return false;
      }
      function shoot() {
        const w = WP[wk];
        if (reloading || t < nextShot || !alive || ph !== "live") return;
        if (ammo <= 0) {
          playSfx("gun-empty", 0.25);
          reload();
          return;
        }
        nextShot = t + w.r;
        if (t - lastShot > 0.35) si = 0;
        lastShot = t;
        const go = () => fire(w);
        if (w.dl) setTimeout(go, w.dl * 1e3);
        else {
          go();
          if (w.b) for (let i = 1; i < w.b; i++) setTimeout(go, i * 70);
        }
      }
      function fire(w) {
        if (ammo <= 0 || !alive || ph !== "live" || wk !== w.id) return;
        if (w.gr) return;
        if (w.kn) return stab(w);
        ammo--;
        kick = 0.07 * w.k + 0.02;
        pitch += (0.0035 + Math.min(si, 10) * 0.0004) * w.k;
        yaw += Math.sin(si * 0.7) * 0.003 * Math.min(1, si / 6) * w.k;
        si++;
        wfx(w);
        let sp = Math.max(
          0.003,
          0.006 +
            Math.max(0, Math.hypot(pv.x, pv.z) - 1.2) * 0.012 +
            (pos.y > eye + 0.05 ? 0.08 : 0) -
            (crouch ? 0.003 : 0),
        );
        if (w.sc) sp = scoped ? sp * 0.15 : sp + 0.08;
        if (
          w.c === 4 &&
          !scoped &&
          (Math.hypot(pv.x, pv.z) > 1.5 || pos.y > eye + 0.05)
        )
          sp = Math.max(sp, 0.12);
        if (w.p) sp += 0.05;
        const tg = [];
        bots.forEach((b) => {
          if (
            !b.dead &&
            (ggOn || b.team !== myTeam || CFG.ff)
          )
            tg.push(b.body, b.head);
        });
        remT(tg);
        bub.forEach((b) => tg.push(b));
        cam.updateMatrixWorld(true);
        for (let i = 0; i < (w.p || 1); i++) {
          ray.far = 1000;
          ray.setFromCamera(
            {
              x: w.p && i === 0 ? 0 : (Math.random() - 0.5) * sp,
              y: w.p && i === 0 ? 0 : (Math.random() - 0.5) * sp,
            },
            cam,
          );
          const h =
              ray.intersectObjects(
                tg.filter((o) => bub.indexOf(o) < 0).concat(solid),
                false,
              )[0] || null,
            bubbleHits = ray.intersectObjects(bub, false),
            bubbleLimit = h ? h.distance : 100;
          bubbleHits.forEach((q) => {
            if (q.distance < bubbleLimit) popBubble(q.object, q.point);
          });
          const end = h ? h.point : ray.ray.at(100, new THREE.Vector3()),
            mo = gun.localToWorld(new THREE.Vector3(0, 0, -0.5));
          tracer(mo, end, 0xffffff);
          if (mode === "online" || hostNet || mode === "cnet") netShot(mo, end);
          if (h) {
            const bt = h.object.userData.bot;
            impact(h.point, bt ? 0x2a5bd7 : 0xffffff);
            const wall = h.object.userData.barrier;
            if (wall) damageBarrier(wall.id, w.d * FALL(w, h.distance), true);
            if (bt)
              damage(
                bt,
                w.d *
                  (h.object.userData.head ? w.hm || 3.5 : 1) *
                  FALL(w, h.distance),
                true,
                w.id,
                !!h.object.userData.head,
                null,
                w.c === 4 && !scoped,
              );
            const rp = h.object.userData.rp;
            if (rp) {
              if (rem[rp] && rem[rp].tm === myTeam) ffWarn();
              impact(h.point, 0xff4d6d);
              netHit(
                rp,
                w.d *
                  (h.object.userData.head ? w.hm || 3.5 : 1) *
                  FALL(w, h.distance),
                w.id,
                !!h.object.userData.head,
                w.c === 4 && !scoped,
              );
            }
            const rbi = h.object.userData.rb;
            if (rbi !== undefined) {
              impact(h.point, 0xff4d6d);
              const hd = !!h.object.userData.head;
              room &&
                room.emit("bh", {
                  id: rbi,
                  d: Math.round(
                    w.d * (hd ? w.hm || 3.5 : 1) * FALL(w, h.distance),
                  ),
                  w: w.id,
                  n: myName,
                  h: hd ? 1 : 0,
                  ns: w.c === 4 && !scoped ? 1 : 0,
                });
              hitmark(false);
            }
          }
        }
      }
      function reload() {
        const w = WP[wk];
        if (reloading || ammo === w.mag) return;
        reloading = true;
        reloadEnd = t + 1.6;
        scoped = false;
        playSfx("reload", 0.3);
      }
      function botShoot(b) {
        if (b.blind > 0) return;
        const g = b.g.position,
          o = new THREE.Vector3(g.x, 1.8 + g.y, g.z),
          en = bots
            .filter((x) => x !== b && (ggOn || x.team !== b.team))
            .map((e) => ({
              e,
              p: new THREE.Vector3(e.g.position.x, 1.2, e.g.position.z),
            }));
        if ((ggOn || b.team !== myTeam) && alive)
          en.push({ e: null, p: new THREE.Vector3(pos.x, pos.y - 0.2, pos.z) });
        Object.values(rem).forEach((r) => {
          if (r.al && r.tm !== b.team)
            en.push({
              e: null,
              rr: r,
              p: new THREE.Vector3(r.g.position.x, 1.3, r.g.position.z),
            });
        });
        const knifeOnly = isClassicGame() && classicModifier === "knife",
          bw = knifeOnly ? WP.faca : WP[b.w] || WP.ak;
        let best = null,
          bd = knifeOnly ? 2.8 : BRG[b.w] || 48,
          aim = null;
        let blockedWall = null;
        for (const c of en) {
          const d = o.distanceTo(c.p);
          if (d >= bd || smoked(o, c.p)) continue;
          bray.set(o, c.p.clone().sub(o).normalize());
          bray.far = d;
          const hit = bray.intersectObjects(solid, false)[0];
          if (hit) {
            if (hit.object.userData.barrier)
              blockedWall = hit.object.userData.barrier;
            continue;
          }
          const da = Math.atan2(c.p.x - o.x, c.p.z - o.z) - b.g.rotation.y;
          if (
            Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) > 1.4 &&
            !(b.fa > 0)
          ) {
            if (ggOn && (!aim || d < aim.d)) aim = { p: c.p, d };
            continue;
          }
          best = c;
          bd = d;
        }
        if (!best) {
          b.tgt = null;
          if (aim) {
            b.g.rotation.y = Math.atan2(aim.p.x - o.x, aim.p.z - o.z);
            b.fa = 0.8;
          }
          if (blockedWall)
            damageBarrier(blockedWall.id, Math.max(10, bw.d * 0.7), true);
          return;
        }
        b.g.rotation.y = Math.atan2(best.p.x - o.x, best.p.z - o.z);
        b.fa = 0.8;
        b.last = { x: best.p.x, z: best.p.z };
        b.lastT = t;
        if (b.team === "CT") {
          let k = 0,
            m = 1e9;
          SITES.forEach((q, i) => {
            const d = Math.hypot(q.x - best.p.x, q.z - best.p.z);
            if (d < m) {
              m = d;
              k = i;
            }
          });
          alertS = k;
          alertT = t;
        }
        const id = best.e ? best.e.name : best.rr ? best.rr.n : "P";
        if (b.tgt !== id) {
          b.tgt = id;
          b.cd = 0.25 + Math.random() * 0.3;
          return;
        }
        if (
          !ggOn &&
          (!isClassicGame() || classicModifier !== "knife") &&
          t >= b.gt &&
          bd > 6
        ) {
          const gn = b.gn;
          let th = null;
          if (gn.flash && bd < 26) th = "flash";
          else if (gn.he && bd > 9 && bd < 26 && Math.random() < 0.5) th = "he";
          else if (gn.inc && bd > 9 && bd < 24 && Math.random() < 0.4)
            th = "inc";
          if (th) {
            botThrow(b, th, best.p.x, best.p.z);
            b.gt = t + 5;
            b.cd = 0.8;
            return;
          }
        }
        const hit =
            Math.random() <
            (knifeOnly
              ? 0.75
              : Math.max(0.1, 0.45 * (1 - bd / ((BRG[b.w] || 48) * 1.1)))) *
              b.skill *
              (best.e ? 1 : (moving ? 0.7 : 1) * (crouch ? 0.8 : 1)),
          end = hit
            ? best.p
            : best.p
                .clone()
                .add(
                  new THREE.Vector3(
                    (Math.random() - 0.5) * 3,
                    (Math.random() - 0.5) * 2,
                    (Math.random() - 0.5) * 3,
                  ),
                );
        if (knifeOnly) playSfx("knife", 0.4, false, g);
        else {
          tracer(o, end, b.team === "T" ? 0xffd23f : 0xff4d9d);
          wfx(bw, 0.5, g);
        }
        if (hit) {
          const d = Math.max(
            5,
            knifeOnly
              ? bw.d * 1.6
              : bw.d *
                  (bw.p ? bw.p * 0.5 : 1) *
                  0.62 *
                  FALL(bw, bd) *
                  (0.85 + Math.random() * 0.3),
          );
          best.rr
            ? room &&
              room.emit("hit", {
                to: best.rr.peer,
                d: Math.round(d),
                w: b.w,
                n: b.name,
                tm: b.team,
                h: 0,
              })
            : best.e
              ? damage(best.e, d, false, 0, 0, b)
              : hurt(d, b);
        }
      }
      function doPlant(x, z) {
        planted = true;
        carrier = null;
        bdrop = null;
        if (dropMesh) {
          S.remove(dropMesh);
          dropMesh = null;
        }
        bombT = 40;
        plantP = 0;
        beep = 0;
        bombPos.set(x, 0, z);
        bombMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.6, 0.3, 0.4),
          M(0xff3355, { emissive: 0x660011 }),
        );
        bombMesh.position.set(x, 0.15, z);
        S.add(bombMesh);
        banner("BOMBA PLANTADA!", 1800);
      }
      function startRound() {
        grenadesBoughtThisRound = 0;
        expireSprays();
        clearBarriers();
        clearIceFields();
        PB = [];
        pdm = {};
        roundElims = Object.create(null);
        lastRoundMessage = "";
        bubbleReward = 0;
        const training = mode === "train";
        ph = training ? "live" : "freeze";
        pt = training ? 0 : 10;
        rt = training ? Infinity : 115;
        planted = false;
        if (bombMesh) {
          S.remove(bombMesh);
          bombMesh = null;
        }
        plantP = 0;
        defP = 0;
        hp =
          mode === "surv" && rnd > 1
            ? alive
              ? Math.min(100, hp + 30)
              : 50
            : 100;
        alive = true;
        gun.visible = true;
        ammo = WP[wk].mag;
        reloading = false;
        AM = {};
        bmo = false;
        setGun();
        cat = 1;
        tSi = Math.floor(Math.random() * 2);
        {
          const sp0 = myTeam === "T" ? MI.T : MI.C;
          pos.set(sp0[0], 1.7, sp0[1]);
        }
        pv.set(0, 0, 0);
        vy = 0;
        yaw = myTeam === "T" ? 0 : Math.PI;
        pitch = 0;
        bots.forEach((b) => S.remove(b.g));
        bots.length = 0;
        smokes.forEach((s) => s.g && S.remove(s.g));
        smokes.length = 0;
        nades.forEach((n) => S.remove(n.m));
        nades.length = 0;
        clearDrops();
        fires.forEach((f) => S.remove(f.g));
        fires.length = 0;
        if (dropMesh) {
          S.remove(dropMesh);
          dropMesh = null;
        }
        bdrop = null;
        if (training) {
          money = 16000;
          spawnTraining();
        } else spawn();
        if (spectator) {
          alive = false;
          gun.visible = false;
        }
        if (!training) botBuy();
        banner(
          training
            ? "TREINAMENTO · [B] ESCOLHA UMA ARMA"
            : (mode === "surv" ? "ONDA " : "RODADA ") + rnd + " — COMPRE! [B]",
          2000,
        );
      }
      function newGame() {
        if (mode !== "classic" || spectator) myTeam = "T";
        hostSideSwapped = false;
        BM = {};
        kit = false;
        ST = {};
        wk = startPistol();
        inv = { p: null, s: wk };
        applyClassicModifierLoadout();
        grenadesBoughtThisRound = 0;
        rnd = 1;
        tW = cW = 0;
        money = 800;
        loss = 0;
        arm = 0;
        GN = {
          fumaca: 0,
          he: 0,
          flash: 0,
          inc: 0,
          barreira: 0,
          gelo: 0,
        };
        diedLast = false;
        startRound();
      }
      function endRound(w, m, bonus = 3250) {
        const ace =
          mode === "classic" &&
          Object.values(roundElims).find(
            (q) => q.team === w && q.victims.size >= 5,
          );
        lastRoundMessage = ace ? "ACE - " + ace.name : m;
        ph = "end";
        pt = 4;
        banner(lastRoundMessage, 3500);
        clearDrops();
        settleBubbleReward(alive);
        if (w === "T") tW++;
        else cW++;
        if (w === myTeam) {
          money += bonus;
          loss = 0;
        } else {
          money += 1400 + Math.min(loss, 4) * 500;
          loss++;
        }
        ROS.forEach((r) => {
          if (r.tm)
            BM[r.name] = Math.min(
              16000,
              (BM[r.name] ?? 800) + (w === r.tm ? bonus : 1400),
            );
        });
        money = Math.min(16000, money);
        rnd++;
        if (mode === "surv" && w === "CT") {
          state = "over";
          document.exitPointerLock && document.exitPointerLock();
          saveBest(rnd - 1);
          const reward = grantMatchRewards(false);
          showOv(
            "FIM DE JOGO",
            "Você sobreviveu até a onda " +
              (rnd - 1) +
              (reward ? " · " + reward : ""),
            OVB(),
          );
          return;
        }
        if (mode !== "surv" && (tW >= 13 || cW >= 13)) {
          state = "over";
          document.exitPointerLock && document.exitPointerLock();
          const won = myTeam === "T" ? tW >= 13 : cW >= 13,
            reward = grantMatchRewards(won);
          showOv(
            won ? "VITÓRIA!" : "DERROTA",
            "Placar final: T " +
              tW +
              " x " +
              cW +
              " CT" +
              (reward ? " · " + reward : ""),
            OVB(),
          );
        }
      }
      function update(dt) {
        if (soloDM && mode === "online" && !alive && t > dieT) respawn();
        if (mode === "train" && !alive && t > dieT) respawn();
        if (mode === "online" || hostNet || mode === "cnet") onlineTick();
        if (
          mode === "online" &&
          !ggOn &&
          !ctfOn &&
          dmEndT > 0 &&
          state === "play" &&
          t >= dmEndT
        ) {
          state = "over";
          document.exitPointerLock && document.exitPointerLock();
          const st = ST["Você"] || ST[myName] || { k: 0 };
          showOv(
            "TEMPO ESGOTADO",
            "Mata-Mata · " + (st.k || 0) + " abates em 10 minutos.",
            OVB(),
          );
        }
        ctfTick();
        if (mode === "cnet") applyHost(dt);
        if (hostNet && mode === "classic" && waitingSides) {
          if (classicSidesReady()) {
            waitingSides = false;
            room.presence({ tmReady: 1 });
            startRound();
            banner("5×5 · TIMES COMPLETOS", 2200);
          } else return;
        }
        if (mode === "cnet" && waitingSides) return;
        if (mode === "cnet" || waitingSides) {
        } else if (ph === "freeze") {
          pt -= dt;
          if (pt <= 0) {
            ph = "live";
            banner("VALENDO!", 900);
          }
        } else if (ph === "live") {
          if (mode !== "train") rt -= dt;
        } else {
          pt -= dt;
          if (pt <= 0 && state === "play") {
            if (diedLast) {
              kit = false;
              inv.p = null;
              inv.s = "rolha";
              wk = "rolha";
              applyClassicModifierLoadout();
              arm = 0;
              GN = {
                fumaca: 0,
                he: 0,
                flash: 0,
                inc: 0,
                barreira: 0,
                gelo: 0,
              };
              diedLast = false;
            }
            if (rnd === 13 && mode === "classic") swapSides();
            startRound();
          }
        }
        if (
          ph !== "freeze" &&
          mode !== "online" &&
          mode !== "train" &&
          bmo
        ) {
          bmo = false;
          relock();
        }
        const can = ph === "live" && alive && !pauseUI,
          w = WP[wk];
        scoped = !!(rmb && w.sc && alive && !reloading);
        const gm =
          w.gr && (lmb || rmb) && alive ? (lmb && rmb ? 1 : lmb ? 0 : 2) : -1;
        showArc(gm);
        crouch = !!keys[BIND.crouch] && alive;
        eye += ((crouch ? 1.2 : 1.7) - eye) * Math.min(1, dt * 14);
        const f = can
            ? (keys[BIND.fwd] ? 1 : 0) - (keys[BIND.back] ? 1 : 0)
            : 0,
          s = can ? (keys[BIND.right] ? 1 : 0) - (keys[BIND.left] ? 1 : 0) : 0,
          l = Math.hypot(f, s) || 1;
        const inSite = SITES.find(
            (q) => Math.hypot(pos.x - q.x, pos.z - q.z) < 4,
          ),
          planting =
            can &&
            mode !== "surv" &&
            !planted &&
            hasBomb() &&
            inSite &&
            keys[BIND.use];
        const spd =
            (keys[BIND.walk] ? 3.2 : 6.5) *
            (crouch ? 0.45 : 1) *
            (w.pm || PMC[w.c]) *
            (scoped ? 0.6 : 1) *
            iceSlow(pos.x, pos.z),
          vx = planting
            ? 0
            : ((-Math.sin(yaw) * f + Math.cos(yaw) * s) / l) * spd,
          vz = planting
            ? 0
            : ((-Math.cos(yaw) * f - Math.sin(yaw) * s) / l) * spd;
        const dot = pv.x * vx + pv.z * vz,
          kk = Math.min(
            1,
            dt *
              ((f || s) && !planting ? (dot < 0 ? 45 : 10) : planting ? 30 : 4),
          );
        pv.x += (vx - pv.x) * kk;
        pv.z += (vz - pv.z) * kk;
        moving = Math.hypot(pv.x, pv.z) > 1.2;
        if (shT && (t > shT || f || s)) shT = 0;
        $("shd").style.display = shT && t < shT ? "block" : "none";
        {
          const loud =
            can && moving && !keys[BIND.walk] && !crouch && pos.y <= eye + 0.05;
          stepT -= dt;
          if (loud && stepT <= 0) {
            stepT = 0.36;
            stepN++;
            const onIce = inIceField(pos.x, pos.z);
            playSfx(
              onIce ? "ice-footstep" : "footstep",
              onIce ? 0.13 : 0.1,
              true,
              null,
              onIce ? 1 : 0.9 + Math.random() * 0.2,
            );
            if (mode !== "online")
              bots.forEach((b) => {
                if (
                  b.team !== myTeam &&
                  b.fa <= 0 &&
                  Math.hypot(b.g.position.x - pos.x, b.g.position.z - pos.z) <
                    24
                ) {
                  b.last = { x: pos.x, z: pos.z };
                  b.lastT = t;
                }
              });
          }
        }
        pos.x += pv.x * dt;
        pos.z += pv.z * dt;
        push(pos, 0.5);
        if (can && MI.tp.length && t > tpCool)
          for (const a of MI.tp) {
            const d1 = Math.hypot(pos.x - a[0], pos.z - a[1]),
              d2 = Math.hypot(pos.x - a[2], pos.z - a[3]);
            if (d1 < 2.2) {
              pos.x = a[2] + (a[2] > 0 ? -3 : 3);
              pos.z = a[3];
              tpCool = t + 2.5;
              playSfx("teleport", 0.1);
              banner("Teleporte", 600);
              break;
            }
            if (d2 < 2.2) {
              pos.x = a[0] + (a[0] > 0 ? -3 : 3);
              pos.z = a[1];
              tpCool = t + 2.5;
              playSfx("teleport", 0.1);
              banner("Teleporte", 600);
              break;
            }
          }
        const air = pos.y > eye + 0.05;
        if (can && keys[BIND.jump] && !air) vy = 7.5;
        if (!alive && svw === 2) {
          const sp = (keys[BIND.walk] ? 30 : 14) * dt,
            f2 = (keys[BIND.fwd] ? 1 : 0) - (keys[BIND.back] ? 1 : 0),
            s2 = (keys[BIND.right] ? 1 : 0) - (keys[BIND.left] ? 1 : 0),
            up = (keys[BIND.jump] ? 1 : 0) - (keys[BIND.crouch] ? 1 : 0);
          pos.x += (-Math.sin(yaw) * f2 + Math.cos(yaw) * s2) * sp;
          pos.z += (-Math.cos(yaw) * f2 - Math.sin(yaw) * s2) * sp;
          pos.y = Math.max(1, pos.y + up * sp);
        } else if (air || vy > 0) {
          vy -= 22 * dt;
          pos.y += vy * dt;
          if (pos.y <= eye) {
            pos.y = eye;
            vy = 0;
          }
        } else pos.y = eye;
        cam.position.copy(pos);
        pitch = Math.max(-1.5, Math.min(1.5, pitch));
        let cy = yaw,
          cp = pitch;
        const stg = specList();
        if (stg.length && !alive) {
          specI = ((specI % stg.length) + stg.length) % stg.length;
          const o = stg[specI];
          if (svw === 2) {
            cam.position.copy(pos);
            cy = yaw;
            cp = pitch;
          } else {
            const ry = o.ry;
            let tx, ty, tz;
            if (svw === 0) {
              tx = o.x;
              ty = 1.7;
              tz = o.z;
            } else {
              tx = o.x - Math.sin(ry) * 4.6;
              ty = 3.4;
              tz = o.z - Math.cos(ry) * 4.6;
            }
            if (!scp.lengthSq()) scp.set(tx, ty, tz);
            const k = Math.min(1, dt * (svw === 0 ? 12 : 7));
            scp.x += (tx - scp.x) * k;
            scp.y += (ty - scp.y) * k;
            scp.z += (tz - scp.z) * k;
            let d = ry + Math.PI - scy;
            d = Math.atan2(Math.sin(d), Math.cos(d));
            scy += d * k;
            cam.position.copy(scp);
            cy = scy;
            cp = svw === 0 ? 0 : -0.22;
          }
          $("spec").textContent =
            "ASSISTINDO · " +
            DN(o.n) +
            (o.hp ? " · " + o.hp + " HP" : "") +
            " · [V] visão: " +
            ["1ª pessoa", "3ª pessoa", "livre"][svw] +
            " · clique troca";
          $("spec").style.display = "block";
          specHp = o.hp;
        } else {
          $("spec").style.display = "none";
          specHp = null;
        }
        cam.rotation.set(cp, cy, 0);
        cam.fov +=
          ((scoped ? (w.c === 4 ? 22 : 45) : CFG.fov) - cam.fov) *
          Math.min(1, dt * 14);
        cam.updateProjectionMatrix();
        gun.visible = alive && !scoped && !w.kn;
        knifeG.visible = alive && !!w.kn;
        $("scope").style.display = scoped && w.c === 4 ? "block" : "none";
        $("rt").style.display = scoped && w.c !== 4 ? "block" : "none";
        $("cross").style.display = scoped ? "none" : "block";
        {
          const pd = pickNear();
          $("sm").dataset.pd = pd ? "1" : "";
          if (pd && can && keys[BIND.use] && t > pkCool) {
            pkCool = t + 0.4;
            pickUp(pd);
          }
          if (can)
            for (const d of drops) {
              if (Math.hypot(d.x - pos.x, d.z - pos.z) < 1.3 && canAuto(d)) {
                pickUp(d);
                break;
              }
            }
          for (const d of drops) {
            d.g.rotation.y += dt * 1.5;
            if (d.mv) {
              d.vy -= 22 * dt;
              d.y += d.vy * dt;
              d.x += d.vx * dt;
              d.z += d.vz * dt;
              if (d.y <= 0) {
                d.y = 0;
                d.vy = -d.vy * 0.35;
                d.vx *= 0.7;
                d.vz *= 0.7;
                if (Math.abs(d.vy) < 1.5) d.vy = 0;
                if (Math.hypot(d.vx, d.vz) < 0.5 && d.vy === 0) d.mv = false;
              }
              const pp = { x: d.x, z: d.z };
              push(pp, 0.5);
              d.x = pp.x;
              d.z = pp.z;
              d.g.position.set(d.x, d.y, d.z);
            }
            d.b.position.y = 0.25 + Math.sin(t * 3 + d.x) * 0.06;
          }
          if (t > spT) {
            spT = t + 0.25;
            spotTick();
          }
        }
        if (lmb) shoot();
        if (keys[BIND.reload]) reload();
        if (reloading && t >= reloadEnd) {
          reloading = false;
          ammo = w.mag;
        }
        kick *= 1 - Math.min(1, dt * 18);
        bob += dt * (moving ? 10 : 2);
        gun.position.set(
          0.26,
          -0.24 + Math.sin(bob) * (moving ? 0.012 : 0.003),
          -0.55 + kick,
        );
        gun.rotation.x = kick * 2;
        gun.position.x += Math.cos(bob) * (moving ? 0.018 : 0);
        gun.rotation.z = -Math.sin(bob) * (moving ? 0.025 : 0);
        knifeG.position.set(
          0.26,
          -0.28 + Math.sin(bob) * (moving ? 0.012 : 0.003),
          -0.5 - ((bananaG.visible || batG.visible) ? kick * 0.9 : 0),
        );
        knifeG.rotation.set(-1.25 + kick * 3, 0, -0.25 - kick * 4);
        knifeG.position.x += Math.cos(bob) * (moving ? 0.018 : 0);
        if (reloading) {
          const reloadProgress =
            1 - Math.max(0, Math.min(1, (reloadEnd - t) / 1.6));
          const reloadEase = Math.sin(reloadProgress * Math.PI);
          gun.position.y -= 0.18 * reloadEase;
          gun.position.z += 0.18 * reloadEase;
          gun.rotation.x -= 0.9 * reloadEase;
          gun.rotation.z -=
            Math.sin(reloadProgress * Math.PI * 2) * 0.65 * reloadEase;
          knifeG.position.y -= 0.14 * reloadEase;
          knifeG.position.z += 0.16 * reloadEase;
          knifeG.rotation.x -= 0.7 * reloadEase;
        }
        {
          ray.far = 1.3;
          ray.setFromCamera({ x: 0, y: 0 }, cam);
          const wh = ray.intersectObjects(solid, false)[0],
            tk = wh ? Math.max(0, 1 - wh.distance / 1.3) : 0;
          tuck += (tk - tuck) * Math.min(1, dt * 14);
          gun.position.z += tuck * 0.28;
          gun.position.y -= tuck * 0.12;
          gun.rotation.x += tuck * 0.55;
          knifeG.position.z += tuck * 0.2;
          knifeG.rotation.x += tuck * 0.4;
        }
        inspectApply();
        if (planting) {
          plantP += dt / 3.2;
          if (plantP >= 1) doPlant(pos.x, pos.z);
        } else plantP = 0;
        if (
          hostNet &&
          mode === "classic" &&
          ph === "live" &&
          !planted &&
          room
        ) {
          room.peers().forEach((peer) => {
            if (peer.sameTab || planted) return;
            const q = peer.presence,
              r = rem[peer.peer],
              site =
                q.tm === "T" &&
                q.m &&
                q.al &&
                !q.spec &&
                q.use &&
                carrier === "p:" + peer.peer
                  ? SITES.find(
                      (s) => Math.hypot(q.x - s.x, q.z - s.z) < 4,
                    )
                  : null;
            if (
              !site ||
              !r ||
              typeof q.x !== "number" ||
              typeof q.z !== "number"
            ) {
              if (r) r.plantP = 0;
              return;
            }
            r.plantP = (r.plantP || 0) + dt / 3.2;
            if (r.plantP >= 1 && !planted) {
              r.plantP = 0;
              doPlant(site.x, site.z);
            }
          });
        }
        if (ph === "live" && planted) {
          bombT -= dt;
          beep -= dt;
          if (beep <= 0) {
            beep = bombT < 10 ? 0.4 : 1;
            playSfx("bomb-tick", 0.07, false, bombPos);
          }
        }
        procRq();
        let near = false,
          nearKit = false;
        const tS = SITES[tSi];
        bdN = null;
        if (bdrop && !planted && ph === "live") {
          let m = 1e9;
          bots.forEach((x) => {
            if (x.team === "T") {
              const d = Math.hypot(
                x.g.position.x - bdrop.x,
                x.g.position.z - bdrop.z,
              );
              if (d < m) {
                m = d;
                bdN = x.name;
              }
            }
          });
          if (alive && Math.hypot(pos.x - bdrop.x, pos.z - bdrop.z) < 2.5)
            pickup("Você");
          bots.forEach((x) => {
            if (
              bdrop &&
              x.team === "T" &&
              Math.hypot(x.g.position.x - bdrop.x, x.g.position.z - bdrop.z) < 2
            )
              pickup(x.name);
          });
          Object.values(rem).forEach((r) => {
            if (
              bdrop &&
              r.al &&
              r.tm === "T" &&
              Math.hypot(r.g.position.x - bdrop.x, r.g.position.z - bdrop.z) < 2
            )
              pickup("p:" + r.peer);
          });
        }
        if (ph === "live")
          for (const b of bots) {
            if (b.dummy) {
              if (b.dead && t >= b.respawnAt) {
                b.dead = false;
                b.hp = 100;
                b.g.position.set(b.spawnX, 0, b.spawnZ);
                S.add(b.g);
              }
              continue;
            }
            const g = b.g,
              C = b.team === "CT",
              previousX = g.position.x,
              previousZ = g.position.z;
            b.t -= dt;
            const threat =
              mode === "classic" && b.t <= 0 ? botVisibleEnemy(b) : null;
            if (threat) {
              b.t = 0.75;
              b.tx = threat.x;
              b.tz = threat.z;
            } else if (soloDM) {
              if (b.t <= 0) {
                b.t = ggOn ? 0.6 : 1 + Math.random() * 1.5;
                const ne = nearEnemy(b);
                b.tx = ne.x;
                b.tz = ne.z;
              }
            } else if (C) {
              if (mode === "surv") {
                const nh = nearH(g.position);
                b.tx = nh.x;
                b.tz = nh.z;
              } else if (planted) {
                b.tx = bombPos.x;
                b.tz = bombPos.z;
              } else if (b.t <= 0) {
                b.t = 2 + Math.random() * 2;
                const q =
                  SITES[
                    t - alertT < 12 && b.rot && alertS >= 0 ? alertS : b.site
                  ];
                if (Math.random() < 0.75) {
                  b.tx = q.x + (Math.random() - 0.5) * 12;
                  b.tz = q.z + (Math.random() - 0.5) * 12;
                } else {
                  b.tx = (Math.random() - 0.5) * 30;
                  b.tz = (Math.random() - 0.5) * 30;
                }
              }
            } else if (b.t <= 0) {
              b.t = 3 + Math.random() * 3;
              const q = planted ? bombPos : tS,
                o = b.name === carrier && !planted ? 0 : 12;
              b.tx = q.x + (Math.random() - 0.5) * o;
              b.tz = q.z + (Math.random() - 0.5) * o;
            }
            if (!threat && !planted) {
              if (
                b.last &&
                t - b.lastT < 4 &&
                b.name !== carrier &&
                b.name !== bdN
              ) {
                b.tx = b.last.x;
                b.tz = b.last.z;
              }
              if (b.name === bdN && bdrop) {
                b.tx = bdrop.x;
                b.tz = bdrop.z;
              }
            }
            const sp2 = stepTo(g.position, b.tx, b.tz),
              slow = iceSlow(g.position.x, g.position.z),
              ex = sp2[0] - g.position.x,
              ez = sp2[1] - g.position.z,
              ed = Math.hypot(b.tx - g.position.x, b.tz - g.position.z),
              ed2 = Math.hypot(ex, ez) || 1;
            if (b.fa > 0 && !(planted && C && ed < 3)) {
              b.st -= dt;
              if (b.st <= 0) {
                b.st = 0.6 + Math.random() * 0.9;
                b.strafe = Math.random() < 0.5 ? 1 : -1;
              }
              const ry = g.rotation.y;
              g.position.x += Math.cos(ry) * 2.2 * b.strafe * slow * dt;
              g.position.z -= Math.sin(ry) * 2.2 * b.strafe * slow * dt;
            } else if (ed > (mode === "surv" ? 8 : planted && C ? 1.8 : 0.6)) {
              g.position.x += (ex / ed2) * 3.6 * slow * dt;
              g.position.z += (ez / ed2) * 3.6 * slow * dt;
              g.rotation.y = Math.atan2(ex, ez);
            } else if (
              planted &&
              C &&
              !fires.some(
                (f) => Math.hypot(f.x - bombPos.x, f.z - bombPos.z) < 5.5,
              )
            ) {
              near = true;
              if (b.kit) nearKit = true;
            }
            if (b.fa > 0) b.fa -= dt;
            if (
              b.name === carrier &&
              !planted &&
              ed < 1.5 &&
              b.fa <= 0 &&
              rt < 105 &&
              (rt < 40 ||
                !bots.some(
                  (x) =>
                    x.team === "CT" &&
                    Math.hypot(x.g.position.x - g.x, x.g.position.z - g.z) < 16,
                ))
            ) {
              b.pp += dt / 3.2;
              if (b.pp >= 1) doPlant(tS.x, tS.z);
            } else b.pp = 0;
            push(g.position, 0.8);
            const walking =
              Math.hypot(g.position.x - previousX, g.position.z - previousZ) >
              0.001;
            animateFeet(
              b.feet,
              walking,
              t * 9 + b.ph,
            );
            animateThirdPersonWeapon(b.weapon, walking, t * 9 + b.ph);
            setThirdPersonWeapon(b.weapon, b.w);
            playIceFootstep(b, g.position, walking, dt);
            g.position.y = Math.sin(t * 2 + b.ph) * 0.12;
            if (b.fl > 0) {
              b.fl -= dt;
              b.body.material.emissive.setHex(0xffffff);
            } else b.body.material.emissive.setHex(0);
            if (b.blind > 0) b.blind -= dt;
            botNades(b);
            b.cd -= dt;
            if (b.cd <= 0) {
              const bw2 = WP[b.w] || WP.ak;
              b.cd = Math.max(0.28, bw2.r * 1.6) + Math.random() * 0.35;
              botShoot(b);
                       }
          }
        const pnear =
          planted &&
          myTeam === "CT" &&
          alive &&
          Math.hypot(pos.x - bombPos.x, pos.z - bombPos.z) < 2.6 &&
          keys[BIND.use] &&
          !fires.some(
            (f) => Math.hypot(f.x - bombPos.x, f.z - bombPos.z) < 5.5,
          );
        let remoteNear = false,
          remoteNearKit = false;
        if (hostNet && mode === "classic" && planted && room) {
          const clear = !fires.some(
            (f) => Math.hypot(f.x - bombPos.x, f.z - bombPos.z) < 5.5,
          );
          if (clear)
            room.peers().forEach((peer) => {
              const q = peer.presence;
              if (
                !peer.sameTab &&
                q.m &&
                q.al &&
                !q.spec &&
                q.tm === "CT" &&
                q.use &&
                typeof q.x === "number" &&
                typeof q.z === "number" &&
                Math.hypot(q.x - bombPos.x, q.z - bombPos.z) < 2.6
              ) {
                remoteNear = true;
                if (q.kit) remoteNearKit = true;
              }
            });
        }
        if (planted && (near || pnear || remoteNear))
          defP += dt / ((pnear && kit) || nearKit || remoteNearKit ? 5 : 10);
        else defP = 0;
        for (const q of smokes) {
          if (q.d > 0) {
            q.d -= dt;
            if (q.d <= 0) mkSmoke(q);
            continue;
          }
          if (!q.g) continue;
          q.age += dt;
          q.l -= dt;
          if (q.hide > 0) q.hide -= dt;
          q.hv +=
            ((q.hide > 0 ? 0.06 : 1) - q.hv) *
            Math.min(1, dt * (q.hide > 0 ? 10 : 1.3));
          const e = 1 - Math.exp(-q.age * 3.2),
            fd = Math.min(1, Math.max(0, q.l) / 3);
          q.r = q.hide > 0 ? 0 : SMOKE_RADIUS * e * (q.l > 0 ? 1 : 0);
          for (const sp of q.p) {
            const u = sp.userData;
            u.a += dt * 0.15;
            sp.position.set(
              Math.cos(u.a) * u.r * e,
              u.h * (0.5 + 0.5 * e) + Math.sin(t * 0.8 + u.ph) * 0.15,
              Math.sin(u.a) * u.r * e,
            );
            sp.scale.setScalar(u.sc * (0.4 + 0.6 * e));
            sp.material.opacity = Math.min(1, q.age * 1.6) * fd * q.hv * 0.93;
          }
          if (q.l <= 0) {
            S.remove(q.g);
            q.g = null;
            q.x = 1e4;
          }
        }
        for (let i = nades.length - 1; i >= 0; i--) {
          const n = nades[i];
          n.age += dt;
          for (let k = 0; k < 3; k++) stepNade(n, dt / 3);
          n.m.position.copy(n.p);
          const id = n.id,
            go =
              id === "he"
                ? n.age >= 1.6
                : id === "flash"
                  ? n.age >= 1.5
                  : id === "fumaca"
                    ? (n.rest && n.age > 0.5) || n.age > 2.6
                    : (n.hitg && n.age > 0.12) || n.age > 2.5;
          if (go) {
            S.remove(n.m);
            nades.splice(i, 1);
            boom(id, n.p, n.team, n.by, n.wallId, n.v);
          }
        }
        for (const field of iceFields.slice()) {
          field.l -= dt;
          field.g.rotation.y += dt * 0.08;
          const fade = Math.min(1, Math.max(0, field.l / 1.2));
          field.floor.material.opacity = 0.22 * fade;
          field.ring.material.opacity = 0.8 * fade;
          if (field.l <= 0) removeIceField(field);
        }
        for (let i = barriers.length - 1; i >= 0; i--)
          if (barriers[i].expires <= t) removeBarrier(barriers[i].id, true);
        for (let i = fires.length - 1; i >= 0; i--) {
          const f = fires[i];
          f.l -= dt;
          f.tk -= dt;
          drops.slice().forEach((d) => {
            if (Math.hypot(d.x - f.x, d.z - f.z) < 5.5) rmDrop(d.did);
          });
          const k = Math.min(1, f.l / 1.5);
          f.g.children.forEach((c, j) => {
            if (j) {
              c.scale.set(
                1,
                (0.6 + 0.6 * Math.abs(Math.sin(t * 9 + j))) * k,
                1,
              );
              c.position.y = 0.6 * c.scale.y;
            }
          });
          if (f.tk <= 0) {
            f.tk = 0.4;
            bots.slice().forEach((b) => {
              if (
                (b.team !== f.team || CFG.ff) &&
                Math.hypot(b.g.position.x - f.x, b.g.position.z - f.z) < 5.5
              )
                damage(b, 9, !f.by, "inc", false, f.by);
            });
            if (
              alive &&
              Math.hypot(pos.x - f.x, pos.z - f.z) < 5.5 &&
              pos.y < 2.6 &&
              (!f.by || f.team !== myTeam || CFG.ff)
            )
              hurt(6, f.by || { name: "Fogo", w: "inc" });
          }
          if (f.l <= 0) {
            S.remove(f.g);
            fires.splice(i, 1);
          }
        }
        if (flashT > 0) {
          flashT -= dt;
          $("fl").style.opacity = Math.min(1, flashT / (flashMax * 0.45));
        } else $("fl").style.opacity = 0;
        updateBubbles(dt);
        for (let i = fx.length - 1; i >= 0; i--) {
          const e = fx[i];
          e.l -= dt;
          e.o.material.opacity = Math.max(0, e.l / e.m);
          if (!e.line) e.o.scale.setScalar(1 + (1 - e.l / e.m) * 2);
          if (e.l <= 0) {
            S.remove(e.o);
            e.o.geometry.dispose();
            fx.splice(i, 1);
          }
        }
        const cts =
            bots.filter((b) => b.team === "CT").length +
            rc("CT") +
            (myTeam === "CT" && alive ? 1 : 0),
          ts =
            bots.filter((b) => b.team === "T").length +
            rc("T") +
            (myTeam === "T" && alive ? 1 : 0);
        if (ph === "live" && mode !== "train") {
          if (mode === "online" || mode === "cnet") {
          } else if (mode !== "surv" && !planted && rt <= 0)
            endRound("CT", "TEMPO ESGOTADO");
          else if (!cts)
            endRound(
              "T",
              mode === "surv"
                ? "ONDA " + rnd + " LIMPA!"
                : "TODOS OS CTs ELIMINADOS!",
              mode === "surv" ? 1200 : 3250,
            );
          else if (mode === "surv" ? !alive && !rc("T") : !ts && !planted)
            endRound(
              "CT",
              mode === "surv" ? "FIM DE JOGO" : "TIME T ELIMINADO",
            );
          else if (planted && bombT <= 0)
            endRound("T", "A BOMBA EXPLODIU!", 3500);
          else if (planted && defP >= 1) endRound("CT", "BOMBA DESARMADA");
        }
        const tt = ph === "freeze" ? pt : Math.max(0, rt),
          fm = (n) =>
            Math.floor(n / 60) +
            ":" +
            String(Math.floor(n % 60)).padStart(2, "0");
        $("tw").textContent = mode === "online" ? "" : tW;
        $("cw").textContent = mode === "online" ? "" : cW;
        $("tm").textContent =
          mode === "train"
            ? "TREINAMENTO"
            : mode === "online"
            ? ctfOn
              ? "BANDEIRAS " + ctfScore.T + " × " + ctfScore.CT
              : ggOn
                ? "NÍVEL " + (ggLv + 1) + "/" + GGL.length
                : dmEndT > 0
                  ? fm(Math.max(0, dmEndT - t))
                  : soloDM
                    ? "MATA-MATA"
                    : "ONLINE"
            : planted
              ? "💣 " + Math.max(0, bombT).toFixed(1)
              : fm(Math.ceil(tt));
        $("wv").textContent = rnd;
        $("wvlabel").textContent = mode === "train" ? "TREINO" : "RODADA";
        $("en").textContent =
          mode === "online" || mode === "cnet"
            ? soloDM
              ? "Bots: " +
                bots.filter((bot) => bot.team === myTeam).length +
                " aliados · " +
                bots.filter((bot) => bot.team !== myTeam).length +
                " adversários"
              : "Sala " +
                roomCode +
                " · " +
                (Object.keys(rem).length + 1) +
                " jogadores"
            : myTeam === "T"
              ? "T " + ts + " × " + cts + " CT"
              : "CT " + cts + " × " + ts + " T";
        $("ph").textContent = waitingSides
          ? "AGUARDANDO ESCOLHA DE TIME"
          : ph === "freeze"
            ? "FASE DE COMPRA"
            : ph === "end"
              ? "FIM DA RODADA"
              : can && !planted && hasBomb() && inSite
                ? "SEGURE [E] PARA PLANTAR"
                : planted
                  ? "BOMBA PLANTADA"
                  : hasBomb()
                    ? "VOCÊ TEM A C4"
                    : bdrop
                      ? "C4 NO CHÃO"
                      : "EM ANDAMENTO";
        const bh = buyHTML(),
          bu = $("buy");
        bu.style.display =
          (ph === "freeze" || mode === "online" || mode === "train") && bmo
            ? "block"
            : "none";
        if (bu.dataset.h !== bh) {
          bu.innerHTML = bh;
          bu.dataset.h = bh;
        }
        const pv2 = plantP > 0 ? plantP : defP;
        $("pg").style.display = pv2 > 0 ? "block" : "none";
        $("pg").firstChild.style.width = pv2 * 100 + "%";
        const shp = !alive && specHp != null ? specHp : hp;
        $("hpn").textContent = Math.ceil(shp);
        $("hpb").style.width = shp + "%";
        $("ar").textContent = Math.ceil(arm);
        $("mn").textContent = money;
        $("brv").textContent = "+$" + bubbleReward;
        $("amn").textContent = ammo;
        $("wn").textContent = w.n;
        $("rl").style.opacity = reloading ? 1 : 0;
        $("sm").textContent =
          (w.sc
            ? "MIRA: segure o botão dir."
            : w.gr
              ? gm === 1
                ? "ARREMESSO MÉDIO"
                : gm === 0
                  ? "ARREMESSO LONGO"
                  : gm === 2
                    ? "ARREMESSO CURTO"
                    : "segure: esq=longo · esq+dir=médio · dir=curto"
              : "") + (ph === "freeze" && !bmo ? " [B] COMPRAR" : "");
        if ($("sm").dataset.pd) $("sm").textContent += " · [USAR] PEGAR ARMA";
        drawMap();
        renderTop();
        renderWL();
        $("loc").textContent = callout();
      }
