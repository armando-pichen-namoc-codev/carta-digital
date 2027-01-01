import combinadoConPolloImage from "../assets/food/platos/combinado-con-pollo.png";
import arrozChaufaDePolloImage from "../assets/food/platos/arroz-chaufa-de-pollo.png";
import tallarinConPolloImage from "../assets/food/platos/tallarin-con-pollo.png";

import aeropuertoDePolloImage from "../assets/food/platos/aeropuerto-de-pollo.png";
import sopaWantanDePolloImage from "../assets/food/platos/sopa-wantan-de-pollo.png";
import lomoSaltadoImage from "../assets/food/platos/lomo-saltado.png";
import polloCrunchConVerdurasImage from "../assets/food/platos/pollo-crunch-con-verduras.png";
import alitasKaypiImage from "../assets/food/platos/alitas-kaypi.png";
import unOctavoDePolloImage from "../assets/food/platos/un-octavo-de-pollo.png";
import polloConTamarindoImage from "../assets/food/platos/pollo-con-tamarindo.png";
import wantanFritoImage from "../assets/food/platos/wantan-frito.png";

// Carga automática de imágenes de bebidas:
// una carpeta por bebida dentro de src/assets/food/bebidas/
// (ej: coca-cola, inca-kola, cebada, chicha-morada).
// El nombre del archivo no importa; el de la carpeta indica a qué bebida
// corresponde. Formatos soportados: jpg, jpeg, png y webp (formato de WhatsApp).
const EXTENSIONES_BEBIDA = [".jpg", ".jpeg", ".png", ".webp"];

const modulosBebidas = import.meta.glob("../assets/food/bebidas/*/*", {
  eager: true,
  query: "?url",
  import: "default",
});

