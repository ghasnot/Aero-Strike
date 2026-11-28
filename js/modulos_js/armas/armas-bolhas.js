// bolhas
      const bub = [];
      for (let i = 0; i < 45; i++) {
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.3 + Math.random() * 0.8, 16, 12),
          M(0xbdf2ff, { transparent: true, opacity: 0.28 }),
        );
        b.position.set(
          (Math.random() - 0.5) * 95,
          Math.random() * 25,
          (Math.random() - 0.5) * 95,
        );
        b.userData.s = 0.3 + Math.random() * 0.8;
        S.add(b);
        bub.push(b);
      }
      function removeBubble(bubble) {
        const i = bub.indexOf(bubble);
        if (i < 0) return;
        S.remove(bubble);
        bubble.geometry.dispose();
        bubble.material.dispose();
        bub.splice(i, 1);
      }
      function spawnDeathBubbles(bot) {
        const p = bot.g.position;
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.random() * 0.3,
            r = 0.2 + Math.random() * 0.3,
            bubble = new THREE.Mesh(
              new THREE.SphereGeometry(0.13 + Math.random() * 0.04, 12, 10),
              new THREE.MeshBasicMaterial({
                color: 0x7fe8ff,
                transparent: true,
                opacity: 0.82,
                depthWrite: false,
              }),
            );
          bubble.position.set(
            p.x + Math.cos(a) * r,
            p.y + 0.85 + Math.random() * 0.35,
            p.z + Math.sin(a) * r,
          );
          bubble.userData.s = 0.45 + Math.random() * 0.4;
          bubble.userData.life = 4;
          bubble.userData.deathBubble = true;
          S.add(bubble);
          bub.push(bubble);
        }
      }
      function updateBubbles(dt) {
        for (let i = bub.length - 1; i >= 0; i--) {
          const bubble = bub[i];
          bubble.position.y += dt * bubble.userData.s;
          if (bubble.userData.deathBubble) {
            bubble.userData.life -= dt;
            bubble.material.opacity = Math.min(
              0.82,
              Math.max(0, bubble.userData.life / 1.2) * 0.82,
            );
            if (bubble.userData.life <= 0) removeBubble(bubble);
          } else if (bubble.position.y > 25) bubble.position.y = 0;
        }
      }
