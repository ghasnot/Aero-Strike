const DUST = [
        "........................",
        ".xx.....#......#....xx..",
        "........#......#........",
        "..xx....#......#...xx...",
        "........#......#........",
        ".....x.............x....",
        "........##....##........",
        "........##....##........",
        "#....#####....#####....#",
        "#....#####....#####....#",
        "#....#####....#####....#",
        "#....#####....#####....#",
        "#....#####.xx.#####...x#",
        "#....#####....#####....#",
        "#.............#####....#",
        "#....#####....#####....#",
        "#....#####....#####....#",
        ".....##......##.........",
        "........................",
        "..xx.................xx.",
        "........................",
        "........................",
        "........................",
        "........................",
      ];
      const TRAINING_MAP = Array.from({ length: 24 }, () => ".".repeat(24));
      TRAINING_MAP.meta = {
        N: 24,
        T: [0, 38],
        C: [0, 10],
        A: [20, -30],
        B: [-20, -30],
        tp: [],
      };
      let G = [],
        DF = new Map(),
        inv = { p: null, s: "rolha" },
        AM = {},
        bmo = false,
        mode = "classic",
        curG = DUST,
        nm = 0,
        ROS = [],
        KS = {},
        CUS = null;
      try {
        CUS = JSON.parse(localStorage.getItem("aeroMap"));
      } catch (e) {}
      const BW = [
          "rolha",
          "canudo",
          "cola",
          "mola",
          "deagle",
          "rev",
          "mini",
          "mp7",
          "ump",
          "confete",
          "pipoca",
          "m4s",
          "m4",
          "ak",
          "luneta",
          "nova",
          "xm",
          "cano",
          "ssg",
          "awp",
          "teco",
          "mang",
          "neg",
        ],
        cellOf = (v) =>
          Math.max(0, Math.min(MI.N - 1, Math.floor((v + MI.N * 2) / 4))),
        blocked = (c, r) => "#x".includes(G[r][c]),
        D4 = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];
      const weaponSymbol = (id, fallback = "class-0") =>
          '<img src="img/icons/weapons/' +
          id +
          '.webp" alt="" aria-hidden="true" onerror="this.onerror=null;this.src=\'img/icons/weapons/' +
          fallback +
          '.webp\'">',
        ico = (c) => weaponSymbol("class-" + c);
      function buildMap(g) {
        G = g;
        MI = g.meta || {
          N: g.length,
          T: [0, 38],
          C: [0, -38],
          A: [38, -30],
          B: [-38, -30],
          tp: [],
        };
        if (trainingScenery) {
          S.remove(trainingScenery);
          trainingScenery.traverse((part) => {
            if (part.geometry) part.geometry.dispose();
            if (Array.isArray(part.material))
              part.material.forEach((material) => material.dispose());
            else if (part.material) part.material.dispose();
          });
          trainingScenery = null;
        }
        const N = MI.N,
          H = N * 2;
        DF.clear();
        solid.forEach((m) => S.remove(m));
        solid.length = 0;
        OB.length = 0;
        const boundaries = [
          [0, -H - 1, N * 4 + 2, 2],
          [0, H + 1, N * 4 + 2, 2],
          [-H - 1, 0, 2, N * 4 + 2],
          [H + 1, 0, 2, N * 4 + 2],
        ];
        boundaries.forEach((a) =>
          g === TRAINING_MAP
            ? hiddenBox(a[0], a[1], a[2], a[3], 5)
            : box(a[0], a[1], a[2], a[3], 5, 0x9be7ff, 1),
        );
        g.forEach((row, r) => {
          let c = 0;
          while (c < N) {
            const ch = row[c];
            if (ch === "#" || ch === "x") {
              let e = c;
              while (e < N && row[e] === ch) e++;
              box(
                -H + 2 * (c + e),
                -H + 4 * (r + 0.5),
                4 * (e - c),
                4,
                ch === "#" ? 6 : 2.4,
                ch === "#"
                  ? [0xffffff, 0xbdf36b, 0x7fe3ff][(r + c) % 3]
                  : 0x5ad1ff,
                ch === "x",
              );
              c = e;
            } else c++;
          }
        });
        SITES[0].x = MI.A[0];
        SITES[0].z = MI.A[1];
        SITES[1].x = MI.B[0];
        SITES[1].z = MI.B[1];
        SITES.forEach((q) => {
          if (q.r) {
            q.r.position.set(q.x, 0.1, q.z);
            q.sp.position.set(q.x, 3.5, q.z);
            q.r.visible = mode !== "train";
            q.sp.visible = mode !== "train";
          }
        });
        tpM.forEach((m) => S.remove(m));
        tpM = [];
        (MI.tp || []).forEach((a) => {
          [
            [a[0], a[1]],
            [a[2], a[3]],
          ].forEach((q) => {
            const m = new THREE.Mesh(
              new THREE.TorusGeometry(2, 0.18, 8, 30),
              new THREE.MeshBasicMaterial({ color: 0x4ff0ff }),
            );
            m.rotation.x = Math.PI / 2;
            m.position.set(q[0], 0.12, q[1]);
            S.add(m);
            tpM.push(m);
          });
        });
        if (g === TRAINING_MAP) buildTrainingRange();
      }
      function buildTrainingRange() {
        trainingScenery = new THREE.Group();
        const mesh = (geometry, material, x, y, z) => {
            const part = new THREE.Mesh(geometry, material);
            part.position.set(x, y, z);
            trainingScenery.add(part);
            return part;
          },
          tree = (x, z, scale) => {
            const group = new THREE.Group(),
              trunk = new THREE.Mesh(
                new THREE.CylinderGeometry(0.18, 0.34, 3.2, 6),
                M(0x765034),
              ),
              lower = new THREE.Mesh(
                new THREE.ConeGeometry(1.7, 2.7, 6),
                M(0x317d43),
              ),
              upper = new THREE.Mesh(
                new THREE.ConeGeometry(1.2, 2.5, 6),
                M(0x4c9a50),
              );
            trunk.position.y = 1.6;
            lower.position.y = 3.1;
            upper.position.y = 4.5;
            group.add(trunk, lower, upper);
            group.position.set(x, 0, z);
            group.scale.setScalar(scale);
            trainingScenery.add(group);
          },
          field = mesh(
            new THREE.PlaneGeometry(110, 90),
            M(0x699a45, { side: THREE.DoubleSide }),
            0,
            0.015,
            -10,
          ),
          lane = mesh(
            new THREE.PlaneGeometry(9, 78),
            M(0xb3a47c, { side: THREE.DoubleSide }),
            0,
            0.025,
            -1,
          ),
          hillMaterial = M(0x547d42);
        field.rotation.x = lane.rotation.x = -Math.PI / 2;
        [
          [-25, 2, -44, 18, 8, 11],
          [0, 1, -48, 21, 7, 9],
          [25, 3, -43, 19, 9, 12],
        ].forEach(([x, y, z, sx, sy, sz]) => {
          const hill = mesh(
            new THREE.SphereGeometry(1, 10, 7),
            hillMaterial,
            x,
            y,
            z,
          );
          hill.scale.set(sx, sy, sz);
        });
        [
          [-20, -14, 1.1],
          [-15, -25, 0.85],
          [-30, -31, 1.15],
          [-22, -39, 0.9],
          [20, -16, 1],
          [15, -28, 1.15],
          [29, -35, 0.95],
          [22, -41, 1.1],
        ].forEach(([x, z, scale]) => tree(x, z, scale));
        const grass = new THREE.ConeGeometry(0.11, 0.42, 3),
          grassMaterials = [M(0x77ae45), M(0x8dbb50), M(0x62983d)];
        for (let i = 0; i < 80; i++) {
          const x = (Math.random() - 0.5) * 70,
            z = -9 - Math.random() * 35;
          if (Math.abs(x) < 5) continue;
          const blade = mesh(
            grass,
            grassMaterials[i % grassMaterials.length],
            x,
            0.2,
            z,
          );
          blade.rotation.y = Math.random() * Math.PI;
        }
        const targetFrame = M(0x493a2a),
          targetFrameZ = MI.C[1] - 0.7;
        [-0.95, 0.95].forEach((x) =>
          mesh(
            new THREE.BoxGeometry(0.12, 2.45, 0.16),
            targetFrame,
            x,
            1.225,
            targetFrameZ,
          ),
        );
        mesh(
          new THREE.BoxGeometry(2.02, 0.14, 0.16),
          targetFrame,
          0,
          2.4,
          targetFrameZ,
        );
        mesh(
          new THREE.BoxGeometry(2.02, 0.14, 0.16),
          targetFrame,
          0,
          0.16,
          targetFrameZ,
        );
        mesh(
          new THREE.TorusGeometry(0.9, 0.055, 8, 32),
          new THREE.MeshBasicMaterial({ color: 0xffd23f }),
          0,
          1.15,
          targetFrameZ - 0.12,
        );
        S.add(trainingScenery);
        mesh(
          new THREE.BoxGeometry(3.8, 0.16, 1.1),
          M(0x805331),
          0,
          1.05,
          33.5,
        );
        [-1.6, 1.6].forEach((x) =>
          [-0.4, 0.4].forEach((z) =>
            mesh(
              new THREE.BoxGeometry(0.14, 1, 0.14),
              M(0x684329),
              x,
              0.5,
              33.5 + z,
            ),
          ),
        );
        hiddenBox(0, 33.5, 3.8, 1.1, 1.1);
      }
      function dfield(c0, r0) {
        const N = MI.N,
          k = r0 * N + c0;
        let d = DF.get(k);
        if (d) return d;
        d = new Int16Array(N * N).fill(-1);
        d[k] = 0;
        const q = [k];
        for (let i = 0; i < q.length; i++) {
          const c = q[i] % N,
            r = (q[i] / N) | 0;
          for (const [a, b] of D4) {
            const nc = c + a,
              nr = r + b;
            if (
              nc < 0 ||
              nr < 0 ||
              nc >= N ||
              nr >= N ||
              d[nr * N + nc] >= 0 ||
              blocked(nc, nr)
            )
              continue;
            d[nr * N + nc] = d[q[i]] + 1;
            q.push(nr * N + nc);
          }
        }
        DF.set(k, d);
        return d;
      }
      function stepTo(p, tx, tz) {
        const N = MI.N,
          H = N * 2,
          c = cellOf(p.x),
          r = cellOf(p.z),
          tc = cellOf(tx),
          tr = cellOf(tz);
        if (c === tc && r === tr) return [tx, tz];
        const d = dfield(tc, tr);
        let best = null,
          bv = d[r * N + c] < 0 ? 1e9 : d[r * N + c];
        for (const [a, b] of D4) {
          const nc = c + a,
            nr = r + b;
          if (nc < 0 || nr < 0 || nc >= N || nr >= N) continue;
          const v = d[nr * N + nc];
          if (v >= 0 && v < bv) {
            bv = v;
            best = [nc, nr];
          }
        }
        return best
          ? [-H + 4 * (best[0] + 0.5), -H + 4 * (best[1] + 0.5)]
          : [tx, tz];
      }
      function classicBotSpawn(team, index, ally) {
        const base = team === "T" ? MI.T : MI.C;
        return [
          base[0] + (index - (ally ? 1.5 : 2)) * 4.5,
          base[1] + (index % 2) * 3 * (team === "T" ? -1 : 1),
        ];
      }
      function spawn() {
        nm = 0;
        carrier = null;
        ROS = [
          { name: "Você", team: myTeam, peer: netOn() ? myPeerId() : null },
        ];
        if (hostNet && mode === "classic" && waitingSides) return;
        if (mode === "surv") {
          const hh = 1 + nH("T"),
            n = Math.min(80, Math.round((3 + rnd * 2) * (1 + 0.6 * (hh - 1))));
          for (let i = 0; i < n; i++) {
            let x,
              z,
              k = 0;
            do {
              x = -2 * MI.N + 4 * (Math.floor(Math.random() * MI.N) + 0.5);
              z = -2 * MI.N + 4 * (Math.floor(Math.random() * MI.N) + 0.5);
              k++;
            } while (
              (blocked(cellOf(x), cellOf(z)) ||
                Math.hypot(x - pos.x, z - pos.z) < 30) &&
              k < 120
            );
            mkBot(x, z, "CT", 0, 0);
          }
          return;
        }
        const A = myTeam,
          E = A === "T" ? "CT" : "T",
          na = Math.max(0, (spectator ? 5 : 4) - nH(A)),
          ne = Math.max(0, 5 - nH(E));
        for (let i = 0; i < na; i++) {
          const p = classicBotSpawn(A, i, true);
          mkBot(
            p[0],
            p[1],
            A,
            0,
            0,
          );
        }
        const tl = bots.filter((b) => b.team === "T").map((b) => b.name);
        if (room && hostNet)
          room.peers().forEach((p) => {
            if (
              !p.sameTab &&
              p.presence.rdy &&
              p.presence.tmReady &&
              p.presence.tm === "T"
            )
              tl.push("p:" + p.peer);
          });
        if (A === "T" && !spectator)
          tl.push(netOn() ? "p:" + (myPeerId() || myName || "host") : "Você");
        if (tl.length) carrier = tl[Math.floor(Math.random() * tl.length)];
        nm = 0;
        for (let i = 0; i < ne; i++) {
          const p = classicBotSpawn(E, i, false);
          mkBot(
            p[0],
            p[1],
            E,
            i % 2,
            0,
          );
        }
      }
      function spawnTraining() {
        nm = 0;
        carrier = null;
        ROS = [{ name: "Você", team: myTeam }];
        const [x, z] = MI.C;
        mkBot(x, z, "CT", 0, 0);
        const b = bots[bots.length - 1];
        b.name = "Dummy";
        b.dummy = true;
        b.spawnX = x;
        b.spawnZ = z;
        ROS[ROS.length - 1] = { name: b.name, team: b.team, tm: b.team };
      }
      let bst = 0,
        rz = false,
        hov = null,
        ST = {};
      const stt = (n) => ST[n] || (ST[n] = { k: 0, d: 0, h: 0, g: 0 }),
        ICG = weaponSymbol("equipment-fumaca"),
        ICS =
          '<svg viewBox="0 0 44 16"><path d="M14 1h16v7c0 4-8 7-8 7s-8-3-8-7z"/></svg>';
