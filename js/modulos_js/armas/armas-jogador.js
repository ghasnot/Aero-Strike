// arma
      const gun = new THREE.Group();
      const gunParts = [];
      [
        [0.1, 0.11, 0.55, 0, 0, 0, 0xffffff],
        [0.05, 0.05, 0.3, 0, 0.02, -0.4, 0x1fb4f5],
        [0.09, 0.16, 0.1, 0, -0.1, 0.12, 0x7dff5a],
      ].forEach(([w, h, d, x, y, z, c]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c));
        m.position.set(x, y, z);
        gun.add(m);
        gunParts.push(m);
      });
      const rolhaModelHolder = new THREE.Group();
      rolhaModelHolder.visible = false;
      gun.add(rolhaModelHolder);
      new THREE.GLTFLoader().load(
        "models/guns/rolha-18/water_gun.glb",
        ({ scene }) => {
          const bounds = new THREE.Box3().setFromObject(scene),
            size = bounds.getSize(new THREE.Vector3()),
            center = bounds.getCenter(new THREE.Vector3()),
            model = new THREE.Group();
          scene.position.sub(center);
          model.rotation.y = Math.PI / 2;
          model.scale.setScalar(0.85 / Math.max(size.x, size.y, size.z));
          scene.traverse((part) => {
            if (part.isMesh) {
              part.castShadow = true;
              part.frustumCulled = false;
            }
          });
          model.add(scene);
          rolhaModelHolder.position.set(0.16, -0.18, -0.6);
          rolhaModelHolder.add(model);
          setGun();
        },
        undefined,
        (error) => console.error("Falha ao carregar o modelo da Rolha-18:", error),
      );
      cam.add(gun);
