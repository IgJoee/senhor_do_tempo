// ===== AJUSTES =====
const TEMP_FRIO = 15;       // nesta temperatura (ou menos) fica todo azul
const TEMP_MEDIA = 25;      // meio termo entre azul e laranja
const TEMP_CALOR = 30;      // nesta temperatura (ou mais) fica todo laranja
const LUZ_SOL = 50;         // a partir daqui (%) é ENSOLARADO
const LUZ_NOITE = 10;       // abaixo disso (%) é NOITE; entre os dois, NUBLADO

const AR_MODERADO = 100;    // gas_adc a partir daqui é MODERADA
const AR_RUIM = 121;        // acima disso é RUIM

// Teste: /estacao/?temp=15&umidade=40&chuva=1&luz=60&gas=500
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
    // 0% = frio, 50% = média, 100% = calor
    const t = Number(temp);
    const calor = t <= TEMP_MEDIA
      ? (t - TEMP_FRIO) / (TEMP_MEDIA - TEMP_FRIO) * 50
      : 50 + (t - TEMP_MEDIA) / (TEMP_CALOR - TEMP_MEDIA) * 50;
    document.body.style.setProperty("--calor", Math.min(100, Math.max(0, calor)) + "%");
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

function aplicarAr(d) {
  const gas = ler(d, "gas_adc", "gas");
  if (gas === null) return;
  let nivel = "BOA";
  if (Number(gas) > AR_RUIM) nivel = "RUIM";
  else if (Number(gas) >= AR_MODERADO) nivel = "MODERADA";
  mostrar("valor-ar", nivel);
  document.body.dataset.ar = nivel;
}

if (teste.has("gas")) aplicarAr({});

async function atualizar() {
  try {
    const resposta = await fetch("/estacao/dados/", { cache: "no-store" });
    if (!resposta.ok) throw new Error("servidor");
    const dados = await resposta.json();
    aplicar(dados);
    aplicarAr(dados);
  } catch (erro) {
    console.error(erro);
  }
  setTimeout(atualizar, 2000);
}

atualizar();