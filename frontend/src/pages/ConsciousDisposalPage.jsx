import { Link } from "react-router-dom";
import AdSlot from "../components/AdSlot";

const TIPS = [
  {
    title: "Separe corretamente",
    text: "Mantenha resíduos secos e limpos separados dos orgânicos para evitar contaminação.",
    icon: "🧺",
  },
  {
    title: "Reduza o consumo",
    text: "Priorize produtos reutilizáveis e com menos embalagem para gerar menos descarte.",
    icon: "♻️",
  },
  {
    title: "Dê destino ao perigoso",
    text: "Pilhas, eletrônicos e óleo de cozinha devem ir para pontos especializados.",
    icon: "⚠️",
  },
  {
    title: "Eduque sua comunidade",
    text: "Compartilhe informação sobre coleta seletiva com família, condomínio e vizinhança.",
    icon: "🤝",
  },
];

export default function ConsciousDisposalPage() {
  return (
    <section className="page animate-fade-in">
      <header className="hero-block">
        <span className="hero-eyebrow">🌍 Descarte Consciente</span>
        <h1 className="hero-title">
          Pequenas ações, <span>grande impacto</span>
        </h1>
        <p className="hero-desc">
          Descartar corretamente reduz poluição, melhora a reciclagem e protege recursos naturais.
        </p>
      </header>

      <div className="grid" style={{ gridTemplateColumns: "1fr" }}>
        {TIPS.map((tip) => (
          <article key={tip.title} className="card">
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <span style={{ fontSize: "1.6rem" }} aria-hidden="true">
                {tip.icon}
              </span>
              <div>
                <h3 style={{ fontSize: "var(--eco-text-lg)", marginBottom: 4 }}>{tip.title}</h3>
                <p>{tip.text}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="actions">
        <Link className="btn primary" to="/categorias">
          Buscar pontos de descarte
        </Link>
        <Link className="btn ghost" to="/">
          Voltar ao início
        </Link>
      </div>

      <AdSlot placement="conscious-disposal-bottom" />
    </section>
  );
}
