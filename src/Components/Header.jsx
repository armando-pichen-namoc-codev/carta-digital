import { UtensilsCrossed } from "lucide-react";
import { INFO_LOCAL, CATEGORIAS } from "../data/menuData";

export default function Header({
  categoriaActiva,
  setCategoriaActiva,
}) {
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
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-none">
                  {INFO_LOCAL.nombre}
                </h1>
                <p className="text-xs text-zinc-400 mt-1">
                  {INFO_LOCAL.slogan}
                </p>
              </div>
            </div>

            {/* Badge de estado */}
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 shrink-0 ${
                INFO_LOCAL.abierto
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "bg-red-500/10 text-red-400 border border-red-500/20"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  INFO_LOCAL.abierto ? "bg-emerald-400" : "bg-red-400"
                }`}
              />
              {INFO_LOCAL.abierto ? "Abierto" : "Cerrado"}
            </span>
          </div>

        </div>

        {/* Filtros por categoría */}
        <nav className="flex gap-2 overflow-x-auto pt-3.5 pb-1">
          {CATEGORIAS.map((categoria) => {
            const estaActiva = categoriaActiva === categoria;
            return (
              <button
                type="button"
                key={categoria}
                onClick={() => setCategoriaActiva(categoria)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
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
      </div>
    </header>
  );
}
