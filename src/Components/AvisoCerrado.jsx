import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Clock3, Moon, UtensilsCrossed } from "lucide-react";
import {
  HORARIO_ATENCION_TEXTO,
  MENSAJE_CERRADO_GRACIAS,
  MENSAJE_CERRADO_TITULO,
} from "../Utils/horario";

export default function AvisoCerrado({ onClose }) {
  const contenedorRef = useRef(null);

  useEffect(() => {
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    contenedorRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflowPrevio;
    };
  }, []);

  const contenido = (
    <div
      ref={contenedorRef}
      tabIndex={-1}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="titulo-aviso-cerrado"
      aria-describedby="descripcion-aviso-cerrado"
      onKeyDown={(evento) => {
        if (evento.key === "Escape") onClose?.();
      }}
      className="fixed inset-0 z-[99999] flex min-h-dvh w-full items-center justify-center overflow-hidden bg-zinc-950/55 px-5 py-10 outline-none backdrop-blur-2xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 top-[18%] h-72 w-72 rounded-full bg-red-600/25 blur-3xl sm:h-96 sm:w-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-[16%] h-72 w-72 rounded-full bg-amber-500/20 blur-3xl sm:h-96 sm:w-96"
      />

      <div className="soft-reveal relative flex w-full max-w-2xl flex-col items-center text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-zinc-950/70 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-amber-300 shadow-lg shadow-black/40 backdrop-blur-md sm:text-xs">
          <Moon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          Cerrado por ahora
        </div>

        <h2
          id="titulo-aviso-cerrado"
          className="text-balance font-serif text-[2.4rem] font-black leading-[1.06] tracking-tight text-white drop-shadow-2xl min-[420px]:text-5xl sm:text-6xl lg:text-7xl"
        >
          <span className="block">{MENSAJE_CERRADO_TITULO}</span>
          <span className="mt-1 block bg-gradient-to-r from-amber-300 via-orange-400 to-red-500 bg-clip-text text-transparent">
            {MENSAJE_CERRADO_GRACIAS}
          </span>
        </h2>

        <p
          id="descripcion-aviso-cerrado"
          className="mt-6 max-w-md text-pretty text-sm font-medium leading-relaxed text-zinc-300 sm:text-base"
        >
          Estamos preparando todo para atenderte. Vuelve a intentarlo cuando
          iniciemos nuestro horario de atención.
        </p>

        <div className="mt-8 flex w-full max-w-sm items-center justify-center gap-3 rounded-2xl border border-white/10 bg-zinc-950/75 px-5 py-4 shadow-2xl shadow-black/60 backdrop-blur-md sm:gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-400">
            <Clock3 aria-hidden="true" className="h-5 w-5" />
          </div>
          <div className="min-w-0 text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
              Horario de atención
            </p>
            <p className="text-base font-extrabold tabular-nums text-white sm:text-lg">
              {HORARIO_ATENCION_TEXTO}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/50 transition-colors duration-200 ease-out hover:bg-red-500 active:bg-red-700 sm:text-base"
        >
          <UtensilsCrossed aria-hidden="true" className="h-4 w-4 shrink-0" />
          Seguir viendo la carta
        </button>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(contenido, document.body)
    : contenido;
}
