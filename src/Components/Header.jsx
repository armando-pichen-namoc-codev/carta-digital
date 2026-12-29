import { useState, useEffect, useRef, useCallback } from "react";
import { X, Menu } from "lucide-react";
import { INFO_LOCAL, CATEGORIAS } from "../data/menuData";
import logoJayso from "../assets/logo-jaysol.png";

export default function Header({
  categoriaActiva,
  setCategoriaActiva,
  isCartOpen = false,
  platoExpandidoId = null,
  abierto = true,
}) {
  const headerRef = useRef(null);
  const flotanteRef = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [panelAbierto, setPanelAbierto] = useState(false);

  const medir = useCallback(() => {
    const h = headerRef.current?.offsetHeight || 0;
    setHeaderHeight(h);
  }, []);

  useEffect(() => {
    medir();
    const observer = new ResizeObserver(medir);
    if (headerRef.current) observer.observe(headerRef.current);
    window.addEventListener("resize", medir);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, [medir]);

  // Cerrar popover al tocar fuera del contenedor (botón + popover), con ESC y táctil
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (panelAbierto && flotanteRef.current && !flotanteRef.current.contains(event.target)) {
        setPanelAbierto(false);
      }
    };
    const handleKey = (event) => {
      if (panelAbierto && event.key === "Escape") {
        setPanelAbierto(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, { passive: true });
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [panelAbierto]);

  const clasePestana = (estaActiva) =>
    `shrink-0 cursor-pointer items-center justify-center rounded-xl border px-3 py-1.5 text-center text-[10px] font-semibold leading-tight transition-all duration-200 whitespace-nowrap ${
      estaActiva
        ? "border-red-600 bg-red-600/20 text-red-400 shadow-md shadow-red-950/30"
        : "border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-orange-500/40 hover:bg-zinc-800/50 hover:text-white"
    }`;

  const hayCategoriaActiva =
    Boolean(categoriaActiva) && categoriaActiva !== "Todos";
  const categoriaMostrada = hayCategoriaActiva
    ? categoriaActiva
    : "Categorías";

  const seleccionarCategoria = (categoria) => {
    setCategoriaActiva(categoria);
    setPanelAbierto(false);
    requestAnimationFrame(() => {
      const carta = document.getElementById("carta");
      if (!carta) return;

      // Descontar la altura de las barras fijas (header y navegación de
      // categorías) para que el título y las tarjetas no queden tapados.
      const alturaBarrasFijas = Array.from(
        document.querySelectorAll("header, nav")
      )
        .filter((elemento) => {
          const estilos = window.getComputedStyle(elemento);
          return (
            estilos.position === "sticky" &&
            estilos.display !== "none" &&
            elemento.offsetHeight > 0
          );
        })
        .reduce((total, elemento) => total + elemento.offsetHeight, 0);

      const destino =
        carta.getBoundingClientRect().top +
        window.scrollY -
        alturaBarrasFijas -
        12;

      window.scrollTo({
        top: Math.max(0, destino),
        behavior: "smooth",
      });
    });
  };

  // Si hay carrito o plato expandido, no mostrar botón flotante
  if (isCartOpen || platoExpandidoId) {
    return (
      <>
        <header
          ref={headerRef}
          className="border-b border-zinc-800/70 bg-black/90 backdrop-blur-sm px-4 pb-3 pt-4 sm:px-6 sticky top-0 z-50"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-between gap-3">
              <h1 className="min-w-0 shrink-0">
                <img
                  src={logoJayso}
                  alt={`${INFO_LOCAL.nombre} — ${INFO_LOCAL.slogan}`}
                  className="h-10 w-auto object-contain sm:h-12"
                />
              </h1>

              <span
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  abierto
                    ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                    : "border border-red-500/20 bg-red-500/10 text-red-400"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    abierto
                      ? "animate-pulse bg-emerald-400"
                      : "bg-red-400"
                  }`}
                />
                {abierto ? "Abierto" : "Cerrado"}
              </span>
            </div>
          </div>
        </header>
        <nav
          className="hidden lg:flex border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur px-4 sm:px-6 sticky z-40"
          style={{ top: `${headerHeight}px` }}
        >
          <div className="mx-auto w-full max-w-7xl">
            <div className="flex flex-wrap gap-2 pb-2">
              {CATEGORIAS.map((categoria) => {
                const estaActiva = categoriaActiva === categoria;
                return (
                  <button
                    type="button"
                    key={`tab-${categoria}`}
                    onClick={() => seleccionarCategoria(categoria)}
                    aria-pressed={estaActiva}
                    className={clasePestana(estaActiva)}
                  >
                    {categoria}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </>
    );
  }

  return (
    <>
      {/* Barra del logo y estado */}
      <header
        ref={headerRef}
        className="border-b border-zinc-800/70 bg-black/90 backdrop-blur-sm px-4 pb-3 pt-4 sm:px-6 sticky top-0 z-50"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col items-start gap-2 relative" ref={flotanteRef}>
              <h1 className="min-w-0 shrink-0">
                <img
                  src={logoJayso}
                  alt={`${INFO_LOCAL.nombre} — ${INFO_LOCAL.slogan}`}
                  className="h-10 w-auto object-contain sm:h-12"
                />
              </h1>

              {/* Botón de categorías justo debajo del logo (solo móvil/tablet) */}
              <button
                type="button"
                onClick={() => setPanelAbierto(!panelAbierto)}
                aria-haspopup="dialog"
                aria-expanded={panelAbierto}
                aria-label={
                  panelAbierto
                    ? "Cerrar categorías"
                    : categoriaMostrada === "Categorías"
                      ? "Abrir categorías"
                      : `Abrir categorías (actual: ${categoriaMostrada})`
                }
                className={`inline-flex lg:hidden cursor-pointer items-center justify-center gap-1.5 rounded-full border h-10 px-3.5 text-xs font-semibold backdrop-blur-md pointer-events-auto active:scale-95 transition-colors duration-200 transform ${
                  hayCategoriaActiva
                    ? "border-red-500 bg-red-600/20 text-red-300 shadow-md shadow-red-950/30 hover:border-red-400"
                    : panelAbierto
                      ? "border-orange-500/60 bg-zinc-800/95 text-white"
                      : "border-white/20 bg-zinc-900/90 text-zinc-200 hover:border-orange-500/60 hover:bg-zinc-800/95"
                }`}
              >
                {panelAbierto ? (
                  <X
                    className={`h-4 w-4 ${hayCategoriaActiva ? "text-red-300" : "text-white"}`}
                    aria-hidden="true"
                  />
                ) : (
                  <Menu
                    className={`h-4 w-4 ${hayCategoriaActiva ? "text-red-300" : "text-zinc-200"}`}
                    aria-hidden="true"
                  />
                )}
                <span>{categoriaMostrada}</span>
              </button>

              {/* Popover desplegable con pills */}
              {panelAbierto && (
                <div
                  id="categorias-popover"
                  data-popover="entering"
                  className="lg:hidden absolute left-0 top-full mt-2 max-w-[calc(100vw-2rem)] w-60 bg-zinc-950/95 backdrop-blur-md border border-white/15 rounded-2xl p-2 shadow-2xl shadow-black/80 z-[10000]"
                >
                  <p className="sr-only">Categorías</p>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIAS.map((categoria) => {
                      const estaActiva = categoriaActiva === categoria;
                      return (
                        <button
                          type="button"
                          key={`popover-${categoria}`}
                          onClick={() => seleccionarCategoria(categoria)}
                          className={`min-w-0 flex items-center justify-center rounded-xl border px-3 py-1.5 text-sm font-medium leading-tight transition-colors duration-200 ${
                            estaActiva
                              ? "bg-red-600 border-red-600 text-white shadow-md shadow-red-950/30"
                              : "bg-zinc-900 border-white/10 text-zinc-200 hover:border-orange-500/40 hover:bg-zinc-800/50 hover:text-white"
                          }`}
                        >
                          {categoria}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <span
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                abierto
                  ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border border-red-500/20 bg-red-500/10 text-red-400"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  abierto
                    ? "animate-pulse bg-emerald-400"
                    : "bg-red-400"
                }`}
              />
              {abierto ? "Abierto" : "Cerrado"}
            </span>
          </div>
        </div>
      </header>

      {/* Pestañas de categorías: solo desktop */}
      <nav
        className="hidden lg:flex border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur px-4 sm:px-6 sticky z-40"
        style={{ top: `${headerHeight}px` }}
      >
        <div className="mx-auto w-full max-w-7xl">
          <div className="flex flex-wrap gap-2 pb-2">
            {CATEGORIAS.map((categoria) => {
              const estaActiva = categoriaActiva === categoria;
              return (
                <button
                  type="button"
                  key={`tab-${categoria}`}
                  onClick={() => seleccionarCategoria(categoria)}
                  aria-pressed={estaActiva}
                  className={clasePestana(estaActiva)}
                >
                  {categoria}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
