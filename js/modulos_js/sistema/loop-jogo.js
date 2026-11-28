let last = performance.now();
      function loop(n) {
        requestAnimationFrame(loop);
        fpsN++;
        if (n - fpsT > 500) {
          fpsV = Math.round((fpsN * 1000) / (n - fpsT));
          fpsN = 0;
          fpsT = n;
          perfTick();
        }
        const dt = Math.min(0.05, (n - last) / 1000);
        last = n;
        if (state === "play") {
          t += dt;
          update(dt);
        } else updateBubbles(dt);
        R.render(S, cam);
      }
      requestAnimationFrame(loop);
      let relockF = false;
      function relock() {
        relockF = true;
        try {
          R.domElement.requestPointerLock();
        } catch (e) {}
      }
      function toggleBuy() {
        if (ggOn) return;
        bmo = !bmo;
        bst = 0;
        if (!cat) cat = 1;
        if (bmo) document.exitPointerLock && document.exitPointerLock();
        else relock();
      }
      document.addEventListener("pointerlockerror", () => {
        if (!relockF) fb = true;
        relockF = false;
      });
      $("buy").addEventListener("click", (e) => {
        const b = e.target.closest("[data-b]");
        if (b) buyAt(+b.dataset.c, +b.dataset.b);
      });
      $("buy").addEventListener("mouseover", (e) => {
        const b = e.target.closest("[data-b]");
        if (b) hov = [+b.dataset.c, +b.dataset.b];
      });
      R.domElement.addEventListener("click", () => {
        if (state === "play" && !locked && !fb && !bmo) relock();
      });
      document.addEventListener("pointerlockchange", () => {
        locked = document.pointerLockElement === R.domElement;
        if (!locked && state === "play" && !fb && !bmo && !pauseUI) {
          escMenu();
        }
      });
      addEventListener("keydown", (e) => {
        if (rebind) {
          e.preventDefault();
          if (e.code !== "Escape") BIND[rebind] = e.code;
          saveCfg();
          rebind = null;
          renderCfg();
          return;
        }
        if (typing) {
          if (e.code === "Enter") {
            e.preventDefault();
            closeChat(true);
          } else if (e.code === "Escape") closeChat(false);
          return;
        }
        if (
          e.code === "Escape" &&
          $("inventoryScreen").classList.contains("show")
        ) {
          closeInventory();
          return;
        }
        if (state === "play" && e.ctrlKey) e.preventDefault();
        keys[e.code] = 1;
        if (e.code === "Space" || e.code === "Tab") e.preventDefault();
        if (state !== "play") return;
        if (e.code === "KeyT" && !e.repeat) sprayDown();
        if (e.code === "KeyF" && !e.repeat) inspectGun();
        if (e.code === "Escape" && bmo) {
          toggleBuy();
          return;
        }
        if (e.code === "KeyV" && !alive) {
          svw = (svw + 1) % 3;
          if (svw === 2) {
            pos.copy(cam.position);
            yaw = cam.rotation.y;
            pitch = cam.rotation.x;
          }
          scp.set(0, 0, 0);
        }
        if (e.code === "Tab") sbShow(1);
        if (e.code === BIND.team) swapTeam();
        if (e.code === "Enter" || e.code === BIND.chatA) {
          e.preventDefault();
          openChat(true);
        }
        if (e.code === BIND.chatT) {
          e.preventDefault();
          openChat(false);
        }
        if (e.code === "CapsLock") rz = !rz;
        if (
          e.code === BIND.buy &&
          (ph === "freeze" || mode === "online" || mode === "train")
        )
          toggleBuy();
        if (e.code === BIND.drop) drop();
        if (bmo && (ph === "freeze" || mode === "online" || mode === "train")) {
          if (e.code === "ArrowRight") {
            cat = (cat % 5) + 1;
            bst = 1;
          }
          if (e.code === "ArrowLeft") {
            cat = ((cat + 3) % 5) + 1;
            bst = 1;
          }
          if (/^Digit[1-9]$/.test(e.code)) {
            const n = +e.code[5];
            if (bst === 0 && n <= 5) {
              cat = n;
              bst = 1;
            } else {
              buyAt(cat, n);
              bst = 0;
            }
          }
          return;
        }
        if (/^Digit[1-4]$/.test(e.code)) slot(+e.code[5]);
        if (e.code === "Escape" && fb && !pauseUI) escMenu();
      });
      addEventListener("keyup", (e) => {
        keys[e.code] = 0;
        if (e.code === "Tab") sbShow(0);
        if (e.code === "KeyT") sprayUp();
      });
      addEventListener("blur", () => sprayCancel());
      addEventListener(
        "wheel",
        (e) => {
          if (state !== "play" || bmo || pauseUI || !alive || !e.deltaY) return;
          e.preventDefault();
          cycleWeapon(e.deltaY > 0 ? 1 : -1);
        },
        { passive: false },
      );
      addEventListener("mousedown", (e) => {
        if (state !== "play" || bmo || pauseUI) return;
        if (!alive && (e.button === 0 || e.button === 2))
          specI += e.button === 0 ? 1 : -1;
        if (e.button === 1) {
          e.preventDefault();
          ping();
        }
        if (e.button === 0) lmb = true;
        if (e.button === 2) rmb = true;
        if (WP[wk].gr && e.button !== 1) {
          gAny = true;
          if (lmb && rmb) gBoth = true;
          else if (lmb) gL = true;
          playSfx("grenade-pin", 0.05);
        }
      });
      addEventListener("mouseup", (e) => {
        if (e.button === 0) lmb = false;
        if (e.button === 2) rmb = false;
        if (gAny && !lmb && !rmb) {
          const m = gBoth ? 1 : gL ? 0 : 2;
          gAny = gBoth = gL = false;
          if (WP[wk].gr) throwG(m);
        }
      });
      addEventListener("contextmenu", (e) => e.preventDefault());
      addEventListener("mousemove", (e) => {
        if (sprayMove(e)) return;
        if (state === "play" && (locked || (fb && rmb))) {
          const m = scoped ? CFG.ssens : 1;
          yaw -= e.movementX * CFG.sens * m;
          pitch -= e.movementY * CFG.sens * m * (CFG.inv ? -1 : 1);
        }
      });
      showMenu();
      let hasN = "";
      try {
        hasN = localStorage.getItem("aeroNick") || "";
      } catch (e) {}
      if (hasN) myName = hasN;
      else askName();
