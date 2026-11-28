// céu, luz, chão
      const sky = new THREE.Mesh(
        new THREE.SphereGeometry(250, 24, 16),
        new THREE.MeshBasicMaterial({
          side: THREE.BackSide,
          fog: false,
          map: cv(2, 256, (x, w, h) => {
            const g = x.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, "#1e90ff");
            g.addColorStop(0.35, "#6cc8ff");
            g.addColorStop(0.5, "#d9f7ff");
            g.addColorStop(1, "#d9f7ff");
            x.fillStyle = g;
            x.fillRect(0, 0, w, h);
          }),
        }),
      );
      S.add(sky);
      S.add(new THREE.HemisphereLight(0xcdeeff, 0x7be37b, 0.95));
      const sun = new THREE.DirectionalLight(0xffffff, 0.8);
      sun.position.set(20, 40, 10);
      S.add(sun);
      const gt = cv(128, 128, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#5fdc5a");
        g.addColorStop(1, "#9cf06a");
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        x.fillStyle = "rgba(255,255,255,.14)";
        x.fillRect(0, 0, 64, 64);
        x.fillRect(64, 64, 64, 64);
      });
      gt.wrapS = gt.wrapT = THREE.RepeatWrapping;
      gt.repeat.set(45, 45);
      const gnd = new THREE.Mesh(
        new THREE.PlaneGeometry(300, 300),
        M(0xffffff, { map: gt, shininess: 40 }),
      );
      gnd.rotation.x = -Math.PI / 2;
      S.add(gnd);
      const ct = cv(128, 128, (x) => {
        const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
        g.addColorStop(0, "rgba(255,255,255,.95)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, 128, 128);
      });
      for (let i = 0; i < 16; i++) {
        const s = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: ct,
            fog: false,
            transparent: true,
            opacity: 0.9,
          }),
        );
        const a = Math.random() * 6.28,
          r = 70 + Math.random() * 90;
        s.position.set(
          Math.cos(a) * r,
          25 + Math.random() * 50,
          Math.sin(a) * r,
        );
        s.scale.set(60 + Math.random() * 40, 22 + Math.random() * 10, 1);
        S.add(s);
      }
