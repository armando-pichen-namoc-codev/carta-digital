import { useState, useMemo } from "react";
import { SearchX } from "lucide-react";
import { PLATOS, CATEGORIAS, IMAGENES_CATEGORIA } from "./data/menuData";
import Header from "./Components/Header";
import DishSearch from "./Components/DishSearch";
import DishCard from "./Components/DishCard";
import CartBar from "./Components/CartBar";
import CartDrawer from "./Components/CartDrawer";
import {
  coincideTextoBusqueda,
  normalizarTextoBusqueda,
  obtenerTerminosBusqueda,
} from "./Utils/search";

function puntuarCoincidencia(plato, terminos) {
  const nombre = normalizarTextoBusqueda(plato.nombre);
  const consulta = terminos.join(" ");

  if (nombre === consulta) return 0;
  if (nombre.startsWith(consulta)) return 1;
  if (terminos.every((termino) => nombre.includes(termino))) return 2;
  return 3;
}

export default function App() {
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [platoExpandidoId, setPlatoExpandidoId] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [mensajeCarrito, setMensajeCarrito] = useState("");
  const [itemEnEdicion, setItemEnEdicion] = useState(null);
  const [filtrosAntesDeEditar, setFiltrosAntesDeEditar] = useState(null);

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

  const agregarAlCarrito = (nuevoItem) => {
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

  return (
    <div className="min-h-screen bg-zinc-950 pb-28 text-white lg:pb-8">
      <Header
        categoriaActiva={categoriaActiva}
        setCategoriaActiva={seleccionarCategoria}
      />

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <main className="min-w-0">
          <section className="relative mb-6 overflow-hidden rounded-[2rem] border border-zinc-800/80 bg-zinc-900 px-5 py-7 sm:px-8 sm:py-8">
            <div className="absolute inset-y-0 right-0 w-2/5 bg-gradient-to-l from-orange-500/10 to-transparent" />
            <div className="relative max-w-xl">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-white/70">
                Cocina contemporánea
              </p>
              <h2 className="font-serif text-2xl leading-tight text-white sm:text-3xl">
                Fusión Nikkei <span className="text-red-600">&</span> Chifa
              </h2>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
                Ingredientes intensos, técnica japonesa y el sabor de siempre.
              </p>
            </div>
          </section>

          <DishSearch
            busqueda={busqueda}
            setBusqueda={actualizarBusqueda}
            sugerencias={hayBusqueda ? platosPorTexto.slice(0, 6) : []}
            totalResultados={platosPorTexto.length}
            onSelectPlato={seleccionarSugerencia}
            onQuickSearch={(texto) => {
              setCategoriaActiva("Todos");
              setBusqueda(texto);
            }}
          />

          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-200 sm:text-lg">
              {hayBusqueda
                ? `Resultados para “${busqueda.trim()}”`
                : categoriaActiva === "Todos"
                  ? "Nuestra Carta"
                  : categoriaActiva}
            </h2>
            <span className="text-xs text-zinc-500">
              {platosFiltrados.length}{" "}
              {platosFiltrados.length === 1 ? "plato" : "platos"}
            </span>
          </div>

          {platosFiltrados.length === 0 ? (
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900 px-4 py-16 text-center">
              <SearchX className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
              <p className="font-semibold text-zinc-400">
                No encontramos platos con "{busqueda}"
              </p>
              <button
                type="button"
                onClick={() => {
                  setBusqueda("");
                  setCategoriaActiva("Todos");
                }}
                className="mt-3 cursor-pointer text-xs font-bold text-red-500 underline hover:text-red-400"
              >
                Ver toda la carta
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:gap-8">
              {/* Comidas agrupadas por categoría con imagen de portada */}
              {platosComidaAgrupados.map(({ categoria, platos: platosCategoria }) => (
                <section key={categoria} className="group min-w-0">
                  <div className="relative mb-3 aspect-[16/7] overflow-hidden rounded-[1.4rem] border border-zinc-800 bg-zinc-900 sm:aspect-[21/6]">
                    <img
                      src={IMAGENES_CATEGORIA[categoria]}
                      alt={categoria}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 sm:p-6">
                      <h2 className="font-serif text-lg font-bold text-white sm:text-2xl">
                        {categoria}
                      </h2>
                      <span className="shrink-0 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[10px] font-semibold text-zinc-200 backdrop-blur-sm sm:text-xs">
                        {platosCategoria.length}{" "}
                        {platosCategoria.length === 1 ? "plato" : "platos"}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:gap-3">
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
                          agregarAlCarrito(item);
                          setMensajeCarrito(
                            `Se agregó ${item.cantidad} ${
                              item.cantidad === 1 ? "unidad" : "unidades"
                            } de ${item.nombre} al pedido.`
                          );
                        }}
                        onUpdateCartItem={guardarEdicionCarrito}
                      />
                    ))}
                  </div>
                </section>
              ))}

              {/* Bebidas: tarjetas individuales con compra rápida directa */}
              {platosBebida.length > 0 && (
                <section className="min-w-0">
                  <h2 className="mb-3 text-base font-bold text-zinc-200 sm:text-lg">
                    Bebidas
                  </h2>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                    {platosBebida.map((plato) => (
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
                          agregarAlCarrito(item);
                          setMensajeCarrito(
                            `Se agregó ${item.cantidad} ${
                              item.cantidad === 1 ? "unidad" : "unidades"
                            } de ${item.nombre} al pedido.`
                          );
                        }}
                        onUpdateCartItem={guardarEdicionCarrito}
                      />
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
        {mensajeCarrito}
      </p>

      <CartBar
        totalItems={totalItems}
        subtotal={subtotal}
        onOpenCart={() => setCarritoAbierto(true)}
      />
    </div>
  );
}



