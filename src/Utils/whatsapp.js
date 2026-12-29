import { PLATOS } from "../data/menuData";
import { estaAbierto } from "./horario";
import { esUrlWhatsApp } from "./proteccionPedidos";

const TELEFONO_WHATSAPP = "51927976608";

function formatearCoordenadas(ubicacion) {
  const latitud = Number(ubicacion?.latitud);
  const longitud = Number(ubicacion?.longitud);
  if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) return null;
  return { latitud, longitud };
}

export function construirMensajePedido({ carrito, datosEntrega, total }) {
  const listaPlatos = carrito
    .map((item) => {
      const esBebida = item.categoria === "Bebidas";
      const detalleExtras =
        !esBebida && Array.isArray(item.extras) && item.extras.length > 0
          ? `\n   ➕ Extras: ${item.extras
              .map(
                (extra) =>
                  `${extra.nombre} (+S/ ${Number(extra.precio).toFixed(2)})`
              )
              .join(", ")}`
          : "";
      const detalleSabores =
        !esBebida && Array.isArray(item.sabores) && item.sabores.length > 0
          ? `\n   🍗 Sabores: ${item.sabores.join(" + ")}`
          : "";
      // Solo se envía el picante si el plato elegido realmente lo permite
      // (Alitas picantes y Alitas en dos sabores con sabor "picantes").
      const admitePicante =
        !esBebida &&
        PLATOS.some(
          (plato) => plato.id === item.platoId && plato.picante === true
        );
      const detallePicante =
        admitePicante && item.picante
          ? `\n   🌶️ Picante: ${item.picante}`
          : "";
      const detalleSalsas =
        !esBebida && Array.isArray(item.salsasPorDefecto)
          ? `\n   🥫 Cremas/Ajíes: ${
              item.salsasPorDefecto.length > 0
                ? item.salsasPorDefecto.join(", ")
                : "Sin salsas"
            }`
          : "";
      // En platos con variantes (p.ej. Wantan frito: Media docena / Docena)
      // se envía la opción elegida en las pills.
      const detalleVariante =
        item.variante ? `\n   📏 Porción: ${item.variante}` : "";
      const detalleOpciones = esBebida
        ? detalleVariante
        : `${detalleSabores}${detallePicante}${detalleVariante}${detalleExtras}${detalleSalsas}`;
      const subtotalItem = (
        Number(item.precioUnitario) * Number(item.cantidad)
      ).toFixed(2);

      return `${esBebida ? "🥤" : "🍱"} *${item.cantidad}x ${item.nombre}*${detalleOpciones}\n   💵 Subtotal: S/ ${subtotalItem}`;
    })
    .join("\n");

  const bloqueEntrega = [];
  const tipo = datosEntrega?.tipo;

  if (tipo === "Mesa") {
    bloqueEntrega.push("🪑 *Modalidad:* En Mesa");
    bloqueEntrega.push(
      `🍽️ *Mesa:* ${
        datosEntrega.numeroMesa || datosEntrega.referencia || "Sin número"
      }`
    );
  } else if (tipo === "Delivery") {
    bloqueEntrega.push("🛵 *Modalidad:* Delivery");
    const direccion = datosEntrega.direccion || datosEntrega.referencia || "";
    bloqueEntrega.push(
      `📍 *Dirección:* ${direccion || "Ubicación seleccionada en el mapa"}`
    );

    const coordenadas = formatearCoordenadas(datosEntrega.ubicacion);
    if (coordenadas) {
      const { latitud, longitud } = coordenadas;
      bloqueEntrega.push(
        `🗺️ *Ubicación:* https://www.google.com/maps/search/?api=1&query=${latitud},${longitud}`
      );
    }
  } else {
    bloqueEntrega.push("🛍️ *Modalidad:* Para Recoger en local");
  }

  let lineaPago = `💳 *Método de pago:* ${
    datosEntrega?.metodoPago || "Por confirmar"
  }`;
  const montoEfectivo = Number(datosEntrega?.montoEfectivo);
  if (
    datosEntrega?.metodoPago === "Efectivo" &&
    Number.isFinite(montoEfectivo) &&
    montoEfectivo > 0
  ) {
    lineaPago += `\n💵 *Paga con:* S/ ${montoEfectivo.toFixed(2)}`;
  }

  return [
    "*NUEVO PEDIDO - JAYSO'L ORIENTAL Y BRASAS*",
    "--------------------------------",
    `👤 *Cliente:* ${datosEntrega?.nombreCliente || "Por confirmar"}`,
    ...bloqueEntrega,
    lineaPago,
    "--------------------------------",
    "🧾 *DETALLE DEL PEDIDO:*",
    listaPlatos,
    "--------------------------------",
    `💰 *TOTAL A PAGAR: S/ ${Number(total).toFixed(2)}*`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function abrirEnWhatsApp(url) {
  if (esUrlWhatsApp(url) && !estaAbierto()) return false;
  window.open(url, "_blank", "noopener,noreferrer");
  return true;
}

export function enviarPedidoWhatsApp({ carrito, datosEntrega, total }) {
  // Se verifica el horario justo antes de abrir WhatsApp, sin confiar en el estado de la UI.
  if (!estaAbierto()) return null;
  if (!Array.isArray(carrito) || carrito.length === 0) return null;

  const mensaje = construirMensajePedido({ carrito, datosEntrega, total });
  const url = `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(
    mensaje
  )}`;

  if (!abrirEnWhatsApp(url)) return null;
  return url;
}
