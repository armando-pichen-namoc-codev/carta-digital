import makiImage from "../assets/food/maki.jpg";
import chaufaImage from "../assets/food/chaufa.jpg";
import gyozasImage from "../assets/food/gyozas.jpg";
import tallarinImage from "../assets/food/tallarin.jpg";
import chilcanoImage from "../assets/food/chilcano.jpg";

// 1. Datos generales del restaurante
export const INFO_LOCAL = {
  nombre: "Shogun Criollo",
  slogan: "Fusión Nikkei & Chifa Contemporáneo",
  telefonoWhatsApp: "51994598487", // Cambia esto por tu número real con 51 adelante
  abierto: true,
};

// 2. Las pestañas o botones para filtrar
export const CATEGORIAS = [
  "Todos",
  "Para Picar",
  "Makis Fusión",
  "Wok & Salteados",
  "Bebidas",
];

// 3. Opciones extra que el cliente puede elegir en el modal
export const NIVELES_PICANTE = ["Sin ají", "Picante suave", "Bien picante"];

export const SALSAS_EXTRA = [
  { id: "ninguna", nombre: "Sin salsa extra", precio: 0 },
  { id: "acevichada", nombre: "Salsa Acevichada", precio: 3.0 },
  { id: "tare", nombre: "Salsa Taré (Dulce)", precio: 2.5 },
  { id: "maracuya", nombre: "Miel de Maracuyá", precio: 3.0 },
];

// 4. La lista de platos (cada plato va entre llaves { })
export const PLATOS = [
  {
    id: 1,
    nombre: "Maki Acevichado Roll (10 cortes)",
    categoria: "Makis Fusión",
    precio: 34.0,
    descripcion:
      "Relleno de langostino furai y palta, cubierto con láminas de pescado fresco y salsa acevichada de la casa.",
    etiqueta: "Top Ventas",
    imagen: makiImage,
  },
  {
    id: 2,
    nombre: "Chaufa Amazónico al Wok",
    categoria: "Wok & Salteados",
    precio: 38.0,
    descripcion:
      "Arroz salteado al fuego alto con cecina ahumada, chorizo regional, plátano maduro frito y toque de sillao.",
    etiqueta: "Chef's Choice",
    imagen: chaufaImage,
  },
  {
    id: 3,
    nombre: "Gyozas de Lomo Saltado (6 unid.)",
    categoria: "Para Picar",
    precio: 24.0,
    descripcion:
      "Empanaditas japonesas selladas al vapor y plancha, rellenas de jugoso lomo saltado criollo.",
    etiqueta: "Nuevo",
    imagen: gyozasImage,
  },
  {
    id: 4,
    nombre: "Tallarín Saltado Nikkei",
    categoria: "Wok & Salteados",
    precio: 36.0,
    descripcion:
      "Fideos orientales salteados con trozos de lomo fino, verduras crocantes, aceite de ajonjolí y cebolla china.",
    etiqueta: null,
    imagen: tallarinImage,
  },
  {
    id: 5,
    nombre: "Chilcano de Maracuyá y Kion",
    categoria: "Bebidas",
    precio: 18.0,
    descripcion:
      "Refrescante mezcla de pisco quebranta, zumo de maracuyá fresco, láminas de kion y ginger ale.",
    etiqueta: "Refrescante",
    etiquetaExtra: "Con pisco",
    imagen: chilcanoImage,
  },
];
