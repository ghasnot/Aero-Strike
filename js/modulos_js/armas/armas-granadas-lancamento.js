const TM = [
          { v: 32, u: 0.18 },
          { v: 19, u: 0.3 },
          { v: 9, u: 0.42, lo: 1 },
        ],
        NC = {
          fumaca: 0xdfe8ef,
          he: 0x7dff5a,
          flash: 0xfff6a0,
          inc: 0xff7a3c,
          barreira: 0xffffff,
          gelo: 0x8be8ff,
        };
      function launch(mode) {
        const m = TM[mode],
          d = cam.getWorldDirection(new THREE.Vector3());
        d.y += m.u;
        d.normalize();
        return {
          p: cam.position
            .clone()
            .addScaledVector(d, 0.5)
            .add(new THREE.Vector3(0, m.lo ? -0.45 : -0.15, 0)),
          v: d
            .multiplyScalar(m.v)
            .add(new THREE.Vector3(pv.x * 0.5, 0, pv.z * 0.5)),
        };
      }
      function throwG(mode) {
        const id = wk,
          w = WP[id];
        if (!w.gr || GN[id] <= 0 || !alive || ph === "end" || ph === "freeze")
          return;
        GN[id]--;
        const L = launch(mode),
          mm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), M(NC[id])),
          by = { name: myName || "Você", peer: myPeerId(), w: id },
          wallId =
            "b" +
            String(myPeerId() || "local").slice(0, 40) +
            "-" +
            Date.now().toString(36) +
            "-" +
            (++barrierSeq).toString(36);
        S.add(mm);
        nades.push({
          m: mm,
          p: L.p,
          v: L.v,
          age: 0,
          id,
          rest: false,
          hitg: false,
          team: myTeam,
          by,
          wallId,
        });
        if (netOn())
          room.emit("gr", {
            id,
            wid: wallId,
            ox: +L.p.x.toFixed(2),
            oy: +L.p.y.toFixed(2),
            oz: +L.p.z.toFixed(2),
            vx: +L.v.x.toFixed(2),
            vy: +L.v.y.toFixed(2),
            vz: +L.v.z.toFixed(2),
            tm: myTeam,
          });
        playSfx("barrier-place", 0.08);
        if (GN[id] <= 0) equip(inv.p || inv.s || "rolha");
      }
      function stepNade(n, dt) {
        const r = 0.15,
          HB = n.id === "he" ? 0.35 : 1;
        n.v.y -= 22 * dt;
        n.p.addScaledVector(n.v, dt);
        if (n.p.y < r) {
          n.p.y = r;
          if (n.v.y < -1) n.hitg = true;
          n.v.y = -n.v.y * 0.45 * HB;
          n.v.x *= 0.82;
          n.v.z *= 0.82;
          if (Math.abs(n.v.y) < 1.2) n.v.y = 0;
        }
        if (n.p.y < r + 0.02) {
          const f = Math.pow(0.15, dt);
          n.v.x *= f;
          n.v.z *= f;
        }
        for (let i = 0; i < OB.length; i++) {
          const o = OB[i],
            h = solid[i].geometry.parameters.height;
          if (n.p.y > h + r) continue;
          const dx = n.p.x - o.x,
            dz = n.p.z - o.z,
            px = o.w / 2 + r - Math.abs(dx),
            pz = o.d / 2 + r - Math.abs(dz);
          if (px <= 0 || pz <= 0) continue;
          const py = h + r - n.p.y;
          if (py < px && py < pz && n.v.y < 0) {
            n.p.y = h + r;
            n.v.y = -n.v.y * 0.4 * HB;
            n.v.x *= 0.8;
            n.v.z *= 0.8;
            n.hitg = true;
          } else if (px < pz) {
            n.p.x += Math.sign(dx || 1) * px;
            n.v.x = -n.v.x * 0.5 * HB;
            n.v.z *= 0.9;
          } else {
            n.p.z += Math.sign(dz || 1) * pz;
            n.v.z = -n.v.z * 0.5 * HB;
            n.v.x *= 0.9;
          }
        }
        n.rest = n.p.y <= r + 0.01 && Math.hypot(n.v.x, n.v.z) < 1;
      }
      const arc = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(
          Array.from({ length: 50 }, () => new THREE.Vector3()),
        ),
        new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.75,
        }),
      );
      arc.visible = false;
      arc.frustumCulled = false;
      S.add(arc);
      function showArc(gm) {
        arc.visible = gm >= 0;
        if (gm < 0) return;
        const L = launch(gm),
          pt = arc.geometry.attributes.position,
          p = L.p,
          v = L.v;
        for (let i = 0; i < 50; i++) {
          pt.setXYZ(i, p.x, p.y, p.z);
          v.y -= 22 * 0.04;
          p.addScaledVector(v, 0.04);
          if (p.y < 0.15) p.y = 0.15;
        }
        pt.needsUpdate = true;
      }