function normalizarSlug(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const IMAGENES_BEBIDAS = Object.entries(modulosBebidas)
  .filter(([ruta]) => {
    const archivo = ruta.split("/").pop()?.toLowerCase() || "";
    return EXTENSIONES_BEBIDA.some((extension) =>
      archivo.endsWith(extension)
    );
  })
  .sort(([rutaA], [rutaB]) => rutaA.localeCompare(rutaB))
  .reduce((mapa, [ruta, url]) => {
    const partes = ruta.split("/");
    const carpeta = normalizarSlug(partes[partes.length - 2] || "");
    if (carpeta && !mapa[carpeta]) mapa[carpeta] = url;
    return mapa;
  }, {});

function imagenBebida(slug) {
  return IMAGENES_BEBIDAS[normalizarSlug(slug)] || null;
}

// Carga automática de portadas de categorías desde
// src/assets/food/categorias/<categoria>/.
// El nombre del archivo no importa; lo que define la categoría es el
// nombre de la carpeta (ej: combinados/, platos-a-la-carta/).
// También se aceptan imágenes sueltas en categorias/ con el nombre de
// la categoría (ej: combinados.jpg) como compatibilidad.
const EXTENSIONES_CATEGORIA = [".jpg", ".jpeg", ".png", ".webp"];

const modulosCategoriasCarpetas = import.meta.glob(
  "../assets/food/categorias/*/*",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

const modulosCategoriasArchivos = import.meta.glob(
  "../assets/food/categorias/*",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

function esImagenCategoria(ruta) {
  const archivo = ruta.split("/").pop()?.toLowerCase() || "";
  return EXTENSIONES_CATEGORIA.some((extension) =>
    archivo.endsWith(extension)
  );
}

const IMAGENES_CATEGORIA_PERSONALIZADAS = {};
for (const [ruta, url] of [
  ...Object.entries(modulosCategoriasCarpetas),
  ...Object.entries(modulosCategoriasArchivos),
]) {
  if (!esImagenCategoria(ruta)) continue;
  const partes = ruta.split("/");
  const carpeta = partes[partes.length - 2] || "";
  const archivo = partes[partes.length - 1] || "";
  const nombre =
    carpeta && carpeta !== "categorias"
      ? carpeta
      : archivo.replace(/\.[^.]+$/, "");
  const slug = normalizarSlug(nombre);
  if (slug && !IMAGENES_CATEGORIA_PERSONALIZADAS[slug]) {
    IMAGENES_CATEGORIA_PERSONALIZADAS[slug] = url;
  }
}

function imagenCategoria(categoria, respaldo) {
  return IMAGENES_CATEGORIA_PERSONALIZADAS[normalizarSlug(categoria)] || respaldo;
}

// 1. Datos generales del restaurante
export const INFO_LOCAL = {
  nombre: "Jayso'l",
  slogan: "Oriental y Brasas",
  telefonoWhatsApp: "51927976608", // 927 976 608 (reservas y sugerencias)
  yapeNumero: "927 976 608",
};

// 2. Las pestañas o botones para filtrar
export const CATEGORIAS = [
  "Todos",
  "Combinados",
  "Chaufas",
  "Tallarines",
  "Aeropuertos",
  "Sopas",
  "Platos a la Carta",
  "Platos Salados",
  "Alitas Mixtas",
  "Pollo a la Brasa",
  "Platos Dulces",
  "Entradas",
  "Bebidas",
];

// 3. Opciones extra que el cliente puede elegir en el modal
export const NIVELES_PICANTE = ["Picante suave", "Picante medio", "Bien picante"];

export const EXTRAS = [
  { id: "alitas", nombre: "2 alitas kaypi", precio: 3.0 },
  { id: "platanos", nombre: "Porción de plátano frito", precio: 2.0 },
  { id: "huevos-inglesa", nombre: "Huevos a la inglesa", precio: 2.0 },
  {
    id: "a-lo-pobre",
    nombre: "Huevo más plátano de freír (a lo pobre)",
    precio: 4.0,
  },
];

// Sabores a escoger para "Alitas en dos sabores".
export const SABORES_ALITAS_DOS_SABORES = [
  { id: "picantes", nombre: "Picantes" },
  { id: "acevichadas", nombre: "Acevichadas" },
  { id: "tamarindo", nombre: "Tamarindo" },
];

// Salsas que se incluyen por defecto en los platos (no en bebidas).
export const SALSAS_POR_DEFECTO = [
  { id: "aji", nombre: "Ají" },
  { id: "mayonesa", nombre: "Mayonesa" },
  { id: "tamarindo", nombre: "Tamarindo" },
  { id: "aji-limon", nombre: "Ají de limón" },
  { id: "ketchup", nombre: "Ketchup" },
];

// Todas las comidas de la carta incluyen estas salsas gratis
// (las bebidas no).
export function incluyeSalsasPorDefecto(plato) {
  if (typeof plato?.incluyeSalsasPorDefecto === "boolean") {
    return plato.incluyeSalsasPorDefecto;
  }
  return plato?.categoria !== "Bebidas";
}

// El costo de táper (+ S/ 1.00) aplica a todos los platos, excepto
// aguaditos y bebidas/gaseosas.
export function aplicaCostoTaper(item) {
  const nombre = normalizarSlug(item?.nombre || "");
  const categoria = normalizarSlug(item?.categoria || "");
  const grupo = normalizarSlug(item?.grupoBebida || "");

  const esAguadito =
    nombre.includes("aguadito") || categoria.includes("aguadito");
  const esBebidaOGaseosa =
    categoria.includes("bebida") ||
    categoria.includes("gaseosa") ||
    grupo.includes("bebida") ||
    grupo.includes("gaseosa") ||
    nombre.includes("gaseosa");

  return !esAguadito && !esBebidaOGaseosa;
}

// 4. La lista de platos (cada plato va entre llaves { })
export const PLATOS = [
  // ── COMBINADOS ──────────────────────────────────────────────
  {
    id: 1,
    nombre: "Combinado con pollo",
    categoria: "Combinados",
    precio: 12.0,
    descripcion:
      "Porción de arroz chaufa + pollo con verduras salteadas al wok con fideos.",
    imagen: combinadoConPolloImage,
  },
  {
    id: 2,
    nombre: "Combinado con carne",
    categoria: "Combinados",
    precio: 13.0,
    descripcion:
      "Porción de arroz chaufa + carne con verduras salteadas al wok con fideos.",
    imagen: null,
  },
  {
    id: 3,
    nombre: "Combinado con chancho",
    categoria: "Combinados",
    precio: 13.0,
    descripcion:
      "Porción de arroz chaufa + chancho con verduras salteadas al wok con fideos.",
    imagen: null,
  },
  {
    id: 4,
    nombre: "Combinado con langostino",
    categoria: "Combinados",
    precio: 14.0,
    descripcion: "Langostinos al wok con arroz chaufa.",
    imagen: null,
  },
  {
    id: 5,
    nombre: "Combinado mixto",
    categoria: "Combinados",
    precio: 15.0,
    descripcion:
      "Porción de arroz chaufa + pollo, carne y chancho con verduras salteadas al wok con fideos.",
    imagen: null,
    carnesOpciones: ["Pollo", "Res", "Chancho"],
    carnesSeleccionadasPorDefecto: ["Pollo", "Res", "Chancho"],
  },
  {
    id: 6,
    nombre: "Combinado especial",
    categoria: "Combinados",
    precio: 16.0,
    descripcion:
      "Porción de arroz chaufa + pollo, carne, chancho y langostino con verduras salteadas al wok con fideos.",
    imagen: null,
    carnesOpciones: ["Pollo", "Res", "Chancho"],
    carnesSeleccionadasPorDefecto: ["Pollo", "Res", "Chancho"],
  },
  {
    id: 7,
    nombre: "Combinado especial + dos alitas",
    categoria: "Combinados",
    precio: 18.0,
    descripcion: "Combinado oriental con arroz chaufa, carnes (pollo, carne de res y chancho) y langostino, acompañado de dos alitas de pollo.",
    imagen: null,
    carnesOpciones: ["Pollo", "Res", "Chancho"],
    carnesSeleccionadasPorDefecto: ["Pollo", "Res", "Chancho"],
  },

  // ── CHAUFAS ─────────────────────────────────────────────────
  {
    id: 8,
    nombre: "Arroz chaufa de pollo",
    categoria: "Chaufas",
    precio: 10.0,
    descripcion: "Arroz salteado al wok con pollo y cebolla china.",
    imagen: arrozChaufaDePolloImage,
  },
  {
    id: 9,
    nombre: "Arroz chaufa de carne",
    categoria: "Chaufas",
    precio: 12.0,
    descripcion: "Arroz salteado al wok con carne de res y cebolla china.",
    imagen: null,
  },
  {
    id: 10,
    nombre: "Arroz chaufa de chancho",
    categoria: "Chaufas",
    precio: 12.0,
    descripcion: "Arroz salteado al wok con chancho y cebolla china.",
    imagen: null,
  },
  {
    id: 11,
    nombre: "Arroz chaufa de langostino",
    categoria: "Chaufas",
    precio: 13.0,
    descripcion: "Arroz salteado al wok con langostinos y cebolla china.",
    imagen: null,
  },
  {
    id: 12,
    nombre: "Arroz chaufa especial",
    categoria: "Chaufas",
    precio: 15.0,
    descripcion: "Arroz salteado al wok con carnes (pollo, carne de res y chancho), langostino y cebolla china.",
    imagen: null,
    carnesOpciones: ["Pollo", "Res", "Chancho"],
    carnesSeleccionadasPorDefecto: ["Pollo", "Res", "Chancho"],
  },
  {
    id: 13,
    nombre: "Arroz chaufa mixto",
    categoria: "Chaufas",
    precio: 14.0,
    descripcion: "Arroz salteado al wok con carnes (pollo, carne de res y chancho) y cebolla china.",
    imagen: null,
    carnesOpciones: ["Pollo", "Res", "Chancho"],
    carnesSeleccionadasPorDefecto: ["Pollo", "Res", "Chancho"],
  },
  {
    id: 14,
    nombre: "Arroz chaufa de pollo + dos alitas",
    categoria: "Chaufas",
    precio: 13.0,
    descripcion: "Arroz chaufa de pollo acompañado de dos alitas.",
    imagen: null,
  },

  // ── TALLARINES ──────────────────────────────────────────────
  {
    id: 15,
    nombre: "Tallarín con pollo",
    categoria: "Tallarines",
    precio: 11.0,
    descripcion: "Tallarín salteado al wok con pollo y verduras.",
    imagen: tallarinConPolloImage,
  },
  {
    id: 16,
    nombre: "Tallarín con carne",
    categoria: "Tallarines",
    precio: 13.0,
    descripcion: "Tallarín salteado al wok con carne de res y verduras.",
    imagen: null,
  },
  {
    id: 17,
    nombre: "Tallarín con chancho",
    categoria: "Tallarines",
    precio: 13.0,
    descripcion: "Tallarín salteado al wok con chancho y verduras.",
    imagen: null,
  },
  {
    id: 18,
    nombre: "Tallarín con langostino",
    categoria: "Tallarines",
    precio: 14.0,
    descripcion: "Tallarín salteado al wok con langostinos y verduras.",
    imagen: null,
  },
  {
    id: 19,
    nombre: "Tallarín especial",
    categoria: "Tallarines",
    precio: 15.0,
    descripcion: "Tallarín salteado al wok con carnes (pollo, carne de res y chancho) y verduras.",
    imagen: null,
    carnesOpciones: ["Pollo", "Res", "Chancho"],
    carnesSeleccionadasPorDefecto: ["Pollo", "Res", "Chancho"],
  },
  {
    id: 20,
    nombre: "Tallarín 40 x 40",
    categoria: "Tallarines",
    precio: 18.0,
    descripcion:
      "Tallarín saltado al wok con pollo, carne, chancho, langostino y una alita kaypi.",
    imagen: null,
    destacado: "Más pedido",
  },
  {
    id: 21,
    nombre: "Tallarín con pollo + 2 alitas",
    categoria: "Tallarines",
    precio: 13.0,
    descripcion: "Tallarín salteado con pollo y dos alitas de pollo.",
    imagen: null,
  },

  // ── AEROPUERTOS ─────────────────────────────────────────────
  {
    id: 22,
    nombre: "Aeropuerto de pollo",
    categoria: "Aeropuertos",
    precio: 12.0,
    descripcion:
      "Arroz chaufa salteado al wok con pollo más frejol chino y fideos.",
    imagen: aeropuertoDePolloImage,
  },
  {
    id: 23,
    nombre: "Aeropuerto de carne",
    categoria: "Aeropuertos",
    precio: 13.0,
    descripcion:
      "Arroz chaufa salteado al wok con carne más frejol chino y fideos.",
    imagen: null,
  },
  {
    id: 24,
    nombre: "Aeropuerto con chancho",
    categoria: "Aeropuertos",
    precio: 13.0,
    descripcion:
      "Arroz chaufa salteado al wok con chancho más frejol chino y fideos.",
    imagen: null,
  },
  {
    id: 25,
    nombre: "Aeropuerto con langostino",
    categoria: "Aeropuertos",
    precio: 13.0,
    descripcion:
      "Arroz chaufa salteado al wok con langostino más frejol chino y fideos.",
    imagen: null,
  },
  {
    id: 26,
    nombre: "Aeropuerto con pollo + dos alitas",
    categoria: "Aeropuertos",
    precio: 14.0,
    descripcion:
      "Arroz chaufa salteado al wok con pollo más dos alitas kaypi más frejol chino y fideos.",
    imagen: null,
  },
  {
    id: 27,
    nombre: "Aeropuerto mixto",
    categoria: "Aeropuertos",
    precio: 15.0,
    descripcion:
      "Arroz chaufa salteado al wok con pollo, carne y chancho más frejol chino y fideos.",
    imagen: null,
  },
  {
    id: 28,
    nombre: "Aeropuerto especial",
    categoria: "Aeropuertos",
    precio: 16.0,
    descripcion:
      "Arroz chaufa salteado al wok con pollo, carne, chancho y langostino más frejol chino y fideos.",
    imagen: null,
    carnesOpciones: ["Pollo", "Res", "Chancho"],
    carnesSeleccionadasPorDefecto: ["Pollo", "Res", "Chancho"],
  },
  {
    id: 72,
    nombre: "Aeropuerto premium",
    categoria: "Aeropuertos",
    precio: 20.0,
    descripcion:
      "Arroz chaufa salteado al wok con pollo, carne, chancho y langostino más frejol chino y fideos + plátano frito + una alita kaypi.",
    imagen: null,
    destacado: "Especialidad",
  },

  // ── SOPAS ───────────────────────────────────────────────────
  {
    id: 29,
    nombre: "Sopa wantan de pollo",
    categoria: "Sopas",
    precio: 8.0,
    descripcion: "Caldo de wantán con pollo y verduras.",
    imagen: sopaWantanDePolloImage,
  },
  {
    id: 30,
    nombre: "Sopa wantan de carne",
    categoria: "Sopas",
    precio: 10.0,
    descripcion: "Caldo de wantán con carne de res y verduras.",
    imagen: null,
  },
  {
    id: 31,
    nombre: "Sopa wantan de chancho",
    categoria: "Sopas",
    precio: 10.0,
    descripcion: "Caldo de wantán con chancho y verduras.",
    imagen: null,
  },
  {
    id: 32,
    nombre: "Sopa wantan mixto",
    categoria: "Sopas",
    precio: 12.0,
    descripcion: "Sopa wantán con carnes (pollo, carne de res y chancho) y verduras.",
    imagen: null,
    carnesOpciones: ["Pollo", "Res", "Chancho"],
    carnesSeleccionadasPorDefecto: ["Pollo", "Res", "Chancho"],
  },
  {
    id: 33,
    nombre: "Sopa wantan especial",
    categoria: "Sopas",
    precio: 15.0,
    descripcion: "Sopa wantán especial con carnes (pollo, carne de res y chancho), langostino y porción surtida.",
    imagen: null,
    carnesOpciones: ["Pollo", "Res", "Chancho"],
    carnesSeleccionadasPorDefecto: ["Pollo", "Res", "Chancho"],
  },
  {
    id: 77,
    nombre: "Caldo de gallina",
    categoria: "Sopas",
    precio: 10.0,
    descripcion: "Caldo de gallina con presas de gallina, papa y huevo.",
    imagen: null,
  },
  {
    id: 78,
    nombre: "Aguadito",
    categoria: "Sopas",
    precio: 4.0,
    descripcion: "Aguadito de pollo con arroz, cilantro y verduras.",
    imagen: null,
  },

  // ── PLATOS A LA CARTA ───────────────────────────────────────
  {
    id: 34,
    nombre: "Lomo saltado",
    categoria: "Platos a la Carta",
    precio: 13.0,
    descripcion:
      "Lomo saltado al wok con cebolla, tomate, papas fritas y arroz.",
    imagen: lomoSaltadoImage,
  },
  {
    id: 35,
    nombre: "Pollo saltado",
    categoria: "Platos a la Carta",
    precio: 13.0,
    descripcion:
      "Pollo salteado al wok con salteado de verduras, cebolla, tomate, papas fritas y arroz.",
    imagen: null,
  },
  {
    id: 36,
    nombre: "Caldo de gallina",
    categoria: "Platos a la Carta",
    precio: 10.0,
    descripcion: "Caldo de gallina con presas de gallina, papa y huevo.",
    imagen: null,
  },
  {
    id: 37,
    nombre: "Tallarín saltado",
    categoria: "Platos a la Carta",
    precio: 12.0,
    descripcion: "Tallarín saltado al wok con carne y verduras.",
    imagen: null,
  },
  {
    id: 38,
    nombre: "Pollo broaster",
    categoria: "Platos a la Carta",
    precio: 10.0,
    descripcion: "Pollo broaster crocante acompañado de papas fritas.",
    imagen: null,
  },

  // ── PLATOS SALADOS ──────────────────────────────────────────
  {
    id: 39,
    nombre: "Pollo crunch con verduras",
    categoria: "Platos Salados",
    precio: 15.0,
    descripcion: "Pollo crocante al wok con verduras salteadas.",
    imagen: polloCrunchConVerdurasImage,
  },
  {
    id: 40,
    nombre: "Chancho con verduras",
    categoria: "Platos Salados",
    precio: 16.0,
    descripcion: "Chancho salteado al wok con verduras frescas.",
    imagen: null,
  },
  {
    id: 41,
    nombre: "Pollo chijaukai",
    categoria: "Platos Salados",
    precio: 18.0,
    descripcion: "Pollo en salsa chijaukai de la casa.",
    imagen: null,
  },

  // ── ALITAS MIXTAS ───────────────────────────────────────────
  {
    id: 42,
    nombre: "Alitas kaypi",
    categoria: "Alitas Mixtas",
    precio: 12.0,
    descripcion: "Alitas de pollo en salsa kaypi de la casa.",
    imagen: alitasKaypiImage,
    salsasIncluidas: true,
    etiquetaVariantes: "Porción de",
    variantes: [
      { id: "media-docena", nombre: "Media docena", precio: 12.0, porDefecto: true },
      { id: "docena", nombre: "Una docena", precio: 24.0 },
    ],
  },
  {
    id: 43,
    nombre: "Alitas con tamarindo",
    categoria: "Alitas Mixtas",
    precio: 16.0,
    descripcion: "Alitas glaseadas en salsa de tamarindo.",
    imagen: null,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 44,
    nombre: "Alitas picantes",
    categoria: "Alitas Mixtas",
    precio: 16.0,
    descripcion: "Alitas de pollo en salsa picante.",
    imagen: null,
    picante: true,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 45,
    nombre: "Alitas al ajo",
    categoria: "Alitas Mixtas",
    precio: 17.0,
    descripcion: "Alitas de pollo salteadas con ajo.",
    imagen: null,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 46,
    nombre: "Alitas con verduras",
    categoria: "Alitas Mixtas",
    precio: 16.0,
    descripcion: "Alitas de pollo con verduras salteadas.",
    imagen: null,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 47,
    nombre: "Alitas con verduras mixtas",
    categoria: "Alitas Mixtas",
    precio: 18.0,
    descripcion: "Alitas de pollo con verduras mixtas.",
    imagen: null,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 48,
    nombre: "Alitas acevichadas",
    categoria: "Alitas Mixtas",
    precio: 16.0,
    descripcion: "Alitas de pollo bañadas en salsa acevichada.",
    imagen: null,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 49,
    nombre: "Alitas en dos sabores",
    categoria: "Alitas Mixtas",
    precio: 18.0,
    descripcion:
      "Alitas de pollo en dos sabores a escoger: picantes, acevichadas o en salsa de tamarindo.",
    imagen: null,
    sabores: SABORES_ALITAS_DOS_SABORES,
    picante: true,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 50,
    nombre: "Alitas limón kay",
    categoria: "Alitas Mixtas",
    precio: 16.0,
    descripcion: "Alitas de pollo con toque cítrico de limón y kaypi.",
    imagen: null,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 51,
    nombre: "Alitas Jayso'l",
    categoria: "Alitas Mixtas",
    precio: 20.0,
    descripcion: "Alitas de pollo en la salsa especial de la casa.",
    imagen: null,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 79,
    nombre: "Combo de alitas",
    categoria: "Alitas Mixtas",
    precio: 22.0,
    descripcion: "Porción de arroz chaufa, porción de papas fritas y 6 alitas con salsa a elegir: picantes, acevichadas, en salsa de tamarindo, limón kay o al ajo.",
    imagen: null,
    sabores: [
      { id: "picantes", nombre: "Picantes" },
      { id: "acevichadas", nombre: "Acevichadas" },
      { id: "tamarindo", nombre: "Tamarindo" },
      { id: "limon-kay", nombre: "Limón Kay" },
      { id: "ajo", nombre: "Al ajo" },
    ],
    picante: true,
    maxSabores: 3,
    salsasIncluidas: true,
    acompañamiento: "Arroz chaufa",
    acompañamientoOpciones: ["Arroz chaufa", "Papas fritas"],
  },
  {
    id: 80,
    nombre: "Alitas Kaypi (con guarnición)",
    categoria: "Alitas Mixtas",
    precio: 15.0,
    descripcion:
      "Alitas kaypi de la casa acompañadas de la guarnición de tu elección: porción de chaufa o porción de papa.",
    imagen: alitasKaypiImage,
    guarniciones: ["Porción de Chaufa", "Porción de Papa"],
    salsasIncluidas: true,
    incluyeSalsasPorDefecto: true,
    destacado: "Más pedido",
  },

  // ── POLLO A LA BRASA ────────────────────────────────────────
  {
    id: 52,
    nombre: "1/8 de pollo",
    categoria: "Pollo a la Brasa",
    precio: 10.0,
    descripcion: "Jugoso pollo a la brasa en porción de 1/8.",
    imagen: unOctavoDePolloImage,
  },
  {
    id: 53,
    nombre: "1/4 de pollo",
    categoria: "Pollo a la Brasa",
    precio: 15.0,
    descripcion: "Jugoso pollo a la brasa en porción de 1/4.",
    imagen: null,
  },
  {
    id: 54,
    nombre: "1/2 de pollo",
    categoria: "Pollo a la Brasa",
    precio: 30.0,
    descripcion: "Medio pollo a la brasa al estilo de la casa.",
    imagen: null,
  },
  {
    id: 55,
    nombre: "1 pollo",
    categoria: "Pollo a la Brasa",
    precio: 55.0,
    descripcion: "Pollo a la brasa entero al estilo de la casa.",
    imagen: null,
  },
  {
    id: 56,
    nombre: "Mostrito de octavo",
    categoria: "Pollo a la Brasa",
    precio: 14.0,
    descripcion:
      "Mostrito con 1/8 de pollo a la brasa, arroz chaufa y papas fritas.",
    imagen: null,
  },
  {
    id: 57,
    nombre: "Mostro de cuarto",
    categoria: "Pollo a la Brasa",
    precio: 17.0,
    descripcion:
      "Mostro con 1/4 de pollo a la brasa, arroz chaufa y papas fritas.",
    imagen: null,
    destacado: "Más pedido",
  },
  {
    id: 58,
    nombre: "Mostrito de alitas kaypi",
    categoria: "Pollo a la Brasa",
    precio: 14.0,
    descripcion: "Mostrito con 3 alitas kaypi, arroz chaufa y papas fritas.",
    imagen: null,
  },
  {
    id: 59,
    nombre: "Mostro de alitas kaypi",
    categoria: "Pollo a la Brasa",
    precio: 17.0,
    descripcion: "Mostro con 5 alitas kaypi, arroz chaufa y papas fritas.",
    imagen: null,
  },
  {
    id: 71,
    nombre: "Mostrito acevichado",
    categoria: "Pollo a la Brasa",
    precio: 15.0,
    descripcion:
      "Mostrito con pollo crispy bañado en salsa acevichada, arroz chaufa y papas fritas.",
    imagen: null,
  },

  // ── PLATOS DULCES ───────────────────────────────────────────
  {
    id: 60,
    nombre: "Pollo con tamarindo",
    categoria: "Platos Dulces",
    precio: 15.0,
    descripcion:
      "Pollo salteado en salsa dulce de tamarindo + porción de arroz chaufa.",
    imagen: polloConTamarindoImage,
  },
  {
    id: 61,
    nombre: "Tipakay",
    categoria: "Platos Dulces",
    precio: 16.0,
    descripcion:
      "Pollo crocante en salsa dulce tipakay + porción de arroz chaufa.",
    imagen: null,
  },
  {
    id: 62,
    nombre: "Pollo crunch con piña y durazno",
    categoria: "Platos Dulces",
    precio: 17.0,
    descripcion:
      "Pollo crocante en salsa dulce de piña y durazno + porción de arroz chaufa.",
    imagen: null,
  },
  {
    id: 63,
    nombre: "Kam lu wantan",
    categoria: "Platos Dulces",
    precio: 20.0,
    descripcion:
      "1/2 docena de wantanes + pollo crunch, carne crunch, chancho crunch y dos alitas kaypi en salsa de tamarindo con piña y durazno + porción de arroz chaufa.",
    imagen: null,
    destacado: "Especialidad",
  },

  // ── ENTRADAS ────────────────────────────────────────────────
  {
    id: 66,
    nombre: "Wantan frito",
    categoria: "Entradas",
    precio: 3.0,
    descripcion: "Wantanes fritos crujientes con salsa de la casa.",
    imagen: wantanFritoImage,
    etiquetaVariantes: "Porción de",
    variantes: [
      { id: "media-docena", nombre: "Media docena", precio: 3.0, porDefecto: true },
      { id: "docena", nombre: "Docena", precio: 6.0 },
    ],
  },

  // ── BEBIDAS ─────────────────────────────────────────────────
  {
    id: 67,
    nombre: "Gaseosa Inca Kola",
    categoria: "Bebidas",
    grupoBebida: "Gaseosas",
    precio: 4.0, // Precio de la variante por defecto (personal)
    descripcion: "Inca Kola helada, personal o de litro y medio.",
    imagen: imagenBebida("inca-kola"),
    etiquetaVariantes: "Envase de",
    variantes: [
      { id: "vaso", nombre: "Personal", precio: 4.0, porDefecto: true },
      { id: "litro", nombre: "1 litro", precio: 8.0 },
    ],
  },
  {
    id: 68,
    nombre: "Gaseosa Coca-Cola",
    categoria: "Bebidas",
    grupoBebida: "Gaseosas",
    precio: 4.0, // Precio de la variante por defecto (personal)
    descripcion: "Coca-Cola helada, personal o de litro y medio.",
    imagen: imagenBebida("coca-cola"),
    etiquetaVariantes: "Envase de",
    variantes: [
      { id: "vaso", nombre: "Personal", precio: 4.0, porDefecto: true },
      { id: "litro", nombre: "1 litro", precio: 8.0 },
    ],
  },
  {
    id: 69,
    nombre: "Cebada",
    categoria: "Bebidas",
    grupoBebida: "Bebidas",
    precio: 2.0, // Precio de la variante por defecto (vaso)
    descripcion: "Refresco de cebada helado.",
    imagen: imagenBebida("cebada"),
    etiquetaVariantes: "Jarra de",
    variantes: [
      { id: "vaso", nombre: "Vaso", precio: 2.0, porDefecto: true },
      { id: "jarra", nombre: "1 litro", precio: 7.0 },
      { id: "medio", nombre: "medio litro", precio: 3.0 },
    ],
  },
  {
    id: 70,
    nombre: "Chicha morada",
    categoria: "Bebidas",
    grupoBebida: "Bebidas",
    precio: 2.0, // Precio de la variante por defecto (vaso)
    descripcion: "Refresco de chicha morada helado.",
    imagen: imagenBebida("chicha-morada"),
    etiquetaVariantes: "Jarra de",
    variantes: [
       { id: "vaso", nombre: "Vaso", precio: 2.0, porDefecto: true },
      { id: "jarra", nombre: "1 litro", precio: 8.0 },
      { id: "medio", nombre: "medio litro", precio: 4.0 },
    ],
  },
  {
    id: 73,
    nombre: "Fanta 500 ml",
    categoria: "Bebidas",
    grupoBebida: "Gaseosas",
    precio: 3.0,
    descripcion: "Gaseosa Fanta helada de 500 ml.",
    imagen: imagenBebida("fanta"),
  },
  {
    id: 74,
    nombre: "Sprite 500 ml",
    categoria: "Bebidas",
    grupoBebida: "Gaseosas",
    precio: 3.0,
    descripcion: "Gaseosa Sprite helada de 500 ml.",
    imagen: imagenBebida("sprite"),
  },
  {
    id: 75,
    nombre: "Jugo del Valle 500 ml",
    categoria: "Bebidas",
    grupoBebida: "Gaseosas",
    precio: 3.0,
    descripcion: "Jugo del Valle de 500 ml.",
    imagen: imagenBebida("jugo-del-valle"),
  },
  {
    id: 76,
    nombre: "Jugo de maracuyá",
    categoria: "Bebidas",
    grupoBebida: "Bebidas",
    precio: 2.0, // Precio de la variante por defecto (vaso)
    descripcion: "Jugo de maracuyá natural.",
    imagen: imagenBebida("jugo-de-maracuya"),
    etiquetaVariantes: "Jarra de",
    variantes: [
       { id: "vaso", nombre: "Vaso", precio: 2.0, porDefecto: true },
      { id: "jarra", nombre: "1 litro", precio: 8.0 },
      { id: "medio", nombre: "medio litro", precio: 4.0 },
    ],
  },
];

// 5. Imagen de portada por categoría de comida (1 foto representativa cada una)
export const IMAGENES_CATEGORIA = {
  Combinados: imagenCategoria("Combinados", combinadoConPolloImage),
  Chaufas: imagenCategoria("Chaufas", arrozChaufaDePolloImage),
  Tallarines: imagenCategoria("Tallarines", tallarinConPolloImage),
  Aeropuertos: imagenCategoria("Aeropuertos", aeropuertoDePolloImage),
  Sopas: imagenCategoria("Sopas", sopaWantanDePolloImage),
  "Platos a la Carta": imagenCategoria("Platos a la Carta", lomoSaltadoImage),
  "Platos Salados": imagenCategoria("Platos Salados", polloCrunchConVerdurasImage),
  "Alitas Mixtas": imagenCategoria("Alitas Mixtas", alitasKaypiImage),
  "Pollo a la Brasa": imagenCategoria("Pollo a la Brasa", unOctavoDePolloImage),
  "Platos Dulces": imagenCategoria("Platos Dulces", polloConTamarindoImage),
  Entradas: imagenCategoria("Entradas", wantanFritoImage),
};
