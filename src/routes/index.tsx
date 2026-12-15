import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const indexItems = [
  {
    number: "01",
    title: "Ideia",
    body: "O que este site vai ser ainda não foi definido. O espaço ficou aberto de propósito.",
  },
  {
    number: "02",
    title: "Forma",
    body: "Nada de enfeite: só respiro, uma tipografia escolhida a dedo e o que for essencial.",
  },
  {
    number: "03",
    title: "Contato",
    body: "Quando houver algo para dizer, será aqui — do jeito mais direto possível.",
  },
];

function BlankSite() {
  return (
    <main className="blank-site">
      <div className="blank-rules" aria-hidden="true" />

      <header className="blank-head">
        <a className="blank-mark" href="#topo">
          nada<span>.</span>
        </a>
        <nav className="blank-nav">
          <a href="#indice">índice</a>
          <a href="#contato">contato</a>
        </nav>
      </header>

      <section className="blank-hero" id="topo">
        <p className="blank-eyebrow">
          <span className="blank-dot" aria-hidden="true" />
          espaço em branco, de propósito
        </p>
        <h1>
          Um site
          <br />
          <em>sem nada.</em>
        </h1>
        <p className="blank-lede">
          Nenhum enfeite, nenhum ruído. Só o respiro e a tipografia que o que ainda vai existir
          aqui vai precisar.
        </p>
        <div className="blank-actions">
          <a className="blank-button" href="#indice">
            ver o que vem <ArrowRight size={16} />
          </a>
          <a className="blank-button blank-button-ghost" href="#contato">
            falar com a gente
          </a>
        </div>
      </section>

      <section className="blank-index" id="indice">
        <h2 className="blank-section-label">índice</h2>
        <ol className="blank-list">
          {indexItems.map((item) => (
            <li key={item.number}>
              <span className="blank-list-number">{item.number}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="blank-footer" id="contato">
        <p className="blank-footer-note">
          Ainda não há nada para vender, mostrar ou anunciar.
        </p>
        <a className="blank-footer-link" href="#topo">
          voltar ao começo <ArrowRight size={14} />
        </a>
      </footer>
    </main>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "nada. — um site sem nada" },
      {
        name: "description",
        content: "Um espaço em branco, de propósito: só respiro e tipografia até o conteúdo chegar.",
      },
      { property: "og:title", content: "nada. — um site sem nada" },
      {
        property: "og:description",
        content: "Um espaço em branco, de propósito: só respiro e tipografia até o conteúdo chegar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BlankSite,
});
