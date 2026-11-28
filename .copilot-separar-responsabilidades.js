const fs = require("fs");
const path = require("path");

const base = path.join("js", "modulos_js");

function separar(arquivo, cortes, prefixo) {
  const origem = path.join(base, arquivo);
  if (!fs.existsSync(origem)) {
    return [];
  }

  const texto = fs.readFileSync(origem, "utf8");
  const posicoes = cortes
    .map((item) => ({
      ...item,
      indice: texto.indexOf(item.marcador),
    }))
    .filter((item) => item.indice >= 0)
    .sort((a, b) => a.indice - b.indice);

  const criados = [];
  let inicio = 0;
  let anterior = null;

  for (const posicao of posicoes) {
    if (posicao.indice <= inicio) continue;

    if (anterior) {
      fs.writeFileSync(
        anterior.destino,
        texto.slice(inicio, posicao.indice).trimEnd() + "\n",
        "utf8",
      );
      criados.push(anterior.nome);
    }

    anterior = posicao;
    inicio = posicao.indice;
  }

  if (anterior) {
    fs.writeFileSync(
      anterior.destino,
      texto.slice(inicio).trimEnd() + "\n",
      "utf8",
    );
    criados.push(anterior.nome);
  }

  fs.unlinkSync(origem);
  return criados;
}

separar("armas/armas-combate.js", [
  { marcador: "// arma", nome: "armas-bolhas.js", destino: path.join(base, "armas", "armas-bolhas.js") },
  { marcador: "// estado", nome: "armas-jogador.js", destino: path.join(base, "armas", "armas-jogador.js") },
  { marcador: "const PMC =", nome: "estado-combate.js", destino: path.join(base, "armas", "estado-combate.js") },
], "armas");

separar("armas/granadas-areas.js", [
  { marcador: "const BARRIER_TIME =", nome: "modificadores-classicos.js", destino: path.join(base, "armas", "modificadores-classicos.js") },
  { marcador: "let barrierSeq =", nome: "areas-granadas.js", destino: path.join(base, "armas", "areas-granadas.js") },
], "armas");

separar("armas/armas-equipamentos.js", [
  { marcador: "const knifeG =", nome: "armas-granadas-lancamento.js", destino: path.join(base, "armas", "armas-granadas-lancamento.js") },
  { marcador: "function stab(w)", nome: "armas-faca-equipamento.js", destino: path.join(base, "armas", "armas-faca-equipamento.js") },
], "armas");

separar("interface/perfil-sprays.js", [
  { marcador: "// roda de spray", nome: "avatar-perfil.js", destino: path.join(base, "interface", "avatar-perfil.js") },
  { marcador: "// inspecionar arma", nome: "spray-roda.js", destino: path.join(base, "interface", "spray-roda.js") },
  { marcador: "// códigos promocionais", nome: "inspecao-arma.js", destino: path.join(base, "interface", "inspecao-arma.js") },
  { marcador: "const SFX_IDS =", nome: "codigos-promocionais.js", destino: path.join(base, "interface", "codigos-promocionais.js") },
  { marcador: "let soloDM =", nome: "efeitos-sonoros.js", destino: path.join(base, "audio", "efeitos-sonoros.js") },
  { marcador: "let last =", nome: "modo-captura-bandeira.js", destino: path.join(base, "modos", "modo-captura-bandeira.js") },
  { marcador: "function loop(n)", nome: "loop-jogo.js", destino: path.join(base, "sistema", "loop-jogo.js") },
], "interface");

separar("sistema/configuracoes-inventario.js", [
  { marcador: "function addChat", nome: "configuracoes-jogo.js", destino: path.join(base, "sistema", "configuracoes-jogo.js") },
  { marcador: "let pend =", nome: "chat-jogadores.js", destino: path.join(base, "interface", "chat-jogadores.js") },
  { marcador: "const pst =", nome: "rede-p2p.js", destino: path.join(base, "rede", "rede-p2p.js") },
  { marcador: "let pdm =", nome: "painel-rede.js", destino: path.join(base, "rede", "painel-rede.js") },
], "sistema");

separar("itens/inventario-loja.js", [
  { marcador: "function matchMVP", nome: "inventario-loja.js", destino: path.join(base, "itens", "inventario-loja.js") },
  { marcador: "function kf", nome: "recompensas-partida.js", destino: path.join(base, "modos", "recompensas-partida.js") },
  { marcador: "function bloop", nome: "killfeed-interface.js", destino: path.join(base, "interface", "killfeed-interface.js") },
], "itens");

separar("itens/drops-itens.js", [
  { marcador: "function askName", nome: "drops-itens.js", destino: path.join(base, "itens", "drops-itens.js") },
  { marcador: "$(\"lbs\")", nome: "nome-jogador.js", destino: path.join(base, "interface", "nome-jogador.js") },
], "itens");

separar("rede/rede-online.js", [
  { marcador: "let pendingTeamMap =", nome: "rede-online-conexao.js", destino: path.join(base, "rede", "rede-online-conexao.js") },
  { marcador: "function startBtn", nome: "selecao-times.js", destino: path.join(base, "interface", "selecao-times.js") },
], "rede");

separar("modos/gun-game-pausa.js", [
  { marcador: "let pauseUI =", nome: "gun-game.js", destino: path.join(base, "modos", "gun-game.js") },
  { marcador: "const grHandler =", nome: "menu-pausa.js", destino: path.join(base, "interface", "menu-pausa.js") },
  { marcador: "const bwHandler =", nome: "rede-granadas-barreiras.js", destino: path.join(base, "rede", "rede-granadas-barreiras.js") },
], "modos");

console.log("Separação por responsabilidade concluída.");
