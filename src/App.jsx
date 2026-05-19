import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "fichadeestudos.cards.v2";

const statuses = ["Novo", "Estudando", "Revisar", "Concluido"];

const emptyForm = {
  title: "",
  category: "",
  studyDate: todayIso(),
  summary: "",
  doubts: "",
  practicalApplication: "",
  status: "Novo",
  nextReviewDate: ""
};

const initialCards = [
  {
    id: "react-hooks",
    title: "Hooks no React",
    category: "Frontend",
    studyDate: todayIso(),
    summary: "Hooks permitem usar estado e efeitos em componentes funcionais.",
    doubts: "Quando separar um hook customizado?",
    practicalApplication: "Criar componentes com useState e useEffect.",
    status: "Estudando",
    nextReviewDate: todayIso(),
    lastReviewedAt: "",
    createdAt: todayIso(),
    updatedAt: todayIso()
  },
  {
    id: "deploy-vercel",
    title: "Deploy na Vercel",
    category: "Deploy",
    studyDate: todayIso(),
    summary: "Projetos Vite publicam a pasta dist depois do build.",
    doubts: "",
    practicalApplication: "Fazer push no GitHub e importar o projeto na Vercel.",
    status: "Revisar",
    nextReviewDate: todayIso(),
    lastReviewedAt: "",
    createdAt: todayIso(),
    updatedAt: todayIso()
  }
];

function todayIso() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysIso(dateIso, days) {
  const date = new Date(`${dateIso}T00:00:00`);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateIso) {
  if (!dateIso) {
    return "Nao definida";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(`${dateIso}T00:00:00`));
}

function isReviewPending(card) {
  return Boolean(card.nextReviewDate && card.nextReviewDate <= todayIso());
}

function loadCards() {
  const storedCards = localStorage.getItem(STORAGE_KEY);

  if (!storedCards) {
    return initialCards;
  }

  try {
    const parsedCards = JSON.parse(storedCards);
    return Array.isArray(parsedCards) ? parsedCards : initialCards;
  } catch {
    return initialCards;
  }
}

