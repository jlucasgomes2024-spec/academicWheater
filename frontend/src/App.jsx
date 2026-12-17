import { useState } from "react";
import {
  CloudSun, Search, MapPin, Thermometer, Droplets, Wind, Clock3,
  LoaderCircle, Cloud, Sun, CloudRain
} from "lucide-react";

function weatherIcon(condition = "") {
  const text = condition.toLowerCase();
  if (text.includes("chuva") || text.includes("garoa")) return <CloudRain size={58} />;
  if (text.includes("nublado") || text.includes("nevoeiro")) return <Cloud size={58} />;
  return <Sun size={58} />;
}

export default function App() {
  const [busca, setBusca] = useState("");
  const [cidades, setCidades] = useState([]);
  const [selecionada, setSelecionada] = useState(null);
  const [clima, setClima] = useState(null);
  const [erro, setErro] = useState("");
  const [carregandoCidades, setCarregandoCidades] = useState(false);
  const [carregandoClima, setCarregandoClima] = useState(false);

  async function pesquisar(event) {
    event.preventDefault();
    setErro("");
    setClima(null);
    setSelecionada(null);

    if (busca.trim().length < 2) {
      setErro("Digite pelo menos 2 letras para pesquisar.");
      return;
    }

    setCarregandoCidades(true);
    setCidades([]);
    try {
      const response = await fetch(`/api/cidades?q=${encodeURIComponent(busca.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.erro || "Não foi possível pesquisar a cidade.");
      setCidades(data.resultados);
      if (!data.resultados.length) setErro("Nenhuma cidade encontrada. Tente outro nome.");
    } catch (error) {
      setErro(error.message || "Erro ao pesquisar cidade.");
    } finally {
      setCarregandoCidades(false);
    }
  }

  async function consultarClima() {
    if (!selecionada) return;
    setErro("");
    setCarregandoClima(true);
    setClima(null);

    const params = new URLSearchParams({
      latitude: selecionada.latitude,
      longitude: selecionada.longitude,
      nome: selecionada.nome,
      pais: selecionada.pais,
      fuso: selecionada.fuso
    });

    try {
      const response = await fetch(`/api/clima?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.erro || "Não foi possível consultar o clima.");
      setClima(data);
    } catch (error) {
      setErro(error.message || "Erro ao consultar o clima.");
    } finally {
      setCarregandoClima(false);
    }
  }

  function formatarHorario(valor) {
    if (!valor) return "Não informado";
    return valor.replace("T", " às ") + (selecionada?.fuso ? ` (${selecionada.fuso})` : "");
  }

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand"><span className="brand-icon"><CloudSun /></span><span>academic<span>Weather</span></span></div>
        <span className="live-label"><i /> DADOS EM TEMPO REAL</span>
      </header>

      <section className="hero">
        <p className="eyebrow">PREVISÃO METEOROLÓGICA</p>
        <h1>O clima da sua cidade,<br /><span>em um só lugar.</span></h1>
        <p className="subtitle">Pesquise uma cidade e confira as condições meteorológicas atuais.</p>

        <form className="search-form" onSubmit={pesquisar}>
          <Search size={21} />
          <input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Digite o nome de uma cidade..."
            aria-label="Nome da cidade"
          />
          <button type="submit" disabled={carregandoCidades}>
            {carregandoCidades ? <LoaderCircle className="spin" size={18} /> : "Pesquisar"}
          </button>
        </form>

        {cidades.length > 0 && (
          <div className="city-results">
            <p className="results-title">Selecione a localização correta:</p>
            {cidades.map((cidade) => (
              <button
                className={`city-option ${selecionada?.id === cidade.id ? "selected" : ""}`}
                key={cidade.id}
                onClick={() => { setSelecionada(cidade); setClima(null); setErro(""); }}
                type="button"
              >
                <MapPin size={18} />
                <span><strong>{cidade.nome}</strong><small>{[cidade.regiao, cidade.pais].filter(Boolean).join(", ")}</small></span>
                <small className="coordinates">{cidade.latitude.toFixed(2)}, {cidade.longitude.toFixed(2)}</small>
              </button>
            ))}
            {selecionada && (
              <button className="consult-button" onClick={consultarClima} disabled={carregandoClima}>
                {carregandoClima ? <><LoaderCircle className="spin" size={18} /> Consultando...</> : "Consultar clima"}
              </button>
            )}
          </div>
        )}

        {erro && <div className="error-message" role="alert">{erro}</div>}
      </section>

      {clima && (
        <section className="weather-section">
          <div className="section-heading">
            <div><p className="eyebrow">CONDIÇÕES ATUAIS</p><h2>{clima.cidade}</h2><p className="location"><MapPin size={15} /> {clima.pais}</p></div>
            <div className="weather-symbol">{weatherIcon(clima.condicao)}</div>
          </div>

          <div className="main-weather">
            <div><span className="temperature">{Number(clima.temperatura).toFixed(1)}°</span><span className="degree-unit">C</span></div>
            <p>{clima.condicao}</p>
            <small>Sensação térmica de {Number(clima.sensacao_termica).toFixed(1)}°C</small>
          </div>

          <div className="metrics-grid">
            <article className="metric-card"><div className="metric-icon blue"><Thermometer /></div><span>Sensação térmica</span><strong>{Number(clima.sensacao_termica).toFixed(1)} °C</strong><small>Temperatura aparente</small></article>
            <article className="metric-card"><div className="metric-icon cyan"><Droplets /></div><span>Umidade relativa</span><strong>{clima.umidade}%</strong><small>Umidade do ar</small></article>
            <article className="metric-card"><div className="metric-icon purple"><Wind /></div><span>Velocidade do vento</span><strong>{Number(clima.vento).toFixed(1)} km/h</strong><small>Vento na região</small></article>
            <article className="metric-card"><div className="metric-icon orange"><Clock3 /></div><span>Horário dos dados</span><strong className="time-value">{formatarHorario(clima.horario)}</strong><small>Horário local informado pela API</small></article>
          </div>
          <p className="source-note">Dados meteorológicos fornecidos pela Open-Meteo.</p>
        </section>
      )}

      <footer>Projeto acadêmico • React + Node.js + Open-Meteo</footer>
    </main>
  );
}
