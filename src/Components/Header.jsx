import { useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, UtensilsCrossed } from "lucide-react";
import { INFO_LOCAL, CATEGORIAS } from "../data/menuData";

// Dos filas de botones (32px cada uno) más el gap de 8px.
const ALTURA_CATEGORIAS_COLAPSADA = 72;

export default function Header({
  categoriaActiva,
  setCategoriaActiva,
}) {
  const navRef = useRef(null);
  const [categoriasExpandidas, setCategoriasExpandidas] = useState(false);
  const [hayDesbordeCategorias, setHayDesbordeCategorias] = useState(false);
  const [alturaCategorias, setAlturaCategorias] = useState(0);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    let activo = true;

    const medir = () => {
      if (!activo) return;
      const alturaContenido = nav.scrollHeight;
      const desborda = alturaContenido > ALTURA_CATEGORIAS_COLAPSADA + 1;
      setAlturaCategorias(alturaContenido);
      setHayDesbordeCategorias(desborda);
      if (!desborda) setCategoriasExpandidas(false);
    };

    medir();

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(medir)
        : null;
    if (observer && nav.parentElement) observer.observe(nav.parentElement);
    window.addEventListener("resize", medir);
    document.fonts?.ready.then(medir).catch(() => {});

    return () => {
      activo = false;
      observer?.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, []);

  const estiloNav = hayDesbordeCategorias
    ? {
        maxHeight: categoriasExpandidas
          ? `${alturaCategorias}px`
          : `${ALTURA_CATEGORIAS_COLAPSADA}px`,
      }
    : undefined;

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800/70 bg-black px-4 pb-3 pt-4 backdrop-blur-xl sm:px-6">
      {/* Contenedor alineado con la carta y el panel del pedido */}
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center justify-between md:justify-start md:gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-white">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold leading-none tracking-tight text-white sm:text-xl">
                  {INFO_LOCAL.nombre}
                </h1>
                <p className="mt-1 text-xs text-zinc-400">
                  {INFO_LOCAL.slogan}
                </p>
              </div>
            </div>

            {/* Badge de estado */}
            <span
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                INFO_LOCAL.abierto
                  ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border border-red-500/20 bg-red-500/10 text-red-400"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  INFO_LOCAL.abierto ? "bg-emerald-400" : "bg-red-400"
                }`}
              />
              {INFO_LOCAL.abierto ? "Abierto" : "Cerrado"}
            </span>
          </div>
        </div>

        {/* Filtros por categoría: se acomodan en varias filas sin scroll horizontal */}
        <div className="relative pt-3.5">
          <nav
            id="categorias-carta"
            ref={navRef}
            aria-label="Categorías de la carta"
            style={estiloNav}
            className="flex flex-wrap gap-2 overflow-hidden transition-[max-height] duration-300 ease-out"
          >
            {CATEGORIAS.map((categoria) => {
              const estaActiva = categoriaActiva === categoria;
              return (
                <button
                  type="button"
                  key={categoria}
                  onClick={() => setCategoriaActiva(categoria)}
                  className={`inline-flex h-8 cursor-pointer items-center whitespace-nowrap rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                    estaActiva
                      ? "bg-red-600 text-white shadow-md shadow-red-950/40 hover:bg-red-500"
                      : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-orange-500/50 hover:text-white"
                  }`}
                >
                  {categoria}
                </button>
              );
            })}
          </nav>

          {hayDesbordeCategorias && !categoriasExpandidas && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black via-black/85 to-transparent"
            />
          )}
        </div>

        {hayDesbordeCategorias && (
          <div className="mt-1.5 flex justify-center">
            <button
              type="button"
              aria-expanded={categoriasExpandidas}
              aria-controls="categorias-carta"
              onClick={() => setCategoriasExpandidas((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-[11px] font-semibold text-zinc-300 transition hover:border-orange-500/50 hover:text-white"
            >
              {categoriasExpandidas ? (
                <>
                  Ver menos
                  <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Ver más categorías
                  <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
