const knifeG = new THREE.Group(),
        knifeBladeG = new THREE.Group(),
        batG = new THREE.Group(),
        batFallback = new THREE.Group(),
        batModelHolder = new THREE.Group(),
        kb = new THREE.Shape();
      batG.add(batFallback, batModelHolder);
      kb.moveTo(0, 0);
      kb.bezierCurveTo(0, 0.14, -0.1, 0.21, -0.2, 0.1);
      kb.bezierCurveTo(-0.12, 0.15, -0.04, 0.1, -0.03, 0);
      kb.lineTo(0, 0);
      {
        const bg = new THREE.ExtrudeGeometry(kb, {
          depth: 0.012,
          bevelEnabled: false,
        });
        bg.translate(0, 0, -0.006);
        const bl = new THREE.Mesh(bg, M(0xeaf4fb, { shininess: 250 })),
          hd = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.023, 0.12, 14),
            M(0x4fd8ff, { transparent: true, opacity: 0.88 }),
          ),
          rg = new THREE.Mesh(
            new THREE.TorusGeometry(0.034, 0.008, 8, 20),
            M(0xdfefff),
          ),
          sp = new THREE.Mesh(
            new THREE.CylinderGeometry(0.024, 0.024, 0.012, 14),
            M(0x1fb4f5),
          );
        hd.position.y = -0.06;
        rg.position.y = -0.155;
        sp.position.y = -0.005;
        knifeBladeG.add(bl, hd, rg, sp);
        const woodTex = cv(256, 512, (g, w, h) => {
          const grad = g.createLinearGradient(0, 0, w, 0);
          grad.addColorStop(0, "#6a351b");
          grad.addColorStop(0.22, "#c18448");
          grad.addColorStop(0.5, "#e0ad6c");
          grad.addColorStop(0.78, "#9a572b");
          grad.addColorStop(1, "#5b2b18");
          g.fillStyle = grad;
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 70; i++) {
            const y = Math.random() * h;
            g.strokeStyle =
              i % 3 ? "rgba(75,35,14,.22)" : "rgba(255,220,160,.24)";
            g.lineWidth = 1 + Math.random() * 2;
            g.beginPath();
            g.moveTo(Math.random() * 25, y);
            g.bezierCurveTo(w * 0.25, y - 12, w * 0.65, y + 14, w, y - 4);
            g.stroke();
          }
        });
        woodTex.encoding = THREE.sRGBEncoding;
        const barrelGeo = new THREE.LatheGeometry(
          [
            // Cabo estreito, transição longa e corpo largo de taco.
            new THREE.Vector2(0.018, -0.38),
            new THREE.Vector2(0.021, -0.33),
            new THREE.Vector2(0.025, -0.2),
            new THREE.Vector2(0.031, -0.02),
            new THREE.Vector2(0.04, 0.16),
            new THREE.Vector2(0.05, 0.29),
            new THREE.Vector2(0.058, 0.36),
            new THREE.Vector2(0.061, 0.405),
            // Ponta arredondada e larga, sem afunilar em formato pontudo.
            new THREE.Vector2(0.06, 0.432),
            new THREE.Vector2(0.054, 0.451),
            new THREE.Vector2(0.04, 0.465),
            new THREE.Vector2(0.02, 0.473),
            new THREE.Vector2(0, 0.475),
          ],
          32,
        );
        const barrel = new THREE.Mesh(
            barrelGeo,
            M(0xffffff, { map: woodTex, shininess: 65, specular: 0x6b4528 }),
          ),
          grip = new THREE.Mesh(
            new THREE.CylinderGeometry(0.019, 0.021, 0.17, 16),
            M(0x352018, { shininess: 18 }),
          ),
          knob = new THREE.Mesh(
            new THREE.SphereGeometry(0.027, 16, 12),
            M(0x241811, { shininess: 35 }),
          ),
          band = new THREE.Mesh(
            new THREE.TorusGeometry(0.024, 0.006, 8, 20),
            M(0xd9bd87, { metalness: 0.35, shininess: 100 }),
          ),
          logoBand = new THREE.Mesh(
            new THREE.TorusGeometry(0.052, 0.004, 8, 24),
            M(0xf0dfbd, { shininess: 110 }),
          );
        barrel.position.set(-0.09, -0.02, 0.01);
        grip.position.set(-0.09, -0.3, 0.01);
        knob.position.set(-0.09, -0.39, 0.01);
        band.position.set(-0.09, -0.2, 0.01);
        logoBand.position.set(-0.09, 0.29, 0.01);
        batFallback.add(barrel, grip, knob, band, logoBand);
        batG.position.x = 0.09;
        batG.rotation.z = -0.1;
        batG.visible = false;
        knifeG.add(knifeBladeG, batG);
      }
      new THREE.GLTFLoader().load(
        "models/guns/knifes/baseball_bat.glb",
        ({ scene }) => {
          const bounds = new THREE.Box3().setFromObject(scene),
            size = bounds.getSize(new THREE.Vector3()),
            center = bounds.getCenter(new THREE.Vector3()),
            longest = Math.max(size.x, size.y, size.z),
            model = new THREE.Group();
          scene.position.sub(center);
          if (size.z >= size.x && size.z >= size.y)
            model.rotation.x = -Math.PI / 2;
          else if (size.x > size.y && size.x >= size.z)
            model.rotation.z = Math.PI / 2;
          model.rotation.x = THREE.MathUtils.degToRad(-12);
          model.scale.setScalar(0.72 / longest);
          scene.traverse((part) => {
            if (part.isMesh) {
              part.castShadow = true;
              part.frustumCulled = false;
            }
          });
          model.add(scene);
          model.position.set(-0.09, 0.02, 0.01);
          batModelHolder.add(model);
          batFallback.visible = false;
          batModelHolder.visible = true;
        },
        undefined,
        (error) =>
          console.error("Falha ao carregar o modelo do taco de beisebol:", error),
      );
      knifeG.scale.setScalar(1.7);
      knifeG.visible = false;
      cam.add(knifeG);
      function botThrow(b, id, tx, tz) {
        if (!b.gn[id]) return;
        b.gn[id]--;
        const g = b.g.position,
          o = new THREE.Vector3(g.x, 1.6, g.z),
          dx = tx - o.x,
          dz = tz - o.z,
          dist = Math.hypot(dx, dz) || 1,
          R = Math.min(50, dist),
          v = Math.sqrt((22 * R) / 0.985) * (1 + (Math.random() - 0.5) * 0.08),
          th = 0.7,
          mm = makeGrenadeMesh(id);
        S.add(mm);
        nades.push({
          m: mm,
          p: o,
          v: new THREE.Vector3(
            (dx / dist) * v * Math.cos(th),
            v * Math.sin(th),
            (dz / dist) * v * Math.cos(th),
          ),
          age: 0,
          id,
          rest: false,
          hitg: false,
          team: b.team,
          by: b,
        });
        if (hostNet && room)
          room.emit("gr", {
            id,
            ox: +o.x.toFixed(2),
            oy: +o.y.toFixed(2),
            oz: +o.z.toFixed(2),
            vx: +((dx / dist) * v * Math.cos(th)).toFixed(2),
            vy: +(v * Math.sin(th)).toFixed(2),
            vz: +((dz / dist) * v * Math.cos(th)).toFixed(2),
            tm: b.team,
            bn: b.name,
          });
        b.g.rotation.y = Math.atan2(dx, dz);
        b.fa = 0.5;
      }
      function botNades(b) {
        if (ggOn || t < b.gt || b.blind > 0) return;
        const C = b.team === "CT",
          g = b.g.position,
          db = Math.hypot(bombPos.x - g.x, bombPos.z - g.z),
          go = (id, x, z) => {
            botThrow(b, id, x, z);
            b.gt = t + 5;
          },
          near = (tm, r) =>
            bots.some(
              (x) =>
                x.team === tm &&
                Math.hypot(
                  x.g.position.x - bombPos.x,
                  x.g.position.z - bombPos.z,
                ) < r,
            );
        if (planted) {
          if (C) {
            if (b.gn.fumaca && db > 12 && db < 26)
              go("fumaca", bombPos.x, bombPos.z);
            else if (b.gn.he && db > 8 && db < 22 && near("T", 9))
              go("he", bombPos.x, bombPos.z);
          } else if (b.gn.inc && db < 24 && near("CT", 14))
            go("inc", bombPos.x, bombPos.z);
        } else if (!C && b.name !== carrier && b.gn.fumaca) {
          const q = SITES[tSi],
            ds = Math.hypot(q.x - g.x, q.z - g.z);
          if (ds > 14 && ds < 30)
            go(
              "fumaca",
              q.x + (Math.random() - 0.5) * 6,
              q.z + (Math.random() - 0.5) * 6,
            );
        }
      }
      function dropBomb(x, z) {
        carrier = null;
        bdrop = { x, z };
        dropMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.6, 0.3, 0.4),
          M(0xff3355, { emissive: 0x660011 }),
        );
        dropMesh.position.set(x, 0.15, z);
        S.add(dropMesh);
        banner("A C4 caiu!", 1500);
      }
      function pickup(n) {
        if (n === "Você" && netOn())
          n = "p:" + (myPeerId() || myName || "host");
        if (isClassicGame()) {
          const own = "p:" + (myPeerId() || myName || "host"),
            bot = bots.find((b) => b.name === n),
            peer =
              typeof n === "string" &&
              n.indexOf("p:") === 0 &&
              room &&
              room.peers().find((p) => "p:" + p.peer === n),
            team =
              n === "Você" || n === own
                ? myTeam
                : bot
                  ? bot.team
                  : peer && peer.presence.tm;
          if (team !== "T") return;
        }
        carrier = n;
        bdrop = null;
        if (dropMesh) {
          S.remove(dropMesh);
          dropMesh = null;
        }
        if (!isClassicGame())
          banner((n === "Você" ? "Você pegou" : n + " pegou") + " a C4", 1500);
      }
      function equip(id) {
        if (id === wk) return;
        playSfx("weapon-switch", 0.25);
        AM[wk] = ammo;
        wk = id;
        ammo = AM[id] !== undefined ? AM[id] : WP[id].mag;
        reloading = false;
        scoped = false;
        setGun();
      }
      function buyAt(ci, i) {
        if (ph !== "freeze" && mode !== "online" && mode !== "train") return;
        const it = marketItems(ci)[i - 1];
        if (
          !it ||
          !it[2] ||
          (mode !== "train" && money < it[1])
        )
          return;
        if (mode !== "train" && WP[it[2]] && !allowedInShop(it[2])) {
          banner("Arma fora do loadout " + myTeam, 1200);
          return;
        }
        let ok = 0;
        if (it[2] === "vest") {
          if (arm < 100) {
            arm = 100;
            ok = 1;
          }
        } else if (it[2] === "kit") {
          if (myTeam === "CT" && !kit) {
            kit = true;
            ok = 1;
          } else banner("Kit só para o time CT", 1200);
        } else if (GR[it[2]]) {
          if (isClassicGame() && grenadesBoughtThisRound >= 4) {
            banner("Limite de 4 granadas por rodada", 1400);
            return;
          }
          if (GN[it[2]] < GR[it[2]][2]) {
            GN[it[2]]++;
            if (isClassicGame()) grenadesBoughtThisRound++;
            ok = 1;
          }
        } else {
          const w = WP[it[2]];
          if (inv.p !== w.id && inv.s !== w.id) {
            if (w.c === 1) inv.s = w.id;
            else inv.p = w.id;
            equip(w.id);
            ok = 1;
          }
        }
        if (ok) {
          if (mode !== "train") money -= it[1];
          PB.push([it[2], it[1]]);
          playSfx("ui-purchase", 0.08);
        }
      }
      function slot(n) {
        if (!alive) return;
        if (n === 1 && inv.p) equip(inv.p);
        else if (n === 2) equip(inv.s);
        else if (n === 3) equip("faca");
        else if (n === 4) {
          const o = grenadeIds.filter((i) => GN[i] > 0);
          if (o.length) equip(o[(o.indexOf(wk) + 1) % o.length]);
        }
      }
      function cycleWeapon(direction) {
        if (!alive) return;
        const candidates = [inv.p, inv.s, "faca", ...grenadeIds].filter(
          (id, i, a) => id && a.indexOf(id) === i && (!WP[id].gr || GN[id] > 0),
        );
        if (candidates.length < 2) return;
        const current = candidates.indexOf(wk),
          next =
            current < 0
              ? direction > 0
                ? 0
                : candidates.length - 1
              : (current + direction + candidates.length) % candidates.length;
        equip(candidates[next]);
      }
      function stab(w) {
        kick = 0.3;
        playSfx("knife", 0.4);
        ray.far = 2.8;
        ray.setFromCamera({ x: 0, y: 0 }, cam);
        const tg = [];
        bots.forEach((b) => {
          if (ggOn || b.team !== myTeam || CFG.ff) tg.push(b.body, b.head);
        });
        remT(tg);
        const h = ray.intersectObjects(tg, false)[0];
        if (h) {
          impact(h.point, 0xff4d6d);
          const bt = h.object.userData.bot;
          if (bt) damage(bt, w.d * 1.6, true, w.id, false);
          else if (h.object.userData.rp)
            netHit(h.object.userData.rp, w.d * 1.6, w.id, false);
        }
      }
      function ping() {
        ray.far = 150;
        ray.setFromCamera({ x: 0, y: 0 }, cam);
        const h = ray.intersectObjects(solid.concat([gnd]), false)[0];
        if (!h) return;
        const m = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.4),
          new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true }),
        );
        m.position.copy(h.point);
        m.position.y += 1;
        S.add(m);
        fx.push({ o: m, l: 3, m: 3 });
        playSfx("bullet-impact", 0.08, false, h.point);
      }
      const bananaG = new THREE.Group(),
        bananaModelHolder = new THREE.Group();
      bananaG.add(bananaModelHolder);
      knifeG.add(bananaG);
      bananaG.visible = false;
      new THREE.GLTFLoader().load(
        "models/guns/knifes/banana_katana.glb",
        ({ scene }) => {
          const bounds = new THREE.Box3().setFromObject(scene),
            size = bounds.getSize(new THREE.Vector3()),
            center = bounds.getCenter(new THREE.Vector3()),
            longest = Math.max(size.x, size.y, size.z),
            model = new THREE.Group();
          scene.position.sub(center);
          model.rotation.set(-0.12, Math.PI / 2, -0.18);
          model.scale.setScalar(0.72 / longest);
          scene.traverse((part) => {
            if (part.isMesh) {
              part.castShadow = true;
              part.frustumCulled = false;
            }
          });
          model.add(scene);
          model.position.set(-0.09, 0.02, 0.01);
          bananaModelHolder.add(model);
        },
        undefined,
        (error) =>
          console.error("Falha ao carregar o modelo da Banana Katana:", error),
      );
