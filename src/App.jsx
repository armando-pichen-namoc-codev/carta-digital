import { useState, useMemo, useEffect } from "react";
import { CheckCircle2, SearchX } from "lucide-react";
import { PLATOS, CATEGORIAS, IMAGENES_CATEGORIA } from "./data/menuData";
import Header from "./Components/Header";
import DishSearch from "./Components/DishSearch";
import DishCard from "./Components/DishCard";
import CartBar from "./Components/CartBar";
import CartDrawer from "./Components/CartDrawer";
import AvisoCerrado from "./Components/AvisoCerrado";
import {
  coincideTextoBusqueda,
  normalizarTextoBusqueda,
  obtenerTerminosBusqueda,
} from "./Utils/search";
import { estaAbierto, sincronizarHoraServidor } from "./Utils/horario";
// Extensiones de imagen válidas para el hero.
// Agrega o quita extensiones aquí si quieres aceptar más formatos.
const EXTENSIONES_HERO = [".jpg", ".jpeg", ".png", ".webp"];

// Carga automática de TODOS los archivos en src/assets/hero/.
// No importa el nombre ni la extensión: si coincide con EXTENSIONES_HERO,
// se muestra solo. Pon o quita archivos y se reflejan sin tocar el código.
const modulosHero = import.meta.glob("./assets/hero/*", {
  eager: true,
  query: "?url",
  import: "default",
});

const IMAGENES_HERO = Object.values(modulosHero)
  .filter((url) => {
    const nombre = (url || "").split("/").pop()?.toLowerCase() || "";
    return EXTENSIONES_HERO.some((ext) => nombre.endsWith(ext));
  })
  .sort((a, b) => {
    const nombreA = (a || "").split("/").pop()?.toLowerCase() || "";
    const nombreB = (b || "").split("/").pop()?.toLowerCase() || "";
    return nombreA.localeCompare(nombreB);
  });
const IMAGENES_HERO_CARRUSEL = [...IMAGENES_HERO, ...IMAGENES_HERO];

function puntuarCoincidencia(plato, terminos) {
  const nombre = normalizarTextoBusqueda(plato.nombre);
  const consulta = terminos.join(" ");

  if (nombre === consulta) return 0;
  if (nombre.startsWith(consulta)) return 1;
  if (terminos.every((termino) => nombre.includes(termino))) return 2;
  return 3;
}

// Alterna los elementos de cada grupo para mostrarlos entreverados.
function intercalarGrupos(grupos) {
  const resultado = [];
  const maximo = Math.max(0, ...grupos.map((grupo) => grupo.platos.length));
  for (let indice = 0; indice < maximo; indice++) {
    grupos.forEach((grupo) => {
      if (grupo.platos[indice]) resultado.push(grupo.platos[indice]);
    });
  }
  return resultado;
}

