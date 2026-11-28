// arma
      const gun = new THREE.Group();
      const gunParts = [];
      const boxGeometryWithWorldScaleUVs = (width, height, depth) => {
        const geometry = new THREE.BoxGeometry(width, height, depth),
          uv = geometry.attributes.uv,
          unit = Math.min(width, height, depth),
          faceSizes = [
            [depth, height],
            [depth, height],
            [width, depth],
            [width, depth],
            [width, height],
            [width, height],
          ];
        faceSizes.forEach(([uSize, vSize], face) => {
          for (let vertex = face * 4; vertex < face * 4 + 4; vertex++)
            uv.setXY(
              vertex,
              uv.getX(vertex) * (uSize / unit),
              uv.getY(vertex) * (vSize / unit),
            );
        });
        uv.needsUpdate = true;
        return geometry;
      };
      [
        [0.1, 0.11, 0.55, 0, 0, 0, 0xffffff],
        [0.05, 0.05, 0.3, 0, 0.02, -0.4, 0x1fb4f5],
        [0.09, 0.16, 0.1, 0, -0.1, 0.12, 0x7dff5a],
      ].forEach(([w, h, d, x, y, z, c]) => {
        const geometry =
          gunParts.length === 0
            ? boxGeometryWithWorldScaleUVs(w, h, d)
            : new THREE.BoxGeometry(w, h, d);
        const m = new THREE.Mesh(geometry, M(c));
        m.position.set(x, y, z);
        gun.add(m);
        gunParts.push(m);
      });
      const weaponModelConfigs = {
          rolha: {
            src: "models/guns/rolha-18/water_gun.glb",
            position: [0.16, -0.18, -0.6],
            rotation: [0, Math.PI / 2, 0],
            size: 0.85,
          },
        },
        weaponModelHolders = new Map(),
        weaponModelLoader = new THREE.GLTFLoader();
      Object.entries(weaponModelConfigs).forEach(([weapon, config]) => {
        const holder = new THREE.Group();
        holder.visible = false;
        gun.add(holder);
        weaponModelHolders.set(weapon, holder);
        weaponModelLoader.load(
          config.src,
          ({ scene }) => {
            const bounds = new THREE.Box3().setFromObject(scene),
              size = bounds.getSize(new THREE.Vector3()),
              center = bounds.getCenter(new THREE.Vector3()),
              model = new THREE.Group();
            scene.position.sub(center);
            model.rotation.set(...config.rotation);
            model.scale.setScalar(
              config.size / Math.max(size.x, size.y, size.z),
            );
            scene.traverse((part) => {
              if (part.isMesh) {
                part.castShadow = true;
                part.frustumCulled = false;
              }
            });
            model.add(scene);
            holder.position.set(...config.position);
            holder.add(model);
            if (window.AERO_GAME_READY) setGun();
          },
          undefined,
          (error) =>
            console.error("Falha ao carregar modelo da arma " + weapon + ":", error),
        );
      });
      cam.add(gun);
