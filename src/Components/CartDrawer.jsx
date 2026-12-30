import { useState, useEffect } from "react";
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
  Clock3,
  AlertCircle,
  Smartphone,
  Banknote,
  CreditCard,
} from "lucide-react";
import { INFO_LOCAL } from "../data/menuData";
import { enviarPedidoWhatsApp } from "../Utils/whatsapp";
import {
  MENSAJE_CERRADO,
  estaAbierto,
  HORARIO_ATENCION_TEXTO,
} from "../Utils/horario";

const MODALIDADES = [
  { id: "Mesa", label: "En Mesa", icon: Utensils },
  { id: "Recojo", label: "Para Recoger", icon: ShoppingBag },
  { id: "Delivery", label: "Delivery", icon: Bike },
];

const METODOS_PAGO = [
  { id: "Yape", label: "Yape", icon: Smartphone },
  { id: "Efectivo", label: "Efectivo", icon: Banknote },
  { id: "POS / Tarjeta", label: "POS / Tarjeta", icon: CreditCard },
];
export default function CartDrawer({
  isOpen,
  inline = false,
  onClose,
  carrito,
  onUpdateQty,
  onEditItem,
  onRemoveItem,
  onClearCart,
  pedidosHabilitados = true,
  onPedidoBloqueado,
}) {
  const [nombreCliente, setNombreCliente] = useState("");
  const [tipoEntrega, setTipoEntrega] = useState("Mesa");
  const [numeroMesa, setNumeroMesa] = useState("");
  const [direccion, setDireccion] = useState("");
  const [metodoPago, setMetodoPago] = useState("Yape");
  const [montoEfectivo, setMontoEfectivo] = useState("");
  const [ubicacionActual, setUbicacionActual] = useState(null);
  const [obteniendoUbicacion, setObteniendoUbicacion] = useState(false);
  const [errorUbicacion, setErrorUbicacion] = useState("");
  const [errores, setErrores] = useState({});
  const [mensajeError, setMensajeError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [modoReserva, setModoReserva] = useState(false);
  // Reset del formulario cuando el cajón se cierra.
  useEffect(() => {
    if (!isOpen) {
      setNombreCliente("");
      setNumeroMesa("");
      setDireccion("");
      setUbicacionActual(null);
      setTipoEntrega("Mesa");
      setMetodoPago("Yape");
      setMontoEfectivo("");
      setErrores({});
      setMensajeError("");
      setErrorUbicacion("");
      setModoReserva(false);
    }
  }, [isOpen]);

  const total = carrito.reduce(
    (suma, item) => suma + item.precioUnitario * item.cantidad,
    0
  );
  const totalItems = carrito.reduce((suma, item) => suma + item.cantidad, 0);

  // Aguadito y bebidas no generan costo de taper (S/ 1 por cada taper).
  const itemsConTaper = carrito.filter(
    (item) => item.nombre !== "Aguadito" && item.platoId !== 78 && item.categoria !== "Bebidas"
  );
  const totalItemsConTaper = itemsConTaper.reduce(
    (suma, item) => suma + item.cantidad,
    0
  );

  const costoTaper =
    (tipoEntrega === "Recojo" || tipoEntrega === "Delivery")
      ? totalItemsConTaper * 1
      : 0;
  const totalConTaper = total + costoTaper;

  // En modo reserva solo se permiten Recojo y Delivery (sin Mesa).
  const modalidadesDisponibles = modoReserva
    ? MODALIDADES.filter((mod) => mod.id !== "Mesa")
    : MODALIDADES;

  const limpiarErrorCampo = (campo) => {
    setErrores((prev) => {
      if (!prev[campo]) return prev;
      const copia = { ...prev };
      delete copia[campo];
      return copia;
    });
    setMensajeError("");
  };

  const validarFormulario = () => {
    const nuevosErrores = {};

    if (!Array.isArray(carrito) || carrito.length === 0) {
      nuevosErrores.carrito =
        "Agrega al menos un plato antes de enviar tu pedido.";
      return nuevosErrores;
    }

    if (tipoEntrega === "Mesa") {
      if (!numeroMesa.trim()) {
        nuevosErrores.numeroMesa = "Ingresa el número de mesa.";
      }
    }

    if (tipoEntrega === "Recojo") {
      const nombre = nombreCliente.trim();
      if (!nombre) {
        nuevosErrores.nombre = "Ingresa tu nombre.";
      } else if (nombre.length < 2) {
        nuevosErrores.nombre = "El nombre debe tener al menos 2 caracteres.";
      }
    }

    if (tipoEntrega === "Delivery") {
      const nombre = nombreCliente.trim();
      if (!nombre) {
        nuevosErrores.nombre = "Ingresa tu nombre.";
      } else if (nombre.length < 2) {
        nuevosErrores.nombre = "El nombre debe tener al menos 2 caracteres.";
      }
      if (!direccion.trim() && !ubicacionActual) {
        nuevosErrores.direccion =
          "Ingresa tu dirección o usa tu ubicación actual.";
      }
    }

    if (!metodoPago) {
      nuevosErrores.metodoPago = "Selecciona un método de pago.";
    }

    if (metodoPago === "Efectivo" && montoEfectivo.trim() !== "") {
      const monto = Number(montoEfectivo);
      if (!Number.isFinite(monto) || monto <= 0) {
        nuevosErrores.montoEfectivo = "Ingresa un monto válido mayor a 0.";
      }
    }

    return nuevosErrores;
  };

  const erroresActuales = validarFormulario();
  const formularioValido = Object.keys(erroresActuales).length === 0;

  const unirFaltantes = (lista) => {
    if (lista.length === 0) return "";
    if (lista.length === 1) return lista[0];
    return `${lista.slice(0, -1).join(", ")} y ${lista[lista.length - 1]}`;
  };

  const construirMensajeError = (erroresForm) => {
    if (erroresForm.carrito) return erroresForm.carrito;

    const faltantes = [];
    if (erroresForm.nombre) {
      faltantes.push(
        erroresForm.nombre.includes("2 caracteres")
          ? "tu nombre (mínimo 2 caracteres)"
          : "tu nombre"
      );
    }
    if (erroresForm.metodoPago) faltantes.push("el método de pago");
    if (erroresForm.numeroMesa) faltantes.push("tu número de mesa");
    if (erroresForm.direccion) faltantes.push("tu dirección o ubicación");
    if (erroresForm.telefono) faltantes.push("tu teléfono de 9 dígitos");

    if (faltantes.length > 0) {
      return `Ingresa ${unirFaltantes(faltantes)} para continuar.`;
    }

    return erroresForm.montoEfectivo || "Revisa los datos del formulario.";
  };

  const claseInput = (tieneError) =>
    `w-full rounded-xl border bg-zinc-950 px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none sm:text-sm ${
      tieneError
        ? "border-red-500 focus:border-red-400"
        : "border-zinc-800 focus:border-orange-500"
    }`;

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
    const direccionDatos = resultado.address || {};
    const calle = [
      direccionDatos.house_number,
      direccionDatos.road ||
        direccionDatos.pedestrian ||
        direccionDatos.footway,
    ]
      .filter(Boolean)
      .join(" ");
    const zona =
      direccionDatos.neighbourhood ||
      direccionDatos.suburb ||
      direccionDatos.city_district;
    const ciudad =
      direccionDatos.city || direccionDatos.town || direccionDatos.village;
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
        limpiarErrorCampo("direccion");
        buscarDireccion(nuevaUbicacion.latitud, nuevaUbicacion.longitud)
          .then((direccionDetectada) => {
            setDireccion(direccionDetectada);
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

  const cambiarModalidad = (nuevoTipo) => {
    setTipoEntrega(nuevoTipo);
    setNumeroMesa("");
    setDireccion("");
    setUbicacionActual(null);
    setErrores({});
    setMensajeError("");
    setErrorUbicacion("");
  };

  const construirDatosEntrega = () => ({
    nombreCliente: nombreCliente.trim(),
    tipo: tipoEntrega,
    numeroMesa: tipoEntrega === "Mesa" ? numeroMesa.trim() : "",
    direccion: tipoEntrega === "Delivery" ? direccion.trim() : "",
    ubicacion: tipoEntrega === "Delivery" ? ubicacionActual : null,
    metodoPago,
    montoEfectivo:
      metodoPago === "Efectivo" && montoEfectivo.trim() !== ""
        ? Number(montoEfectivo)
        : null,
    cantidadTapers: totalItemsConTaper,
  });

  const handleEnviar = (e) => {
    e.preventDefault();

    if (enviando) return;

    if (!pedidosHabilitados) {
      setMensajeError(MENSAJE_CERRADO);
      onPedidoBloqueado?.();
      return;
    }

    // Fuera de horario: el primer envío activa el modo reserva
    // (sin modalidad "Mesa" y cambiando Mesa por Recojo).
    if (!estaAbierto() && !modoReserva) {
      setModoReserva(true);
      setTipoEntrega((prev) => (prev === "Mesa" ? "Recojo" : prev));
      setMensajeError("");
      setErrores({});
      return;
    }

    const erroresValidacion = validarFormulario();
    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      setMensajeError(construirMensajeError(erroresValidacion));
      requestAnimationFrame(() => {
        const campoId = erroresValidacion.nombre
          ? "campo-nombre"
          : erroresValidacion.numeroMesa
            ? "campo-mesa"
            : erroresValidacion.direccion
              ? "campo-direccion"
              : erroresValidacion.montoEfectivo
                ? "campo-monto-efectivo"
                : null;
        if (campoId) document.getElementById(campoId)?.focus();
      });
      return;
    }

    setErrores({});
    setMensajeError("");
    setEnviando(true);

    const esReserva = modoReserva;
    const urlPedido = enviarPedidoWhatsApp({
      carrito,
      datosEntrega: construirDatosEntrega(),
      total: totalConTaper,
      esReserva,
    });
    setEnviando(false);

    if (!urlPedido) {
      setMensajeError(
        esReserva
          ? "No se pudo enviar la reserva. Intenta de nuevo."
          : MENSAJE_CERRADO
      );
      if (!esReserva) onPedidoBloqueado?.();
      return;
    }

    onClose();
    onClearCart();
    setModoReserva(false);
  };
  const showing = isOpen;
  const panelClass =
    isOpen
      ? "translate-x-0 opacity-100"
      : "-translate-x-full opacity-0 lg:translate-x-0 lg:opacity-100";
  const containerClass = inline
    ? `z-50 ${
        showing
          ? "fixed inset-0 flex justify-end bg-black/75 backdrop-blur-sm"
          : "hidden"
      } lg:sticky lg:top-36 lg:inset-auto lg:z-auto lg:block lg:bg-transparent lg:backdrop-blur-none`
    : showing
      ? "fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      : "hidden";

  return (
    <div onClick={onClose} className={containerClass}>
      <aside
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Tu pedido"
        className={`flex h-full w-full shrink-0 flex-col border-l border-zinc-800 bg-zinc-900 shadow-2xl z-50 sm:max-w-md lg:h-[calc(100vh-10rem)] lg:max-w-none lg:rounded-3xl lg:border transition-transform duration-220 ease-out ${panelClass}`}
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
                title="Eliminar todo"
                aria-label="Eliminar todo el pedido"
                className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-semibold text-red-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 className="w-4 h-4" />
                <span>Eliminar todo</span>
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
            noValidate
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-4 pb-24 sm:p-5 sm:pb-24 space-y-5">
              {modoReserva && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-xs leading-relaxed text-amber-200">
                  <p className="flex items-center gap-2 font-bold">
                    <Clock3 className="h-4 w-4 shrink-0" />
                    Modo reserva: el local está cerrado
                  </p>
                  <p className="mt-1 text-amber-200/80">
                    Horario de atención: {HORARIO_ATENCION_TEXTO}. Completa los
                    datos obligatorios y tu pedido se enviará como reserva.
                  </p>
                </div>
              )}
              <div className="space-y-3">
                    {carrito.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/80 p-3"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">
                        {item.nombre}
                      </h3>
                      {(item.categoria !== "Bebidas" || item.variante) && (
                        <div className="mt-0.5 text-[11px] text-zinc-400">
                          {item.variante && <p>Tamaño: {item.variante}</p>}
                          {item.categoria !== "Bebidas" && (
                            <>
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
                              {Array.isArray(item.salsasPorDefecto) &&
                                item.nombre !== "Aguadito" &&
                                item.nombre !== "Caldo de gallina" && (
                                <p>
                                  Salsas gratis:{" "}
                                  {item.salsasPorDefecto.length > 0
                                    ? item.salsasPorDefecto.join(", ")
                                    : "Sin salsas"}
                                </p>
                              )}
                            </>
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
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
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
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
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

                <div
                  className={`grid gap-2 ${
                    modoReserva ? "grid-cols-2" : "grid-cols-3"
                  }`}
                >
                  {modalidadesDisponibles.map((mod) => {
                    const Icono = mod.icon;
                    const activo = tipoEntrega === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => cambiarModalidad(mod.id)}
                        aria-pressed={activo}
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

                {tipoEntrega === "Mesa" && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="campo-mesa"
                      className="block text-[11px] font-semibold text-zinc-300"
                    >
                      Número de mesa{" "}
                      <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="campo-mesa"
                      type="text"
                      value={numeroMesa}
                      onChange={(e) => {
                        setNumeroMesa(e.target.value);
                        limpiarErrorCampo("numeroMesa");
                      }}
                      placeholder="Ej: Mesa 4"
                      aria-invalid={Boolean(errores.numeroMesa)}
                      className={claseInput(Boolean(errores.numeroMesa))}
                    />
                    {errores.numeroMesa && (
                      <p className="text-[11px] font-medium text-red-400">
                        {errores.numeroMesa}
                      </p>
                    )}
                  </div>
                )}

                {tipoEntrega === "Delivery" && (
                  <>
                    <div className="space-y-2">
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
                          <MapPin aria-hidden="true" className="h-4 w-4" />
                        )}
                        <span>
                          {obteniendoUbicacion
                            ? "Buscando dirección..."
                            : ubicacionActual
                              ? "Actualizar ubicación actual"
                              : "Usar mi ubicación actual"}
                        </span>
                      </button>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="campo-direccion"
                          className="block text-[11px] font-semibold text-zinc-300"
                        >
                          Dirección de entrega{" "}
                          <span className="text-red-400">*</span>
                        </label>
                        <textarea
                          id="campo-direccion"
                          rows={2}
                          value={direccion}
                          onChange={(e) => {
                            setDireccion(e.target.value);
                            limpiarErrorCampo("direccion");
                          }}
                          placeholder="Calle, número y referencia..."
                          aria-invalid={Boolean(errores.direccion)}
                          className={`${claseInput(
                            Boolean(errores.direccion)
                          )} resize-none`}
                        />
                        {errores.direccion && (
                          <p className="text-[11px] font-medium text-red-400">
                            {errores.direccion}
                          </p>
                        )}
                        {ubicacionActual && (
                          <p className="text-[10px] leading-relaxed text-zinc-400">
                            Ubicación seleccionada:{" "}
                            {ubicacionActual.latitud.toFixed(6)},{" "}
                            {ubicacionActual.longitud.toFixed(6)}
                          </p>
                        )}
                      </div>

                      {errorUbicacion && (
                        <p
                          role="alert"
                          className="text-xs leading-relaxed text-red-300"
                        >
                          {errorUbicacion}
                        </p>
                      )}
                    </div>
                    <p className="mt-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-xs leading-relaxed text-amber-200">
                      <span className="font-bold">🚚 Precio de delivery:</span>{" "}
                      a tratar directamente con el repartidor al momento de la
                      entrega.
                    </p>
                    </>
                )}

                {tipoEntrega === "Recojo" && (
                  <p className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-3 text-xs leading-relaxed text-zinc-400">
                    Recoge tu pedido directamente en el local. No necesitas
                    ingresar dirección ni número de mesa.
                  </p>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="campo-nombre"
                    className="block text-[11px] font-semibold text-zinc-300"
                  >
                    Nombre del cliente{" "}
                    {(tipoEntrega === "Recojo" || tipoEntrega === "Delivery") && (
                      <span className="text-red-400">*</span>
                    )}
                  </label>
                  <input
                    id="campo-nombre"
                    type="text"
                    autoComplete="name"
                    value={nombreCliente}
                    onChange={(e) => {
                      setNombreCliente(e.target.value);
                      limpiarErrorCampo("nombre");
                    }}
                    placeholder="Escribe tu nombre"
                    aria-invalid={Boolean(errores.nombre)}
                    className={claseInput(Boolean(errores.nombre))}
                  />
                  {errores.nombre && (
                    <p className="text-[11px] font-medium text-red-400">
                      {errores.nombre}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-zinc-800">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Wallet className="h-3.5 w-3.5 text-amber-400" />
                  Método de pago
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {METODOS_PAGO.map((metodo) => {
                    const Icono = metodo.icon;
                    const activo = metodoPago === metodo.id;
                    const colorSeleccionado = {
                      Yape: "bg-[#742284] border-[#9b30b0] text-white shadow-md",
                      Efectivo: "bg-emerald-600 border-emerald-400 text-white shadow-md",
                      "POS / Tarjeta": "bg-blue-600 border-blue-400 text-white shadow-md",
                    }[metodo.id];
                    return (
                      <button
                        key={metodo.id}
                        type="button"
                        onClick={() => {
                          setMetodoPago(metodo.id);
                          limpiarErrorCampo("metodoPago");
                        }}
                        aria-pressed={activo}
                        className={`py-2 px-2 rounded-xl border text-xs font-semibold transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          activo
                            ? colorSeleccionado
                            : "bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:border-zinc-600 hover:text-white"
                        }`}
                      >
                        <Icono
                          className={`h-4 w-4 ${activo ? "text-white" : "text-zinc-400"}`}
                        />
                        <span className="text-[10px]">{metodo.label}</span>
                      </button>
                    );
                  })}
                </div>
                {errores.metodoPago && (
                  <p className="text-[11px] font-medium text-red-400">
                    {errores.metodoPago}
                  </p>
                )}

                {metodoPago === "Yape" && (
                  <div className="mt-3 rounded-xl border border-amber-400/50 bg-amber-500/15 p-3.5 text-zinc-200">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertCircle className="h-4 w-4 text-amber-400" />
                      <span className="font-bold text-xs uppercase tracking-wider text-amber-300">
                        Pago por Yape
                      </span>
                    </div>
                    <p className="mb-2">
                      Yapea al número:{" "}
                      <span className="font-bold text-amber-300 select-all">
                        {INFO_LOCAL.yapeNumero}
                      </span>
                    </p>
                    <p className="text-[10px] text-amber-200/70 leading-relaxed">
                      Envía la captura del pago por WhatsApp al confirmar tu
                      pedido.
                    </p>
                  </div>
                )}

                {metodoPago === "Efectivo" && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="campo-monto-efectivo"
                      className="block text-[11px] font-semibold text-zinc-300"
                    >
                      ¿Con cuánto pagas? (opcional)
                    </label>
                    <input
                      id="campo-monto-efectivo"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.5"
                      value={montoEfectivo}
                      onChange={(e) => {
                        setMontoEfectivo(e.target.value);
                        limpiarErrorCampo("montoEfectivo");
                      }}
                      placeholder="Ej: 50"
                      aria-invalid={Boolean(errores.montoEfectivo)}
                      className={claseInput(Boolean(errores.montoEfectivo))}
                    />
                    {errores.montoEfectivo && (
                      <p className="text-[11px] font-medium text-red-400">
                        {errores.montoEfectivo}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div
              className="sticky bottom-0 z-20 shrink-0 space-y-3 border-t border-zinc-800 bg-zinc-900 px-4 pb-6 pt-4 sm:px-5 sm:pb-6 sm:pt-5"
              style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-400 font-medium">
                  Subtotal
                </span>
                <span className="text-sm tabular-nums text-zinc-400">
                  S/ {total.toFixed(2)}
                </span>
              </div>
              {(tipoEntrega === "Recojo" || tipoEntrega === "Delivery") && (
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-400">
                    Costo de taper (1 sol por cada taper)
                  </span>
                  <span className="text-xs tabular-nums text-zinc-400">
                    S/ {costoTaper.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-400 font-medium">
                  Total a pagar
                </span>
                <span className="text-xl font-extrabold tabular-nums text-amber-400">
                  S/ {totalConTaper.toFixed(2)}
                </span>
              </div>

              {mensajeError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/50 bg-red-500/10 px-3 py-2.5 text-xs font-semibold leading-relaxed text-red-300"
                >
                  {mensajeError}
                </p>
              )}

              <button
                type="submit"
                disabled={enviando}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold transition-colors duration-200 ease-out ${
                  enviando
                    ? "cursor-not-allowed bg-emerald-500/60 text-white"
                    : formularioValido
                      ? "cursor-pointer bg-emerald-500 text-white shadow-lg shadow-emerald-950/50 hover:bg-emerald-400"
                      : "cursor-pointer border border-emerald-600/50 bg-emerald-900/50 text-emerald-200/80 hover:bg-emerald-800/60"
                }`}
              >
                <Send className="w-4 h-4" />
                <span>
                  {enviando
                    ? modoReserva
                      ? "Enviando reserva..."
                      : "Enviando..."
                    : modoReserva
                      ? "Hacer reserva por WhatsApp"
                      : "Enviar pedido por WhatsApp"}
                </span>
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}

