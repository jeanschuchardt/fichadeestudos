const deploySteps = [
  {
    title: "1. Rodar localmente",
    description: "Use npm run dev e confira se a aplicacao abre no navegador."
  },
  {
    title: "2. Fazer o build",
    description: "Use npm run build para gerar a pasta dist que a Vercel publica."
  },
  {
    title: "3. Enviar para o GitHub",
    description: "Suba o repositorio remoto para que a Vercel possa importar o projeto."
  },
  {
    title: "4. Importar na Vercel",
    description: "Framework: Vite. Build command: npm run build. Output: dist."
  }
];

function App() {
  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">React + Vite + Vercel</p>
          <h1>Ficha de estudos para aprender deploy</h1>
          <p className="intro">
            Um projeto pequeno para praticar o fluxo completo: desenvolver,
            versionar, gerar build e publicar na Vercel.
          </p>
          <div className="actions">
            <a href="https://vercel.com/new" target="_blank" rel="noreferrer">
              Abrir Vercel
            </a>
            <a
              className="secondary"
              href="https://vite.dev/guide/static-deploy.html#vercel"
              target="_blank"
              rel="noreferrer"
            >
              Guia Vite
            </a>
          </div>
        </div>
      </section>

      <section className="panel" aria-labelledby="steps-title">
        <div>
          <p className="eyebrow">Checklist</p>
          <h2 id="steps-title">Caminho do deploy</h2>
        </div>

        <div className="steps-grid">
          {deploySteps.map((step) => (
            <article className="step-card" key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;
