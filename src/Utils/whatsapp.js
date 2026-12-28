import { INFO_LOCAL } from "../data/menuData";
export function enviarPedidoWhatsApp({ carrito, datosEntrega, total }) {
  if (!Array.isArray(carrito) || carrito.length === 0) return;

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
      const detallePicante =
        !esBebida && item.picante ? `\n   🌶️ Picante: ${item.picante}` : "";
      const detalleOpciones = esBebida
        ? ""
        : `${detalleSabores}${detallePicante}${detalleExtras}`;
      const detalleSalsasPorDefecto = Array.isArray(item.salsasPorDefecto)
        ? `\n   🥫 Salsas gratis: ${
            item.salsasPorDefecto.length > 0
              ? item.salsasPorDefecto.join(", ")
              : "Sin salsas"
          }`
        : "";
      const detalleNota = item.nota ? `\n   📝 _Nota: ${item.nota}_` : "";
      const subtotalItem = (
        Number(item.precioUnitario) * Number(item.cantidad)
      ).toFixed(2);

      return `${esBebida ? "🥤" : "🍱"} *${item.cantidad}x ${item.nombre}*${detalleOpciones}${detalleSalsasPorDefecto}\n   💵 Subtotal: S/ ${subtotalItem}${detalleNota}`;
    })
    .join("\n");
  let bloqueEntrega = "";
  if (datosEntrega?.tipo === "Mesa") {
    bloqueEntrega = `🪑 *Modalidad:* En Mesa (Mesa #${datosEntrega.referencia || "Sin número"})`;
  } else if (datosEntrega?.tipo === "Delivery") {
    bloqueEntrega = `🛵 *Modalidad:* Delivery\n📍 *Dirección:* ${datosEntrega.referencia || "Por confirmar"}`;
  } else {
    bloqueEntrega = `🛍️ *Modalidad:* Para Recoger en local`;
  }
  const mensaje = [
    `🏮 *NUEVO PEDIDO — ${INFO_LOCAL.nombre.toUpperCase()}*`,
    `--------------------------------`,
    datosEntrega?.nombreCliente
      ? `👤 *Cliente:* ${datosEntrega.nombreCliente}`
      : null,
    bloqueEntrega,
    `💳 *Método de pago:* ${datosEntrega?.metodoPago || "Por confirmar"}`,
    `--------------------------------`,
    `🧾 *DETALLE DEL PEDIDO:*`,
    listaPlatos,
    `--------------------------------`,
    `💰 *TOTAL A PAGAR: S/ ${Number(total).toFixed(2)}*`,
  ]
    .filter(Boolean)
    .join("\n");
  const telefono = String(INFO_LOCAL.telefonoWhatsApp).replace(/\D/g, "");
  const url = `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;

  window.open(url, "_blank", "noopener,noreferrer");
}
