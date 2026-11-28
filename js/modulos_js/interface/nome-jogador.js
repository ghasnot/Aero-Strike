function askName() {
        const u = $("un");
        u.style.display = "flex";
        $("unin").focus();
        const ok = () => {
          const v = esc($("unin").value).trim();
          if (!v) return;
          myName = v;
          try {
            localStorage.setItem("aeroNick", v);
          } catch (e) {}
          u.style.display = "none";
          showMenu();
        };
        $("unok").onclick = ok;
        $("unin").onkeydown = (e) => {
          if (e.key === "Enter") ok();
        };
      }
      $("lbs").onclick = (e) => {
        if (e.target.closest(".cam") || e.target.closest(".sl.me")) {
          cfgTab = 5;
          openCfg("lobby");
        }
      };
