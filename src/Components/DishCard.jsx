import { useLayoutEffect, useRef, useState } from "react";
import {
  Check,
  Citrus,
  Droplets,
  Plus,
  Flame,
  Minus,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Snowflake,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import {
  EXTRAS,
  NIVELES_PICANTE,
  SALSAS_POR_DEFECTO,
  incluyeSalsasPorDefecto,
} from "../data/menuData";

function BadgeDestacado({ texto }) {
  const esEspecialidad = texto.toLowerCase().includes("especialidad");
  const Icono = esEspecialidad ? Sparkles : Flame;

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold leading-none text-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.08)]">
      <Icono aria-hidden="true" className="h-3 w-3" />
      {texto}
    </span>
  );
}

function obtenerSaboresIniciales(plato, itemEnEdicion) {
  const saboresDisponibles = Array.isArray(plato.sabores) ? plato.sabores : [];
  const maxSabores = plato.maxSabores || 2;
  const cantidad = Math.min(maxSabores, saboresDisponibles.length);
  if (saboresDisponibles.length < cantidad) return [];
  const guardados = itemEnEdicion?.sabores;
  if (Array.isArray(guardados) && guardados.length > 0 && guardados.length <= maxSabores) {
    const ids = guardados
      .map(
        (valor) =>
          saboresDisponibles.find(
            (opcion) => opcion.id === valor || opcion.nombre === valor
          )?.id
      )
      .filter(Boolean);
    if (ids.length > 0) return ids;
  }
  return saboresDisponibles.slice(0, cantidad).map((s) => s.id);
}

const ESTILOS_SABOR = {
  picantes: {
    Icono: Flame,
    icono: "text-red-400",
    iconoSeleccionado: "border-red-400/60 bg-red-500/15",
    botonSeleccionado:
      "border-red-500 bg-red-500/15 text-white ring-2 ring-inset ring-red-500/30",
    botonNoSeleccionado:
      "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-red-500/60 hover:bg-red-500/5",
    check: "bg-red-500 text-white",
  },
  acevichadas: {
    Icono: Citrus,
    icono: "text-yellow-200",
    iconoSeleccionado: "border-yellow-300/60 bg-yellow-300/10",
    botonSeleccionado:
      "border-yellow-300 bg-yellow-300/10 text-white ring-2 ring-inset ring-yellow-300/25",
    botonNoSeleccionado:
      "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-yellow-300/60 hover:bg-yellow-300/5",
    check: "bg-yellow-300 text-zinc-950",
  },
  tamarindo: {
    Icono: Droplets,
    icono: "text-orange-400",
    iconoSeleccionado: "border-orange-500/60 bg-orange-600/15",
    botonSeleccionado:
      "border-orange-600 bg-orange-700/20 text-white ring-2 ring-inset ring-orange-500/25",
    botonNoSeleccionado:
      "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-orange-500/60 hover:bg-orange-500/5",
    check: "bg-orange-600 text-white",
  },
};

const ESTILO_SABOR_POR_DEFECTO = {
  Icono: Sparkles,
  icono: "text-amber-300",
  iconoSeleccionado: "border-amber-400/60 bg-amber-400/10",
  botonSeleccionado:
    "border-orange-500 bg-orange-500/15 text-white ring-2 ring-inset ring-orange-500/30",
  botonNoSeleccionado:
    "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-orange-500/60 hover:bg-orange-500/5",
  check: "bg-orange-500 text-white",
};

