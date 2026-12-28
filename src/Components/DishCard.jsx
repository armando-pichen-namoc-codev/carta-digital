import { useState } from "react";
import {
  Check,
  Plus,
  Flame,
  Minus,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Snowflake,
  Sparkles,
} from "lucide-react";
import {
  EXTRAS,
  NIVELES_PICANTE,
  SALSAS_POR_DEFECTO,
  incluyeSalsasPorDefecto,
} from "../data/menuData";

function obtenerSaboresIniciales(plato, itemEnEdicion) {
  const saboresDisponibles = Array.isArray(plato.sabores) ? plato.sabores : [];
  if (saboresDisponibles.length < 2) return [];
  const guardados = itemEnEdicion?.sabores;
  if (Array.isArray(guardados) && guardados.length === 2) {
    const ids = guardados
      .map(
        (valor) =>
          saboresDisponibles.find(
            (opcion) => opcion.id === valor || opcion.nombre === valor
          )?.id
      )
      .filter(Boolean);
    if (ids.length === 2) return ids;
  }
  return [saboresDisponibles[0].id, saboresDisponibles[1].id];
}

function SelectorSabores({
  saboresDisponibles,
  saboresSeleccionados,
  onSeleccionarSabor,
}) {
  return (
    <fieldset className="mt-4 min-w-0">
      <legend className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
        <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-amber-400" />
        Elige tus 2 sabores
      </legend>
      <div className="grid grid-cols-1 gap-3">
        {[0, 1].map((indiceSabor) => (
          <div
            key={indiceSabor}
            className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 sm:p-3.5"
          >
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-zinc-400">
              Sabor {indiceSabor + 1}
            </p>
            <div
              role="group"
              aria-label={`Sabor ${indiceSabor + 1}`}
              className="grid grid-cols-3 gap-2"
            >
              {saboresDisponibles.map((opcion) => {
                const seleccionado =
                  saboresSeleccionados[indiceSabor] === opcion.id;
                return (
                  <button
                    key={opcion.id}
                    type="button"
                    aria-pressed={seleccionado}
                    onClick={() => onSeleccionarSabor(indiceSabor, opcion.id)}
                    className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-2 py-2.5 text-center text-xs font-semibold leading-snug transition-colors duration-200 ease-out ${
                      seleccionado
                        ? "border-orange-500 bg-orange-500/15 text-white"
                        : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-orange-500/50 hover:text-white"
                    }`}
                  >
                    {opcion.nombre}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function PersonalizacionPlato({
  plato,
  onAddToCart,
  onUpdateCartItem,
  itemEnEdicion,
  onClose,
  saboresSeleccionados,
  indicePicante,
  setIndicePicante,
  picanteOculto,
}) {
  const esBebida = plato.categoria === "Bebidas";
  const ofreceSalsasPorDefecto =
    !esBebida && incluyeSalsasPorDefecto(plato);
  const saboresDisponibles = Array.isArray(plato.sabores) ? plato.sabores : [];
  const permiteDosSabores = saboresDisponibles.length >= 2;
  const [extrasSeleccionados, setExtrasSeleccionados] = useState(() => {
    if (!Array.isArray(itemEnEdicion?.extras)) return [];
    return EXTRAS.filter((opcion) =>
      itemEnEdicion.extras.some((extra) => extra.id === opcion.id)
    ).map((opcion) => opcion.id);
  });
  const [salsasPorDefectoIds, setSalsasPorDefectoIds] = useState(() => {
    if (!ofreceSalsasPorDefecto) return [];
    if (Array.isArray(itemEnEdicion?.salsasPorDefecto)) {
      return SALSAS_POR_DEFECTO.filter((opcion) =>
        itemEnEdicion.salsasPorDefecto.includes(opcion.nombre)
      ).map((opcion) => opcion.id);
    }
    return SALSAS_POR_DEFECTO.map((opcion) => opcion.id);
  });
  const nota = itemEnEdicion?.nota || "";
  const [cantidad, setCantidad] = useState(itemEnEdicion?.cantidad || 1);

  const picante = NIVELES_PICANTE[indicePicante];
  const picanteFinal = picanteOculto ? null : picante;
  const nombresSaboresSeleccionados = permiteDosSabores
    ? saboresSeleccionados
        .map(
          (id) =>
            saboresDisponibles.find((opcion) => opcion.id === id)?.nombre
        )
        .filter(Boolean)
    : undefined;
  const extrasAplicados = esBebida
    ? []
    : EXTRAS.filter((opcion) => extrasSeleccionados.includes(opcion.id));
  const totalExtras = extrasAplicados.reduce(
    (total, extra) => total + extra.precio,
    0
  );
  const salsasPorDefecto = SALSAS_POR_DEFECTO.filter((opcion) =>
    salsasPorDefectoIds.includes(opcion.id)
  ).map((opcion) => opcion.nombre);
  const precioUnitario = plato.precio + totalExtras;
  const subtotal = precioUnitario * cantidad;

  const alternarSalsaPorDefecto = (id) => {
    setSalsasPorDefectoIds((previos) =>
      previos.includes(id)
        ? previos.filter((salsaId) => salsaId !== id)
        : [...previos, id]
    );
  };

  const alternarExtra = (id) => {
    setExtrasSeleccionados((previos) =>
      previos.includes(id)
        ? previos.filter((extraId) => extraId !== id)
        : [...previos, id]
    );
  };

  const handleAgregar = () => {
    const claveSalsas = ofreceSalsasPorDefecto
      ? `-${salsasPorDefectoIds.join(",")}`
      : "";
    const claveExtras =
      extrasAplicados.length > 0
        ? `-${extrasAplicados.map((extra) => extra.id).join(",")}`
        : "";
    const claveSabores = permiteDosSabores
      ? `-${saboresSeleccionados.join(",")}`
      : "";
    const item = {
      cartItemId: esBebida
        ? `${plato.id}-bebida-${nota.trim()}`
        : `${plato.id}-${picanteFinal || "sin-picante"}${claveSabores}${claveSalsas}${claveExtras}-${nota.trim()}`,
      platoId: plato.id,
      categoria: plato.categoria,
      nombre: plato.nombre,
      imagen: plato.imagen,
      picante: esBebida ? null : picanteFinal,
      sabores: nombresSaboresSeleccionados,
      extras: extrasAplicados,
      salsasPorDefecto: ofreceSalsasPorDefecto
        ? salsasPorDefecto
        : undefined,
      nota: nota.trim(),
      precioUnitario,
      cantidad,
    };

    if (itemEnEdicion) {
      onUpdateCartItem(itemEnEdicion.cartItemId, item);
    } else {
      onAddToCart(item);
    }

    onClose();
  };

  return (
    <div
      className={`soft-reveal grid w-full grid-cols-1 ${
        esBebida
          ? "mt-3 gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3"
          : "mt-4 gap-y-6 border-t border-zinc-800 pt-4 xl:mt-0 xl:rounded-2xl xl:border xl:border-zinc-800/80 xl:bg-zinc-900/75 xl:p-5"
      }`}
    >
      <fieldset
        className="min-w-0"
        hidden={esBebida || picanteOculto}
      >
        <legend className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
          <Flame aria-hidden="true" className="h-3.5 w-3.5 text-red-500" />
          Nivel de picante
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {NIVELES_PICANTE.map((nivel, index) => {
            const seleccionado = indicePicante === index;
            const intensidad = index === 0 ? 0 : index === 1 ? 1 : 3;
            const colorIcono =
              index === 0
                ? "text-zinc-500"
                : index === 1
                  ? "text-amber-400"
                  : "text-red-500";

            return (
              <button
                key={nivel}
                type="button"
                aria-pressed={seleccionado}
                aria-label={`${nivel}, nivel ${intensidad} de 3`}
                onClick={() => setIndicePicante(index)}
                className={`flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-center text-[11px] font-semibold leading-tight transition-colors duration-200 ease-out ${
                  seleccionado
                    ? "border-red-500 bg-red-600/15 text-white"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <span className={`flex h-4 items-center gap-0.5 ${colorIcono}`}>
                  {index === 0 ? (
                    <Snowflake aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : (
                    Array.from({ length: index }).map((_, flameIndex) => (
                      <Flame
                        key={flameIndex}
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                      />
                    ))
                  )}
                </span>
                <span>{nivel}</span>
                <span
                  aria-hidden="true"
                  className="flex items-center gap-1"
                >
                  {Array.from({ length: 3 }).map((_, segmentIndex) => (
                    <span
                      key={segmentIndex}
                      className={`h-1 w-3 rounded-full ${
                        segmentIndex < intensidad
                          ? index === 1
                            ? "bg-amber-400"
                            : "bg-red-600"
                          : "bg-zinc-800"
                      }`}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-4">
          <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
            <label
              htmlFor={`nivel-picante-${plato.id}`}
              className="font-semibold text-zinc-400"
            >
              Intensidad
            </label>
            <output
              htmlFor={`nivel-picante-${plato.id}`}
              className="truncate font-semibold text-white"
            >
              {picante}
            </output>
          </div>
          <input
            id={`nivel-picante-${plato.id}`}
            type="range"
            min="0"
            max={NIVELES_PICANTE.length - 1}
            step="1"
            value={indicePicante}
            aria-valuetext={picante}
            onChange={(event) => setIndicePicante(Number(event.target.value))}
            style={{
              "--spice-progress": `${(indicePicante / (NIVELES_PICANTE.length - 1)) * 100}%`,
            }}
            className="spice-range"
          />
          <div
            aria-hidden="true"
            className="mt-1 flex justify-between text-[10px] text-zinc-500"
          >
            <span>Sin ají</span>
            <span>Suave</span>
            <span>Bien picante</span>
          </div>
        </div>
      </fieldset>

      {ofreceSalsasPorDefecto && (
        <fieldset className="min-w-0">
          <legend className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
            <Check
              aria-hidden="true"
              className="h-3.5 w-3.5 text-emerald-400"
            />
            Salsas gratis
          </legend>
          <p className="mb-3 text-xs leading-relaxed text-zinc-400">
            Van incluidas. Toca una salsa para quitarla o volver a agregarla.
          </p>
          <div className="flex flex-wrap gap-2.5">
            {SALSAS_POR_DEFECTO.map((opcion) => {
              const seleccionada = salsasPorDefectoIds.includes(opcion.id);
              return (
                <button
                  key={opcion.id}
                  type="button"
                  aria-pressed={seleccionada}
                  onClick={() => alternarSalsaPorDefecto(opcion.id)}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors duration-200 ease-out ${
                    seleccionada
                      ? "border-amber-400/60 bg-amber-400/10 text-white"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400 line-through hover:border-zinc-700"
                  }`}
                >
                  {seleccionada && (
                    <Check
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-amber-400"
                    />
                  )}
                  {opcion.nombre}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset className="min-w-0" hidden={esBebida}>
        <legend className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
          <Sparkles
            aria-hidden="true"
            className="h-3.5 w-3.5 text-amber-400"
          />
          Extras
        </legend>
        <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
          {EXTRAS.map((opcion) => {
            const seleccionado = extrasSeleccionados.includes(opcion.id);
            return (
              <button
                key={opcion.id}
                type="button"
                aria-pressed={seleccionado}
                onClick={() => alternarExtra(opcion.id)}
                className={`flex min-h-16 flex-col items-start justify-center rounded-xl border px-3 py-2.5 text-left text-xs leading-tight transition-colors duration-200 ease-out sm:text-sm ${
                  seleccionado
                    ? "border-orange-500 bg-orange-500/10 font-semibold text-white"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-orange-500/50"
                }`}
              >
                <span className="flex items-start gap-1.5">
                  {seleccionado && (
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-400"
                    />
                  )}
                  {opcion.nombre}
                </span>
                <span className="mt-1 text-[10px] font-bold text-amber-400 sm:text-xs">
                  + S/ {opcion.precio.toFixed(2)}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-950 p-1">
          <button
            type="button"
            onClick={() => setCantidad((actual) => Math.max(1, actual - 1))}
            aria-label={`Quitar una unidad de ${plato.nombre}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors duration-200 ease-out hover:bg-zinc-800 hover:text-white"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-bold text-white">
            {cantidad}
          </span>
          <button
            type="button"
            onClick={() => setCantidad((actual) => actual + 1)}
            aria-label={`Agregar una unidad de ${plato.nombre}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors duration-200 ease-out hover:bg-zinc-800 hover:text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAgregar}
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-3 py-3 text-xs font-bold text-white shadow-lg shadow-red-950/40 transition-colors duration-200 ease-out hover:bg-red-500 sm:text-sm"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {itemEnEdicion ? "Guardar cambios" : "Agregar"}
          </span>
          <span className="shrink-0 text-amber-400">
            S/ {subtotal.toFixed(2)}
          </span>
        </button>
      </div>
    </div>
  );
}

export default function DishCard({
  plato,
  isExpanded,
  onToggle,
  onAddToCart,
  onUpdateCartItem,
  itemEnEdicion,
}) {
  const esBebida = plato.categoria === "Bebidas";
  const [cantidadBebida, setCantidadBebida] = useState(
    itemEnEdicion?.cantidad || 1
  );
  const tarjetaExpandida = !esBebida && isExpanded;
  const saboresDisponibles = Array.isArray(plato.sabores) ? plato.sabores : [];
  const permiteDosSabores = saboresDisponibles.length >= 2;
  const [saboresSeleccionados, setSaboresSeleccionados] = useState(() =>
    obtenerSaboresIniciales(plato, itemEnEdicion)
  );
  const hayPicanteEntreSabores =
    permiteDosSabores && saboresSeleccionados.includes("picantes");
  const picanteOculto = permiteDosSabores && !hayPicanteEntreSabores;
  const [indicePicante, setIndicePicante] = useState(() => {
    if (hayPicanteEntreSabores) return NIVELES_PICANTE.length - 1;
    const indice = NIVELES_PICANTE.indexOf(itemEnEdicion?.picante);
    return indice >= 0 ? indice : 0;
  });

  const seleccionarSabor = (indiceSabor, idSabor) => {
    const nuevosSabores = [...saboresSeleccionados];
    nuevosSabores[indiceSabor] = idSabor;
    setSaboresSeleccionados(nuevosSabores);
    if (nuevosSabores.includes("picantes")) {
      setIndicePicante(NIVELES_PICANTE.length - 1);
    }
  };

  const agregarBebida = () => {
    const item = {
      cartItemId: `${plato.id}-bebida`,
      platoId: plato.id,
      categoria: plato.categoria,
      nombre: plato.nombre,
      imagen: plato.imagen,
      picante: null,
      extras: [],
      nota: "",
      precioUnitario: plato.precio,
      cantidad: cantidadBebida,
    };

    if (itemEnEdicion) {
      onUpdateCartItem(itemEnEdicion.cartItemId, item);
      onToggle();
    } else {
      onAddToCart(item);
      setCantidadBebida(1);
    }
  };

  return (
    <article
      id={`plato-${plato.id}`}
      className={`group self-start rounded-[1.4rem] border bg-zinc-900 p-3.5 shadow-lg shadow-black/10 transition-colors duration-300 ease-out hover:bg-zinc-800 sm:p-4 ${
        tarjetaExpandida
          ? "scroll-mt-40 border-orange-500/60 xl:col-span-2 xl:grid xl:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)] xl:items-start xl:gap-6"
          : "border-zinc-800 hover:border-orange-500/40"
      }`}
    >
      <div
        className={`flex min-w-0 items-start gap-3.5 sm:gap-4 ${
          tarjetaExpandida ? "flex-col" : ""
        }`}
      >
        <div
          className={`relative shrink-0 overflow-hidden rounded-2xl bg-zinc-800 ring-1 ring-white/5 ${
            tarjetaExpandida
              ? "aspect-[16/9] w-full xl:aspect-[16/10]"
              : "h-28 w-28 sm:h-32 sm:w-32"
          }`}
        >
          <img
            src={plato.imagen}
            alt={plato.nombre}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            {plato.etiqueta && (
              <span className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-400">
                <Flame className="h-3 w-3 fill-amber-400" />
                {plato.etiqueta}
              </span>
            )}
            {plato.etiquetaExtra && (
              <span className="mb-1.5 ml-1 inline-flex items-center rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-400">
                {plato.etiquetaExtra}
              </span>
            )}
            <h2 className="text-sm font-bold leading-snug text-white transition-colors duration-300 group-hover:text-amber-400 sm:text-base">
              {plato.nombre}
            </h2>
            <p
              className={`mt-1 text-xs leading-relaxed text-zinc-400 ${
                tarjetaExpandida ? "" : "line-clamp-2"
              }`}
            >
              {plato.descripcion}
            </p>
            {tarjetaExpandida && permiteDosSabores && (
              <SelectorSabores
                saboresDisponibles={saboresDisponibles}
                saboresSeleccionados={saboresSeleccionados}
                onSeleccionarSabor={seleccionarSabor}
              />
            )}
            {incluyeSalsasPorDefecto(plato) && (
              <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
                <span className="font-semibold text-zinc-300">
                  Salsas gratis:
                </span>{" "}
                {SALSAS_POR_DEFECTO.map((salsa) => salsa.nombre).join(" · ")}
              </p>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-zinc-800/60 pt-2">
            <span className="text-base font-extrabold text-amber-400 sm:text-lg">
              S/ {plato.precio.toFixed(2)}
            </span>
            {!esBebida && (
              <button
                type="button"
                onClick={onToggle}
                aria-expanded={tarjetaExpandida}
                aria-controls={`personalizar-plato-${plato.id}`}
                className="flex cursor-pointer items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm shadow-red-950/40 transition-colors duration-200 ease-out hover:bg-red-500"
              >
                {tarjetaExpandida ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
                <span>{tarjetaExpandida ? "Cerrar" : "Personalizar"}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {esBebida && (
        <div className="mt-3 flex items-center gap-3">
          <div className="flex shrink-0 items-center rounded-xl border border-zinc-800 bg-zinc-950 p-1">
            <button
              type="button"
              onClick={() =>
                setCantidadBebida((actual) => Math.max(1, actual - 1))
              }
              aria-label={`Quitar una unidad de ${plato.nombre}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-bold text-white">
              {cantidadBebida}
            </span>
            <button
              type="button"
              onClick={() => setCantidadBebida((actual) => actual + 1)}
              aria-label={`Agregar una unidad de ${plato.nombre}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={agregarBebida}
            aria-label={`${itemEnEdicion ? "Guardar cambios de" : "Agregar"} ${plato.nombre}`}
            className="flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm shadow-red-950/40 transition-colors hover:bg-red-500 sm:text-sm"
          >
            <ShoppingBag aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {itemEnEdicion ? "Guardar" : "Agregar"}
            </span>
            <span className="shrink-0 text-amber-400">
              S/ {(plato.precio * cantidadBebida).toFixed(2)}
            </span>
          </button>
        </div>
      )}

      <div id={`personalizar-plato-${plato.id}`} className="min-w-0">
        {tarjetaExpandida && (
          <PersonalizacionPlato
            key={`${plato.id}-${itemEnEdicion?.cartItemId || "nuevo"}`}
            plato={plato}
            onAddToCart={onAddToCart}
            onUpdateCartItem={onUpdateCartItem}
            itemEnEdicion={itemEnEdicion}
            onClose={onToggle}
            saboresSeleccionados={saboresSeleccionados}
            indicePicante={indicePicante}
            setIndicePicante={setIndicePicante}
            picanteOculto={picanteOculto}
          />
        )}
      </div>
    </article>
  );
}
