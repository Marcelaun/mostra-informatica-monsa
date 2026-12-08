import { useMemo, useState } from 'react'
import {
  Gamepad2,
  FileSpreadsheet,
  FileText,
  Presentation,
  Search,
  Play,
  Eye,
  Download,
  User,
  Users,
  Sparkles,
  X,
  ArrowLeft,
  LayoutGrid,
} from 'lucide-react'
import catalog from './data/catalog.json'
import GamePlayerModal from './components/GamePlayerModal'
import OfficePreviewModal from './components/OfficePreviewModal'

const TYPE_CONFIG = {
  excel: {
    label: 'Excel',
    badgeBg: '#dcfce7',
    badgeText: '#166534',
    accent: 'var(--accent-excel)',
    Icon: FileSpreadsheet,
  },
  word: {
    label: 'Word',
    badgeBg: '#dbeafe',
    badgeText: '#1e40af',
    accent: 'var(--accent-word)',
    Icon: FileText,
  },
  powerpoint: {
    label: 'PowerPoint',
    badgeBg: '#ffedd5',
    badgeText: '#9a3412',
    accent: 'var(--accent-ppt)',
    Icon: Presentation,
  },
}

export default function App() {
  const [viewMode, setViewMode] = useState('home')
  const [search, setSearch] = useState('')
  const [selectedStudent, setSelectedStudent] = useState('Todos')
  const [selectedType, setSelectedType] = useState('all')
  const [activeGame, setActiveGame] = useState(null)
  const [activeActivity, setActiveActivity] = useState(null)

  const students = useMemo(() => {
    const counts = new Map()
    const sourceGames =
      viewMode === 'turma-games'
        ? catalog.games.filter((g) => g.featured === false)
        : catalog.games.filter((g) => g.featured !== false)
    for (const g of sourceGames) {
      counts.set(g.student, (counts.get(g.student) || 0) + 1)
    }
    if (viewMode === 'home') {
      for (const a of catalog.activities) {
        counts.set(a.student, (counts.get(a.student) || 0) + 1)
      }
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        if (a.name === 'Turma Monsa') return 1
        if (b.name === 'Turma Monsa') return -1
        return b.count - a.count || a.name.localeCompare(b.name, 'pt-BR')
      })
  }, [viewMode])

  const query = search.trim().toLowerCase()

  const filteredGames = useMemo(() => {
    if (selectedType !== 'all' && selectedType !== 'game') return []
    return catalog.games.filter((g) => {
      const matchStudent =
        selectedStudent === 'Todos' ||
        g.student.toLowerCase().includes(selectedStudent.toLowerCase()) ||
        selectedStudent.toLowerCase().includes(g.student.toLowerCase())
      const matchSearch =
        !query ||
        g.title.toLowerCase().includes(query) ||
        g.student.toLowerCase().includes(query) ||
        g.description.toLowerCase().includes(query) ||
        g.tech.some((t) => t.toLowerCase().includes(query))
      return matchStudent && matchSearch
    })
  }, [selectedStudent, selectedType, query])

  const filteredActivities = useMemo(() => {
    if (selectedType === 'game') return []
    return catalog.activities.filter((a) => {
      const matchType = selectedType === 'all' || a.type === selectedType
      const matchStudent =
        selectedStudent === 'Todos' || a.student === selectedStudent
      const matchSearch =
        !query ||
        a.title.toLowerCase().includes(query) ||
        a.student.toLowerCase().includes(query) ||
        a.summary.toLowerCase().includes(query)
      return matchType && matchStudent && matchSearch
    })
  }, [selectedStudent, selectedType, query])

  const featuredGames = useMemo(
    () => filteredGames.filter((g) => g.featured !== false),
    [filteredGames]
  )

  const otherGames = useMemo(
    () => filteredGames.filter((g) => g.featured === false),
    [filteredGames]
  )

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-extrabold tracking-tight text-[var(--text-primary)]">
                Mostra de Informática — Monsa
              </span>
              <span className="block text-xs text-[var(--text-muted)]">
                Almenara, MG · Portfólio dos Alunos
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
              <button
                type="button"
                onClick={() => {
                  setViewMode('home')
                  setSelectedStudent('Todos')
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  viewMode === 'home'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                Apresentação
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('turma-games')
                  setSelectedStudent('Todos')
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  viewMode === 'turma-games'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Games da Turma
              </button>
            </nav>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar aluno, jogo ou atividade..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-8 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="Limpar busca"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {viewMode === 'turma-games' ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('home')
                    setSelectedStudent('Todos')
                  }}
                  className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Voltar para Apresentação
                </button>
                <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  Outros Games da Turma
                </h1>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Jogos desenvolvidos pelos demais alunos de Informática durante as aulas.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedStudent('Todos')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  selectedStudent === 'Todos'
                    ? 'bg-[var(--text-primary)] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                Todos
              </button>
              {students.map((st) => (
                <button
                  key={st.name}
                  type="button"
                  onClick={() => setSelectedStudent(st.name)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    selectedStudent === st.name
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  {st.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {otherGames.map((game) => (
                <article
                  key={game.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                >
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-block rounded-md px-2.5 py-1 text-xs font-semibold text-white"
                        style={{ backgroundColor: game.accent || 'var(--accent-primary)' }}
                      >
                        {game.category}
                      </span>
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        {game.student}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold text-[var(--text-primary)]">
                      {game.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {game.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-page)]/60 px-5 py-3">
                    <span className="truncate text-xs text-[var(--text-muted)]">
                      {game.controls[0]}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveGame(game)}
                      className="inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white"
                      style={{ backgroundColor: game.accent || 'var(--accent-primary)' }}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Jogar Agora
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <>
        {/* Hero */}
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
              Games 3D e projetos criados pelos alunos de Informática
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              Explore os jogos desenvolvidos na IDE com apoio do Gemini e navegue por uma seleção de planilhas de Excel, jornais no Word e apresentações em PowerPoint produzidas pela turma.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#games-3d"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-primary-hover)]"
              >
                <Gamepad2 className="h-4 w-4" />
                Jogar os Games 3D
              </a>
              <button
                type="button"
                onClick={() => {
                  setViewMode('turma-games')
                  setSelectedStudent('Todos')
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <LayoutGrid className="h-4 w-4" />
                Outros Games da Turma
              </button>
            </div>
          </div>
        </section>

        {/* Seção: Filtro por Aluno */}
        <section id="por-aluno" className="mt-10 scroll-mt-20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                Portfólio por Aluno
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Selecione um(a) aluno(a) para ver todos os jogos e atividades criados por ele(a).
              </p>
            </div>
            {selectedStudent !== 'Todos' && (
              <button
                type="button"
                onClick={() => setSelectedStudent('Todos')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-3.5 w-3.5" />
                Mostrar todos os alunos
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedStudent('Todos')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                selectedStudent === 'Todos'
                  ? 'bg-[var(--text-primary)] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              Todos
            </button>

            {students.map((st) => (
              <button
                key={st.name}
                type="button"
                onClick={() => setSelectedStudent(st.name)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  selectedStudent === st.name
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <User className="h-3.5 w-3.5" />
                {st.name}
              </button>
            ))}
          </div>
        </section>

        {/* Seção: Games em Destaque (Apresentadores) */}
        {featuredGames.length > 0 && (
          <section id="games-3d" className="mt-12 scroll-mt-20">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
                  Games em Destaque — Apresentadores
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Jogos 3D em Three.js apresentados por Daiany, Ana Laura, Paulo Daniel e Lucas Emanuel. Clique em Jogar Agora (compatível com PC e celular).
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
              {featuredGames.map((game) => (
                <article
                  key={game.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
                >
                  <div>
                    {/* Visual Banner */}
                    <div
                      className="relative flex h-44 items-end p-5 text-white"
                      style={{
                        background: game.thumbnail
                          ? `linear-gradient(to top, rgba(16,18,22,0.92), rgba(16,18,22,0.35)), url(${game.thumbnail}) center/cover`
                          : `linear-gradient(135deg, #181c22 0%, ${game.accent} 140%)`,
                      }}
                    >
                      <div>
                        <span className="inline-block rounded-md bg-white/15 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
                          {game.category}
                        </span>
                        <h3 className="mt-2 text-xl font-extrabold leading-snug text-white">
                          {game.title}
                        </h3>
                        <p className="text-xs font-medium text-zinc-200">
                          Desenvolvido por {game.student}
                        </p>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        {game.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {game.tech.map((t) => (
                          <span
                            key={t}
                            className="font-mono-code rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-page)]/60 px-5 py-3.5">
                    <span className="truncate text-xs text-[var(--text-muted)]">
                      {game.controls[0]}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveGame(game)}
                      className="inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white"
                      style={{ backgroundColor: game.accent || 'var(--accent-primary)' }}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Jogar Agora
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Seção: Atividades de Informática */}
        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
                Atividades de Informática
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Planilhas de Excel, documentos e jornais no Word e apresentações em PowerPoint.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'excel', label: 'Excel' },
                { id: 'word', label: 'Word' },
                { id: 'powerpoint', label: 'PowerPoint' },
                { id: 'game', label: 'Apenas Games' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedType(tab.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                    selectedType === tab.id
                      ? 'bg-[var(--text-primary)] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredActivities.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredActivities.map((act) => {
                const cfg = TYPE_CONFIG[act.type] || TYPE_CONFIG.word
                const Icon = cfg.Icon
                return (
                  <article
                    key={act.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold"
                          style={{ backgroundColor: cfg.badgeBg, color: cfg.badgeText }}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {cfg.label}
                        </span>
                        <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                          {act.ext} · {act.fileSizeKb} KB
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-bold leading-snug text-[var(--text-primary)]">
                        {act.title}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-[var(--accent-primary)]">
                        {act.student}
                      </p>
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {act.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveActivity(act)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Visualizar
                      </button>
                      <a
                        href={act.downloadUrl}
                        download
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white"
                        style={{ backgroundColor: cfg.accent }}
                        title="Baixar arquivo original"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Baixar
                      </a>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            selectedType !== 'game' && (
              <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
                Nenhuma atividade encontrada para os filtros atuais.
              </div>
            )
          )}
        </section>
          </>
        )}
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-6 text-center text-xs text-[var(--text-muted)]">
        Mostra de Informática — Monsa (Almenara, MG) · Portfólio de Games Three.js e Atividades dos Alunos
      </footer>

      {/* Modais */}
      <GamePlayerModal game={activeGame} onClose={() => setActiveGame(null)} />
      <OfficePreviewModal activity={activeActivity} onClose={() => setActiveActivity(null)} />
    </div>
  )
}
