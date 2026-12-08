import { useState, useEffect, useRef, useCallback } from 'react'
import {
  X,
  RotateCcw,
  ExternalLink,
  Gamepad2,
  ChevronDown,
  ChevronUp,
  Smartphone,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'

const KEY_MAP = {
  KeyW: { key: 'w', keyCode: 87 },
  KeyA: { key: 'a', keyCode: 65 },
  KeyS: { key: 's', keyCode: 83 },
  KeyD: { key: 'd', keyCode: 68 },
  Space: { key: ' ', keyCode: 32 },
  ShiftLeft: { key: 'Shift', keyCode: 16 },
  KeyE: { key: 'e', keyCode: 69 },
  KeyQ: { key: 'q', keyCode: 81 },
  KeyR: { key: 'r', keyCode: 82 },
  Digit1: { key: '1', keyCode: 49 },
  Digit2: { key: '2', keyCode: 50 },
  Digit3: { key: '3', keyCode: 51 },
}

export default function GamePlayerModal({ game, onClose }) {
  const [reloadKey, setReloadKey] = useState(0)
  const [showControls, setShowControls] = useState(false)
  const [mobilePad, setMobilePad] = useState(() => {
    if (typeof window === 'undefined') return false
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768
  })
  const iframeRef = useRef(null)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const sendKey = useCallback((code, type) => {
    const win = iframeRef.current?.contentWindow
    const doc = win?.document
    if (!win || !doc) return
    const info = KEY_MAP[code] || { key: code, keyCode: 0 }
    try {
      win.focus()
    } catch (_) {}
    const evtInit = {
      key: info.key,
      code,
      keyCode: info.keyCode,
      which: info.keyCode,
      bubbles: true,
      cancelable: true,
    }
    doc.dispatchEvent(new KeyboardEvent(type, evtInit))
    win.dispatchEvent(new KeyboardEvent(type, evtInit))
  }, [])

  const bindKeyButton = (code) => ({
    onPointerDown: (e) => {
      e.preventDefault()
      e.stopPropagation()
      sendKey(code, 'keydown')
    },
    onPointerUp: (e) => {
      e.preventDefault()
      e.stopPropagation()
      sendKey(code, 'keyup')
    },
    onPointerLeave: () => sendKey(code, 'keyup'),
    onPointerCancel: () => sendKey(code, 'keyup'),
  })

  if (!game) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-dark)] text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`Jogando ${game.title}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#1a1d22] px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ backgroundColor: game.accent || 'var(--accent-primary)' }}
          >
            <Gamepad2 className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm sm:text-base font-bold text-white">{game.title}</h2>
            <p className="truncate text-[11px] sm:text-xs text-zinc-400">
              {game.student} — {game.category}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setMobilePad((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              mobilePad
                ? 'border-emerald-500/60 bg-emerald-600/20 text-emerald-300'
                : 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
            }`}
            title="Ativar ou desativar controles virtuais para celular"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Controles Celular</span>
          </button>
          <button
            type="button"
            onClick={() => setShowControls((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            Ajuda
            {showControls ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
            title="Reiniciar jogo"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reiniciar</span>
          </button>
          <a
            href={game.playUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
            title="Abrir em nova aba"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Fechar</span>
          </button>
        </div>
      </header>

      {showControls && (
        <div className="border-b border-white/10 bg-[#14171c] px-4 py-2.5 text-xs text-zinc-300">
          <div className="mx-auto flex max-w-5xl flex-wrap gap-2">
            {game.controls.map((ctrl, idx) => (
              <span
                key={idx}
                className="font-mono-code rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-200"
              >
                {ctrl}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="relative flex-1 bg-black overflow-hidden">
        <iframe
          ref={iframeRef}
          key={reloadKey}
          src={game.playUrl}
          title={game.title}
          className="h-full w-full border-0"
          allow="fullscreen"
        />

        {/* Controles Virtuais para Celular / Touch */}
        {mobilePad && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex items-end justify-between px-3 sm:px-6 select-none">
            {/* D-Pad Esquerdo (WASD) */}
            <div className="pointer-events-auto grid grid-cols-3 gap-1.5 rounded-2xl bg-black/45 p-2 backdrop-blur-sm touch-none">
              <div />
              <button
                type="button"
                aria-label="Frente (W)"
                {...bindKeyButton('KeyW')}
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-white active:bg-white/35"
              >
                <ArrowUp className="h-6 w-6" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Esquerda (A)"
                {...bindKeyButton('KeyA')}
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-white active:bg-white/35"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label="Trás (S)"
                {...bindKeyButton('KeyS')}
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-white active:bg-white/35"
              >
                <ArrowDown className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label="Direita (D)"
                {...bindKeyButton('KeyD')}
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-white active:bg-white/35"
              >
                <ArrowRight className="h-6 w-6" />
              </button>
            </div>

            {/* Botões de Ação Direitos */}
            <div className="pointer-events-auto flex flex-col items-end gap-2 touch-none">
              <div className="flex gap-1.5">
                {['Digit1', 'Digit2', 'Digit3', 'KeyQ'].map((code, i) => (
                  <button
                    key={code}
                    type="button"
                    {...bindKeyButton(code)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-black/55 text-xs font-bold text-white border border-white/20 active:bg-white/30"
                  >
                    {i < 3 ? i + 1 : 'Q'}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  {...bindKeyButton('ShiftLeft')}
                  className="flex h-12 px-3 items-center justify-center rounded-xl bg-black/55 text-xs font-bold text-white border border-white/20 active:bg-white/30"
                >
                  Correr
                </button>
                <button
                  type="button"
                  {...bindKeyButton('KeyE')}
                  className="flex h-12 px-3.5 items-center justify-center rounded-xl bg-amber-500/80 text-xs font-bold text-white active:bg-amber-400"
                >
                  Ação (E)
                </button>
                <button
                  type="button"
                  {...bindKeyButton('Space')}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600/85 text-xs font-extrabold text-white shadow-lg active:bg-emerald-500"
                >
                  Pular
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
