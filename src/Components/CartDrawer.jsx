import { useState } from "react";
import {
  X,
  Trash2,
  Plus,
  Minus,
  Send,
  Utensils,
  ShoppingBag,
  Bike,
  Wallet,
  MapPin,
  Pencil,
  LoaderCircle,
} from "lucide-react";
import { enviarPedidoWhatsApp } from "../Utils/whatsapp";

const MODALIDADES = [
  { id: "Mesa", label: "En Mesa", icon: Utensils, placeholder: "Ej: Mesa 4" },
  { id: "Recojo", label: "Para Recoger", icon: ShoppingBag, placeholder: "" },
  {
    id: "Delivery",
    label: "Delivery",
    icon: Bike,
    placeholder: "Calle, número y referencia...",
  },
];

const METODOS_PAGO = ["Yape / Plin", "Efectivo", "Tarjeta / POS"];
export default function CartDrawer({
  isOpen,
  inline = false,
  onClose,
  carrito,
  onUpdateQty,
  onEditItem,
  onRemoveItem,
  onClearCart,
}) {
  const [nombreCliente, setNombreCliente] = useState("");
  const [tipoEntrega, setTipoEntrega] = useState("Mesa");
  const [referencia, setReferencia] = useState("");
  const [metodoPago, setMetodoPago] = useState("Yape / Plin");
  const [ubicacionActual, setUbicacionActual] = useState(null);
  const [obteniendoUbicacion, setObteniendoUbicacion] = useState(false);
  const [errorUbicacion, setErrorUbicacion] = useState("");
  const [mensajeUbicacion, setMensajeUbicacion] = useState("");

  const total = carrito.reduce(
    (suma, item) => suma + item.precioUnitario * item.cantidad,
    0
  );
  const totalItems = carrito.reduce((suma, item) => suma + item.cantidad, 0);

  const modalidadActual = MODALIDADES.find((m) => m.id === tipoEntrega);

  const buscarDireccion = async (latitud, longitud) => {
    const parametros = new URLSearchParams({
      format: "jsonv2",
      lat: String(latitud),
      lon: String(longitud),
      zoom: "18",
      addressdetails: "1",
      "accept-language": "es",
    });
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?${parametros}`
    );

    if (!response.ok) {
      throw new Error("El servicio de direcciones no está disponible.");
    }

    const resultado = await response.json();
    const direccion = resultado.address || {};
    const calle = [
      direccion.house_number,
      direccion.road || direccion.pedestrian || direccion.footway,
    ]
      .filter(Boolean)
      .join(" ");
    const zona =
      direccion.neighbourhood || direccion.suburb || direccion.city_district;
    const ciudad = direccion.city || direccion.town || direccion.village;
    const direccionFormateada =
      [calle, zona, ciudad].filter(Boolean).join(", ") ||
      resultado.display_name;

    if (!direccionFormateada) {
      throw new Error("No se encontró una dirección para estas coordenadas.");
    }

    return direccionFormateada;
  };

  const obtenerUbicacion = () => {
    setErrorUbicacion("");
    setMensajeUbicacion("");

    if (!navigator.geolocation) {
      setErrorUbicacion(
        "Este navegador no permite obtener la ubicación. Puedes escribir la dirección manualmente."
      );
      return;
    }

    setObteniendoUbicacion(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const nuevaUbicacion = {
          latitud: coords.latitude,
          longitud: coords.longitude,
        };
        setUbicacionActual(nuevaUbicacion);
        buscarDireccion(nuevaUbicacion.latitud, nuevaUbicacion.longitud)
          .then((direccion) => {
            setReferencia(direccion);
            setMensajeUbicacion(
              "Dirección detectada. Revísala y agrega una referencia si hace falta."
            );
          })
          .catch(() => {
            setErrorUbicacion(
              "Se obtuvo tu ubicación, pero no se pudo identificar la calle. Escribe la dirección; el enlace del mapa también se incluirá."
            );
          })
          .finally(() => setObteniendoUbicacion(false));
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setErrorUbicacion(
            "No se concedió permiso de ubicación. Actívalo en el navegador o escribe la dirección."
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setErrorUbicacion(
            "No se pudo determinar tu ubicación. Revisa el GPS o escribe la dirección."
          );
        } else if (error.code === error.TIMEOUT) {
          setErrorUbicacion(
            "La solicitud de ubicación tardó demasiado. Intenta de nuevo o escribe la dirección."
          );
        } else {
          setErrorUbicacion(
            "No se pudo obtener la ubicación. Escribe la dirección manualmente."
          );
        }
        setObteniendoUbicacion(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleEnviar = (e) => {
    e.preventDefault();
    if (carrito.length === 0) return;

    enviarPedidoWhatsApp({
      carrito,
      datosEntrega: {
        nombreCliente: nombreCliente.trim(),
        tipo: tipoEntrega,
        referencia: [
          referencia.trim(),
          ubicacionActual
            ? `https://maps.google.com/?q=${ubicacionActual.latitud},${ubicacionActual.longitud}`
            : "",
        ]
          .filter(Boolean)
          .join("\n"),
        metodoPago,
      },
      total,
    });
  };
  const containerClass = inline
    ? `z-50 ${
        isOpen
          ? "fixed inset-0 flex justify-end bg-black/75 backdrop-blur-sm"
          : "hidden"
      } lg:sticky lg:top-36 lg:inset-auto lg:z-auto lg:block lg:bg-transparent lg:backdrop-blur-none`
    : isOpen
      ? "fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      : "hidden";

  return (
    <div onClick={onClose} className={containerClass}>
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full flex-col border-l border-zinc-800 bg-zinc-900 shadow-2xl sm:max-w-md lg:h-[calc(100vh-10rem)] lg:max-w-none lg:rounded-3xl lg:border"
      >
        <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between shrink-0">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
              Tu Pedido
              {totalItems > 0 && (
                <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
                  {totalItems}
                </span>
              )}
            </h2>
            <p className="text-xs text-zinc-400">
              Revisa tus platos antes de enviar
            </p>
          </div>

          <div className="flex items-center gap-2">
            {carrito.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                title="Vaciar carrito"
                className="p-2 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-zinc-900 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar carrito"
              className={`cursor-pointer rounded-xl border border-zinc-800 bg-zinc-950 p-2 text-zinc-400 transition hover:text-white ${
                inline ? "lg:hidden" : ""
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        {carrito.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="w-12 h-12 text-zinc-700 mb-3" />
            <p className="text-zinc-400 font-semibold">Tu carrito está vacío</p>
            <p className="text-xs text-zinc-400 mt-1">
              Agrega platos o bebidas desde la carta para empezar.
            </p>
            <button
              type="button"
              onClick={onClose}
              className={`mt-4 cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-red-500 ${
                inline ? "lg:hidden" : ""
              }`}
            >
              Ver la carta
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleEnviar}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
              <div className="space-y-3">
                {carrito.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/80 p-3"
                  >
                    <img
                      src={item.imagen}
                      alt={item.nombre}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-zinc-800"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">
                        {item.nombre}
                      </h3>
                      {item.categoria !== "Bebidas" && (
                        <div className="mt-0.5 text-[11px] text-zinc-400">
                          {item.sabores?.length > 0 && (
                            <p>Sabores: {item.sabores.join(" + ")}</p>
                          )}
                          {item.picante && <p>{item.picante}</p>}
                          {item.extras?.length > 0 && (
                            <p>
                              Extras:{" "}
                              {item.extras
                                .map(
                                  (extra) =>
                                    `${extra.nombre} (+S/ ${extra.precio.toFixed(2)})`
                                )
                                .join(", ")}
                            </p>
                          )}
                          {Array.isArray(item.salsasPorDefecto) && (
                            <p>
                              Salsas gratis:{" "}
                              {item.salsasPorDefecto.length > 0
                                ? item.salsasPorDefecto.join(", ")
                                : "Sin salsas"}
                            </p>
                          )}
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-2.5">
                        <span className="text-sm font-extrabold tabular-nums text-amber-400">
                          S/ {(item.precioUnitario * item.cantidad).toFixed(2)}
                        </span>

                        <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, -1)}
                            aria-label="Quitar uno"
                            className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-white">
                            {item.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, 1)}
                            aria-label="Agregar uno"
                            className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 flex gap-2">
                        {item.categoria !== "Bebidas" && (
                          <button
                            type="button"
                            onClick={() => onEditItem(item)}
                            aria-label={`Editar ${item.nombre}`}
                            className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/5 px-2 py-1.5 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-400/15"
                          >
                            <Pencil
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                            <span>Editar</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartItemId)}
                          aria-label={`Quitar ${item.nombre} del carrito`}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-2 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-300"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Quitar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-3 pt-3 border-t border-zinc-800">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
                  ¿Cómo te lo entregamos?
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {MODALIDADES.map((mod) => {
                    const Icono = mod.icon;
                    const activo = tipoEntrega === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => {
                          setTipoEntrega(mod.id);
                          setReferencia("");
                          setUbicacionActual(null);
                          setErrorUbicacion("");
                          setMensajeUbicacion("");
                        }}
                        className={`flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                          activo
                            ? "border-red-500 bg-red-600 text-white"
                            : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        <Icono className="w-4 h-4" />
                        <span>{mod.label}</span>
                      </button>
                    );
                  })}
                </div>

                {modalidadActual?.placeholder && (
                  <div className="space-y-2">
                    {tipoEntrega === "Delivery" && (
                      <>
                        <button
                          type="button"
                          onClick={obtenerUbicacion}
                          disabled={obteniendoUbicacion}
                          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-orange-500/50 bg-orange-500/10 px-3 py-2.5 text-xs font-semibold text-orange-400 transition-colors duration-200 ease-out hover:bg-orange-500/20 disabled:cursor-wait disabled:opacity-60 sm:text-sm"
                        >
                          {obteniendoUbicacion ? (
                            <LoaderCircle
                              aria-hidden="true"
                              className="h-4 w-4 animate-spin"
                            />
                          ) : (
                            <MapPin
                              aria-hidden="true"
                              className="h-4 w-4"
                            />
                          )}
                          <span>
                            {obteniendoUbicacion
                              ? "Buscando dirección..."
                              : ubicacionActual
                                ? "Actualizar ubicación actual"
                                : "Usar mi ubicación actual"}
                          </span>
                        </button>
                        <p className="text-[10px] leading-relaxed text-zinc-400">
                          La ubicación se consultará con{" "}
                          <a
                            href="https://www.openstreetmap.org/copyright"
                            target="_blank"
                            rel="noreferrer"
                            className="underline underline-offset-2"
                          >
                            OpenStreetMap
                          </a>{" "}
                          para encontrar la calle y el enlace se incluirá en el pedido.
                        </p>
                      </>
                    )}
                    <input
                      type="text"
                      required={tipoEntrega === "Mesa" || !ubicacionActual}
                      value={referencia}
                      onChange={(e) => {
                        setReferencia(e.target.value);
                        setMensajeUbicacion("");
                      }}
                      placeholder={modalidadActual.placeholder}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-orange-500 focus:outline-none sm:text-sm"
                    />
                    {errorUbicacion && (
                      <p role="alert" className="text-xs leading-relaxed text-red-300">
                        {errorUbicacion}
                      </p>
                    )}
                    {mensajeUbicacion && (
                      <p
                        role="status"
                        className="text-xs leading-relaxed text-zinc-400"
                      >
                        {mensajeUbicacion} ©{" "}
                        <a
                          href="https://www.openstreetmap.org/copyright"
                          target="_blank"
                          rel="noreferrer"
                          className="underline underline-offset-2"
                        >
                          OpenStreetMap contributors
                        </a>
                        .
                      </p>
                    )}
                  </div>
                )}

                <input
                  type="text"
                  value={nombreCliente}
                  onChange={(e) => setNombreCliente(e.target.value)}
                  placeholder="Tu nombre (opcional)"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-orange-500 focus:outline-none sm:text-sm"
                />
              </div>

              <div className="space-y-2.5 pt-3 border-t border-zinc-800">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Wallet className="h-3.5 w-3.5 text-amber-400" />
                  Método de pago
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {METODOS_PAGO.map((metodo) => (
                    <button
                      key={metodo}
                      type="button"
                      onClick={() => setMetodoPago(metodo)}
                      className={`py-2 px-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        metodoPago === metodo
                          ? "border-amber-400 bg-amber-400/10 text-amber-400"
                          : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      {metodo}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="shrink-0 space-y-3 border-t border-zinc-800 bg-zinc-900 p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-400 font-medium">
                  Total a pagar
                </span>
                <span className="text-xl font-extrabold tabular-nums text-amber-400">
                  S/ {total.toFixed(2)}
                </span>
              </div>

              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/50 transition-colors duration-200 ease-out hover:bg-emerald-500"
              >
                <Send className="w-4 h-4" />
                <span>Enviar pedido por WhatsApp</span>
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}

