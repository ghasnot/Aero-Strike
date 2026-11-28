let pauseUI = false;
      const netOn = () =>
          !!room && (mode === "online" || hostNet || mode === "cnet"),
        netPlay = netOn;
      function pauseOv() {
        if (netPlay())
          showOv("MENU", "A partida continua para os outros jogadores", [
            ["CONTINUAR", resumeNet],
            ["CONFIGURAÇÕES", () => openCfg("pause")],
            ["SAIR DA PARTIDA", toMenu],
          ]);
        else
          showOv("PAUSADO", "Pronto para voltar?", [
            ["CONTINUAR", resume],
            ["CONFIGURAÇÕES", () => openCfg("pause")],
            ["MENU", toMenu],
          ]);
      }
      function escMenu() {
        lmb = false;
        rmb = false;
        if (netPlay()) pauseUI = true;
        else state = "pause";
        pauseOv();
      }
      function resumeNet() {
        pauseUI = false;
        $("ov").classList.remove("show");
        lock();
      }