function SelectorSabores({
  saboresDisponibles,
  saboresSeleccionados,
  onSeleccionarSabor,
  maxSabores = 2,
}) {
  const cantidadSeleccionados = saboresSeleccionados.filter(Boolean).length;
  const puedeSeleccionarMas = cantidadSeleccionados < maxSabores;

  const manejarTeclado = (event, indiceOpcion) => {
    const total = saboresDisponibles.length;
    let indiceSiguiente = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      indiceSiguiente = (indiceOpcion + 1) % total;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      indiceSiguiente = (indiceOpcion - 1 + total) % total;
    } else if (event.key === "Home") {
      indiceSiguiente = 0;
    } else if (event.key === "End") {
      indiceSiguiente = total - 1;
    }

    if (indiceSiguiente === null) return;

    event.preventDefault();
    const siguienteOpcion = saboresDisponibles[indiceSiguiente];
    onSeleccionarSabor(siguienteOpcion.id);
    const botones =
      event.currentTarget.parentElement?.querySelectorAll('[role="checkbox"]');
    botones?.[indiceSiguiente]?.focus();
  };

  const manejarClickSabor = (idSabor) => {
    const yaSeleccionado = saboresSeleccionados.includes(idSabor);
    if (!yaSeleccionado && !puedeSeleccionarMas) {
      alert(`No puedes elegir más de ${maxSabores} sabores.`);
      return;
    }
    onSeleccionarSabor(idSabor);
  };

  return (
    <fieldset className="mt-4 min-w-0">
      <legend className="mb-3 flex w-full items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
        <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-amber-400" />
        Elige tus sabores (máximo {maxSabores})
        <span className="ml-auto rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold tabular-nums tracking-normal text-amber-300">
          {cantidadSeleccionados}/{maxSabores}
        </span>
      </legend>
      <div
        role="radiogroup"
        aria-label="Selección de sabores"
        className="grid grid-cols-3 gap-2 sm:gap-2.5"
      >
        {saboresDisponibles.map((opcion, indiceOpcion) => {
          const seleccionado = saboresSeleccionados.includes(opcion.id);
          const estilo =
            ESTILOS_SABOR[opcion.id] || ESTILO_SABOR_POR_DEFECTO;
          const { Icono } = estilo;

          return (
            <button
              key={opcion.id}
              type="button"
              role="checkbox"
              aria-checked={seleccionado}
              tabIndex={seleccionado ? 0 : -1}
              onClick={() => manejarClickSabor(opcion.id)}
              onKeyDown={(event) => manejarTeclado(event, indiceOpcion)}
              disabled={!seleccionado && !puedeSeleccionarMas}
              className={`relative flex h-full min-h-[5.5rem] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                seleccionado
                  ? estilo.botonSeleccionado
                  : estilo.botonNoSeleccionado
              } ${!seleccionado && !puedeSeleccionarMas
                ? "opacity-50 cursor-not-allowed"
                : ""}`}
            >
              {seleccionado && (
                <span
                  aria-hidden="true"
                  className={`absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full shadow-sm ${estilo.check}`}
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              )}
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-200 ease-out ${
                  seleccionado
                    ? estilo.iconoSeleccionado
                    : "border-zinc-800 bg-zinc-900"
                }`}
              >
                <Icono className={`h-4 w-4 ${estilo.icono}`} />
              </span>
              <span className="text-xs font-semibold leading-snug">
                {opcion.nombre}
              </span>
            </button>
          );
        })}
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
  maxSabores = 2,
  precioConVariante = 0,
  varianteSeleccionada = null,
  variantesPlato = [],
  setVarianteId = () => {},
  pedidosHabilitados = true,
  onPedidoBloqueado,
}) {
  const esBebida = plato.categoria === "Bebidas";
  const ofreceSalsasPorDefecto =
    !esBebida &&
    incluyeSalsasPorDefecto(plato) &&
    plato.nombre !== "Aguadito" &&
    plato.nombre !== "Caldo de gallina";
  const saboresDisponibles = Array.isArray(plato.sabores) ? plato.sabores : [];
  const permiteSabores = saboresDisponibles.length > 0 && maxSabores > 0;
  const guarnicionesDisponibles = Array.isArray(plato.guarniciones)
    ? plato.guarniciones
    : [];
  const permiteSeleccionarGuarnicion = guarnicionesDisponibles.length > 0;
  const extrasDisponibles = plato.nombre === "Aguadito"
    ? []
    : plato.nombre === "Caldo de gallina"
      ? [{ id: "arroz", nombre: "Porción de arroz", precio: 3.0 }]
      : EXTRAS;

  const [extrasSeleccionados, setExtrasSeleccionados] = useState(() => {
    if (!Array.isArray(itemEnEdicion?.extras)) return [];
    return extrasDisponibles.filter((opcion) =>
      itemEnEdicion.extras.some((extra) => extra.id === opcion.id)
    ).map((opcion) => opcion.id);
  });
  const salsasFiltradas =
    plato.categoria === "Sopas"
      ? SALSAS_POR_DEFECTO.filter(
          (salsa) => salsa.nombre !== "Mayonesa" && salsa.nombre !== "Ketchup"
        )
      : SALSAS_POR_DEFECTO;

  const [salsasPorDefectoIds, setSalsasPorDefectoIds] = useState(() => {
    if (!ofreceSalsasPorDefecto) return [];
    if (Array.isArray(itemEnEdicion?.salsasPorDefecto)) {
      return salsasFiltradas.filter((opcion) =>
        itemEnEdicion.salsasPorDefecto.includes(opcion.nombre)
      ).map((opcion) => opcion.id);
    }
    return salsasFiltradas.map((opcion) => opcion.id);
  });
  const [cantidad, setCantidad] = useState(itemEnEdicion?.cantidad || 1);
  const [guarnicionSeleccionada, setGuarnicionSeleccionada] = useState(() => {
    const guardada = itemEnEdicion?.guarnicion;
    return guardada && guarnicionesDisponibles.includes(guardada)
      ? guardada
      : "";
  });

  const picante = NIVELES_PICANTE[indicePicante];
  const esPlatoConPicante = plato.picante === true;
  const picanteFinal =
    esPlatoConPicante && !picanteOculto ? picante : null;
  const mostrarPicante = esPlatoConPicante && !esBebida && !picanteOculto;
  const ajustePicanteAutomatico =
    permiteSabores &&
    saboresSeleccionados.includes("picantes") &&
    indicePicante === NIVELES_PICANTE.length - 1;
  const nombresSaboresSeleccionados =
    permiteSabores
      ? saboresSeleccionados
          .map(
            (id) =>
              saboresDisponibles.find((opcion) => opcion.id === id)?.nombre
          )
          .filter(Boolean)
      : undefined;
  const extrasAplicados = esBebida
    ? []
    : extrasDisponibles.filter((opcion) => extrasSeleccionados.includes(opcion.id));
  const totalExtras = extrasAplicados.reduce(
    (total, extra) => total + extra.precio,
    0
  );
  const salsasPorDefecto = SALSAS_POR_DEFECTO.filter((opcion) =>
    salsasPorDefectoIds.includes(opcion.id)
  ).map((opcion) => opcion.nombre);
  const [salsasIncluidasSeleccionado, setSalsasIncluidasSeleccionado] = useState(() => {
    if (itemEnEdicion?.salsasIncluidas !== undefined) return itemEnEdicion.salsasIncluidas;
    return plato.salsasIncluidas ?? true;
  });
  const [acompañamientoSeleccionado, setAcompañamientoSeleccionado] = useState(() => {
    if (itemEnEdicion?.acompañamiento) return itemEnEdicion.acompañamiento;
    return plato.acompañamientoOpciones?.[0] || plato.acompañamiento || "";
  });
  const carnesDisponibles = Array.isArray(plato.carnesOpciones) ? plato.carnesOpciones : [];
  const permiteSeleccionarCarnes = carnesDisponibles.length > 0;
  const [carnesSeleccionadas, setCarnesSeleccionadas] = useState(() => {
    if (Array.isArray(itemEnEdicion?.carnesSeleccionadas) && itemEnEdicion.carnesSeleccionadas.length > 0) {
      return itemEnEdicion.carnesSeleccionadas;
    }
    return Array.isArray(plato.carnesSeleccionadasPorDefecto)
      ? plato.carnesSeleccionadasPorDefecto
      : carnesDisponibles;
  });
  const precioUnitario = precioConVariante + totalExtras;
  const subtotal = precioUnitario * cantidad;
  const saboresCompletos =
    !permiteSabores ||
    saboresSeleccionados.length > 0;
  const guarnicionCompleta =
    !permiteSeleccionarGuarnicion ||
    guarnicionesDisponibles.includes(guarnicionSeleccionada);
  const puedeAgregar = saboresCompletos && guarnicionCompleta;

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
    if (!pedidosHabilitados) {
      onPedidoBloqueado?.();
      return;
    }
    if (!saboresCompletos || !guarnicionCompleta) return;
    const claveSalsas = ofreceSalsasPorDefecto
      ? `-${salsasPorDefectoIds.join(",")}`
      : "";
    const claveExtras =
      extrasAplicados.length > 0
        ? `-${extrasAplicados.map((extra) => extra.id).join(",")}`
        : "";
    const claveSabores =
      permiteSabores && saboresSeleccionados.length > 0
        ? `-${saboresSeleccionados.join(",")}`
        : "";
    const claveVariante = varianteSeleccionada
      ? `-${varianteSeleccionada.id}`
      : "";
    const claveGuarnicion =
      permiteSeleccionarGuarnicion && guarnicionSeleccionada
        ? `-guarnicion-${guarnicionesDisponibles.indexOf(guarnicionSeleccionada)}`
        : "";
    const item = {
      cartItemId: esBebida
        ? `${plato.id}-bebida${varianteSeleccionada ? `-${varianteSeleccionada.id}` : ""}`
        : `${plato.id}-${picanteFinal || "sin-picante"}${claveSabores}${claveSalsas}${claveExtras}${claveVariante}${claveGuarnicion}`,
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
      variante: varianteSeleccionada?.nombre || null,
      varianteId: varianteSeleccionada?.id || null,
      precioUnitario,
      cantidad,
      salsasIncluidas:
        plato.categoria === "Alitas Mixtas" ? salsasIncluidasSeleccionado : undefined,
      acompañamiento:
        plato.categoria === "Alitas Mixtas" &&
        plato.nombre !== "Alitas kaypi" &&
        (plato.acompañamientoOpciones?.length > 0 || plato.acompañamiento) &&
        acompañamientoSeleccionado
          ? acompañamientoSeleccionado
          : undefined,
      guarnicion: permiteSeleccionarGuarnicion
        ? guarnicionSeleccionada
        : undefined,
      carnesSeleccionadas: permiteSeleccionarCarnes ? carnesSeleccionadas : undefined,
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
      <div className="min-w-0">
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            mostrarPicante
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
          aria-hidden={!mostrarPicante}
        >
          <div className="min-h-0 overflow-hidden">
            <fieldset className="min-w-0" disabled={!mostrarPicante}>
              <legend className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                <Flame aria-hidden="true" className="h-3.5 w-3.5 text-red-500" />
                Nivel de picante
              </legend>
              {ajustePicanteAutomatico && (
                <p className="mb-3 flex items-start gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-[11px] font-medium leading-snug text-red-100">
                  <Flame
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400"
                  />
                  <span>
                    Nivel de picante ajustado al máximo automáticamente.
                  </span>
                </p>
              )}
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
                      <span
                        className={`flex h-4 items-center gap-0.5 ${colorIcono}`}
                      >
                        {index === 0 ? (
                          <Snowflake
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                          />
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
                    aria-live="polite"
                    aria-atomic="true"
                    className="truncate font-semibold text-white"
                  >
                    <span className="sr-only">Nivel de picante: </span>
                    {picante}
                    {ajustePicanteAutomatico && (
                      <span className="sr-only">
                        {". Ajustado al máximo automáticamente."}
                      </span>
                    )}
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
                  onChange={(event) =>
                    setIndicePicante(Number(event.target.value))
                  }
                  style={{
                    "--spice-progress": `${(indicePicante / (NIVELES_PICANTE.length - 1)) * 100}%`,
                    "--spice-color":
                      indicePicante === 0
                        ? "#71717a"
                        : indicePicante === 1
                          ? "#f59e0b"
                          : "#dc2626",
                  }}
                  className="spice-range"
                />
                <div
                  aria-hidden="true"
                  className="mt-1 flex justify-between text-[10px] text-zinc-400"
                >
                  <span>Sin picante</span>
                  <span>Suave</span>
                  <span>Bien picante</span>
                </div>
              </div>
            </fieldset>
          </div>
        </div>

        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            esPlatoConPicante && !mostrarPicante
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
          aria-hidden={mostrarPicante || !esPlatoConPicante}
        >
          <div className="min-h-0 overflow-hidden">
            <p className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-3 text-xs font-medium text-zinc-400">
              <Snowflake
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-zinc-500"
              />
              Sin nivel de picante para esta combinación.
            </p>
          </div>
        </div>

        <p
          className="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {esPlatoConPicante && !mostrarPicante
            ? "Sin nivel de picante para esta combinación."
            : ""}
        </p>
      </div>

      {variantesPlato.length > 0 && (
        <div
          role="group"
          aria-label={`${plato.etiquetaVariantes || "Tamaño de"} ${plato.nombre}`}
          className="mt-3 grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${variantesPlato.length}, minmax(0, 1fr))`,
          }}
        >
          {variantesPlato.map((variante) => {
            const activa = variante.id === varianteSeleccionada?.id;
            return (
              <button
                key={variante.id}
                type="button"
                onClick={() => setVarianteId(variante.id)}
                aria-pressed={activa}
                className={`flex min-w-0 cursor-pointer items-center justify-center rounded-full border px-2 py-2 transition-colors duration-200 ${
                  activa
                    ? "border-amber-400 bg-amber-400/15 text-amber-300"
                    : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-amber-400/50 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                <TextoAjustadoPill texto={variante.nombre} />
              </button>
            );
          })}
        </div>
      )}

      {permiteSeleccionarGuarnicion && (
        <fieldset className="min-w-0">
          <legend className="mb-2.5 flex w-full items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
            <UtensilsCrossed
              aria-hidden="true"
              className="h-3.5 w-3.5 text-amber-400"
            />
            Guarnición
            <span className="ml-auto rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold tracking-normal text-amber-300">
              Elige 1
            </span>
          </legend>
          <p className="mb-3 text-xs leading-relaxed text-zinc-400">
            Elige obligatoriamente una guarnición para tu pedido.
          </p>
          <div
            role="group"
            aria-label="Selección de guarnición"
            className="grid grid-cols-2 gap-2 sm:gap-2.5"
          >
            {guarnicionesDisponibles.map((opcion) => {
              const seleccionada = guarnicionSeleccionada === opcion;
              return (
                <button
                  key={opcion}
                  type="button"
                  aria-pressed={seleccionada}
                  onClick={() => setGuarnicionSeleccionada(opcion)}
                  className={`relative flex min-h-[4.5rem] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-2 py-3 text-center text-xs font-semibold leading-snug transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                    seleccionada
                      ? "border-amber-400 bg-amber-400/15 text-white ring-2 ring-inset ring-amber-400/30"
                      : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-amber-400/60 hover:bg-amber-400/5"
                  }`}
                >
                  {seleccionada && (
                    <span
                      aria-hidden="true"
                      className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-zinc-950 shadow-sm"
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                  <span>{opcion}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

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
            {salsasFiltradas.map((opcion) => {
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

      {plato.categoria === "Alitas Mixtas" && (
        <fieldset className="min-w-0">
          <legend className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-amber-400" />
            Salsas
          </legend>
          <p className="mb-3 text-xs leading-relaxed text-zinc-400">
            ¿Las salsas van incluidas o aparte?
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: true, nombre: "Incluidas" },
              { id: false, nombre: "Aparte" },
            ].map((opcion) => {
              const activa = salsasIncluidasSeleccionado === opcion.id;
              return (
                <button
                  key={opcion.id}
                  type="button"
                  onClick={() => setSalsasIncluidasSeleccionado(opcion.id)}
                  aria-pressed={activa}
                  className={`flex cursor-pointer items-center justify-center rounded-full border px-3 py-2 text-xs font-semibold transition-colors duration-200 ease-out ${
                    activa
                      ? "border-amber-400 bg-amber-400/10 text-white"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  {opcion.nombre}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {plato.categoria === "Alitas Mixtas" && plato.nombre !== "Alitas kaypi" && plato.acompañamientoOpciones && (
        <fieldset className="min-w-0">
          <legend className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-amber-400" />
            Acompañamiento
          </legend>
          <p className="mb-3 text-xs leading-relaxed text-zinc-400">
            Elige tu acompañamiento
          </p>
          <div className="grid grid-cols-2 gap-2">
            {plato.acompañamientoOpciones.map((opcion) => {
              const activa = acompañamientoSeleccionado === opcion;
              return (
                <button
                  key={opcion}
                  type="button"
                  onClick={() => setAcompañamientoSeleccionado(opcion)}
                  aria-pressed={activa}
                  className={`flex cursor-pointer items-center justify-center rounded-full border px-2 py-1 text-[10px] font-semibold transition-colors duration-200 ease-out ${
                    activa
                      ? "border-amber-400 bg-amber-400/10 text-white"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  {opcion}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {permiteSeleccionarCarnes && (
        <fieldset className="min-w-0">
          <legend className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-amber-400" />
            Carnes
          </legend>
          <p className="mb-3 text-xs leading-relaxed text-zinc-400">
            Selecciona las carnes que quieres incluir
          </p>
          <div className="grid grid-cols-2 gap-2">
            {carnesDisponibles.map((carne) => {
              const activa = carnesSeleccionadas.includes(carne);
              return (
                <button
                  key={carne}
                  type="button"
                  onClick={() => {
                    if (activa) {
                      setCarnesSeleccionadas(carnesSeleccionadas.filter((c) => c !== carne));
                    } else {
                      setCarnesSeleccionadas([...carnesSeleccionadas, carne]);
                    }
                  }}
                  aria-pressed={activa}
                  className={`flex cursor-pointer items-center justify-center rounded-full border px-3 py-2 text-xs font-semibold transition-colors duration-200 ease-out ${
                    activa
                      ? "border-amber-500 bg-amber-500/20 text-white shadow-lg shadow-amber-500/25"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  {activa && (
                    <Check
                      aria-hidden="true"
                      className="mr-1 h-3 w-3"
                    />
                  )}
                  {carne}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset className="min-w-0" hidden={esBebida || extrasDisponibles.length === 0}>
        <legend className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
          <Sparkles
            aria-hidden="true"
            className="h-3.5 w-3.5 text-amber-400"
          />
          Extras
        </legend>
        <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
          {extrasDisponibles.map((opcion) => {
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
                <span className="mt-1 text-[10px] font-bold tabular-nums text-amber-400 sm:text-xs">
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
            className="flex min-w-[40px] min-h-[40px] items-center justify-center rounded-lg text-zinc-400 transition-colors duration-200 ease-out hover:bg-zinc-800 hover:text-white"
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
            className="flex min-w-[40px] min-h-[40px] items-center justify-center rounded-lg text-zinc-400 transition-colors duration-200 ease-out hover:bg-zinc-800 hover:text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAgregar}
          disabled={!puedeAgregar}
          aria-disabled={!puedeAgregar}
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-3 py-3 text-xs font-bold text-white shadow-lg shadow-red-950/40 transition duration-200 ease-out hover:bg-red-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-red-600 disabled:active:scale-100 sm:text-sm"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {!saboresCompletos
              ? "Elige 2 sabores"
              : !guarnicionCompleta
                ? "Elige tu guarnición"
                : itemEnEdicion
                  ? "Guardar cambios"
                  : "Agregar"}
          </span>
          <span className="shrink-0 tabular-nums text-amber-400">
            S/ {subtotal.toFixed(2)}
          </span>
        </button>
      </div>
    </div>
  );
}

// Ajusta el tamaño de fuente del texto hasta que quepa en el ancho
// disponible de la pill, sin partirse en dos líneas.
function TextoAjustadoPill({ texto, tamanoMax = 12, tamanoMin = 9 }) {
  const contenedorRef = useRef(null);
  const textoRef = useRef(null);

  useLayoutEffect(() => {
    const contenedor = contenedorRef.current;
    const elemento = textoRef.current;
    if (!contenedor || !elemento) return;

    const ajustar = () => {
      let tamano = tamanoMax;
      elemento.style.fontSize = `${tamano}px`;
      while (
        tamano > tamanoMin &&
        elemento.getBoundingClientRect().width > contenedor.clientWidth
      ) {
        tamano -= 0.5;
        elemento.style.fontSize = `${tamano}px`;
      }
    };

    ajustar();
    const observer = new ResizeObserver(ajustar);
    observer.observe(contenedor);
    return () => observer.disconnect();
  }, [texto, tamanoMax, tamanoMin]);

  return (
    <span
      ref={contenedorRef}
      className="flex w-full min-w-0 items-center justify-center overflow-hidden"
    >
      <span
        ref={textoRef}
        className="block shrink-0 whitespace-nowrap font-semibold leading-tight"
      >
        {texto}
      </span>
    </span>
  );
}

export default function DishCard({
  plato,
  isExpanded,
  onToggle,
  onAddToCart,
  onUpdateCartItem,
  itemEnEdicion,
  enListado = false,
  pedidosHabilitados = true,
  onPedidoBloqueado,
}) {
  const esBebida = plato.categoria === "Bebidas";
  const variantesPlato =
    Array.isArray(plato.variantes) ? plato.variantes : [];
  const [varianteId, setVarianteId] = useState(() => {
    const guardada = variantesPlato.find(
      (variante) => variante.id === itemEnEdicion?.varianteId
    );
    if (guardada) return guardada.id;
    const porDefecto = variantesPlato.find((variante) => variante.porDefecto);
    return porDefecto?.id || variantesPlato[0]?.id || null;
  });
  const varianteSeleccionada =
    variantesPlato.find((variante) => variante.id === varianteId) ||
    variantesPlato[variantesPlato.length - 1] ||
    null;
  const precioConVariante = varianteSeleccionada?.precio ?? plato.precio;
  const precioActual = precioConVariante;
  const [cantidadBebida, setCantidadBebida] = useState(
    itemEnEdicion?.cantidad || 1
  );
  const tarjetaExpandida = !esBebida && isExpanded;
  const saboresDisponibles = Array.isArray(plato.sabores) ? plato.sabores : [];
  const maxSabores = plato.maxSabores || 2;
  const permiteSabores = saboresDisponibles.length > 0 && maxSabores > 0;
  const [saboresSeleccionados, setSaboresSeleccionados] = useState(() =>
    obtenerSaboresIniciales(plato, itemEnEdicion)
  );
  const hayPicanteEntreSabores =
    permiteSabores && saboresSeleccionados.includes("picantes");
  const picanteOculto = permiteSabores && !hayPicanteEntreSabores;
  const [indicePicante, setIndicePicante] = useState(() => {
    if (hayPicanteEntreSabores) return NIVELES_PICANTE.length - 1;
    const indice = NIVELES_PICANTE.indexOf(itemEnEdicion?.picante);
    return indice >= 0 ? indice : 0;
  });

  const restablecerSeleccion = () => {
    const saboresPorDefecto = obtenerSaboresIniciales(plato, null);
    setSaboresSeleccionados((previos) =>
      previos.length === saboresPorDefecto.length &&
      previos.every((valor, indice) => valor === saboresPorDefecto[indice])
        ? previos
        : saboresPorDefecto
    );
    setIndicePicante(
      permiteSabores && saboresPorDefecto.includes("picantes")
        ? NIVELES_PICANTE.length - 1
        : 0
    );
  };

  const manejarTogglePersonalizacion = () => {
    if (!pedidosHabilitados) {
      onPedidoBloqueado?.();
      return;
    }
    if (!itemEnEdicion) restablecerSeleccion();
    onToggle();
  };

  const seleccionarSabor = (idSabor) => {
    const yaSeleccionado = saboresSeleccionados.includes(idSabor);
    if (yaSeleccionado) {
      setSaboresSeleccionados(
        saboresSeleccionados.filter((id) => id !== idSabor)
      );
    } else {
      setSaboresSeleccionados([...saboresSeleccionados, idSabor]);
    }
    const nuevosSabores = yaSeleccionado
      ? saboresSeleccionados.filter((id) => id !== idSabor)
      : [...saboresSeleccionados, idSabor];
    if (nuevosSabores.includes("picantes")) {
      setIndicePicante(NIVELES_PICANTE.length - 1);
    } else if (nuevosSabores.length === 0) {
      setIndicePicante(0);
    }
  };

  const agregarBebida = () => {
    if (!pedidosHabilitados) {
      onPedidoBloqueado?.();
      return;
    }
    const item = {
      cartItemId: `${plato.id}-bebida${
        varianteSeleccionada ? `-${varianteSeleccionada.id}` : ""
      }`,
      platoId: plato.id,
      categoria: plato.categoria,
      nombre: plato.nombre,
      imagen: plato.imagen,
      picante: null,
      variante: varianteSeleccionada?.nombre || null,
      varianteId: varianteSeleccionada?.id || null,
      extras: [],
      precioUnitario: precioConVariante,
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

  const manejarAbrirModal = () => {
    manejarTogglePersonalizacion();
  };

  return (
    <article
      id={`plato-${plato.id}`}
      className={`self-start rounded-[1.4rem] border p-3.5 shadow-lg shadow-black/10 transition-colors duration-300 ease-out ${
        enListado
          ? "bg-zinc-900"
          : "group bg-zinc-900 hover:bg-zinc-800 sm:p-4"
      } ${
        tarjetaExpandida
          ? enListado
            ? "border-orange-500/60 bg-zinc-800/90"
            : "scroll-mt-40 border-orange-500/60 xl:col-span-2 xl:grid xl:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)] xl:items-start xl:gap-6"
          : enListado
            ? "border-zinc-800"
            : "border-zinc-800 hover:border-orange-500/40"
      }`}
    >
      {enListado ? (
        // Modo listado: sin imagen individual, toda la fila clickeable
        <div
          onClick={manejarAbrirModal}
          className="group flex min-w-0 flex-1 cursor-pointer flex-col justify-between gap-2"
        >
          <div>
            {(plato.destacado || plato.etiqueta) && (
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                {plato.destacado && <BadgeDestacado texto={plato.destacado} />}
                {plato.etiqueta && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-400">
                    <Flame className="h-3 w-3 fill-amber-400" />
                    {plato.etiqueta}
                  </span>
                )}
              </div>
            )}
            <h2 className="text-sm font-bold leading-snug text-white transition-colors duration-200 ease-out group-hover:text-amber-400 sm:text-base">
              {plato.nombre}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400 line-clamp-2">
              {plato.descripcion}
            </p>
            {incluyeSalsasPorDefecto(plato) &&
              plato.nombre !== "Aguadito" &&
              plato.nombre !== "Caldo de gallina" && (
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                <span className="font-semibold text-zinc-300">
                  Salsas gratis:
                </span>{" "}
                {SALSAS_POR_DEFECTO.map((salsa) => salsa.nombre).join(" · ")}
              </p>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between gap-3 border-t border-zinc-800/60 pt-2">
            <span className="text-base font-extrabold tabular-nums text-amber-400 sm:text-lg">
              S/ {precioActual.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                manejarAbrirModal();
              }}
              aria-expanded={tarjetaExpandida}
              aria-controls={`personalizar-plato-${plato.id}`}
              className="flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm shadow-red-950/40 transition duration-200 ease-out hover:bg-red-500 active:scale-95"
            >
              {tarjetaExpandida ? (
                <ChevronUp aria-hidden="true" className="h-4 w-4" />
              ) : (
                <ShoppingBag aria-hidden="true" className="h-4 w-4" />
              )}
              <span>{tarjetaExpandida ? "Cerrar" : "Pedir"}</span>
            </button>
          </div>
        </div>
      ) : (
        // Modo normal (bebidas y detalle expandido): conserva comportamiento original
        <div
          className={`flex min-w-0 items-start gap-3.5 sm:gap-4 ${
            tarjetaExpandida ? "flex-col" : ""
          }`}
        >
          <div
            className={`relative shrink-0 overflow-hidden rounded-2xl bg-zinc-800 ring-1 ring-white/5 ${
              esBebida
                ? "h-28 w-28"
                : tarjetaExpandida
                  ? "aspect-[16/9] w-full xl:aspect-[16/10]"
                  : "h-28 w-28 sm:h-32 sm:w-32"
            }`}
          >
            {plato.imagen ? (
              <img
                src={plato.imagen}
                alt={plato.nombre}
                loading="lazy"
                decoding="async"
                className={`h-full w-full ${
                  esBebida ? "object-contain p-1" : "object-cover"
                }`}
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center bg-zinc-900 text-2xl font-extrabold text-zinc-600"
              >
                {plato.nombre.charAt(0)}
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              {(plato.destacado || plato.etiqueta || plato.etiquetaExtra) && (
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  {plato.destacado && <BadgeDestacado texto={plato.destacado} />}
                  {plato.etiqueta && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-400">
                      <Flame className="h-3 w-3 fill-amber-400" />
                      {plato.etiqueta}
                    </span>
                  )}
                  {plato.etiquetaExtra && (
                    <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-400">
                      {plato.etiquetaExtra}
                    </span>
                  )}
                </div>
              )}
              <h2 className="text-sm font-bold leading-snug text-white transition-colors duration-300 group-hover:text-amber-400 sm:text-base">
                {plato.nombre}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400 line-clamp-2">
                {plato.descripcion}
              </p>
              {tarjetaExpandida && permiteSabores && (
                <SelectorSabores
                  saboresDisponibles={saboresDisponibles}
                  saboresSeleccionados={saboresSeleccionados}
                  onSeleccionarSabor={seleccionarSabor}
                  maxSabores={maxSabores}
                />
              )}
              {incluyeSalsasPorDefecto(plato) &&
                plato.nombre !== "Aguadito" &&
                plato.nombre !== "Caldo de gallina" && (
                <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
                  <span className="font-semibold text-zinc-300">
                    Salsas gratis:
                  </span>{" "}
                  {SALSAS_POR_DEFECTO.map((salsa) => salsa.nombre).join(" · ")}
                </p>
              )}
            </div>

            <div className="mt-3 flex flex-col gap-1 border-t border-zinc-800/60 pt-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-extrabold tabular-nums text-amber-400 sm:text-lg">
                  S/ {precioActual.toFixed(2)}
                </span>
                {!esBebida && (
                  <button
                    type="button"
                    onClick={manejarTogglePersonalizacion}
                    aria-expanded={tarjetaExpandida}
                    aria-controls={`personalizar-plato-${plato.id}`}
                    className="flex cursor-pointer items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm shadow-red-950/40 transition duration-200 ease-out hover:bg-red-500 active:scale-95"
                  >
                    {tarjetaExpandida ? (
                      <ChevronUp aria-hidden="true" className="h-4 w-4" />
                    ) : (
                      <ChevronDown aria-hidden="true" className="h-4 w-4" />
                    )}
                    <span>{tarjetaExpandida ? "Cerrar" : "Personalizar"}</span>
                  </button>
                )}
              </div>
              {esBebida && plato.etiquetaVariantes && (
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {plato.etiquetaVariantes}
                </p>
              )}
            </div>
          </div>
        </div>
      )}



      {esBebida && (
        <div className="mt-3 space-y-3">
          {variantesPlato.length > 0 && (
            <div
              role="group"
              aria-label={`${plato.etiquetaVariantes || "Tamaño de"} ${plato.nombre}`}
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${variantesPlato.length}, minmax(0, 1fr))`,
              }}
            >
              {variantesPlato.map((variante) => {
                const activa = variante.id === varianteSeleccionada?.id;
                return (
                  <button
                    key={variante.id}
                    type="button"
                    onClick={() => setVarianteId(variante.id)}
                    aria-pressed={activa}
                    className={`flex min-w-0 cursor-pointer items-center justify-center rounded-full border px-2 py-2 transition-colors duration-200 ${
                      activa
                        ? "border-amber-400 bg-amber-400/15 text-amber-300"
                        : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-amber-400/50 hover:bg-zinc-900 hover:text-white"
                    }`}
                  >
                    <TextoAjustadoPill texto={variante.nombre} />
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex items-center gap-3">
          <div className="flex shrink-0 items-center rounded-xl border border-zinc-800 bg-zinc-950 p-1">
            <button
              type="button"
              onClick={() =>
                setCantidadBebida((actual) => Math.max(1, actual - 1))
              }
              aria-label={`Quitar una unidad de ${plato.nombre}`}
              className="flex min-w-[40px] min-h-[40px] items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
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
              className="flex min-w-[40px] min-h-[40px] items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={agregarBebida}
            aria-label={`${itemEnEdicion ? "Guardar cambios de" : "Agregar"} ${plato.nombre}`}
            className="flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm shadow-red-950/40 transition duration-200 ease-out hover:bg-red-500 active:scale-[0.98] sm:text-sm"
          >
            <ShoppingBag aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {itemEnEdicion ? "Guardar" : "Agregar"}
            </span>
            <span className="shrink-0 tabular-nums text-amber-400">
              S/ {(precioActual * cantidadBebida).toFixed(2)}
            </span>
          </button>
          </div>
        </div>
      )}

      <div id={`personalizar-plato-${plato.id}`} className="min-w-0">
        {tarjetaExpandida && enListado && permiteSabores && (
          <SelectorSabores
            saboresDisponibles={saboresDisponibles}
            saboresSeleccionados={saboresSeleccionados}
            onSeleccionarSabor={seleccionarSabor}
            maxSabores={maxSabores}
          />
        )}
        {tarjetaExpandida && (
          <PersonalizacionPlato
            key={`${plato.id}-${itemEnEdicion?.cartItemId || "nuevo"}`}
            plato={plato}
            onAddToCart={onAddToCart}
            onUpdateCartItem={onUpdateCartItem}
            itemEnEdicion={itemEnEdicion}
            onClose={manejarTogglePersonalizacion}
            saboresSeleccionados={saboresSeleccionados}
            indicePicante={indicePicante}
            setIndicePicante={setIndicePicante}
            picanteOculto={picanteOculto}
            maxSabores={maxSabores}
            precioConVariante={precioConVariante}
            varianteSeleccionada={varianteSeleccionada}
            variantesPlato={variantesPlato}
            setVarianteId={setVarianteId}
            pedidosHabilitados={pedidosHabilitados}
            onPedidoBloqueado={onPedidoBloqueado}
          />
        )}
      </div>
    </article>
  );
}
