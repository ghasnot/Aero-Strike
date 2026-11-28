let soloDM = false,
        ctfOn = false,
        ctfCarry = false,
        ctfFlags = null,
        ctfScore = { T: 0, CT: 0 },
        rq = [],
        spT = 0,
        tuck = 0;
      function clearCTFFlags() {
        if (!ctfFlags) return;
        Object.values(ctfFlags).forEach((flag) => S.remove(flag.group));
        ctfFlags = null;
        ctfCarry = false;
      }
      function rndCell() {
        let x,
          z,
          k = 0;
        do {
          x = -2 * MI.N + 4 * (Math.floor(Math.random() * MI.N) + 0.5);
          z = -2 * MI.N + 4 * (Math.floor(Math.random() * MI.N) + 0.5);
          k++;
        } while (
          (blocked(cellOf(x), cellOf(z)) ||
            Math.hypot(x - pos.x, z - pos.z) < 25) &&
          k < 150
        );
        return [x, z];
      }
      function spawnDM() {
        nm = 0;
        ROS = [{ name: "Você", team: ggOn ? "T" : myTeam }];
        bots.forEach((bot) => S.remove(bot.g));
        bots.length = 0;
        if (ggOn) {
          for (let i = 0; i < 7; i++) {
            const q = rndCell();
            mkBot(q[0], q[1], "G" + i, 0, 0);
            const b = bots[bots.length - 1];
            b.gl = 0;
            b.w = GGL[0];
            b.name = "Bot " + (i + 1);
            b.body.material.color.setHex(ggColor("bot:" + b.name));
            ROS.pop();
            ROS.push({ name: b.name, team: "T", tm: b.team });
          }
        } else {
          for (let i = 0; i < 4; i++) {
            const q = classicBotSpawn(myTeam, i, true);
            mkBot(q[0], q[1], myTeam, 0, 0);
          }
          nm = 0;
          const enemyTeam = myTeam === "T" ? "CT" : "T";
          for (let i = 0; i < 5; i++) {
            const q = classicBotSpawn(enemyTeam, i, false);
            mkBot(q[0], q[1], enemyTeam, i % 2, 0);
          }
          bots.forEach((b) => {
            b.w = BW[Math.floor(Math.random() * BW.length)];
          });
        }
      }
      function createCTFFlag(team, x, z) {
        const group = new THREE.Group();
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.06, 2.7, 10),
          M(0xc8d7e5, { shininess: 90 }),
        );
        pole.position.y = 1.35;
        const cloth = new THREE.Mesh(
          new THREE.PlaneGeometry(1.05, 0.62),
          new THREE.MeshPhongMaterial({
            color: team === "T" ? 0xff8738 : 0x3985ff,
            side: THREE.DoubleSide,
            shininess: 35,
            emissive: team === "T" ? 0x451700 : 0x071c50,
          }),
        );
        cloth.position.set(0.5, 2.28, 0);
        cloth.rotation.y = -0.12;
        group.add(pole, cloth);
        group.position.set(x, 0, z);
        S.add(group);
        return {
          team,
          x,
          z,
          group,
          homeX: x,
          homeZ: z,
          carried: false,
          carrier: null,
          dropped: false,
        };
      }
      function initCTF() {
        if (!ctfOn) return;
        const tBase = MI.T || [-MI.N * 2 + 5, 0];
        const cBase = MI.C || [MI.N * 2 - 5, 0];
        ctfFlags = {
          T: createCTFFlag("T", tBase[0], tBase[1]),
          CT: createCTFFlag("CT", cBase[0], cBase[1]),
        };
        banner("PEGA-BANDEIRA · CAPTURE 3 VEZES", 2600);
      }
      function resetCTFFlag(flag) {
        if (!flag) return;
        flag.group.position.set(flag.homeX, 0, flag.homeZ);
        flag.carried = false;
        flag.carrier = null;
        flag.dropped = false;
      }
      function ctfNetworkMode() {
        return mode === "online" && ctfOn && !!room && !soloDM;
      }
      function ctfSnapshot() {
        if (!ctfFlags) return null;
        const tFlag = ctfFlags.T,
          ctFlag = ctfFlags.CT;
        return [
          ctfScore.T,
          ctfScore.CT,
          tFlag.group.position.x,
          tFlag.group.position.z,
          tFlag.carrier || "",
          ctFlag.group.position.x,
          ctFlag.group.position.z,
          ctFlag.carrier || "",
        ];
      }
      function finishCTF() {
        if (state !== "play") return;
        state = "over";
        if (ctfNetworkMode() && amHost && room)
          room.presence({ cf: ctfSnapshot() });
        document.exitPointerLock && document.exitPointerLock();
        showOv(
          ctfScore[myTeam] >= 3 ? "VITÓRIA!" : "DERROTA",
          "Pega-Bandeira · " + ctfScore.T + " × " + ctfScore.CT,
          OVB(),
        );
      }
      function syncNetworkCTF() {
        const host = room
            .peers()
            .find((peer) => peer.presence.host && !peer.sameTab),
          snapshot = host && host.presence.cf;
        if (!Array.isArray(snapshot)) return;
        ctfScore = { T: +snapshot[0] || 0, CT: +snapshot[1] || 0 };
        [
          [ctfFlags.T, snapshot[2], snapshot[3], snapshot[4]],
          [ctfFlags.CT, snapshot[5], snapshot[6], snapshot[7]],
        ].forEach(([flag, x, z, carrier]) => {
          flag.carrier = carrier || null;
          flag.carried = !!flag.carrier;
          flag.dropped = false;
          flag.group.position.set(+x || flag.homeX, 0, +z || flag.homeZ);
        });
        ctfCarry = Object.values(ctfFlags).some(
          (flag) => flag.carrier === myPeerId(),
        );
        if (ctfScore.T >= 3 || ctfScore.CT >= 3) finishCTF();
      }
      function tickNetworkCTF() {
        if (!amHost) {
          syncNetworkCTF();
          return;
        }
        const localId = myPeerId() || "local",
          players = alive
            ? [{ id: localId, team: myTeam, x: pos.x, z: pos.z, alive: true }]
            : [];
        room.peers().forEach((peer) => {
          const p = peer.presence;
          if (
            !peer.sameTab &&
            p.m &&
            ["T", "CT"].includes(p.tm) &&
            typeof p.x === "number" &&
            typeof p.z === "number"
          )
            players.push({
              id: peer.peer,
              team: p.tm,
              x: p.x,
              z: p.z,
              alive: !!p.al,
            });
        });
        Object.values(ctfFlags).forEach((flag) => {
          if (
            flag.carrier &&
            !players.some(
              (player) => player.id === flag.carrier && player.alive,
            )
          )
            resetCTFFlag(flag);
        });
        players.forEach((player) => {
          if (!player.alive) return;
          const flag = ctfFlags[player.team === "T" ? "CT" : "T"];
          if (
            !flag.carrier &&
            Math.hypot(
              player.x - flag.group.position.x,
              player.z - flag.group.position.z,
            ) < 2.1
          ) {
            flag.carrier = player.id;
            flag.carried = true;
            if (player.id === localId)
              banner("BANDEIRA INIMIGA CAPTURADA! VOLTE À BASE", 2200);
          }
        });
        Object.values(ctfFlags).forEach((flag) => {
          if (!flag.carrier) return;
          const player = players.find((p) => p.id === flag.carrier);
          if (!player || !player.alive) {
            resetCTFFlag(flag);
            return;
          }
          flag.group.position.set(player.x + 0.35, 0, player.z - 0.25);
          const ownFlag = ctfFlags[player.team];
          if (
            Math.hypot(
              player.x - ownFlag.homeX,
              player.z - ownFlag.homeZ,
            ) < 3 &&
            !ownFlag.carrier &&
            !ownFlag.dropped
          ) {
            ctfScore[player.team]++;
            resetCTFFlag(flag);
            if (player.id === localId)
              banner("CAPTURA! " + ctfScore.T + " × " + ctfScore.CT, 1800);
          }
        });
        ctfCarry = Object.values(ctfFlags).some(
          (flag) => flag.carrier === localId,
        );
        if (ctfScore.T >= 3 || ctfScore.CT >= 3) finishCTF();
      }
      function ctfTick() {
        if (!ctfOn || !ctfFlags || state !== "play") return;
        if (ctfNetworkMode()) {
          tickNetworkCTF();
          return;
        }
        const enemyTeam = myTeam === "T" ? "CT" : "T";
        const enemyFlag = ctfFlags[enemyTeam];
        const ownFlag = ctfFlags[myTeam];
        if (
          alive &&
          !ctfCarry &&
          !enemyFlag.carried &&
          Math.hypot(
            pos.x - enemyFlag.group.position.x,
            pos.z - enemyFlag.group.position.z,
          ) < 2.1
        ) {
          enemyFlag.carried = true;
          enemyFlag.carrier = "local";
          ctfCarry = true;
          enemyFlag.group.visible = true;
          banner("BANDEIRA INIMIGA CAPTURADA! VOLTE À BASE", 2200);
        }
        if (
          alive &&
          ctfCarry &&
          Math.hypot(pos.x - ownFlag.homeX, pos.z - ownFlag.homeZ) < 3 &&
          !ownFlag.dropped &&
          !ownFlag.carried
        ) {
          ctfCarry = false;
          ctfScore[myTeam]++;
          resetCTFFlag(enemyFlag);
          banner("CAPTURA! " + ctfScore.T + " × " + ctfScore.CT, 1800);
          if (ctfScore[myTeam] >= 3) finishCTF();
        }
        if (ctfCarry && enemyFlag) {
          // O estandarte acompanha a posição do jogador em terceira dimensão.
          enemyFlag.group.position.set(pos.x + 0.35, 0, pos.z - 0.25);
        }
      }
      function procRq() {
        if (!soloDM || !rq.length) return;
        rq = rq.filter((e) => {
          if (t < e.t) return true;
          const slot = bots.filter((b) => b.team === e.team).length,
            q = ggOn
              ? rndCell()
              : classicBotSpawn(e.team, slot, e.team === myTeam);
          mkBot(q[0], q[1], e.team, 0, 0);
          const b = bots[bots.length - 1];
          ROS.pop();
          b.name = e.name;
          b.w = e.w;
          if (ggOn && e.gl !== undefined) {
            b.gl = e.gl;
            b.w = GGL[e.gl];
            b.body.material.color.setHex(ggColor("bot:" + b.name));
          }
          ROS = ROS.filter((r) => r.name !== b.name);
          ROS.push({
            name: b.name,
            team: ggOn ? "T" : b.team === myTeam ? "T" : "CT",
            tm: b.team,
          });
          return false;
        });
      }
      function nearEnemy(b) {
        const g = b.g.position;
        let best = { x: pos.x, z: pos.z },
          d =
            alive && (ggOn || b.team !== myTeam)
              ? Math.hypot(g.x - pos.x, g.z - pos.z)
              : 1e9;
        bots.forEach((o) => {
          if (o !== b && (ggOn || o.team !== b.team)) {
            const q = Math.hypot(g.x - o.g.position.x, g.z - o.g.position.z);
            if (q < d) {
              d = q;
              best = { x: o.g.position.x, z: o.g.position.z };
            }
          }
        });
        return best;
      }
      function canAuto(d) {
        const w = WP[d.id];
        return w.gr ? GN[d.id] < GR[d.id][2] : w.c !== 1 && !inv.p;
      }
      function pickUp(d) {
        const w = WP[d.id];
        if (!w || (!w.gr && !modifierAllowsWeapon(d.id))) return false;
        if (w.gr) {
          if (GN[d.id] >= GR[d.id][2]) return false;
          GN[d.id]++;
        } else {
          const old = w.c === 1 ? inv.s : inv.p;
          if (old && old !== "rolha" && old !== d.id)
            dropAt(old, pos.x + 1.2, pos.z);
          if (w.c === 1) inv.s = d.id;
          else inv.p = d.id;
          equip(d.id);
        }
        rmDrop(d.did);
        if (netOn()) room.emit("pk", { did: d.did });
        banner("Pegou: " + w.n, 900);
        return true;
      }
      function dropAll(x, z) {
        let i = 0;
        const sp = () => {
          const a = i * 1.3,
            r = 0.9 + i * 0.12;
          i++;
          return [x + Math.cos(a) * r, z + Math.sin(a) * r];
        };
        if (inv.p) {
          const q = sp();
          dropAt(inv.p, q[0], q[1]);
        }
        if (inv.s && inv.s !== "rolha") {
          const q = sp();
          dropAt(inv.s, q[0], q[1]);
        }
        for (const g of grenadeIds)
          for (let k = 0; k < (GN[g] || 0); k++) {
            const q = sp();
            dropAt(g, q[0], q[1]);
          }
      }
      function drop() {
        if (!alive || ggOn) return;
        const id = wk;
        if (WP[id].kn) return;
        let ok = false;
        if (WP[id].gr) {
          if (GN[id] > 0) {
            GN[id]--;
            ok = true;
            if (GN[id] <= 0) equip(inv.p || inv.s || "rolha");
          }
        } else if (id === inv.p) {
          inv.p = null;
          equip(inv.s);
          ok = true;
        } else if (id === inv.s && id !== "rolha") {
          inv.s = "rolha";
          equip("rolha");
          ok = true;
        }
        if (!ok) return;
        banner("Item solto", 900);
        dropAt(id, pos.x - Math.sin(yaw) * 1.6, pos.z - Math.cos(yaw) * 1.6);
      }
      function settleBubbleReward(survived) {
        if (bubbleReward && survived)
          money = Math.min(16000, money + bubbleReward);
        bubbleReward = 0;
      }
      function popBubble(m, p) {
        impact(p, 0x7fe8ff);
        flare(p, 0xbdf2ff, 2);
        if (mode === "online") money = Math.min(16000, money + 50);
        else bubbleReward += 50;
        banner(
          mode === "online"
            ? "+$50 · bolha estourada"
            : "+$50 · bônus se sobreviver",
          700,
        );
        playSfx("bubble-pop", 0.4, false, p);
        if (m.userData.deathBubble) removeBubble(m);
        else {
          const H = MI.N * 1.8;
          m.position.set(
            (Math.random() - 0.5) * 2 * H,
            0,
            (Math.random() - 0.5) * 2 * H,
          );
        }
      }
      function spotTick() {
        const V = [],
          E = [];
        if (alive) V.push({ x: pos.x, z: pos.z, ry: yaw + Math.PI });
        bots.forEach((b) => {
          const e = {
            x: b.g.position.x,
            z: b.g.position.z,
            ry: b.g.rotation.y,
            o: b,
          };
          (b.team === myTeam ? V : E).push(e);
        });
        Object.values(rem).forEach((r) => {
          if (!r.al) return;
          const e = {
            x: r.g.position.x,
            z: r.g.position.z,
            ry: r.g.rotation.y,
            o: r,
          };
          (r.tm === myTeam ? V : E).push(e);
        });
        Object.values(rb).forEach((r) => {
          const e = {
            x: r.g.position.x,
            z: r.g.position.z,
            ry: r.g.rotation.y,
            o: r,
          };
          (r.tm === myTeam ? V : E).push(e);
        });
        for (const e of E)
          for (const v of V) {
            const dx = e.x - v.x,
              dz = e.z - v.z,
              d = Math.hypot(dx, dz);
            if (d > 60) continue;
            const a = Math.atan2(dx, dz) - v.ry,
              da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
            if (da > 1.25) continue;
            const o = new THREE.Vector3(v.x, 1.7, v.z),
              p = new THREE.Vector3(e.x, 1.4, e.z);
            if (smoked(o, p)) continue;
            bray.set(o, p.clone().sub(o).normalize());
            bray.far = d;
            if (bray.intersectObjects(solid, false).length) continue;
            e.o.spot = t + 3;
            break;
          }
      }
      addEventListener("beforeunload", (e) => {
        if (state === "play" || state === "pause") {
          e.preventDefault();
          e.returnValue = "";
        }
      });
