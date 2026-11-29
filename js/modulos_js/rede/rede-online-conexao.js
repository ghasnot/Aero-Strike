let room = null,
        roomCode = "",
        myName = "",
        amHost = false,
        rem = {},
        nextNet = 0,
        lastNS = 0,
        dieT = 0,
        lastSig = "";
      const esc = (s) =>
          String(s == null ? "" : s)
            .replace(/[^\p{L}\p{N} _.\-]/gu, "")
            .slice(0, 14),
        remT = (tg) => {
          Object.values(rem).forEach((r) => {
            if (r.al && (r.tm !== myTeam || CFG.ff || ggOn))
              tg.push(r.body, r.head);
          });
          Object.values(rb).forEach((r) => {
            if (r.tm !== myTeam || CFG.ff) tg.push(r.body, r.head);
          });
        };
      const myPeerId = () => {
          const p = room && room.peers().find((x) => x.sameTab);
          return p && p.peer;
        },
        onName = (i) => {
          const l = room
            ? room
                .peers()
                .filter((p) => !p.sameTab)
                .map((p) => ({
                  n: esc(p.presence.n) || "Jogador",
                  av: +p.presence.av || 0,
                  tm: p.presence.tm || "",
                  host: !!p.presence.host,
                  peer: p.peer,
                }))
            : [];
          return l[i] || 0;
        };
      function clearRem() {
        Object.values(rem).forEach((r) => S.remove(r.g));
        rem = {};
      }
      function mkAvatar(n, tm, color, agentId) {
        const g = new THREE.Group(),
          agent = skinDefinition(agentId),
          c =
            color ||
            (agent
              ? agent.color
              : ggOn
                ? ggColor(n)
                : tm === "T"
                  ? 0xff8a3d
                  : 0x2a5bd7),
          body = new THREE.Mesh(
            BOT_BODY_GEOMETRY,
            M(c, { transparent: true, opacity: 0.82, depthWrite: false }),
          ),
          head = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 20, 14),
            M(0xffffff, {
              transparent: true,
              opacity: 0.82,
              depthWrite: false,
            }),
          ),
          vis = new THREE.Mesh(
            new THREE.SphereGeometry(0.15, 12, 10),
            M(0x063a5c, {
              transparent: true,
              opacity: 0.82,
              depthWrite: false,
            }),
          ),
          ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.42, 0.05, 8, 24),
            new THREE.MeshBasicMaterial({
              color: c,
              transparent: true,
              opacity: 0.78,
              depthWrite: false,
            }),
          ),
          feet = [-1, 1].map((side) => {
            const foot = new THREE.Mesh(
              BOT_FOOT_GEOMETRY,
              M(c, { transparent: true, opacity: 0.82, depthWrite: false }),
            );
            foot.scale.set(0.9, 1.3, 1.2);
            foot.position.set(side * 0.2, 0.208, 0.12);
            return foot;
          });
        if (isClassicGame() && classicModifier === "bighead")
          head.scale.setScalar(2.5);
        body.position.y = 1;
        head.position.y = 1.85;
        vis.scale.set(1, 0.6, 0.5);
        vis.position.set(0, 1.86, 0.17);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 2.35;
        const thirdPersonWeapon = createThirdPersonWeapon(c);
        const lb = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: cv(256, 64, (x) => {
              x.font = "bold 34px sans-serif";
              x.textAlign = "center";
              x.lineWidth = 6;
              x.strokeStyle = "#06466e";
              x.fillStyle = "#fff";
              x.strokeText(n, 128, 44);
              x.fillText(n, 128, 44);
            }),
            transparent: true,
            depthTest: false,
          }),
        );
        lb.scale.set(3, 0.75, 1);
        lb.position.y = 2.9;
        const bb = new THREE.Mesh(
          new THREE.SphereGeometry(1.3, 20, 14),
          new THREE.MeshBasicMaterial({
            color: 0x7fe8ff,
            transparent: true,
            opacity: 0.28,
          }),
        );
        bb.position.y = 1.2;
        bb.visible = false;
        g.add(body, head, vis, ring, ...feet, lb, bb, thirdPersonWeapon);
        S.add(g);
        return {
          g,
          body,
          head,
          ring,
          feet,
          weapon: thirdPersonWeapon,
          lb,
          bb,
          n,
          al: true,
          tm: null,
          agentId: agentId || "",
        };
      }
      function respawn() {
        PB = [];
        if (mode === "online") arm = 100;
        shT = t + 7;
        pdm = {};
        hp = 100;
        alive = true;
        gun.visible = true;
        AM = {};
        ammo = WP[wk].mag;
        reloading = false;
        money = mode === "train" ? 16000 : 9000;
        setGun();
        let x, z;
        if ((mode === "online" && !soloDM && !ctfOn) || ggOn) [x, z] = rndCell();
        else {
          let k = 0;
          do {
            x = (myTeam === "T" ? MI.T : MI.C)[0] + (Math.random() - 0.5) * 16;
            z = (myTeam === "T" ? MI.T : MI.C)[1] + (Math.random() - 0.5) * 4;
            k++;
          } while (blocked(cellOf(x), cellOf(z)) && k < 100);
        }
        pos.set(x, 1.7, z);
        pv.set(0, 0, 0);
        vy = 0;
        yaw = myTeam === "T" ? 0 : Math.PI;
        pitch = 0;
      }
      function startOnline() {
        clearBarriers();
        clearIceFields();
        clearCTFFlags();
        dmEndT = !ggOn && !ctfOn ? t + 600 : 0;
        ctfScore = { T: 0, CT: 0 };
        ctfCarry = false;
        ST = {};
        GN = { fumaca: 0, he: 0, flash: 0, inc: 0, barreira: 0, gelo: 0 };
        arm = 0;
        ph = "live";
        rt = 9999;
        planted = false;
        carrier = null;
        bots.forEach((b) => S.remove(b.g));
        bots.length = 0;
        if (!ctfOn && !ggOn && !room) balance();
        const pistol = startPistol(),
          primary = startPrimary();
        inv = { p: primary, s: pistol };
        wk = primary || pistol;
        if (ggOn) {
          ggLv = 0;
          myTeam = "GG:" + (myPeerId() || "local");
          if (room) room.presence({ tm: myTeam });
          inv = { p: GGL[0], s: GGL[0] };
          wk = GGL[0];
        }
        ROS = [{ name: "Você", team: ggOn ? "T" : myTeam, peer: myPeerId() }];
        respawn();
        rq = [];
        if (soloDM) spawnDM();
        if (ctfOn) initCTF();
        banner(
          ctfOn
            ? "PEGA-BANDEIRA · CAPTURE 3 VEZES"
            : ggOn
              ? "GUN GAME · mate para trocar de arma"
              : "ONLINE · [B] abre a loja a qualquer hora",
          2500,
        );
      }
      function onlineTick() {
        if (!room || state !== "play") return;
        if (t > nextPing) {
          nextPing = t + 2;
          room.emit("pi", { id: myPeerId(), t: performance.now() });
        }
        if (mode === "online" && !alive && t > dieT) respawn();
        if (t > nextNet) {
          nextNet = t + 0.07;
          room.presence(
            Object.assign(hostSnap(), {
              x: +pos.x.toFixed(2),
              z: +pos.z.toFixed(2),
              y: +pos.y.toFixed(2),
              ry: +yaw.toFixed(3),
              hp: Math.ceil(hp),
              al: alive ? 1 : 0,
              w: wk,
              n: myName,
              tm: myTeam,
              spec: spectator ? 1 : 0,
              ag: equippedAgentSkin(myTeam),
              sd: stepN,
              mn: Math.round(money),
              sh: shT && t < shT ? 1 : 0,
              use: keys[BIND.use] ? 1 : 0,
              kit: kit ? 1 : 0,
              cf: ctfNetworkMode() && amHost ? ctfSnapshot() : null,
              m: 1,
            }),
          );
        }
        const seen = {};
        room.peers().forEach((p) => {
          if (p.sameTab) return;
          const q = p.presence;
          if (typeof q.x !== "number" || !q.m) return;
          seen[p.peer] = 1;
          let r = rem[p.peer];
          if (!r) {
            r = rem[p.peer] = mkAvatar(
              esc(q.n) || "Jogador",
              q.tm,
              ggOn ? ggColor(p.peer) : undefined,
              q.ag,
            );
            r.ix = ++rix;
            r.peer = p.peer;
            r.body.userData.rp = r.head.userData.rp = p.peer;
            r.head.userData.head = 1;
            r.g.position.set(q.x, 0, q.z);
          }
          r.al = !!q.al;
          r.bb.visible = !!q.sh;
          r.hp = +q.hp || 0;
          r.mn = +q.mn || 0;
          r.lb.visible = !ggOn && q.tm === myTeam;
          setThirdPersonWeapon(r.weapon, q.w);
          const team = ggOn ? "GG:" + p.peer : q.tm;
          const agent = skinDefinition(q.ag),
            color = ggOn
              ? ggColor(p.peer)
              : agent
                ? agent.color
                : q.tm === "T"
                  ? 0xff8a3d
                  : 0x2a5bd7;
          if (
            r.tm !== team ||
            r.agentId !== (q.ag || "") ||
            r.color !== color
          ) {
            r.tm = team;
            r.agentId = q.ag || "";
            r.color = color;
            r.body.material.color.setHex(color);
            r.ring.material.color.setHex(color);
          }
          if (q.sd !== undefined && r.sd !== q.sd) {
            const dd = Math.hypot(q.x - pos.x, q.z - pos.z);
            if (r.sd !== undefined && dd < 26) {
              const onIce = inIceField(r.g.position.x, r.g.position.z);
              playSfx(
                onIce ? "ice-footstep" : "footstep",
                (onIce ? 0.13 : 0.1) * (1 - dd / 26),
                true,
                r.g.position,
                1,
              );
            }
            r.sd = q.sd;
          }
          r.g.visible = r.al;
          r.n = esc(q.n) || "Jogador";
          const previousX = r.g.position.x,
            previousZ = r.g.position.z;
          r.g.position.x += (q.x - r.g.position.x) * 0.35;
          r.g.position.z += (q.z - r.g.position.z) * 0.35;
          push(r.g.position, 0.55);
          animateFeet(
            r.feet,
            Math.hypot(r.g.position.x - previousX, r.g.position.z - previousZ) >
              0.001,
            t * 9 + r.ix,
          );
          animateThirdPersonWeapon(
            r.weapon,
            Math.hypot(r.g.position.x - previousX, r.g.position.z - previousZ) >
              0.001,
            t * 9 + r.ix,
          );
          r.g.position.y = Math.max(0, (+q.y || 1.7) - 1.7);
          r.g.rotation.y = (+q.ry || 0) + Math.PI;
        });
        Object.keys(rem).forEach((id) => {
          if (!seen[id]) {
            S.remove(rem[id].g);
            delete rem[id];
          }
        });
        if (isClassicGame()) {
          ROS.forEach((x) => {
            if (x.name === "Você") x.team = myTeam;
          });
          Object.values(rem).forEach((r) => {
            let row = ROS.find((x) => x.peer === r.peer);
            if (!row) ROS.push({ name: r.n, team: r.tm, peer: r.peer });
            else {
              row.name = r.n;
              row.team = r.tm;
            }
          });
          Object.values(rb).forEach((r) => {
            let row = ROS.find((x) => x.name === r.n);
            if (!row) ROS.push({ name: r.n, team: r.tm });
            else row.team = r.tm;
          });
        } else if (mode === "surv") {
          Object.values(rem).forEach((r) => {
            const team = r.tm === myTeam ? "T" : "CT";
            let row = ROS.find((x) => x.peer === r.peer);
            if (!row) ROS.push({ name: r.n, team, peer: r.peer });
            else {
              row.name = r.n;
              row.team = team;
            }
          });
        } else
          ROS = [
            { name: "Você", team: ggOn ? "T" : myTeam, peer: myPeerId() },
          ].concat(
            Object.values(rem).map((r) => ({
              name: r.n,
              team: ggOn ? "T" : r.tm === myTeam ? "T" : "CT",
              peer: r.peer,
            })),
            Object.values(rb).map((r) => ({
              name: r.n,
              team: ggOn ? "T" : r.tm === myTeam ? "T" : "CT",
            })),
          );
      }
      function netHit(peer, d, wid, hs, ns = false) {
        if (!room) return;
        room.emit("hit", {
          to: peer,
          d: Math.round(d),
          w: wid,
          n: myName,
          tm: myTeam,
          h: hs ? 1 : 0,
          ns: ns ? 1 : 0,
          by: myPeerId(),
        });
        hitmark(false);
        playSfx("hit", 0.4);
      }
      function netKill(by, as) {
        if (room)
          room.emit("kill", {
            as: (as || []).slice(0, 2),
            a: (by && by.name) || "?",
            w: by && by.w,
            v: myName,
            h: by && by.hs ? 1 : 0,
            ns: by && by.ns ? 1 : 0,
            tm: (by && by.tm) || teamOf(by && by.name),
            vt: myTeam,
            ats: (as || []).map(teamOf),
            by: by && by.peer,
            rn: rnd,
          });
      }
      function netShot(o, e) {
        if (!room || t - lastNS < 0.08) return;
        lastNS = t;
        room.emit("shot", {
          w: wk,
          ox: +o.x.toFixed(2),
          oy: +o.y.toFixed(2),
          oz: +o.z.toFixed(2),
          ex: +e.x.toFixed(2),
          ey: +e.y.toFixed(2),
          ez: +e.z.toFixed(2),
        });
      }
      function bindRoom(host) {
        const boundRoom = room;
        setTimeout(sendAvatar, 1500);
        if (!host && !room.p2p)
          setTimeout(() => {
            if (
              room &&
              !room.p2p &&
              !room.peers().some((p) => p.presence.host && !p.sameTab)
            )
              pst(
                "Não encontrei o host com essa chave. Confira o código e peça para ele gerar a chave antes.",
              );
          }, 4500);
        myTeam = (() => {
          const c = { T: 0, CT: 0 };
          room.peers().forEach((p) => {
            if (
              !p.sameTab &&
              p.presence.tm &&
              ["T", "CT"].includes(p.presence.tm)
            )
              c[p.presence.tm]++;
          });
          return c.T <= c.CT ? "T" : "CT";
        })();
        room.presence({
          n: myName,
          av: myAv,
          tm: myTeam,
          rdy: 1,
          tmReady: 0,
          host: host ? 1 : null,
          gm: host ? ogm : null,
          mp: host ? maps()[mi].n : null,
          mod: host ? classicModifier : null,
        });
        setTimeout(() => {
          if (room && state === "menu") {
            balance();
            room.presence({ tm: myTeam, tmReady: 0 });
          }
        }, 1800);
        room.on("pi", (m) => {
          const d = m.data;
          if (!d || m.sameTab) return;
          room.emit("po", { to: d.id, t: d.t });
        });
        room.on("po", (m) => {
          const d = m.data;
          if (d && d.to === myPeerId() && typeof d.t === "number")
            pings[m.peer] = Math.round(performance.now() - d.t);
        });
        room.on("bh", bhHandler);
        room.on("gr", grHandler);
        room.on("bw", bwHandler);
        room.on("dr", drHandler);
        room.on("av", avHandler);
        room.on("spray", sprayHandler);
        room.on("pk", pkHandler);
        room.on("gg", (m) => {
          const d = m.data;
          if (!d || m.sameTab || mode !== "online" || !ggOn) return;
          ggWin(esc(d.w) || "?");
        });
        room.on("chat", (m) => {
          const d = m.data;
          if (!d || m.sameTab || (d.te && d.tm !== myTeam)) return;
          addChat(
            esc(d.n) || "?",
            d.tm === "CT" ? "CT" : "T",
            String(d.t)
              .replace(/[\u0000-\u001f\u007f]/g, "")
              .slice(0, 120),
            !!d.te,
            m.peer,
          );
        });
        room.on("hit", (m) => {
          const d = m.data;
          if (
            !d ||
            m.sameTab ||
            !(mode === "online" || hostNet || mode === "cnet") ||
            !alive ||
            state !== "play" ||
            d.to !== myPeerId() ||
            (d.tm === myTeam && !CFG.ff)
          )
            return;
          hurt(Math.min(150, +d.d || 0), {
            name: esc(d.n) || "?",
            w: WP[d.w] ? d.w : "rolha",
            tm: d.tm,
            hs: d.h,
            ns: d.ns,
            peer: d.by,
          });
        });
        room.on("kill", (m) => {
          const d = m.data;
          if (!d || m.sameTab) return;
          if (hostNet && !planted && carrier === "p:" + m.peer) {
            const p = room.peers().find((x) => x.peer === m.peer);
            dropBomb(+(p && p.presence.x) || 0, +(p && p.presence.z) || 0);
          }
          const nz = (x) => {
              x = esc(x) || "?";
              return x === myName ? "Você" : x;
            },
            a = nz(d.a),
            v = nz(d.v),
            as = (Array.isArray(d.as) ? d.as : []).slice(0, 2).map(nz),
            teams = { [a]: d.tm, [v]: d.vt };
          as.forEach(
            (n, i) => (teams[n] = Array.isArray(d.ats) ? d.ats[i] : undefined),
          );
          if (d.rn === undefined || d.rn === rnd)
            recordKill(a, v, d.tm, d.vt, d.by, m.peer);
          ggKill(d);
          kf(
            a,
            WP[d.w] ? d.w : "rolha",
            v,
            !!d.h,
            as,
            !!d.sm,
            !!d.bl,
            teams,
            !!d.ns,
          );
        });
        room.on("shot", (m) => {
          const d = m.data;
          if (
            !d ||
            m.sameTab ||
            !(mode === "online" || hostNet || mode === "cnet") ||
            state !== "play"
          )
            return;
          const V = (a, b, c) => new THREE.Vector3(+a || 0, +b || 0, +c || 0);
          tracer(V(d.ox, d.oy, d.oz), V(d.ex, d.ey, d.ez), 0xffffff);
          wfx(WP[d.w] || WP.m4, 0.5, {
            x: +d.ox || 0,
            y: +d.oy || 0,
            z: +d.oz || 0,
          });
        });
        room.onPeers(() => {
          if (room !== boundRoom) return;
          const peers = boundRoom.peers();
          if (
            !amHost &&
            boundRoom.p2p &&
            !peers.some((p) => p.presence.host && !p.sameTab)
          ) {
            room = null;
            amHost = false;
            roomCode = "";
            lastGo = 0;
            pst("O host saiu da sala. Use um novo convite para entrar novamente.");
            showMenu();
            return;
          }
          const sig = boundRoom
            .peers()
            .map(
              (p) =>
                p.peer +
                (p.presence.n || "") +
                (p.presence.mp || "") +
                (p.presence.gm || "") +
                (p.presence.mod || "") +
                (p.presence.av || ""),
            )
            .join();
          if (sig !== lastSig) {
            lastSig = sig;
            setTimeout(sendAvatar, 600);
            if (state === "menu" && lmode === "online") showMenu();
          }
          const hh = boundRoom
            .peers()
            .find((p) => p.presence.host && !p.sameTab);
          if ($("teamPick").classList.contains("show"))
            renderTeamPickPlayers();
          if (
            hh &&
            hh.presence.go &&
            hh.presence.go !== lastGo &&
            !amHost &&
            state === "menu"
          ) {
            lastGo = hh.presence.go;
            startFromHost(hh.presence);
          }
        });
        showMenu();
      }
