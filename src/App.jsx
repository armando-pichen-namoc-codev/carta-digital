import { useState, useMemo } from "react";
import { SearchX } from "lucide-react";
import { PLATOS } from "./data/menuData";
import Header from "./Components/Header";
import DishSearch from "./Components/DishSearch";
import DishCard from "./Components/DishCard";
import CartBar from "./Components/CartBar";
import CartDrawer from "./Components/CartDrawer";
import { normalizarTextoBusqueda } from "./Utils/search";

export default function App() {
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [platoExpandidoId, setPlatoExpandidoId] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [mensajeCarrito, setMensajeCarrito] = useState("");
  const [itemEnEdicion, setItemEnEdicion] = useState(null);
  const [filtrosAntesDeEditar, setFiltrosAntesDeEditar] = useState(null);

  const platosPorTexto = useMemo(() => {
    const texto = normalizarTextoBusqueda(busqueda);
    if (!texto) return PLATOS;

    return PLATOS.filter((plato) =>
      [plato.nombre, plato.descripcion, plato.categoria, plato.etiqueta || ""]
        .map(normalizarTextoBusqueda)
        .some((campo) => campo.includes(texto))
    );
  }, [busqueda]);

  const platosFiltrados = useMemo(
    () =>
      platosPorTexto.filter(
        (plato) =>
          categoriaActiva === "Todos" || plato.categoria === categoriaActiva
      ),
    [categoriaActiva, platosPorTexto]
  );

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
        setCategoriaActiva={setCategoriaActiva}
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
            setBusqueda={setBusqueda}
            sugerencias={busqueda.trim() ? platosPorTexto.slice(0, 5) : []}
            onSelectPlato={seleccionarSugerencia}
            onQuickSearch={(texto) => {
              setCategoriaActiva("Todos");
              setBusqueda(texto);
            }}
          />

          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-200 sm:text-lg">
              {categoriaActiva === "Todos" ? "Nuestra Carta" : categoriaActiva}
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
            <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-4 lg:grid-cols-1 xl:grid-cols-2">
              {platosFiltrados.map((plato) => (
                <DishCard
                  key={`${plato.id}-${
                    itemEnEdicion?.platoId === plato.id
                      ? itemEnEdicion.cartItemId
                      : "nuevo"
                  }`}
                  plato={plato}
                  isExpanded={platoExpandidoId === plato.id}
                  itemEnEdicion={
                    itemEnEdicion?.platoId === plato.id ? itemEnEdicion : null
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
                      `Se agregó ${item.cantidad} ${item.cantidad === 1 ? "unidad" : "unidades"} de ${item.nombre} al pedido.`
                    );
                  }}
                  onUpdateCartItem={guardarEdicionCarrito}
                />
              ))}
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



