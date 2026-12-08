import { useState, useEffect } from 'react'
import { X, Download, FileSpreadsheet, FileText, Presentation, ChevronLeft, ChevronRight } from 'lucide-react'

const TYPE_META = {
  excel: { label: 'Planilha Excel', color: 'var(--accent-excel)', Icon: FileSpreadsheet },
  word: { label: 'Documento Word', color: 'var(--accent-word)', Icon: FileText },
  powerpoint: { label: 'Apresentação PowerPoint', color: 'var(--accent-ppt)', Icon: Presentation },
}

export default function OfficePreviewModal({ activity, onClose }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeSheet, setActiveSheet] = useState(0)
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  useEffect(() => {
    if (!activity) return
    setLoading(true)
    setActiveSheet(0)
    setActiveSlide(0)
    fetch(activity.previewUrl)
      .then((r) => r.json())
      .then((json) => {
        setData(json)
        setLoading(false)
      })
      .catch(() => {
        setData({ error: 'Não foi possível carregar a prévia deste arquivo.' })
        setLoading(false)
      })
  }, [activity])

  if (!activity) return null

  const meta = TYPE_META[activity.type] || TYPE_META.word
  const Icon = meta.Icon

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Prévia de ${activity.title}`}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: meta.color }}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-[var(--text-primary)]">{activity.title}</h2>
              <p className="truncate text-xs text-[var(--text-secondary)]">
                Aluno(a): <strong className="font-semibold text-[var(--text-primary)]">{activity.student}</strong> — {meta.label} ({activity.ext}, {activity.fileSizeKb} KB)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={activity.downloadUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: meta.color }}
            >
              <Download className="h-4 w-4" />
              Baixar original
            </a>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading && (
            <div className="flex h-48 items-center justify-center text-sm text-[var(--text-muted)]">
              Carregando prévia interativa...
            </div>
          )}

          {!loading && data?.error && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-6 text-center text-sm text-[var(--text-secondary)]">
              <p>{data.error}</p>
              <p className="mt-2">Você pode baixar o arquivo original pelo botão acima.</p>
            </div>
          )}

          {/* Excel Preview */}
          {!loading && data?.kind === 'xlsx' && (
            <div className="space-y-4">
              {data.sheets?.length > 1 && (
                <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
                  {data.sheets.map((sheet, idx) => (
                    <button
                      key={sheet.name}
                      type="button"
                      onClick={() => setActiveSheet(idx)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        idx === activeSheet
                          ? 'bg-[var(--accent-excel)] text-white'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {sheet.name}
                    </button>
                  ))}
                </div>
              )}

              {data.sheets?.[activeSheet] ? (
                <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                  <table className="w-full border-collapse text-left text-xs">
                    <tbody>
                      {data.sheets[activeSheet].rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={
                            rIdx === 0
                              ? 'bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]'
                              : rIdx % 2 === 0
                              ? 'bg-[var(--bg-page)]/50'
                              : 'bg-white'
                          }
                        >
                          <td className="font-mono-code w-10 border-b border-r border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-2 text-center text-[11px] text-[var(--text-muted)]">
                            {rIdx + 1}
                          </td>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="border-b border-r border-[var(--border-subtle)] px-3 py-2 text-[var(--text-primary)] whitespace-nowrap max-w-[260px] truncate"
                              title={cell}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">Esta planilha não possui células preenchidas.</p>
              )}
            </div>
          )}

          {/* Word Preview */}
          {!loading && data?.kind === 'docx' && (
            <div className="mx-auto max-w-3xl space-y-5 rounded-xl border border-[var(--border-subtle)] bg-white p-6 sm:p-8 shadow-sm">
              {data.images?.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {data.images.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`Imagem do documento ${activity.title}`}
                      className="max-h-64 w-full rounded-lg border border-[var(--border-subtle)] object-contain bg-[var(--bg-page)]"
                    />
                  ))}
                </div>
              )}

              {data.blocks?.length > 0 ? (
                <div className="space-y-3">
                  {data.blocks.map((blk, idx) =>
                    blk.type === 'heading' ? (
                      <h3 key={idx} className="pt-2 text-lg font-bold text-[var(--text-primary)]">
                        {blk.text}
                      </h3>
                    ) : (
                      <p key={idx} className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        {blk.text}
                      </p>
                    )
                  )}
                </div>
              ) : null}

              {data.tables?.length > 0 && (
                <div className="space-y-4 pt-2">
                  {data.tables.map((tbl, tIdx) => (
                    <div key={tIdx} className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
                      <table className="w-full border-collapse text-left text-xs">
                        <tbody>
                          {tbl.map((row, rIdx) => (
                            <tr key={rIdx} className={rIdx === 0 ? 'bg-[var(--bg-subtle)] font-semibold' : ''}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="border-b border-r border-[var(--border-subtle)] px-3 py-2">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              )}

              {!data.blocks?.length && !data.tables?.length && !data.images?.length && (
                <p className="text-sm text-[var(--text-muted)]">Documento sem texto extraível. Baixe o arquivo original para visualizar.</p>
              )}
            </div>
          )}

          {/* PowerPoint Preview */}
          {!loading && data?.kind === 'pptx' && (
            <div className="space-y-4">
              {data.slides?.length > 0 ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      Slide {activeSlide + 1} de {data.slides.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={activeSlide === 0}
                        onClick={() => setActiveSlide((s) => Math.max(0, s - 1))}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Anterior
                      </button>
                      <button
                        type="button"
                        disabled={activeSlide >= data.slides.length - 1}
                        onClick={() => setActiveSlide((s) => Math.min(data.slides.length - 1, s + 1))}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                      >
                        Próximo
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="min-h-[280px] rounded-2xl border border-[var(--border-strong)] bg-gradient-to-br from-[#fffdf9] to-[#f3efe6] p-6 sm:p-10 shadow-sm">
                    <h3 className="text-xl font-extrabold text-[var(--text-primary)]">
                      {data.slides[activeSlide].title}
                    </h3>
                    {data.slides[activeSlide].images?.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {data.slides[activeSlide].images.map((src, imgIdx) => (
                          <img
                            key={imgIdx}
                            src={src}
                            alt={`Imagem do slide ${activeSlide + 1}`}
                            className="max-h-64 w-full rounded-xl border border-[var(--border-subtle)] bg-white object-contain p-1"
                          />
                        ))}
                      </div>
                    )}
                    <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {data.slides[activeSlide].texts.length > 0 ? (
                        data.slides[activeSlide].texts.map((t, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-ppt)]" />
                            <span>{t}</span>
                          </li>
                        ))
                      ) : !data.slides[activeSlide].images?.length ? (
                        <li className="text-[var(--text-muted)]">Slide sem texto ou imagem extraída — baixe a apresentação para visualizar o original.</li>
                      ) : null}
                    </ul>
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {data.slides.map((s, idx) => (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`shrink-0 rounded-lg border px-3 py-2 text-left text-xs ${
                          idx === activeSlide
                            ? 'border-[var(--accent-ppt)] bg-orange-50 font-semibold text-[var(--accent-ppt)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                        }`}
                      >
                        Slide {s.number}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">Apresentação sem slides extraíveis. Clique em Baixar original acima.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
