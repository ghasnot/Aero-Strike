let drops = [],
  kit = false,
  pkCool = 0;
const ICK =
  '<svg viewBox="0 0 44 16"><path d="M6 2l15 6-15 6 3.5-6z"/><path d="M38 2L23 8l15 6-3.5-6z"/><circle cx="22" cy="8" r="2"/></svg>';
function spawnDrop(did, id, x, z) {
  if (!WP[id] || drops.some((d) => d.did === did)) 
  {
    return;
  }
  if (drops.length > 30) {
    rmDrop(drops[0].did);
  }
  const w = WP[id],
    g = new THREE.Group(),
    b = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.22, 0.95),
      M(CC[w.c] || 0xffffff),
    ),
    lb = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: cv(256, 64, (c) => {
          c.font = "bold 30px sans-serif";
          c.textAlign = "center";
          c.lineWidth = 6;
          c.strokeStyle = "#06466e";
          c.fillStyle = "#fff";
          c.strokeText(w.n, 128, 42);
          c.fillText(w.n, 128, 42);
        }),
        transparent: true,
        depthTest: false,
      }),
    );
  b.position.y = 0.25;
  lb.scale.set(2.6, 0.65, 1);
  lb.position.y = 1.2;
  g.add(b, lb);
  g.position.set(x, 0, z);
  S.add(g);
  drops.push({
    did,
    id,
    x,
    z,
    g,
    b,
    y: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    mv: false,
  });
}
function rmDrop(did) {
  const i = drops.findIndex((d) => d.did === did);
  if (i >= 0) {
    S.remove(drops[i].g);
    drops.splice(i, 1);
  }
}
function clearDrops() {
  drops.forEach((d) => S.remove(d.g));
  drops.length = 0;
}
function dropAt(id, x, z) {
  {
    const pp = { x, z };
    push(pp, 0.5);
    x = pp.x;
    z = pp.z;
  }
  const did = (myName || "p") + "-" + Math.floor(Math.random() * 1e7);
  spawnDrop(did, id, x, z);
  if (netOn()) {
    room.emit("dr", { did, id, x: +x.toFixed(2), z: +z.toFixed(2) });
  }
}
const drHandler = (m) => {
    const d = m.data;
    if (!d || m.sameTab || !netOn()) {
      return;
    }
    spawnDrop(String(d.did).slice(0, 40), d.id, +d.x || 0, +d.z || 0);
  },
  pkHandler = (m) => {
    const d = m.data;
    if (!d || m.sameTab) {
      return;
    }
    rmDrop(String(d.did).slice(0, 40));
  };
function pickNear() {
  if (!alive || ph === "end" || ggOn) {
    return null;
  }
  let b = null,
    bd = 2;
  for (const d of drops) {
    const q = Math.hypot(d.x - pos.x, d.z - pos.z);
    if (q < bd) {
      bd = q;
      b = d;
    }
  }
  return b;
}
function pickUp(d) {
  const w = WP[d.id],
    old = w.c === 1 ? inv.s : inv.p;
  if (old && old !== "rolha" && old !== d.id) {
    dropAt(old, pos.x + 1.2, pos.z);
  }
  if (w.c === 1) {
    inv.s = d.id;
  } else {
    inv.p = d.id;
  }
  equip(d.id);
  rmDrop(d.did);
  if (netOn()) {
    room.emit("pk", { did: d.did });
  }
  banner("Pegou: " + w.n, 900);
}
function drop() {
  if (!alive || ggOn) {
    return;
  }
  const id = wk;
  let ok = false;
  if (id === inv.p) {
    inv.p = null;
    equip(inv.s);
    ok = true;
  } else if (id === inv.s && id !== "rolha") {
    inv.s = "rolha";
    equip("rolha");
    ok = true;
  }
  if (!ok) {
    return;
  }
  banner("Arma solta", 900);
  dropAt(id, pos.x - Math.sin(yaw) * 1.6, pos.z - Math.cos(yaw) * 1.6);
}
let PB = [];
const BRG = {
  nova: 18,
  xm: 20,
  cano: 14,
  mini: 30,
  mp7: 32,
  ump: 34,
  confete: 30,
  rolha: 34,
  canudo: 38,
  cola: 36,
  mola: 30,
  deagle: 42,
  rev: 42,
  ak: 50,
  m4: 50,
  m4s: 50,
  pipoca: 46,
  luneta: 60,
  awp: 75,
  ssg: 70,
  teco: 65,
  mang: 50,
  neg: 48,
};
function sellAt(ci, i) {
  if (ggOn || (ph !== "freeze" && mode !== "online")) {
    return;
  }
  const it = marketItems(ci)[i - 1];
  if (!it || !it[2]) {
    return;
  }
  const k = PB.findIndex((x) => x[0] === it[2]);
  if (k < 0) {
    return;
  }
  const id = it[2];
  let ok = false;
  if (id === "vest") {
    if (arm > 0) {
      arm = 0;
      ok = true;
    }
  } else if (id === "kit") {
    if (kit) {
      kit = false;
      ok = true;
    }
  } else if (GR[id]) {
    if (GN[id] > 0) {
      GN[id]--;
      ok = true;
      if (wk === id && GN[id] <= 0) {
        equip(inv.p || inv.s || "rolha");
      }
    }
  } else if (WP[id]) {
    if (inv.p === id) {
      inv.p = null;
      ok = true;
    } else if (inv.s === id && id !== "rolha") {
      inv.s = "rolha";
      ok = true;
    }
    if (ok && wk === id) {
      equip(inv.p || inv.s || "rolha");
    }
  }
  if (ok) {
    money = Math.min(16000, money + PB[k][1]);
    PB.splice(k, 1);
    playSfx("ui-success", 0.08);
    banner("Item vendido: +$" + it[1], 900);
  }
}
$("buy").addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const b = e.target.closest("[data-b]");
  if (b) {
    sellAt(+b.dataset.c, +b.dataset.b);
  }
});
