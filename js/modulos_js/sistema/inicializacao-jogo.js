const $ = (id) => document.getElementById(id);
      const R = new THREE.WebGLRenderer({ antialias: true });
      R.setPixelRatio(Math.min(devicePixelRatio, 2));
      R.setSize(innerWidth, innerHeight);
      $("c").appendChild(R.domElement);
      const S = new THREE.Scene();
      S.fog = new THREE.Fog(0xd9f7ff, 40, 190);
      const cam = new THREE.PerspectiveCamera(
        75,
        innerWidth / innerHeight,
        0.1,
        400,
      );
      cam.rotation.order = "YXZ";
      S.add(cam);
      addEventListener("resize", () => {
        R.setSize(innerWidth, innerHeight);
        cam.aspect = innerWidth / innerHeight;
        cam.updateProjectionMatrix();
      });
      const M = (c, o = {}) =>
        new THREE.MeshPhongMaterial(
          Object.assign({ color: c, shininess: 120, specular: 0xffffff }, o),
        );
      function cv(w, h, fn) {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        fn(c.getContext("2d"), w, h);
        return new THREE.CanvasTexture(c);
      }
