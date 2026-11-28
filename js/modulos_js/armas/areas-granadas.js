const BARRIER_TIME = 18,
        BARRIER_HP = 300,
        barriers = [];
      const ICE_FIELD_RADIUS = 5.5,
        ICE_FIELD_DURATION = 7,
        ICE_FIELD_SLOW = 0.45;
      function inIceField(x, z) {
        return iceFields.some(
          (field) =>
            field.l > 0 &&
            Math.hypot(field.x - x, field.z - z) < ICE_FIELD_RADIUS,
        );
      }
      function iceSlow(x, z) {
        return inIceField(x, z) ? ICE_FIELD_SLOW : 1;
      }
      function playIceFootstep(actor, position, walking, dt) {
        if (!walking || !inIceField(position.x, position.z)) {
          actor.iceStepT = 0;
          return;
        }
        actor.iceStepT = (actor.iceStepT || 0) - dt;
        if (actor.iceStepT <= 0) {
          actor.iceStepT = 0.36;
          playSfx(
            "ice-footstep",
            0.08,
            true,
            position,
            1,
          );
        }
      }
      function removeIceField(field) {
        const i = iceFields.indexOf(field);
        if (i < 0) return;
        S.remove(field.g);
        field.g.traverse((part) => {
          if (part.geometry) part.geometry.dispose();
          if (part.material) part.material.dispose();
        });
        iceFields.splice(i, 1);
      }
      function clearIceFields() {
        iceFields.slice().forEach(removeIceField);
      }
      let barrierSeq = 0;
      const grenadeIds = ["fumaca", "he", "flash", "inc", "barreira", "gelo"];
      function makeBarrier(d, notify = false) {
        if (
          !d ||
          typeof d.id !== "string" ||
          !d.id ||
          d.id.length > 80 ||
          barriers.some((b) => b.id === d.id) ||
          barriers.length >= 32
        )
          return null;
        const x = +d.x,
          z = +d.z,
          yaw = +d.yaw,
          team = d.team === "CT" ? "CT" : d.team === "T" ? "T" : null;
        if (
          !Number.isFinite(x) ||
          !Number.isFinite(z) ||
          !Number.isFinite(yaw) ||
          Math.abs(x) > 100 ||
          Math.abs(z) > 100 ||
          !team
        )
          return null;
        const color = team === "CT" ? 0x2a5bd7 : 0xff8a3d;
        box(x, z, 7, 0.35, 3.2, color, true, yaw);
        const mesh = solid[solid.length - 1],
          o = OB[OB.length - 1],
          b = {
            id: d.id,
            x,
            z,
            yaw,
            team,
            hp: BARRIER_HP,
            expires: t + BARRIER_TIME,
            mesh,
          };
        mesh.userData.barrier = b;
        o.barrier = b;
        barriers.push(b);
        if (notify && netOn())
          room.emit("bw", { a: "add", id: b.id, x, z, yaw, team });
        return b;
      }
      function removeBarrier(id, notify = false) {
        const i = barriers.findIndex((b) => b.id === id);
        if (i < 0) return;
        const b = barriers[i],
          si = solid.indexOf(b.mesh),
          oi = si;
        if (si >= 0) solid.splice(si, 1);
        if (oi >= 0) OB.splice(oi, 1);
        S.remove(b.mesh);
        b.mesh.children.forEach((c) => {
          c.geometry.dispose();
          c.material.dispose();
        });
        b.mesh.geometry.dispose();
        b.mesh.material.dispose();
        barriers.splice(i, 1);
        if (notify && netOn()) room.emit("bw", { a: "rm", id });
      }
      function damageBarrier(id, d, notify = false) {
        const b = barriers.find((q) => q.id === id);
        if (!b || !Number.isFinite(d) || d <= 0) return;
        const amount = Math.min(150, d);
        b.hp -= amount;
        b.mesh.material.opacity = 0.35 + 0.55 * Math.max(0, b.hp / BARRIER_HP);
        if (notify && netOn()) room.emit("bw", { a: "hit", id, d: amount });
        if (b.hp <= 0) removeBarrier(id);
      }
      function clearBarriers() {
        barriers.slice().forEach((b) => removeBarrier(b.id));
      }
      function mkSmoke(q) {
        q.g = new THREE.Group();
        q.g.position.set(q.x, 0, q.z);
        S.add(q.g);
        q.p = [];
        q.age = 0;
        q.hv = 1;
        for (let i = 0; i < 30; i++) {
          const m = new THREE.SpriteMaterial({
              map: ct,
              color: i % 3 ? 0xeef4f8 : 0xd2dfea,
              transparent: true,
              opacity: 0,
              depthWrite: false,
            }),
            s = new THREE.Sprite(m);
          s.userData = {
            a: Math.random() * 6.28,
            r: Math.sqrt(Math.random()) * 4.6,
            h: 0.8 + Math.random() * 5,
            ph: Math.random() * 6,
            sc: 7 + Math.random() * 4,
          };
          q.g.add(s);
          q.p.push(s);
        }
      }
      function flare(p, c, r) {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(r / 3, 16, 12),
          new THREE.MeshBasicMaterial({ color: c, transparent: true }),
        );
        m.position.set(p.x, 1, p.z);
        S.add(m);
        fx.push({ o: m, l: 0.45, m: 0.45 });
      }
      const FIRE_RADIUS = 5.4,
        SMOKE_RADIUS = 5.3;
      function mkFire(x, z, team = myTeam, by = null) {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        const d = new THREE.Mesh(
          new THREE.CircleGeometry(FIRE_RADIUS, 24),
          new THREE.MeshBasicMaterial({
            color: 0xff7a1f,
            transparent: true,
            opacity: 0.35,
          }),
        );
        d.rotation.x = -Math.PI / 2;
        d.position.y = 0.06;
        g.add(d);
        for (let i = 0; i < 26; i++) {
          const a = Math.random() * 6.28,
            r = Math.sqrt(Math.random()) * 5,
            c = new THREE.Mesh(
              new THREE.ConeGeometry(0.35, 1.2, 8),
              new THREE.MeshBasicMaterial({
                color: i % 2 ? 0xff8a1f : 0xffd23f,
                transparent: true,
                opacity: 0.85,
              }),
            );
          c.position.set(Math.cos(a) * r, 0.6, Math.sin(a) * r);
          g.add(c);
        }
        S.add(g);
        fires.push({ x, z, l: 7, tk: 0, g, team, by });
      }
      function mkIce(x, z, team) {
        const g = new THREE.Group(),
          floor = new THREE.Mesh(
            new THREE.CircleGeometry(ICE_FIELD_RADIUS, 32),
            M(0x73ddff, {
              transparent: true,
              opacity: 0.22,
              depthWrite: false,
            }),
          ),
          ring = new THREE.Mesh(
            new THREE.TorusGeometry(ICE_FIELD_RADIUS - 0.12, 0.08, 8, 48),
            M(0xb7f3ff, {
              transparent: true,
              opacity: 0.8,
              depthWrite: false,
            }),
          );
        g.position.set(x, 0, z);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0.05;
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.09;
        g.add(floor, ring);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2,
            crystal = new THREE.Mesh(
              new THREE.ConeGeometry(0.12, 0.38, 5),
              M(0xd5faff, {
                transparent: true,
                opacity: 0.75,
                depthWrite: false,
              }),
            );
          crystal.position.set(
            Math.cos(a) * (ICE_FIELD_RADIUS - 0.45),
            0.19,
            Math.sin(a) * (ICE_FIELD_RADIUS - 0.45),
          );
          g.add(crystal);
        }
        S.add(g);
        iceFields.push({ x, z, team, l: ICE_FIELD_DURATION, g, floor, ring });
      }
      function extinguishFires(p) {
        for (let i = fires.length - 1; i >= 0; i--) {
          const f = fires[i];
          if (Math.hypot(f.x - p.x, f.z - p.z) <= FIRE_RADIUS + SMOKE_RADIUS) {
            S.remove(f.g);
            fires.splice(i, 1);
          }
        }
      }
      function seen(f, to) {
        const dv = to.clone().sub(f),
          d = dv.length();
        bray.set(f, dv.normalize());
        bray.far = d;
        return (
          d < 40 &&
          !bray.intersectObjects(solid, false).length &&
          !smoked(f, to)
        );
      }
      function botVisibleEnemy(b) {
        const g = b.g.position,
          o = new THREE.Vector3(g.x, 1.6 + g.y, g.z),
          targets = bots
            .filter((x) => x !== b && x.team !== b.team)
            .map(
              (x) =>
                new THREE.Vector3(
                  x.g.position.x,
                  1.3 + x.g.position.y,
                  x.g.position.z,
                ),
            );
        if (b.team !== myTeam && alive)
          targets.push(new THREE.Vector3(pos.x, pos.y - 0.2, pos.z));
        Object.values(rem).forEach((r) => {
          if (r.al && r.tm !== b.team)
            targets.push(
              new THREE.Vector3(r.g.position.x, 1.3, r.g.position.z),
            );
        });
        let best = null,
          bd = 32;
        for (const p of targets) {
          const d = o.distanceTo(p);
          if (d < bd && seen(o, p)) {
            best = p;
            bd = d;
          }
        }
        return best;
      }
      function boom(
        id,
        p,
        team = myTeam,
        by = null,
        wallId = null,
        velocity = { x: 0, z: 1 },
      ) {
        if (id === "fumaca") {
          const q = { x: p.x, z: p.z, d: 0, l: 18, g: null, hide: 0, r: 0 };
          smokes.push(q);
          mkSmoke(q);
          extinguishFires(p);
          playSfx("grenade-smoke", 0.08, false, p);
        } else if (id === "he") {
          flare(p, 0xff9a3c, 7);
          playSfx("grenade-explosion", 0.22, false, p);
          smokes.forEach((q) => {
            if (q.g && Math.hypot(q.x - p.x, q.z - p.z) < 9) q.hide = 1.6;
          });
          drops.forEach((d) => {
            const dx = d.x - p.x,
              dz = d.z - p.z,
              dd = Math.hypot(dx, dz);
            if (dd < 9) {
              const k = (1 - dd / 9) * 16,
                n = dd || 1;
              d.vx = (dx / n) * k;
              d.vz = (dz / n) * k;
              d.vy = 6 + k * 0.4;
              d.mv = true;
            }
          });
          const byP = !by;
          bots.slice().forEach((b) => {
            const d = Math.hypot(b.g.position.x - p.x, b.g.position.z - p.z);
            if (d < 8 && (b.team !== team || CFG.ff))
              damage(b, Math.round(110 * (1 - d / 8)), byP, "he", false, by);
          });
          const dp = Math.hypot(pos.x - p.x, pos.z - p.z);
          if (dp < 8 && (!by || team !== myTeam || CFG.ff))
            hurt(
              Math.round(70 * (1 - dp / 8)),
              by || { name: "Você", w: "he" },
            );
        } else if (id === "flash") {
          flare(p, 0xffffff, 6);
          playSfx("grenade-flash", 0.12, false, p);
          const e = p.clone();
          e.y = Math.max(p.y, 1);
          if (seen(cam.position, e)) {
            const v = e.clone().sub(cam.position),
              d = v.length();
            v.normalize();
            flashMax = flashT = Math.max(
              0.5,
              (0.5 +
                3.5 *
                  Math.max(
                    0,
                    cam.getWorldDirection(new THREE.Vector3()).dot(v),
                  )) *
                (1 - d / 50),
            );
            $("fl").style.opacity = 1;
          }
          bots.forEach((b) => {
            const bp = new THREE.Vector3(b.g.position.x, 1.6, b.g.position.z);
            if (seen(e, bp)) b.blind = 3.2 - Math.min(2, bp.distanceTo(e) / 15);
          });
        } else if (id === "inc") {
          mkFire(p.x, p.z, team, by);
          playSfx("fire-ignite", 0.1, false, p);
        } else if (id === "gelo") {
          mkIce(p.x, p.z, team);
          playSfx("ice-impact", 0.18, false, p);
        } else if (
          id === "barreira" &&
          (!netOn() || !by || by.peer === myPeerId())
        ) {
          const yaw = Math.atan2(-velocity.x, -velocity.z);
          makeBarrier({ id: wallId, x: p.x, z: p.z, yaw, team }, true);
        }
      }
