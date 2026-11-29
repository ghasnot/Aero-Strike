const arquivosDoJogo = [
  "sistema/inicializacao-jogo.js",
  "mundo/mundo-cenario.js",
  "mundo/arena-bolhas.js",
  "armas/armas-bolhas.js",
  "armas/armas-jogador.js",
  "armas/estado-combate.js",
  "mundo/mapas-geracao.js",
  "interface/interface-loja.js",
  "armas/modificadores-classicos.js",
  "armas/areas-granadas.js",
  "armas/armas-granadas-lancamento.js",
  "armas/armas-faca-equipamento.js",
  "interface/menus-inicio.js",
  "mundo/editor-mapas.js",
  "rede/rede-online-conexao.js",
  "interface/selecao-times.js",
  "sistema/configuracoes-jogo.js",
  "interface/chat-jogadores.js",
  "rede/rede-p2p.js",
  "rede/painel-rede.js",
  "itens/inventario-loja.js",
  "modos/recompensas-partida.js",
  "interface/killfeed-interface.js",
  "audio/musica-som.js",
  "modos/modos-partida.js",
  "armas/mira-personalizada.js",
  "modos/gun-game.js",
  "interface/menu-pausa.js",
  "rede/rede-granadas-barreiras.js",
  "itens/drops-itens.js",
  "interface/nome-jogador.js",
  "interface/avatar-perfil.js",
  "interface/spray-roda.js",
  "interface/inspecao-arma.js",
  "interface/codigos-promocionais.js",
  "audio/efeitos-sonoros.js",
  "modos/modo-captura-bandeira.js",
  "sistema/loop-jogo.js",
];

function carregarModulo(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = resolve;
    script.onerror = () =>
      reject(new Error("Não foi possível carregar o módulo: " + src));
    document.head.appendChild(script);
  });
}

async function carregarModulos(modulos, atualizarProgresso) {
  await Promise.all(
    modulos.map((modulo) =>
      carregarModulo("js/modulos_js/" + modulo).then(atualizarProgresso),
    ),
  );
}

async function carregarCodigosPromo() {
  const response = await fetch("data/codigos-promocionais.json");
  if (!response.ok) {
    throw new Error(
      "Não foi possível carregar os códigos promocionais: HTTP " +
        response.status,
    );
  }
  const codigos = await response.json();
  if (!codigos || typeof codigos !== "object" || Array.isArray(codigos)) {
    throw new Error("O arquivo de códigos promocionais tem formato inválido.");
  }
  window.AERO_PROMO_CODES = codigos;
}

async function iniciarJogo() {
  const promoIndex = arquivosDoJogo.indexOf(
    "interface/codigos-promocionais.js",
  );
  if (promoIndex < 0) {
    throw new Error("O módulo de códigos promocionais não foi registrado.");
  }

  const total = arquivosDoJogo.length;
  let carregados = 0;
  const atualizarProgresso = () => {
    carregados++;
    document.getElementById("splash-status").textContent =
      "Carregando módulos (" + carregados + "/" + total + ")...";
  };

  document.getElementById("splash-status").textContent =
    "Carregando dados e módulos...";
  await Promise.all([
    carregarCodigosPromo(),
    carregarModulos(arquivosDoJogo.slice(0, promoIndex), atualizarProgresso),
  ]);
  await carregarModulos(
    arquivosDoJogo.slice(promoIndex),
    atualizarProgresso,
  );
  window.AERO_GAME_READY = true;
  setGun();
}

iniciarJogo().catch((erro) => {
  console.error("Erro ao iniciar o jogo:", erro);
  const status = document.getElementById("splash-status");
  status.textContent = "Não foi possível iniciar o jogo: " + erro.message;
  status.classList.add("error");
  document.getElementById("splash-retry").hidden = false;
});

document.getElementById("splash-retry").addEventListener("click", () =>
  location.reload(),
);
