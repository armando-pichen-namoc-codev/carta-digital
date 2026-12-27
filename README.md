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
- Compra rápida de bebidas con selector de cantidad. Las bebidas no ofrecen opciones de ají o salsa; sí permiten agregar indicaciones, como pedir poco hielo.
- Carrito con cantidades, opción para quitar productos y edición de platos. La acción de editar no aparece para las bebidas.
- Modalidades de pedido: en mesa, para recoger y Delivery; selección del método de pago.
- En Delivery, se puede obtener la ubicación, buscar la dirección y añadirla al pedido junto con un enlace al mapa. Se muestra un indicador de carga mientras se obtiene la ubicación y la dirección; también se puede escribir la dirección manualmente.
- Preparación del pedido con cantidades, opciones, notas, modalidad, pago y total para enviarlo por WhatsApp.
- Diseño adaptable y paleta nocturna 60-30-10: fondo carbón, superficies gris oscuro y acentos rojos y dorados. El botón de WhatsApp conserva el verde.

## Configuración del menú y del negocio

Edita `src/data/menuData.js` para actualizar la información del local, el teléfono de WhatsApp, las categorías, los platos, los precios, las opciones de picante y las salsas. Configura el teléfono con el código de país y solo dígitos, sin el signo `+`.

La ubicación utiliza el permiso de geolocalización del navegador y OpenStreetMap para encontrar la dirección. El envío del pedido abre WhatsApp; esta aplicación no guarda pedidos en una base de datos.
