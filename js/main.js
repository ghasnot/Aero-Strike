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

async function carregarConteudoCosmetico() {
  const response = await fetch("data/conteudo-cosmetico.json");
  if (!response.ok) {
    throw new Error(
      "Não foi possível carregar o conteúdo cosmético: HTTP " +
        response.status,
    );
  }
  const content = await response.json();
  if (
    !content ||
    content.version !== 1 ||
    !Array.isArray(content.rarities) ||
    !Array.isArray(content.collections) ||
    !Array.isArray(content.knifeModels) ||
    !Array.isArray(content.operations) ||
    !Array.isArray(content.maps) ||
    !Array.isArray(content.avatarSlots) ||
    !Array.isArray(content.avatarItems)
  ) {
    throw new Error("O arquivo de conteúdo cosmético tem formato inválido.");
  }
  const collectionIds = new Set(),
    skinIds = new Set(),
    modelIds = new Set(),
    operationIds = new Set(),
    mapIds = new Set(),
    rarityNames = new Set(),
    vector3 = (value) =>
      Array.isArray(value) &&
      value.length === 3 &&
      value.every((part) => Number.isFinite(part)),
    vector2 = (value) =>
      Array.isArray(value) &&
      value.length === 2 &&
      value.every((part) => Number.isFinite(part));
  for (const rarity of content.rarities) {
    if (
      !rarity ||
      typeof rarity.name !== "string" ||
      !rarity.name ||
      rarityNames.has(rarity.name) ||
      !Number.isInteger(rarity.duplicateCoins) ||
      rarity.duplicateCoins < 0
    ) {
      throw new Error("Configuração inválida para uma raridade.");
    }
    rarityNames.add(rarity.name);
  }
  if (!content.rarities.length) {
    throw new Error("Cadastre pelo menos uma raridade.");
  }
  let totalWeight = 0;
  for (const collection of content.collections) {
    if (
      !collection ||
      typeof collection.id !== "string" ||
      !collection.id ||
      collectionIds.has(collection.id) ||
      typeof collection.name !== "string" ||
      !collection.name ||
      typeof collection.rarity !== "string" ||
      !rarityNames.has(collection.rarity) ||
      !Number.isFinite(collection.weight) ||
      collection.weight <= 0 ||
      !Number.isInteger(collection.color) ||
      collection.color < 0 ||
      collection.color > 0xffffff ||
      !Number.isInteger(collection.accent) ||
      collection.accent < 0 ||
      collection.accent > 0xffffff ||
      typeof collection.pattern !== "string" ||
      !/^[a-z0-9-]+$/.test(collection.pattern) ||
      !Array.isArray(collection.items) ||
      !collection.items.length
    ) {
      throw new Error("Configuração inválida para uma coleção de skins.");
    }
    collectionIds.add(collection.id);
    totalWeight += collection.weight;
    for (const item of collection.items) {
      if (
        !Array.isArray(item) ||
        item.length < 3 ||
        item.length > 4 ||
        typeof item[0] !== "string" ||
        !item[0] ||
        skinIds.has(item[0]) ||
        typeof item[1] !== "string" ||
        !item[1] ||
        typeof item[2] !== "string" ||
        !item[2] ||
        (item[3] !== undefined && typeof item[3] !== "string")
      ) {
        throw new Error("Configuração inválida para uma skin.");
      }
      skinIds.add(item[0]);
    }
  }
  if (!content.collections.length || Math.abs(totalWeight - 100) > 0.001) {
    throw new Error("As chances das coleções de skins devem somar 100%.");
  }
  for (const model of content.knifeModels) {
    if (
      !model ||
      typeof model.id !== "string" ||
      !model.id ||
      modelIds.has(model.id) ||
      typeof model.name !== "string" ||
      !model.name ||
      typeof model.source !== "string" ||
      !model.source ||
      !vector3(model.position) ||
      !vector3(model.rotation) ||
      !Number.isFinite(model.size) ||
      model.size <= 0 ||
      !Number.isInteger(model.price) ||
      model.price < 0 ||
      !rarityNames.has(model.rarity) ||
      (model.skinId !== undefined && typeof model.skinId !== "string") ||
      (model.itemId !== undefined && typeof model.itemId !== "string")
    ) {
      throw new Error("Configuração inválida para um modelo de faca.");
    }
    modelIds.add(model.id);
  }
  if (!modelIds.has("baseball-bat") || !modelIds.has("banana-katana")) {
    throw new Error("Os modelos padrão do taco e da Banana Katana são obrigatórios.");
  }
  for (const operation of content.operations) {
    if (
      !operation ||
      typeof operation.id !== "string" ||
      !operation.id ||
      operationIds.has(operation.id) ||
      typeof operation.name !== "string" ||
      !operation.name ||
      typeof operation.caseName !== "string" ||
      !operation.caseName ||
      !Number.isInteger(operation.price) ||
      operation.price < 0 ||
      typeof operation.artwork !== "string" ||
      !operation.artwork ||
      !Array.isArray(operation.collections) ||
      !operation.collections.length ||
      operation.collections.some(
        (id) => !collectionIds.has(id),
      )
    ) {
      throw new Error("Configuração inválida para uma caixa de operação.");
    }
    operationIds.add(operation.id);
  }
  if (!content.operations.length) {
    throw new Error("Cadastre pelo menos uma caixa de operação.");
  }
  for (const map of content.maps) {
    const meta = map && map.meta,
      validPosition = (position) =>
        vector2(position) &&
        position.every((value) => Math.abs(value) <= 48);
    if (
      !map ||
      typeof map.id !== "string" ||
      !/^[a-z0-9-]+$/.test(map.id) ||
      mapIds.has(map.id) ||
      typeof map.name !== "string" ||
      !map.name ||
      !Array.isArray(map.grid) ||
      map.grid.length !== 24 ||
      map.grid.some(
        (row) => typeof row !== "string" || row.length !== 24 || /[^.#x]/.test(row),
      ) ||
      !meta ||
      meta.N !== 24 ||
      !validPosition(meta.T) ||
      !validPosition(meta.C) ||
      !validPosition(meta.A) ||
      !validPosition(meta.B)
    ) {
      throw new Error("Configuração inválida para um mapa personalizado.");
    }
    mapIds.add(map.id);
  }
  const slotIds = new Set(content.avatarSlots);
  if (
    !content.avatarSlots.length ||
    slotIds.size !== content.avatarSlots.length ||
    !content.avatarSlots.every((slot) => typeof slot === "string" && slot) ||
    !content.avatarItems.every(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        slotIds.has(item.slot) &&
        typeof item.source === "string" &&
        typeof item.anchor === "string" &&
        vector3(item.position) &&
        vector3(item.rotation) &&
        Number.isInteger(item.price) &&
        item.price >= 0 &&
        rarityNames.has(item.rarity) &&
        Number.isFinite(item.scale) &&
        item.scale > 0,
    )
  ) {
    throw new Error("Configuração inválida para itens de avatar.");
  }
  window.AERO_COSMETIC_CONTENT = content;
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
  await Promise.all([carregarCodigosPromo(), carregarConteudoCosmetico()]);
  await carregarModulos(
    arquivosDoJogo.slice(0, promoIndex),
    atualizarProgresso,
  );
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
