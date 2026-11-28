let pend = null,
        om = "q";
      function p2pName() {
        myName = esc(myName) || "Jogador" + Math.floor(100 + Math.random() * 900);
        try {
          localStorage.setItem("aeroNick", myName);
        } catch (e) {}
      }
      const ICE = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
      const b64e = (u) => {
          let s = "";
          u.forEach((c) => (s += String.fromCharCode(c)));
          return btoa(s);
        },
        b64d = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
      async function zipS(str) {
        const cs = new CompressionStream("deflate-raw"),
          w = cs.writable.getWriter();
        w.write(new TextEncoder().encode(str));
        w.close();
        return new Uint8Array(await new Response(cs.readable).arrayBuffer());
      }
      async function unzipS(u) {
        const ds = new DecompressionStream("deflate-raw"),
          w = ds.writable.getWriter();
        w.write(u);
        w.close();
        return new TextDecoder().decode(
          await new Response(ds.readable).arrayBuffer(),
        );
      }
      async function encD(d) {
        const j = JSON.stringify({ t: d.type, s: d.sdp });
        try {
          return "z" + b64e(await zipS(j));
        } catch (e) {
          return "u" + btoa(unescape(encodeURIComponent(j)));
        }
      }
      async function decD(c) {
        c = c.replace(/\s+/g, "");
        const j =
            c[0] === "z"
              ? await unzipS(b64d(c.slice(1)))
              : decodeURIComponent(escape(atob(c.slice(1)))),
          o = JSON.parse(j);
        return { type: o.t, sdp: o.s };
      }
      const iceDone = (pc) =>
        new Promise((r) => {
          if (pc.iceGatheringState === "complete") return r();
          const f = () => {
            if (pc.iceGatheringState === "complete") {
              pc.removeEventListener("icegatheringstatechange", f);
              r();
            }
          };
          pc.addEventListener("icegatheringstatechange", f);
          setTimeout(r, 4000);
        });
      function mkP2P(host) {
        const o = {
          p2p: 1,
          me: host ? "h" : null,
          pres: host ? { h: {} } : {},
          conns: {},
          hs: {},
          ph: [],
          seq: 0,
          pcs: [],
          incoming: Object.create(null),
        };
        const fire = () =>
            o.ph.forEach((f) => {
              try {
                f();
              } catch (e) {}
            }),
          send = (m, ex) => {
            const s = JSON.stringify(m);
            for (const id in o.conns)
              if (id !== ex)
                try {
                  o.conns[id].send(s);
                } catch (e) {}
          },
          patch = (id, p) => {
            const q = (o.pres[id] = Object.assign({}, o.pres[id]));
            for (const k in p) {
              if (p[k] === null) delete q[k];
              else q[k] = p[k];
            }
          },
          deliver = (t, d, from) =>
            (o.hs[t] || []).forEach((f) =>
              f({ topic: t, data: d, peer: from, sameTab: from === o.me }),
            ),
          sendEvent = (m, ex) => {
            const s = JSON.stringify(m),
              size = 24000;
            if (s.length <= size) {
              send(m, ex);
              return;
            }
            if (s.length > 1200000) return;
            const total = Math.ceil(s.length / size),
              group = String(++o.seq) + "-" + Date.now();
            for (let i = 0; i < total; i++)
              send(
                {
                  k: "ec",
                  id: m.id,
                  t: m.t,
                  g: group,
                  i,
                  c: total,
                  s: s.slice(i * size, (i + 1) * size),
                },
                ex,
              );
          };
        o.fire = fire;
        o.peers = () =>
          o.me
            ? Object.keys(o.pres).map((id) => ({
                peer: id,
                presence: o.pres[id],
                sameTab: id === o.me,
                updatedAt: 0,
              }))
            : [];
        o.presence = (p) => {
          if (!o.me) {
            o.pend = Object.assign(o.pend || {}, p);
            return Promise.resolve();
          }
          patch(o.me, p);
          send({ k: "pr", id: o.me, p });
          fire();
          return Promise.resolve();
        };
        o.emit = (t, d) => {
          deliver(t, d, o.me);
          sendEvent({ k: "ev", id: o.me, t, d });
          return Promise.resolve();
        };
        o.on = (t, f) => {
          (o.hs[t] = o.hs[t] || []).push(f);
          return () => {
            o.hs[t] = o.hs[t].filter((x) => x !== f);
          };
        };
        o.onPeers = (f) => {
          o.ph.push(f);
          return () => {
            o.ph = o.ph.filter((x) => x !== f);
          };
        };
        o.leave = () => {
          o.pcs.forEach((pc) => {
            try {
              pc.close();
            } catch (e) {}
          });
          o.conns = {};
          return Promise.resolve();
        };
        o.recv = (from, s) => {
          let m;
          try {
            m = JSON.parse(s);
          } catch (e) {
            return;
          }
          if (!m || typeof m !== "object") return;
          if (m.k === "ec") {
            if (
              typeof m.id !== "string" ||
              typeof m.t !== "string" ||
              typeof m.g !== "string" ||
              m.g.length > 80 ||
              !Number.isInteger(m.i) ||
              !Number.isInteger(m.c) ||
              m.c < 2 ||
              m.c > 50 ||
              m.i < 0 ||
              m.i >= m.c ||
              typeof m.s !== "string" ||
              m.s.length > 24000
            )
              return;
            const key = from + "|" + m.g;
            let part = o.incoming[key];
            if (!part) {
              if (Object.keys(o.incoming).length >= 8) return;
              part = o.incoming[key] = {
                id: m.id,
                t: m.t,
                c: m.c,
                a: new Array(m.c),
                n: 0,
                timer: setTimeout(() => delete o.incoming[key], 10000),
              };
            }
            if (part.id !== m.id || part.t !== m.t || part.c !== m.c) return;
            if (part.a[m.i] === undefined) {
              part.a[m.i] = m.s;
              part.n++;
            }
            if (part.n === part.c) {
              clearTimeout(part.timer);
              delete o.incoming[key];
              const data = part.a.join("");
              if (data.length <= 1200000) o.recv(from, data);
            }
          } else if (m.k === "hi" && !host) {
            o.me = m.id;
            o.pres = m.pres || {};
            o.pres[o.me] = Object.assign(o.pres[o.me] || {}, o.pend || {});
            send({ k: "pr", id: o.me, p: o.pres[o.me] });
            fire();
          } else if (m.k === "pr") {
            if (host) {
              patch(from, m.p);
              send({ k: "pr", id: from, p: m.p }, from);
            } else patch(m.id, m.p);
            fire();
          } else if (m.k === "ev") {
            deliver(m.t, m.d, host ? from : m.id);
            if (host) sendEvent({ k: "ev", id: from, t: m.t, d: m.d }, from);
          } else if (m.k === "left" && !host) {
            delete o.pres[m.id];
            fire();
          }
        };
        o.attach = (id, dc) => {
          o.conns[id] = dc;
          dc.onmessage = (e) => o.recv(id, e.data);
          dc.onclose = () => {
            delete o.conns[id];
            if (host) {
              delete o.pres[id];
              send({ k: "left", id });
              fire();
            } else {
              o.pres = {};
              fire();
            }
          };
        };
        return o;
      }
      async function p2pInvite(o) {
        const pc = new RTCPeerConnection(ICE),
          dc = pc.createDataChannel("g"),
          id = "p" + ++o.seq;
        o.pcs.push(pc);
        o.attach(id, dc);
        dc.onopen = () => {
          o.pres[id] = {};
          try {
            dc.send(JSON.stringify({ k: "hi", id, pres: o.pres }));
          } catch (e) {}
          o.fire();
        };
        await pc.setLocalDescription(await pc.createOffer());
        await iceDone(pc);
        return {
          code: await encD(pc.localDescription),
          accept: async (a) => {
            await pc.setRemoteDescription(await decD(a));
          },
        };
      }
      async function p2pAnswer(o, offer) {
        const pc = new RTCPeerConnection(ICE);
        o.pcs.push(pc);
        pc.ondatachannel = (e) => o.attach("h", e.channel);
        await pc.setRemoteDescription(await decD(offer));
        await pc.setLocalDescription(await pc.createAnswer());
        await iceDone(pc);
        return encD(pc.localDescription);
      }
