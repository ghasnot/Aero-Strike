// arena
      const K = 1.6,
        OB = [],
        solid = [];
      let trainingScenery = null;
      function box(x, z, w, d, h, c, glass, yaw = 0) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          M(c, glass ? { transparent: true, opacity: 0.55 } : {}),
        );
        m.position.set(x, h / 2, z);
        m.rotation.y = yaw;
        S.add(m);
        m.add(
          new THREE.LineSegments(
            new THREE.EdgesGeometry(m.geometry),
            new THREE.LineBasicMaterial({
              color: 0xffffff,
              transparent: true,
              opacity: 0.9,
            }),
          ),
        );
        const co = Math.abs(Math.cos(yaw)),
          si = Math.abs(Math.sin(yaw));
        OB.push({
          x,
          z,
          w: w * co + d * si,
          d: w * si + d * co,
          hw: w,
          hd: d,
          yaw,
        });
        solid.push(m);
      }
      function hiddenBox(x, z, w, d, h) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
        );
        m.position.set(x, h / 2, z);
        S.add(m);
        OB.push({ x, z, w, d, hw: w, hd: d, yaw: 0 });
        solid.push(m);
      }
      [
        [0, 0, 6, 6, 3, 0x5ad1ff, 1],
        [-12, -8, 4, 4, 2.5, 0xffffff],
        [12, -8, 4, 4, 2.5, 0xbdf36b],
        [-12, 10, 6, 3, 2.5, 0x7fe3ff, 1],
        [12, 10, 3, 6, 2.5, 0xffffff],
        [0, -18, 10, 2, 2.5, 0x5ad1ff],
        [0, 18, 10, 2, 2.5, 0xbdf36b],
        [-21, 0, 2, 10, 2.5, 0xffffff],
        [21, 0, 2, 10, 2.5, 0x7fe3ff, 1],
        [-20, -20, 4, 4, 2.5, 0xbdf36b],
        [20, 20, 4, 4, 2.5, 0xbdf36b],
        [20, -20, 4, 4, 2.5, 0xffffff],
        [-20, 20, 4, 4, 2.5, 0xffffff],
        [0, -30.5, 62, 1, 5, 0x9be7ff, 1],
        [0, 30.5, 62, 1, 5, 0x9be7ff, 1],
        [-30.5, 0, 1, 62, 5, 0x9be7ff, 1],
        [30.5, 0, 1, 62, 5, 0x9be7ff, 1],
      ].length;
      const free = (x, z, r) =>
        !OB.some(
          (o) =>
            Math.abs(x - o.x) < o.w / 2 + r && Math.abs(z - o.z) < o.d / 2 + r,
        );
      function push(p, r) {
        for (const o of OB) {
          if (o.yaw) {
            const c = Math.cos(o.yaw),
              s = Math.sin(o.yaw),
              dx = p.x - o.x,
              dz = p.z - o.z;
            let x = c * dx - s * dz,
              z = s * dx + c * dz,
              cx = Math.max(-o.hw / 2, Math.min(o.hw / 2, x)),
              cz = Math.max(-o.hd / 2, Math.min(o.hd / 2, z)),
              px = x - cx,
              pz = z - cz,
              d2 = px * px + pz * pz;
            if (d2 < r * r) {
              if (d2 > 1e-6) {
                const d = Math.sqrt(d2);
                x = cx + (px / d) * r;
                z = cz + (pz / d) * r;
              } else if (o.hw / 2 - Math.abs(x) < o.hd / 2 - Math.abs(z))
                x = (x >= 0 ? 1 : -1) * (o.hw / 2 + r);
              else z = (z >= 0 ? 1 : -1) * (o.hd / 2 + r);
              p.x = o.x + c * x + s * z;
              p.z = o.z - s * x + c * z;
            }
          } else {
            const cx = Math.max(o.x - o.w / 2, Math.min(o.x + o.w / 2, p.x)),
              cz = Math.max(o.z - o.d / 2, Math.min(o.z + o.d / 2, p.z)),
              dx = p.x - cx,
              dz = p.z - cz,
              d2 = dx * dx + dz * dz;
            if (d2 < r * r) {
              if (d2 > 1e-6) {
                const d = Math.sqrt(d2);
                p.x = cx + (dx / d) * r;
                p.z = cz + (dz / d) * r;
              } else p.x = o.x + (p.x >= o.x ? 1 : -1) * (o.w / 2 + r);
            }
          }
        }
        const LL = MI.N * 2 - 1;
        p.x = Math.max(-LL, Math.min(LL, p.x));
        p.z = Math.max(-LL, Math.min(LL, p.z));
      }
