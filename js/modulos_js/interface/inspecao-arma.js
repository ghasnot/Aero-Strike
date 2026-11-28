// inspecionar arma (F)
      let inspT = -1,
        inspW = "";
      function inspectGun() {
        const w = WP[wk];
        if (
          state !== "play" ||
          !alive ||
          bmo ||
          pauseUI ||
          reloading ||
          scoped ||
          w.gr ||
          inspT >= 0
        )
          return;
        inspT = performance.now();
        inspW = wk;
      }
      function inspectApply() {
        if (inspT < 0) return;
        const k = (performance.now() - inspT) / 1800,
          kn = !!WP[wk].kn;
        if (
          k >= 1 ||
          !alive ||
          reloading ||
          lmb ||
          scoped ||
          bmo ||
          wk !== inspW
        ) {
          inspT = -1;
          gun.rotation.y = gun.rotation.z = 0;
          return;
        }
        const e = Math.sin(Math.PI * k),
          w = Math.sin(k * Math.PI * 2),
          g = kn ? knifeG : gun;
        g.position.x -= 0.1 * e;
        g.position.y += 0.03 * e;
        g.position.z += 0.05 * e;
        if (kn) {
          g.rotation.y += -0.7 * e;
          g.rotation.z += 0.9 * w * e;
          g.rotation.x += 0.3 * e;
        } else {
          g.rotation.y = -0.9 * e;
          g.rotation.z = 0.7 * w * e;
          g.rotation.x += 0.35 * e;
        }
      }
