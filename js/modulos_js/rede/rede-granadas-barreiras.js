const grHandler = (m) => {
        const d = m.data;
        if (!d || m.sameTab || !netOn() || state !== "play") return;
        const id = d.id;
        if (!NC[id]) return;
        const V = (a, b, c) => new THREE.Vector3(+a || 0, +b || 0, +c || 0),
          pr = (room.peers().find((p) => p.peer === m.peer) || { presence: {} })
            .presence,
          nm = d.bn ? String(d.bn).slice(0, 14) : esc(pr.n) || "?",
          mm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), M(NC[id]));
        S.add(mm);
        nades.push({
          m: mm,
          p: V(d.ox, d.oy, d.oz),
          v: V(d.vx, d.vy, d.vz),
          age: 0,
          id,
          rest: false,
          hitg: false,
          team: d.tm === "CT" ? "CT" : "T",
          wallId:
            typeof d.wid === "string" && d.wid.length <= 80 ? d.wid : null,
          by: { name: esc(nm) || "?", peer: m.peer, w: id },
        });
      };
      const bwHandler = (m) => {
        const d = m.data;
        if (
          !d ||
          m.sameTab ||
          !netOn() ||
          state !== "play" ||
          typeof d.id !== "string"
        )
          return;
        if (d.a === "add") makeBarrier(d);
        else if (d.a === "hit") damageBarrier(d.id, Math.min(150, +d.d || 0));
        else if (d.a === "rm") removeBarrier(d.id);
      };