export default function App() {
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [platoExpandidoId, setPlatoExpandidoId] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [notificacion, setNotificacion] = useState(null);
  const [itemEnEdicion, setItemEnEdicion] = useState(null);
  const [filtrosAntesDeEditar, setFiltrosAntesDeEditar] = useState(null);
  // Empieza asumiendo abierto para no bloquear la UI antes de sincronizar
  // la hora con el servidor. El estado real se confirma en el useEffect abajo.
  const [abierto, setAbierto] = useState(true);
  const [avisoCierreVisible, setAvisoCierreVisible] = useState(false);
  const [horaSincronizada, setHoraSincronizada] = useState(false);

  const terminosBusqueda = useMemo(
    () => obtenerTerminosBusqueda(busqueda),
    [busqueda]
  );
  const hayBusqueda = terminosBusqueda.length > 0;

  const platosPorTexto = useMemo(() => {
    if (!hayBusqueda) return PLATOS;

    return PLATOS.filter((plato) =>
      coincideTextoBusqueda(
        [
          plato.nombre,
          plato.descripcion,
          plato.categoria,
          plato.etiqueta || "",
          plato.destacado || "",
        ].join(" "),
        terminosBusqueda
      )
    ).sort(
      (a, b) =>
        puntuarCoincidencia(a, terminosBusqueda) -
          puntuarCoincidencia(b, terminosBusqueda) || a.id - b.id
    );
  }, [hayBusqueda, terminosBusqueda]);

  const platosFiltrados = useMemo(() => {
    // Mientras hay una búsqueda activa se muestra en todo el menú,
    // sin ocultar resultados por la categoría seleccionada.
    if (hayBusqueda) return platosPorTexto;

    return platosPorTexto.filter(
      (plato) =>
        categoriaActiva === "Todos" || plato.categoria === categoriaActiva
    );
  }, [categoriaActiva, hayBusqueda, platosPorTexto]);

  const platosComidaAgrupados = useMemo(() => {
    const ordenCategoriasComida = CATEGORIAS.filter(
      (c) => c !== "Todos" && c !== "Bebidas"
    );
    const grupos = {};
    platosFiltrados
      .filter((p) => p.categoria !== "Bebidas")
      .forEach((p) => {
        if (!grupos[p.categoria]) grupos[p.categoria] = [];
        grupos[p.categoria].push(p);
      });
    return ordenCategoriasComida
      .filter((c) => grupos[c] && grupos[c].length > 0)
      .map((c) => ({ categoria: c, platos: grupos[c] }));
  }, [platosFiltrados]);

  const platosBebida = useMemo(() => {
    return platosFiltrados.filter((p) => p.categoria === "Bebidas");
  }, [platosFiltrados]);

  const platosBebidaAgrupados = useMemo(() => {
    const grupos = {};
    platosBebida.forEach((plato) => {
      const grupo = plato.grupoBebida || "Bebidas";
      if (!grupos[grupo]) grupos[grupo] = [];
      grupos[grupo].push(plato);
    });
    return ["Gaseosas", "Bebidas"]
      .filter((grupo) => grupos[grupo]?.length > 0)
      .map((grupo) => ({ grupo, platos: grupos[grupo] }));
  }, [platosBebida]);

  // En móvil se muestra una sola lista alternando gaseosas y bebidas.
  const ordenBebidaMovil = useMemo(() => {
    const orden = {};
    intercalarGrupos(platosBebidaAgrupados).forEach((plato, indice) => {
      orden[plato.id] = indice;
    });
    return orden;
  }, [platosBebidaAgrupados]);

  const actualizarBusqueda = (texto) => {
    setBusqueda(texto);
    if (texto.trim() && categoriaActiva !== "Todos") {
      setCategoriaActiva("Todos");
    }
  };

  const seleccionarCategoria = (categoria) => {
    setCategoriaActiva(categoria);
    if (busqueda) setBusqueda("");
  };

  const notificarPedidoBloqueado = () => {
    if (estaAbierto()) {
      setAbierto(true);
      setAvisoCierreVisible(false);
      return;
    }
    setAbierto(false);
    setAvisoCierreVisible(true);
  };

  const cerrarAvisoCierre = () => setAvisoCierreVisible(false);
  // Solo se muestra el aviso de cerrado de pantalla completa si el carrito no está abierto.
  // Si el carrito está abierto (con o sin items), el carrito mismo gestiona la reserva.
  const mostrarAvisoCierre = horaSincronizada && !abierto && avisoCierreVisible && !carritoAbierto && carrito.length === 0;

  const mostrarNotificacion = (item, titulo) => {
    setNotificacion((previa) => ({
      id: (previa?.id || 0) + 1,
      titulo,
      detalle: `${item.cantidad} × ${item.nombre}${
        item.variante ? ` (${item.variante})` : ""
      }`,
    }));
  };

  const agregarAlCarrito = (nuevoItem) => {
    // Se permite agregar platos aunque el local esté cerrado para poder
    // armar el pedido y enviarlo como reserva desde el carrito.
    setCarrito((prev) => {
      const existe = prev.find((item) => item.cartItemId === nuevoItem.cartItemId);

      if (existe) {
        return prev.map((item) =>
          item.cartItemId === nuevoItem.cartItemId
            ? { ...item, cantidad: item.cantidad + nuevoItem.cantidad }
            : item
        );
      }

      return [...prev, nuevoItem];
    });

    return true;
  };

  const actualizarCantidad = (cartItemId, cambio) => {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, cantidad: item.cantidad + cambio }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const cancelarEdicion = () => {
    setItemEnEdicion(null);
    setPlatoExpandidoId(null);
    if (filtrosAntesDeEditar) {
      setBusqueda(filtrosAntesDeEditar.busqueda);
      setCategoriaActiva(filtrosAntesDeEditar.categoriaActiva);
    }
    setFiltrosAntesDeEditar(null);
  };

  const editarItemCarrito = (item) => {
    setFiltrosAntesDeEditar({ busqueda, categoriaActiva });
    setItemEnEdicion(item);
    setCarritoAbierto(false);
    setCategoriaActiva("Todos");
    setBusqueda(item.nombre);
    setPlatoExpandidoId(item.platoId);
    requestAnimationFrame(() => {
      document
        .getElementById(`plato-${item.platoId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const guardarEdicionCarrito = (cartItemId, itemActualizado) => {
    setCarrito((prev) => {
      const indiceOriginal = prev.findIndex(
        (item) => item.cartItemId === cartItemId
      );
      if (indiceOriginal < 0) return prev;

      const indiceDuplicado = prev.findIndex(
        (item, index) =>
          index !== indiceOriginal &&
          item.cartItemId === itemActualizado.cartItemId
      );
      if (indiceDuplicado < 0) {
        return prev.map((item) =>
          item.cartItemId === cartItemId ? itemActualizado : item
        );
      }

      return prev
        .filter((item) => item.cartItemId !== cartItemId)
        .map((item) =>
          item.cartItemId === itemActualizado.cartItemId
            ? { ...item, cantidad: item.cantidad + itemActualizado.cantidad }
            : item
        );
    });
  };

  const notificarEdicionCarrito = (cartItemId, itemActualizado) => {
    guardarEdicionCarrito(cartItemId, itemActualizado);
    mostrarNotificacion(itemActualizado, "Cambios guardados");
  };

  const quitarItemCarrito = (cartItemId) => {
    setCarrito((prev) =>
      prev.filter((item) => item.cartItemId !== cartItemId)
    );
    if (itemEnEdicion?.cartItemId === cartItemId) cancelarEdicion();
  };

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const subtotal = carrito.reduce(
    (acc, item) => acc + item.precioUnitario * item.cantidad,
    0
  );

  // El toast visible se oculta solo tras unos segundos.
  useEffect(() => {
    if (!notificacion) return;
    const timer = setTimeout(() => setNotificacion(null), 2500);
    return () => clearTimeout(timer);
  }, [notificacion]);

  // Revisa periódicamente el horario y lo sincroniza con la hora del servidor.
  useEffect(() => {
    let montado = true;

    const actualizarHorario = () => {
      if (!montado) return;
      const abiertoAhora = estaAbierto();
      setAbierto(abiertoAhora);
      if (abiertoAhora) setAvisoCierreVisible(false);
      setHoraSincronizada(true);
    };

    const sincronizarYActualizar = () => {
      sincronizarHoraServidor().finally(actualizarHorario);
    };

    sincronizarYActualizar();

    const intervaloEstado = window.setInterval(actualizarHorario, 10000);
    const intervaloSincronizacion = window.setInterval(
      sincronizarYActualizar,
      5 * 60 * 1000
    );
    const manejarVisibilidad = () => {
      if (!document.hidden) sincronizarYActualizar();
    };

    window.addEventListener("focus", sincronizarYActualizar);
    document.addEventListener("visibilitychange", manejarVisibilidad);

    return () => {
      montado = false;
      window.clearInterval(intervaloEstado);
      window.clearInterval(intervaloSincronizacion);
      window.removeEventListener("focus", sincronizarYActualizar);
      document.removeEventListener("visibilitychange", manejarVisibilidad);
    };
  }, []);

  const seleccionarSugerencia = (plato) => {
    setItemEnEdicion(null);
    setFiltrosAntesDeEditar(null);
    setCategoriaActiva("Todos");
    setBusqueda(plato.nombre);
    setPlatoExpandidoId(plato.id);
    requestAnimationFrame(() => {
      document
        .getElementById(`plato-${plato.id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const mostrarBotonesFlotantes = !carritoAbierto && !platoExpandidoId;

  return (
    <>
      <div
        inert={mostrarAvisoCierre}
        aria-hidden={mostrarAvisoCierre || undefined}
        className="min-h-screen bg-zinc-950 pb-28 text-white lg:pb-8"
      >
        <Header
        categoriaActiva={categoriaActiva}
        setCategoriaActiva={seleccionarCategoria}
        isCartOpen={carritoAbierto}
        platoExpandidoId={platoExpandidoId}
        abierto={abierto}
      />

      <div className="mx-auto grid max-w-7xl gap-4 px-3 pt-3 sm:pt-4 sm:px-6 lg:gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <main className="min-w-0">
          <DishSearch
            busqueda={busqueda}
            setBusqueda={actualizarBusqueda}
            sugerencias={hayBusqueda ? platosPorTexto.slice(0, 6) : []}
            totalResultados={platosPorTexto.length}
            onSelectPlato={seleccionarSugerencia}
            onPedirPlato={seleccionarSugerencia}
            onQuickSearch={(texto) => {
              setCategoriaActiva("Todos");
              setBusqueda(texto);
            }}
          />

          {!hayBusqueda && (
            <section className="relative mb-5 h-36 w-full select-none overflow-hidden rounded-2xl border border-white/10 sm:h-44 lg:h-48">
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between gap-2 py-2 opacity-45">
                <div className="animate-marquee-left flex w-max gap-2 pr-2 marquee-fade">
                  {IMAGENES_HERO_CARRUSEL.map((imagen, indice) => (
                    <img
                      key={`hero-fila-superior-${indice}`}
                      src={imagen}
                      alt=""
                      loading="lazy"
                      className="w-28 h-16 sm:w-36 sm:h-22 object-cover rounded-xl shrink-0"
                    />
                  ))}
                </div>
                <div className="animate-marquee-right flex w-max gap-2 pr-2 marquee-fade">
                  {IMAGENES_HERO_CARRUSEL.map((imagen, indice) => (
                    <img
                      key={`hero-fila-inferior-${indice}`}
                      src={imagen}
                      alt=""
                      loading="lazy"
                      className="w-28 h-16 sm:w-36 sm:h-22 object-cover rounded-xl shrink-0"
                    />
                  ))}
                </div>
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/50" />
              <div className="relative z-10 flex h-full max-w-xl flex-col justify-center px-5 sm:px-8">
                <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.28em] text-white/70">
                  ¡EN JAYSOL SÍ SABEMOS!
                </p>
                <h2 className="font-serif text-xl leading-tight sm:text-2xl lg:text-3xl">
                  <span className="bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
                    Chifa
                  </span>{" "}
                  <span className="text-red-600">&amp;</span>{" "}
                  <span className="bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
                    Brasas
                  </span>
                </h2>
                <p className="mt-1 max-w-md text-[10px] leading-relaxed text-zinc-400 sm:text-xs">
                  Chaufa ahumadito, alitas bravazas y pollo a la brasa al punto.
                </p>
              </div>
            </section>
          )}

          <div id="carta" className="mb-3 scroll-mt-4 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-zinc-200 sm:text-base lg:text-lg">
              {hayBusqueda
                ? `Resultados para “${busqueda.trim()}”`
                : categoriaActiva === "Todos"
                  ? "Nuestra Carta"
                  : categoriaActiva}
            </h2>
            <span className="text-xs text-zinc-500">
              {!hayBusqueda && categoriaActiva === "Bebidas"
                ? "Bebidas diversas"
                : `${platosFiltrados.length} ${
                    platosFiltrados.length === 1 ? "plato" : "platos"
                  }`}
            </span>
          </div>

          {platosFiltrados.length === 0 ? (
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 px-4 py-12 text-center sm:py-16">
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-500">
                <SearchX aria-hidden="true" className="h-6 w-6" />
              </span>
              <p className="text-sm font-semibold text-zinc-200 sm:text-base">
                {hayBusqueda
                  ? `No encontramos platos para “${busqueda.trim()}”`
                  : "No hay platos disponibles en esta categoría"}
              </p>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-zinc-400 sm:text-sm">
                {hayBusqueda
                  ? "Prueba con otro nombre o ingrediente, o vuelve a ver toda la carta."
                  : "Prueba eligiendo otra categoría."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setBusqueda("");
                  setCategoriaActiva("Todos");
                }}
                className="mt-3 cursor-pointer rounded-full border border-red-500/40 bg-red-600/15 px-4 py-2 text-xs font-bold text-red-300 transition hover:bg-red-600/25 active:scale-95 sm:text-sm"
              >
                Ver toda la carta
              </button>
            </div>
          ) : (
            <div
              className={
                hayBusqueda
                  ? "grid grid-cols-1 gap-5 rounded-3xl border border-zinc-800/70 bg-zinc-950/50 p-3 sm:p-4"
                  : "grid grid-cols-1 gap-5 sm:gap-6 lg:gap-8"
              }
            >
              {/* Comidas agrupadas por categoría con imagen de portada */}
              {platosComidaAgrupados.map(({ categoria, platos: platosCategoria }) => (
                <section key={categoria} className="group min-w-0">
                  {hayBusqueda ? (
                    <div className="mb-2 flex items-center gap-2">
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        {categoria}
                      </h3>
                      <span className="h-px flex-1 bg-zinc-800" />
                      <span className="text-[10px] tabular-nums text-zinc-500">
                        {platosCategoria.length}{" "}
                        {platosCategoria.length === 1 ? "plato" : "platos"}
                      </span>
                    </div>
                  ) : (
                    <div className="relative mb-2 aspect-[16/7] overflow-hidden rounded-[1.4rem] border border-zinc-800 bg-zinc-900 sm:aspect-[21/6]">
                      <img
                        src={IMAGENES_CATEGORIA[categoria]}
                        alt={categoria}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 sm:p-4">
                        <h2 className="font-serif text-lg font-bold text-white sm:text-xl lg:text-2xl">
                          {categoria}
                        </h2>
                        <span className="shrink-0 rounded-full border border-white/15 bg-black/50 px-2 py-0.5 text-[9px] font-semibold text-zinc-200 backdrop-blur-sm sm:text-[10px]">
                          {platosCategoria.length}{" "}
                          {platosCategoria.length === 1 ? "plato" : "platos"}
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-2 sm:gap-2.5">
                    {platosCategoria.map((plato) => (
                      <DishCard
                        key={`${plato.id}-${
                          itemEnEdicion?.platoId === plato.id
                            ? itemEnEdicion.cartItemId
                            : "nuevo"
                        }`}
                        plato={plato}
                        isExpanded={platoExpandidoId === plato.id}
                        itemEnEdicion={
                          itemEnEdicion?.platoId === plato.id
                            ? itemEnEdicion
                            : null
                        }
                        enListado={true}
                        pedidosHabilitados={true}
                        onPedidoBloqueado={notificarPedidoBloqueado}
                        onToggle={() => {
                          if (platoExpandidoId === plato.id) {
                            if (itemEnEdicion?.platoId === plato.id) {
                              cancelarEdicion();
                            } else {
                              setPlatoExpandidoId(null);
                            }
                          } else {
                            if (itemEnEdicion) {
                              setItemEnEdicion(null);
                              setFiltrosAntesDeEditar(null);
                            }
                            setPlatoExpandidoId(plato.id);
                          }
                        }}
                        onAddToCart={(item) => {
                          if (!agregarAlCarrito(item)) return;
                          mostrarNotificacion(item, "Agregado al pedido");
                        }}
                        onUpdateCartItem={notificarEdicionCarrito}
                      />
                    ))}
                  </div>
                </section>
              ))}

              {/* Bebidas: tarjetas individuales con compra rápida directa */}
              {platosBebida.length > 0 && (
                <section className="min-w-0">
                  {categoriaActiva !== "Bebidas" && (
                    <h2
                      className={
                        hayBusqueda
                          ? "mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-400"
                          : "mb-2.5 text-sm font-bold text-zinc-200 sm:text-base lg:text-lg"
                      }
                    >
                      Bebidas
                      {hayBusqueda && (
                        <>
                          <span className="h-px flex-1 bg-zinc-800" />
                          <span className="text-[10px] font-medium normal-case tracking-normal tabular-nums text-zinc-500">
                            {platosBebida.length}{" "}
                            {platosBebida.length === 1 ? "plato" : "platos"}
                          </span>
                        </>
                      )}
                    </h2>
                  )}
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:items-start lg:gap-6">
                    {platosBebidaAgrupados.map(({ grupo, platos: platosGrupo }) => (
                      <div key={grupo} className="contents lg:block">
                        <h3 className="mb-2.5 hidden text-xs font-bold uppercase tracking-wider text-amber-400 lg:block">
                          {grupo}
                        </h3>
                        <div className="contents lg:grid lg:grid-cols-1 lg:gap-4">
                          {platosGrupo.map((plato) => (
                            <div
                              key={`${plato.id}-${
                                itemEnEdicion?.platoId === plato.id
                                  ? itemEnEdicion.cartItemId
                                  : "nuevo"
                              }`}
                              className="min-w-0"
                              style={{ order: ordenBebidaMovil[plato.id] }}
                            >
                              <DishCard
                              key={`${plato.id}-${
                                itemEnEdicion?.platoId === plato.id
                                  ? itemEnEdicion.cartItemId
                                  : "nuevo"
                              }`}
                              plato={plato}
                              isExpanded={platoExpandidoId === plato.id}
                              itemEnEdicion={
                                itemEnEdicion?.platoId === plato.id
                                  ? itemEnEdicion
                                  : null
                              }
                              pedidosHabilitados={true}
                              onPedidoBloqueado={notificarPedidoBloqueado}
                              onToggle={() => {
                                if (platoExpandidoId === plato.id) {
                                  if (itemEnEdicion?.platoId === plato.id) {
                                    cancelarEdicion();
                                  } else {
                                    setPlatoExpandidoId(null);
                                  }
                                } else {
                                  if (itemEnEdicion) {
                                    setItemEnEdicion(null);
                                    setFiltrosAntesDeEditar(null);
                                  }
                                  setPlatoExpandidoId(plato.id);
                                }
                              }}
                              onAddToCart={(item) => {
                                if (!agregarAlCarrito(item)) return;
                                mostrarNotificacion(item, "Agregado al pedido");
                              }}
                              onUpdateCartItem={notificarEdicionCarrito}
                            />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>

        <CartDrawer
          inline
          isOpen={carritoAbierto}
          pedidosHabilitados={true}
          onPedidoBloqueado={notificarPedidoBloqueado}
          onClose={() => setCarritoAbierto(false)}
          carrito={carrito}
          onUpdateQty={actualizarCantidad}
          onEditItem={editarItemCarrito}
          onRemoveItem={quitarItemCarrito}
          onClearCart={() => {
            setCarrito([]);
            if (itemEnEdicion) cancelarEdicion();
          }}
        />
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {notificacion
          ? `${notificacion.titulo}: ${notificacion.detalle}`
          : ""}
      </p>

        {notificacion && (
          <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 sm:bottom-28">
            <div
              key={notificacion.id}
              data-toast="entering"
              className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-emerald-400/20 bg-zinc-900/95 px-4 py-3 text-left shadow-2xl shadow-black/80 backdrop-blur-md"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400"
              >
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  {notificacion.titulo}
                </p>
                <p className="truncate text-xs text-zinc-400">
                  {notificacion.detalle}
                </p>
              </div>
            </div>
          </div>
        )}

        {mostrarBotonesFlotantes && (
          <CartBar
            totalItems={totalItems}
            subtotal={subtotal}
            onOpenCart={() => {
              setCarritoAbierto(true);
            }}
          />
        )}
      </div>

      {mostrarAvisoCierre && <AvisoCerrado onClose={cerrarAvisoCierre} />}
    </>
  );
}