function App() {
  const [cards, setCards] = useState(loadCards);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [titleFilter, setTitleFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [pendingOnly, setPendingOnly] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  }, [cards]);

  const categories = useMemo(() => {
    const uniqueCategories = new Set(cards.map((card) => card.category));
    return ["Todas", ...Array.from(uniqueCategories).sort()];
  }, [cards]);

  const filteredCards = useMemo(() => {
    const normalizedTitle = titleFilter.trim().toLowerCase();

    return cards
      .filter((card) => {
        const matchesTitle = card.title.toLowerCase().includes(normalizedTitle);
        const matchesCategory =
          categoryFilter === "Todas" || card.category === categoryFilter;
        const matchesStatus =
          statusFilter === "Todos" || card.status === statusFilter;
        const matchesPending = !pendingOnly || isReviewPending(card);

        return (
          matchesTitle && matchesCategory && matchesStatus && matchesPending
        );
      })
      .sort((firstCard, secondCard) => {
        const firstPending = isReviewPending(firstCard);
        const secondPending = isReviewPending(secondCard);

        if (firstPending !== secondPending) {
          return firstPending ? -1 : 1;
        }

        return firstCard.title.localeCompare(secondCard.title);
      });
  }, [cards, categoryFilter, pendingOnly, statusFilter, titleFilter]);

  const stats = useMemo(
    () => ({
      total: cards.length,
      pending: cards.filter(isReviewPending).length,
      concluded: cards.filter((card) => card.status === "Concluido").length
    }),
    [cards]
  );

  function handleFormChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const title = form.title.trim();
    const category = form.category.trim();

    if (!title || !category || !form.studyDate) {
      return;
    }

    if (editingId) {
      setCards((currentCards) =>
        currentCards.map((card) =>
          card.id === editingId
            ? {
                ...card,
                ...form,
                title,
                category,
                updatedAt: todayIso()
              }
            : card
        )
      );
      resetForm();
      return;
    }

    setCards((currentCards) => [
      {
        ...form,
        id: crypto.randomUUID(),
        title,
        category,
        status: "Novo",
        lastReviewedAt: "",
        createdAt: todayIso(),
        updatedAt: todayIso()
      },
      ...currentCards
    ]);
    resetForm();
  }

  function startEditing(card) {
    setEditingId(card.id);
    setForm({
      title: card.title,
      category: card.category,
      studyDate: card.studyDate,
      summary: card.summary,
      doubts: card.doubts,
      practicalApplication: card.practicalApplication,
      status: card.status,
      nextReviewDate: card.nextReviewDate
    });
  }

  function updateStatus(cardId, status) {
    setCards((currentCards) =>
      currentCards.map((card) =>
        card.id === cardId ? { ...card, status, updatedAt: todayIso() } : card
      )
    );
  }

  function markAsReviewed(cardId) {
    const today = todayIso();

    setCards((currentCards) =>
      currentCards.map((card) =>
        card.id === cardId
          ? {
              ...card,
              status: "Concluido",
              lastReviewedAt: today,
              nextReviewDate: addDaysIso(today, 7),
              updatedAt: today
            }
          : card
      )
    );
  }

  function removeCard(cardId) {
    const shouldRemove = confirm("Deseja excluir esta ficha?");

    if (!shouldRemove) {
      return;
    }

    setCards((currentCards) =>
      currentCards.filter((card) => card.id !== cardId)
    );
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Ficha de Estudos</p>
          <h1>Acompanhe o que estudar e revisar</h1>
          <p className="intro">
            Cadastre fichas com dados minimos, veja revisoes pendentes e
            mantenha seu conteudo organizado no navegador.
          </p>
        </div>

        <div className="stats-panel" aria-label="Resumo das fichas">
          <span>
            <strong>{stats.total}</strong>
            fichas
          </span>
          <span>
            <strong>{stats.pending}</strong>
            pendentes
          </span>
          <span>
            <strong>{stats.concluded}</strong>
            concluidas
          </span>
        </div>
      </header>

      <section className="workspace" aria-label="Area de estudos">
        <form className="study-form" onSubmit={handleSubmit}>
          <div className="section-heading">
            <p className="eyebrow">{editingId ? "Edicao" : "Cadastro"}</p>
            <h2>{editingId ? "Editar ficha" : "Nova ficha"}</h2>
          </div>

          <label>
            Titulo *
            <input
              name="title"
              onChange={handleFormChange}
              placeholder="Ex: Props no React"
              required
              type="text"
              value={form.title}
            />
          </label>

          <label>
            Categoria *
            <input
              name="category"
              onChange={handleFormChange}
              placeholder="Ex: Frontend"
              required
              type="text"
              value={form.category}
            />
          </label>

          <div className="form-grid">
            <label>
              Data de estudo *
              <input
                name="studyDate"
                onChange={handleFormChange}
                required
                type="date"
                value={form.studyDate}
              />
            </label>

            <label>
              Proxima revisao
              <input
                name="nextReviewDate"
                onChange={handleFormChange}
                type="date"
                value={form.nextReviewDate}
              />
            </label>
          </div>

          {editingId && (
            <label>
              Status
              <select name="status" onChange={handleFormChange} value={form.status}>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label>
            Resumo
            <textarea
              name="summary"
              onChange={handleFormChange}
              placeholder="Registre a ideia principal."
              rows="3"
              value={form.summary}
            />
          </label>

          <label>
            Duvidas
            <textarea
              name="doubts"
              onChange={handleFormChange}
              placeholder="O que ainda precisa pesquisar?"
              rows="3"
              value={form.doubts}
            />
          </label>

          <label>
            Aplicacao pratica
            <textarea
              name="practicalApplication"
              onChange={handleFormChange}
              placeholder="Como voce pode aplicar esse conteudo?"
              rows="3"
              value={form.practicalApplication}
            />
          </label>

          <div className="form-actions">
            <button type="submit">
              {editingId ? "Salvar alteracoes" : "Cadastrar ficha"}
            </button>
            {editingId && (
              <button className="ghost-button" onClick={resetForm} type="button">
                Cancelar
              </button>
            )}
          </div>
        </form>

        <section className="cards-area">
          <div className="section-heading">
            <p className="eyebrow">Biblioteca</p>
            <h2>Fichas cadastradas</h2>
          </div>

          <div className="filters">
            <label>
              Buscar por titulo
              <input
                onChange={(event) => setTitleFilter(event.target.value)}
                placeholder="Digite parte do titulo"
                type="search"
                value={titleFilter}
              />
            </label>

            <label>
              Categoria
              <select
                onChange={(event) => setCategoryFilter(event.target.value)}
                value={categoryFilter}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="Todos">Todos</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="checkbox-filter">
              <input
                checked={pendingOnly}
                onChange={(event) => setPendingOnly(event.target.checked)}
                type="checkbox"
              />
              Revisao pendente
            </label>
          </div>

          <div className="cards-grid">
            {filteredCards.map((card) => {
              const pending = isReviewPending(card);

              return (
                <article className="study-card" key={card.id}>
                  <div className="card-header">
                    <div>
                      <p className="subject">{card.category}</p>
                      <h3>{card.title}</h3>
                    </div>
                    <div className="badges">
                      {pending && <span className="pending">Revisao pendente</span>}
                      <span className={`status status-${card.status.toLowerCase()}`}>
                        {card.status}
                      </span>
                    </div>
                  </div>

                  <dl className="card-details">
                    <div>
                      <dt>Data de estudo</dt>
                      <dd>{formatDate(card.studyDate)}</dd>
                    </div>
                    <div>
                      <dt>Proxima revisao</dt>
                      <dd>{formatDate(card.nextReviewDate)}</dd>
                    </div>
                    <div>
                      <dt>Ultima revisao</dt>
                      <dd>{formatDate(card.lastReviewedAt)}</dd>
                    </div>
                    <div>
                      <dt>Criada em</dt>
                      <dd>{formatDate(card.createdAt)}</dd>
                    </div>
                    <div>
                      <dt>Atualizada em</dt>
                      <dd>{formatDate(card.updatedAt)}</dd>
                    </div>
                  </dl>

                  {(card.summary ||
                    card.doubts ||
                    card.practicalApplication) && (
                    <div className="notes">
                      {card.summary && (
                        <p>
                          <strong>Resumo:</strong> {card.summary}
                        </p>
                      )}
                      {card.doubts && (
                        <p>
                          <strong>Duvidas:</strong> {card.doubts}
                        </p>
                      )}
                      {card.practicalApplication && (
                        <p>
                          <strong>Aplicacao:</strong>{" "}
                          {card.practicalApplication}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="card-actions">
                    <button
                      onClick={() => updateStatus(card.id, "Estudando")}
                      type="button"
                    >
                      Estudando
                    </button>
                    <button
                      onClick={() => updateStatus(card.id, "Revisar")}
                      type="button"
                    >
                      Revisar
                    </button>
                    <button onClick={() => markAsReviewed(card.id)} type="button">
                      Marcar revisada
                    </button>
                    <button onClick={() => startEditing(card)} type="button">
                      Editar
                    </button>
                    <button
                      className="danger-button"
                      onClick={() => removeCard(card.id)}
                      type="button"
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredCards.length === 0 && (
            <div className="empty-state">
              <h3>Nenhuma ficha encontrada</h3>
              <p>Altere os filtros ou cadastre uma nova ficha.</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default App;
