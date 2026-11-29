// ===== AJUSTES =====
const TEMP_CALOR = 22;      // a partir daqui o fundo fica laranja
const LUZ_SOL = 50;         // a partir daqui (%) é ENSOLARADO
const LUZ_NOITE = 10;       // abaixo disso (%) é NOITE; entre os dois, NUBLADO

// Teste: /estacao/?temp=15&umidade=40&chuva=1&luz=60
const teste = new URLSearchParams(location.search);

function mostrar(id, texto) {
  document.getElementById(id).textContent = texto;
}

// valor do teste, se houver; senão, o valor da estação
function ler(d, nome, parametro) {
  if (teste.has(parametro)) return teste.get(parametro);
  return d[nome] ? d[nome].valor : null;
}

function aplicar(d) {
  const temp = ler(d, "temperatura", "temp");
  if (temp !== null) {
    mostrar("valor-temperatura", Math.round(temp) + "°C");
    document.body.dataset.temp = Number(temp) >= TEMP_CALOR ? "calor" : "frio";
  }

  const umidade = ler(d, "umidade", "umidade");
  if (umidade !== null) {
    mostrar("valor-umidade", Math.round(umidade) + "%");
    const nivel = Math.min(100, Math.max(0, Number(umidade)));
    document.body.style.setProperty("--umidade", nivel + "%");
  }

  if (d.pressao) mostrar("valor-pressao", Math.round(d.pressao.valor) + " hPa");

  let chuva = d.chuva ? d.chuva.valor !== "SECO" : null;
  if (teste.has("chuva")) chuva = teste.get("chuva") === "1";
  if (chuva !== null) {
    mostrar("valor-chuva", chuva ? "CHOVENDO" : "SEM CHUVA");
    document.body.dataset.chuva = chuva ? "sim" : "nao";
  }

  // o céu depende só do sensor de luz
  const luz = ler(d, "luminosidade", "luz");
  if (luz !== null) {
    let ceu = "NUBLADO";
    if (Number(luz) >= LUZ_SOL) ceu = "ENSOLARADO";
    else if (Number(luz) < LUZ_NOITE) ceu = "NOITE";
    mostrar("valor-ceu", ceu);
    document.body.dataset.ceu = ceu;
  }
}

async function atualizar() {
  try {
    const resposta = await fetch("/estacao/dados/", { cache: "no-store" });
    if (!resposta.ok) throw new Error("servidor");
    aplicar(await resposta.json());
  } catch (erro) {
    console.error(erro);
  }
  setTimeout(atualizar, 2000);
}

atualizar();