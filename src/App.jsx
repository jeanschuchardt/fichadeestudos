import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "fichadeestudos.cards.v2";

const statuses = ["Novo", "Estudando", "Revisar", "Concluido"];

const csvExample =
  "titulo,categoria,dataEstudo,resumo,duvidas,aplicacaoPratica,proximaRevisao\n" +
  "Props no React,Frontend,2026-05-19,Props passam dados entre componentes,,Criar componente Card,2026-05-26";

const csvHeaderMap = {
  titulo: "title",
  title: "title",
  categoria: "category",
  category: "category",
  dataestudo: "studyDate",
  data_de_estudo: "studyDate",
  studydate: "studyDate",
  resumo: "summary",
  summary: "summary",
  duvidas: "doubts",
  doubts: "doubts",
  aplicacaopratica: "practicalApplication",
  aplicacao_pratica: "practicalApplication",
  practicalapplication: "practicalApplication",
  proximarevisao: "nextReviewDate",
  proxima_revisao: "nextReviewDate",
  nextreviewdate: "nextReviewDate"
};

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

function normalizeCsvHeader(header) {
  return header.trim().replace(/\s+/g, "").replace(/-/g, "_").toLowerCase();
}

function isValidIsoDate(dateIso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    return false;
  }

  const date = new Date(`${dateIso}T00:00:00`);
  const [year, month, day] = dateIso.split("-").map(Number);

  return (
    !Number.isNaN(date.getTime()) &&
    date.getFullYear() === year &&
    date.getMonth() + 1 === month &&
    date.getDate() === day
  );
}

function parseCsv(text) {
  const rows = [];
  let currentRow = [];
  let currentValue = "";
  let insideQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const nextCharacter = text[index + 1];

    if (character === '"' && insideQuotes && nextCharacter === '"') {
      currentValue += '"';
      index += 1;
    } else if (character === '"') {
      insideQuotes = !insideQuotes;
    } else if (character === "," && !insideQuotes) {
      currentRow.push(currentValue.trim());
      currentValue = "";
    } else if ((character === "\n" || character === "\r") && !insideQuotes) {
      if (character === "\r" && nextCharacter === "\n") {
        index += 1;
      }

      currentRow.push(currentValue.trim());
      rows.push(currentRow);
      currentRow = [];
      currentValue = "";
    } else {
      currentValue += character;
    }
  }

  currentRow.push(currentValue.trim());
  rows.push(currentRow);

  return rows.filter((row) => row.some((value) => value));
}

