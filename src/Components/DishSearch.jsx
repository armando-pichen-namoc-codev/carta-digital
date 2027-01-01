import { useState } from "react";
import { Search, X } from "lucide-react";

const BUSQUEDAS_RAPIDAS = [
  { etiqueta: "Chaufa", texto: "chaufa" },
  { etiqueta: "Alitas", texto: "alitas" },
  { etiqueta: "Pollo a la brasa", texto: "pollo a la brasa" },
  { etiqueta: "Lomo saltado", texto: "lomo saltado" },
  { etiqueta: "Chicha morada", texto: "chicha morada" },
];

export default function DishSearch({
  busqueda,
  setBusqueda,
  sugerencias,
  totalResultados = sugerencias.length,
  onSelectPlato,
  onPedirPlato,
  onQuickSearch,
}) {
  const [sugerenciasDescartadas, setSugerenciasDescartadas] = useState(false);

  const seleccionarPlato = (plato) => {
    onSelectPlato(plato);
    setSugerenciasDescartadas(true);
  };

  return (
    <section className="relative z-10 mb-5">
      <label
        htmlFor="buscar-platos"
        className="mb-2 block text-sm font-bold text-white sm:text-base"
      >
        ¿Qué se te antoja hoy?
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-amber-400" />
        <input
          id="buscar-platos"
          type="text"
          aria-label="Buscar platos"
          autoComplete="off"
          enterKeyHint="search"
          spellCheck={false}
          value={busqueda}
          onChange={(event) => {
            setBusqueda(event.target.value);
            setSugerenciasDescartadas(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              if (busqueda) {
                setBusqueda("");
                setSugerenciasDescartadas(false);
              } else {
                event.currentTarget.blur();
              }
            }

            if (event.key === "Enter" && sugerencias.length > 0) {
              event.preventDefault();
              seleccionarPlato(sugerencias[0]);
            }
          }}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={Boolean(busqueda.trim()) && !sugerenciasDescartadas}
          aria-controls="sugerencias-busqueda"
          placeholder="Busca por plato o ingrediente..."
          className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/95 py-3.5 pl-11 pr-12 text-sm text-white shadow-lg shadow-black/20 backdrop-blur-sm transition placeholder:text-zinc-500 focus:border-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-400/15 sm:text-base"
        />
        {busqueda && (
          <button
            type="button"
            onClick={() => {
              setBusqueda("");
              setSugerenciasDescartadas(false);
            }}
            aria-label="Limpiar búsqueda"
            title="Limpiar búsqueda"
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {busqueda.trim() && !sugerenciasDescartadas && (
          <div
            id="sugerencias-busqueda"
            className="soft-reveal absolute left-0 right-0 top-full z-40 mt-2 max-h-[22rem] overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-black/60"
          >
            {sugerencias.length > 0 ? (
              <ul
                role="listbox"
                aria-label="Platos sugeridos"
                className="p-1.5"
              >
                <li
                  role="presentation"
                  className="flex items-center justify-between px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500"
                >
                  <span>Resultados</span>
                  <span className="normal-case tracking-normal text-zinc-500">
                    {sugerencias.length} de {totalResultados}
                  </span>
                </li>
                {sugerencias.map((plato) => (
                  <li key={plato.id} role="presentation">
                    <div
                      role="option"
                      aria-selected="false"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => seleccionarPlato(plato)}
                      className="flex w-full cursor-pointer flex-col gap-1.5 rounded-xl p-3 text-left transition-colors duration-200 ease-out hover:bg-zinc-800/80"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 flex-1 block truncate text-sm font-semibold text-white">
                          {plato.nombre}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="shrink-0 text-sm font-bold tabular-nums text-amber-400">
                            {Array.isArray(plato.variantes) &&
                            plato.variantes.length > 0
                              ? `Desde S/ ${Math.min(
                                  ...plato.variantes.map(
                                    (variante) => variante.precio
                                  )
                                ).toFixed(2)}`
                              : `S/ ${plato.precio.toFixed(2)}`}
                          </span>
                          {onPedirPlato && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                onPedirPlato(plato);
                              }}
                              className="cursor-pointer shrink-0 rounded-xl bg-red-600 px-2 py-1 text-[10px] font-bold text-white shadow-sm shadow-red-950/40 transition-colors hover:bg-red-500"
                            >
                              Pedir
                            </button>
                          )}
                        </div>
                      </div>
                      <span className="block truncate text-xs text-zinc-400">
                        {plato.descripcion}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4">
                <p className="text-sm text-zinc-300">
                  No encontramos platos para{" "}
                  <span className="font-semibold text-white">
                    “{busqueda.trim()}”
                  </span>
                  .
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Prueba con otro nombre o ingrediente, o elige una búsqueda
                  rápida:
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {BUSQUEDAS_RAPIDAS.map((atajo) => (
                    <button
                      key={atajo.etiqueta}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        onQuickSearch(atajo.texto);
                        setSugerenciasDescartadas(false);
                      }}
                      className="cursor-pointer rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-400 transition hover:bg-amber-400/20"
                    >
                      {atajo.etiqueta}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {!busqueda.trim() && (
        <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
          <span className="shrink-0 text-xs text-zinc-400">Prueba:</span>
          {BUSQUEDAS_RAPIDAS.map((atajo) => (
            <button
              key={atajo.etiqueta}
              type="button"
              onClick={() => onQuickSearch(atajo.texto)}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors duration-200 ease-out hover:border-orange-500 hover:text-white"
            >
              {atajo.etiqueta}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
