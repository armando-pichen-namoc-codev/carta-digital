# Carta Digital — Shogun Criollo

Aplicación web adaptable a celulares y computadoras para consultar la carta de Shogun Criollo y enviar pedidos por WhatsApp. Está construida con React, Vite y Tailwind CSS.

## Requisitos

- Node.js y npm.

## Instalación y ejecución

Desde la carpeta del proyecto, ejecuta:

```bash
npm install
npm run dev
```

Abre en el navegador la dirección local que muestre Vite (normalmente `http://localhost:5173`).

### Abrir desde un celular en la misma red Wi-Fi

Inicia Vite para que acepte conexiones de otros dispositivos de la red:

```bash
npm run dev -- --host 0.0.0.0
```

En el celular, abre `http://IP_DE_TU_COMPUTADORA:5173`, reemplazando el texto por la IP local de la computadora. Ambos dispositivos deben estar conectados a la misma red. Si no puedes usar la ubicación, escribe la dirección de Delivery manualmente; el navegador puede requerir una conexión segura para habilitar el GPS.

## Comandos disponibles

| Comando | Acción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo. |
| `npm run lint` | Revisa el código con Oxlint. |
| `npm run build` | Genera la versión de producción en `dist/`. |
| `npm run preview` | Sirve localmente la última compilación. |

## Funciones y cambios incorporados

- Carta organizada por categorías, con búsqueda, sugerencias y accesos rápidos.
- Tarjetas de platos con fotos, descripciones, precios y etiquetas destacadas.
- Personalización de platos con nivel de picante, salsas extra, cantidad e indicaciones para cocina.
- Compra rápida de bebidas con selector de cantidad y variantes de envase (Vaso, Medio litro, 1 litro según el producto). Las bebidas no ofrecen opciones de ají o salsa; sí permiten agregar indicaciones, como pedir poco hielo.
- Carrito con cantidades, opción para quitar productos y edición de platos. La acción de editar no aparece para las bebidas.
- Modalidades de pedido: en mesa, para recoger y Delivery; selección del método de pago.
- En Delivery, se puede obtener la ubicación, buscar la dirección y añadirla al pedido junto con un enlace al mapa. Se muestra un indicador de carga mientras se obtiene la ubicación y la dirección; también se puede escribir la dirección manualmente.
- Preparación del pedido con cantidades, opciones, notas, modalidad, pago y total para enviarlo por WhatsApp.
- **Métodos de pago con íconos y colores distintivos:** Yape (morado `#742284`, ícono de smartphone), Efectivo (verde, ícono de billete), POS / Tarjeta (azul/índigo, ícono de tarjeta).
- **Alerta de Yape:** al seleccionar Yape se muestra un recuadro resaltado con el número de Yape configurado (`927 976 608`) listo para copiar, más una nota para enviar la captura del pago por WhatsApp al confirmar el pedido.
- **Precio de Delivery:** se indica que el costo del delivery se trata directamente con el repartidor al momento de la entrega.
- **Horario de atención:** 7:00 p. m. a 1:30 a. m. (hora de Perú). Fuera de ese horario se activa el modo reserva para enviar el pedido como reserva por WhatsApp.
- **Modo reserva:** cuando el local está cerrado, el pedido se envía marcado como reserva y permite elegir entre Recojo y Delivery.
- **Alitas Mixtas:** selección de acompañamiento (Arroz chaufa o Papas fritas) y opción de salsas incluidas o aparte (excepto Alitas kaypi, que tiene variantes de Media docena y Una docena).
- **Tapers:** se detalla la cantidad de tapers en Delivery y Recojo (1 sol por cada taper, excepto Aguadito y bebidas).
- Diseño adaptable y paleta nocturna 60-30-10: fondo carbón, superficies gris oscuro y acentos rojos y dorados. El botón de WhatsApp conserva el verde.

## Configuración del menú y del negocio

Edita `src/data/menuData.js` para actualizar la información del local, el teléfono de WhatsApp, el número de Yape, las categorías, los platos, los precios, las opciones de picante y las salsas. Configura el teléfono con el código de país y solo dígitos, sin el signo `+`.

```js
export const INFO_LOCAL = {
  nombre: "Jayso'l",
  slogan: "Oriental y Brasas",
  telefonoWhatsApp: "51927976608", // 927 976 608 (reservas y sugerencias)
  yapeNumero: "927 976 608",
};
```

La ubicación utiliza el permiso de geolocalización del navegador y OpenStreetMap para encontrar la dirección. El envío del pedido abre WhatsApp; esta aplicación no guarda pedidos en una base de datos.

## Flujo de pedido

1. El cliente navega por la carta y agrega platos al carrito.
2. Abre el carrito y elige la modalidad de entrega: En mesa, Para recoger o Delivery.
3. Si elige Delivery, ingresa la dirección o usa la geolocalización.
4. Selecciona el método de pago: Yape, Efectivo o POS / Tarjeta.
   - Si elige Yape, aparece el número de Yape para realizar el pago y se solicita enviar la captura por WhatsApp al confirmar.
5. Al enviar, se genera un enlace de WhatsApp con el detalle completo del pedido (productos, opciones, modalidad, dirección, método de pago y total).
6. Fuera del horario de atención (7:00 p. m. a 1:30 a. m.), el pedido se envía como reserva.