function buildCardsFromCsv(text) {
  const rows = parseCsv(text);

  if (rows.length < 2) {
    return { cards: [], errors: ["O CSV precisa de cabecalho e pelo menos uma linha."] };
  }

  const headers = rows[0].map((header) => csvHeaderMap[normalizeCsvHeader(header)]);
  const requiredHeaders = ["title", "category", "studyDate"];
  const missingHeaders = requiredHeaders.filter((header) => !headers.includes(header));

  if (missingHeaders.length > 0) {
    return {
      cards: [],
      errors: [
        "Cabecalho obrigatorio: titulo, categoria e dataEstudo."
      ]
    };
  }

  const errors = [];
  const importedCards = rows.slice(1).flatMap((row, rowIndex) => {
    const rawCard = headers.reduce((card, header, index) => {
      if (header) {
        card[header] = row[index]?.trim() || "";
      }

      return card;
    }, {});
    const lineNumber = rowIndex + 2;
    const title = rawCard.title?.trim();
    const category = rawCard.category?.trim();
    const studyDate = rawCard.studyDate?.trim();
    const nextReviewDate =
      rawCard.nextReviewDate?.trim() || addDaysIso(studyDate, 7);

    if (!title || !category || !studyDate) {
      errors.push(`Linha ${lineNumber}: titulo, categoria e dataEstudo sao obrigatorios.`);
      return [];
    }

    if (!isValidIsoDate(studyDate)) {
      errors.push(`Linha ${lineNumber}: dataEstudo deve usar o formato AAAA-MM-DD.`);
      return [];
    }

    if (nextReviewDate && !isValidIsoDate(nextReviewDate)) {
      errors.push(`Linha ${lineNumber}: proximaRevisao deve usar o formato AAAA-MM-DD.`);
      return [];
    }

    return [
      {
        id: crypto.randomUUID(),
        title,
        category,
        studyDate,
        summary: rawCard.summary?.trim() || "",
        doubts: rawCard.doubts?.trim() || "",
        practicalApplication: rawCard.practicalApplication?.trim() || "",
        status: "Novo",
        nextReviewDate,
        lastReviewedAt: "",
        createdAt: todayIso(),
        updatedAt: todayIso()
      }
    ];
  });

  return { cards: importedCards, errors };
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
  const [csvText, setCsvText] = useState("");
  const [importResult, setImportResult] = useState("");
  const [activeTab, setActiveTab] = useState("fichas");
  const [selectedCard, setSelectedCard] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [creationTab, setCreationTab] = useState("manual");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  }, [cards]);

  const categories = useMemo(() => {
    const uniqueCategories = new Set(cards.map((card) => card.category));
    return ["Todas", ...Array.from(uniqueCategories).sort()];
  }, [cards]);

  const groupedCards = useMemo(() => {
    const groups = cards.reduce((currentGroups, card) => {
      if (!currentGroups[card.category]) {
        currentGroups[card.category] = [];
      }

      currentGroups[card.category].push(card);
      return currentGroups;
    }, {});

    return Object.entries(groups)
      .map(([category, categoryCards]) => ({
        category,
        cards: categoryCards.sort((firstCard, secondCard) =>
          firstCard.title.localeCompare(secondCard.title)
        ),
        pendingCount: categoryCards.filter(isReviewPending).length
      }))
      .sort((firstGroup, secondGroup) =>
        firstGroup.category.localeCompare(secondGroup.category)
      );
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

  function openCreateModal() {
    resetForm();
    setCreationTab("manual");
    setImportResult("");
    setSelectedCard(null);
    setIsEditorOpen(true);
  }

  function closeEditorModal() {
    resetForm();
    setCsvText("");
    setIsEditorOpen(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const title = form.title.trim();
    const category = form.category.trim();

    if (!title || !category || !form.studyDate) {
      return;
    }

    const nextReviewDate = form.nextReviewDate || addDaysIso(form.studyDate, 7);

    if (editingId) {
      setCards((currentCards) =>
        currentCards.map((card) =>
          card.id === editingId
            ? {
                ...card,
                ...form,
                title,
                category,
                nextReviewDate,
                updatedAt: todayIso()
              }
            : card
        )
      );
      closeEditorModal();
      return;
    }

    setCards((currentCards) => [
      {
        ...form,
        id: crypto.randomUUID(),
        title,
        category,
        nextReviewDate,
        status: "Novo",
        lastReviewedAt: "",
        createdAt: todayIso(),
        updatedAt: todayIso()
      },
      ...currentCards
    ]);
    closeEditorModal();
  }

  function startEditing(card) {
    setSelectedCard(null);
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
    setIsEditorOpen(true);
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
    setSelectedCard(null);
  }

  function importCsvText(text) {
    const { cards: importedCards, errors } = buildCardsFromCsv(text);

    if (importedCards.length > 0) {
      setCards((currentCards) => [...importedCards, ...currentCards]);
      setCsvText("");
      if (errors.length === 0) {
        setCreationTab("manual");
        setIsEditorOpen(false);
      }
    }

    setImportResult(
      [
        importedCards.length > 0
          ? `${importedCards.length} ficha(s) importada(s).`
          : "Nenhuma ficha importada.",
        ...errors
      ].join(" ")
    );
  }

  function handleCsvSubmit(event) {
    event.preventDefault();
    importCsvText(csvText);
  }

  function handleCsvFile(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => importCsvText(String(reader.result || ""));
    reader.readAsText(file);
    event.target.value = "";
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
        <section className="cards-area">
          <div className="cards-area-header">
            <div className="section-heading">
              <p className="eyebrow">Biblioteca</p>
              <h2>{activeTab === "fichas" ? "Fichas cadastradas" : "Grupos por categoria"}</h2>
            </div>

            <div className="tabs" role="tablist" aria-label="Visualizacao da biblioteca">
              <button
                aria-selected={activeTab === "fichas"}
                className={activeTab === "fichas" ? "active" : ""}
                onClick={() => setActiveTab("fichas")}
                role="tab"
                type="button"
              >
                Fichas cadastradas
              </button>
              <button
                aria-selected={activeTab === "grupos"}
                className={activeTab === "grupos" ? "active" : ""}
                onClick={() => setActiveTab("grupos")}
                role="tab"
                type="button"
              >
                Grupos existentes
              </button>
            </div>
          </div>

          {activeTab === "fichas" && (
            <>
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
                    <article
                      className="study-card clickable-card"
                      key={card.id}
                      onClick={() => setSelectedCard(card)}
                    >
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
                          onClick={(event) => {
                            event.stopPropagation();
                            updateStatus(card.id, "Estudando");
                          }}
                          type="button"
                        >
                          Estudando
                        </button>
                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            updateStatus(card.id, "Revisar");
                          }}
                          type="button"
                        >
                          Revisar
                        </button>
                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            markAsReviewed(card.id);
                          }}
                          type="button"
                        >
                          Marcar revisada
                        </button>
                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            startEditing(card);
                          }}
                          type="button"
                        >
                          Editar
                        </button>
                        <button
                          className="danger-button"
                          onClick={(event) => {
                            event.stopPropagation();
                            removeCard(card.id);
                          }}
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
            </>
          )}

          {activeTab === "grupos" && (
            <div className="groups-grid">
              {groupedCards.map((group) => (
                <article className="group-card" key={group.category}>
                  <div className="group-header">
                    <div>
                      <p className="subject">Categoria</p>
                      <h3>{group.category}</h3>
                    </div>
                    <div className="group-counts">
                      <span>{group.cards.length} fichas</span>
                      {group.pendingCount > 0 && (
                        <span className="pending">{group.pendingCount} pendentes</span>
                      )}
                    </div>
                  </div>

                  <ul className="group-list">
                    {group.cards.map((card) => (
                      <li
                        className="clickable-list-item"
                        key={card.id}
                        onClick={() => setSelectedCard(card)}
                      >
                        <span>{card.title}</span>
                        <span className={`status status-${card.status.toLowerCase()}`}>
                          {card.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}

              {groupedCards.length === 0 && (
                <div className="empty-state">
                  <h3>Nenhum grupo encontrado</h3>
                  <p>Cadastre fichas para gerar grupos por categoria.</p>
                </div>
              )}
            </div>
          )}
        </section>
      </section>

      <button
        aria-label="Adicionar ficha"
        className="floating-add-button"
        onClick={openCreateModal}
        type="button"
      >
        +
      </button>

      {isEditorOpen && (
        <div
          className="modal-backdrop"
          onClick={closeEditorModal}
          role="presentation"
        >
          <section
            aria-labelledby="editor-modal-title"
            aria-modal="true"
            className="card-modal editor-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="modal-header">
              <div>
                <p className="subject">{editingId ? "Edicao" : "Cadastro"}</p>
                <h2 id="editor-modal-title">
                  {editingId ? "Editar ficha" : "Adicionar fichas"}
                </h2>
              </div>
              <button
                className="ghost-button"
                onClick={closeEditorModal}
                type="button"
              >
                Fechar
              </button>
            </div>

            {!editingId && (
              <div className="tabs editor-tabs" role="tablist" aria-label="Modo de cadastro">
                <button
                  aria-selected={creationTab === "manual"}
                  className={creationTab === "manual" ? "active" : ""}
                  onClick={() => setCreationTab("manual")}
                  role="tab"
                  type="button"
                >
                  Criar ficha
                </button>
                <button
                  aria-selected={creationTab === "csv"}
                  className={creationTab === "csv" ? "active" : ""}
                  onClick={() => setCreationTab("csv")}
                  role="tab"
                  type="button"
                >
                  Importar CSV
                </button>
              </div>
            )}

            {(editingId || creationTab === "manual") && (
              <form className="study-form modal-form" onSubmit={handleSubmit}>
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

                <div className="form-grid two-columns">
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
                    <select
                      name="status"
                      onChange={handleFormChange}
                      value={form.status}
                    >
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
                  <button
                    className="ghost-button"
                    onClick={closeEditorModal}
                    type="button"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {!editingId && creationTab === "csv" && (
              <section className="import-panel modal-import" aria-labelledby="import-title">
                <p className="helper-text">
                  Use CSV com cabecalho. Campos obrigatorios: titulo, categoria
                  e dataEstudo. Se proximaRevisao ficar vazia, o app agenda 7
                  dias depois da data de estudo.
                </p>

                <form className="csv-form" onSubmit={handleCsvSubmit}>
                  <label>
                    Colar CSV
                    <textarea
                      onChange={(event) => setCsvText(event.target.value)}
                      placeholder={csvExample}
                      rows="8"
                      value={csvText}
                    />
                  </label>

                  <div className="form-actions">
                    <button type="submit">Importar CSV colado</button>
                    <button
                      className="ghost-button"
                      onClick={() => setCsvText(csvExample)}
                      type="button"
                    >
                      Usar exemplo
                    </button>
                  </div>
                </form>

                <label className="file-import">
                  Arquivo CSV
                  <input
                    accept=".csv,text/csv"
                    onChange={handleCsvFile}
                    type="file"
                  />
                </label>

                {importResult && <p className="import-result">{importResult}</p>}
              </section>
            )}
          </section>
        </div>
      )}

      {selectedCard && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedCard(null)}
          role="presentation"
        >
          <section
            aria-labelledby="card-modal-title"
            aria-modal="true"
            className="card-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="modal-header">
              <div>
                <p className="subject">{selectedCard.category}</p>
                <h2 id="card-modal-title">{selectedCard.title}</h2>
              </div>
              <div className="modal-header-actions">
                <button
                  onClick={() => startEditing(selectedCard)}
                  type="button"
                >
                  Editar ficha
                </button>
                <button
                  className="danger-button"
                  onClick={() => removeCard(selectedCard.id)}
                  type="button"
                >
                  Excluir ficha
                </button>
                <button
                  className="ghost-button"
                  onClick={() => setSelectedCard(null)}
                  type="button"
                >
                  Fechar
                </button>
              </div>
            </div>

            <div className="badges">
              {isReviewPending(selectedCard) && (
                <span className="pending">Revisao pendente</span>
              )}
              <span
                className={`status status-${selectedCard.status.toLowerCase()}`}
              >
                {selectedCard.status}
              </span>
            </div>

            <dl className="modal-details">
              <div>
                <dt>Data de estudo</dt>
                <dd>{formatDate(selectedCard.studyDate)}</dd>
              </div>
              <div>
                <dt>Proxima revisao</dt>
                <dd>{formatDate(selectedCard.nextReviewDate)}</dd>
              </div>
              <div>
                <dt>Ultima revisao</dt>
                <dd>{formatDate(selectedCard.lastReviewedAt)}</dd>
              </div>
              <div>
                <dt>Criada em</dt>
                <dd>{formatDate(selectedCard.createdAt)}</dd>
              </div>
              <div>
                <dt>Atualizada em</dt>
                <dd>{formatDate(selectedCard.updatedAt)}</dd>
              </div>
            </dl>

            <div className="modal-notes">
              <section>
                <h3>Resumo</h3>
                <p>{selectedCard.summary || "Nenhum resumo registrado."}</p>
              </section>
              <section>
                <h3>Duvidas</h3>
                <p>{selectedCard.doubts || "Nenhuma duvida registrada."}</p>
              </section>
              <section>
                <h3>Aplicacao pratica</h3>
                <p>
                  {selectedCard.practicalApplication ||
                    "Nenhuma aplicacao pratica registrada."}
                </p>
              </section>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
