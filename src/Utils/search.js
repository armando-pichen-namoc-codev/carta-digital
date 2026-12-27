const PALABRAS_VACIAS = new Set([
  "a",
  "al",
  "con",
  "de",
  "del",
  "el",
  "en",
  "la",
  "las",
  "lo",
  "los",
  "o",
  "para",
  "por",
  "u",
  "un",
  "una",
  "y",
]);

export function normalizarTextoBusqueda(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function obtenerTerminosBusqueda(texto) {
  const normalizado = normalizarTextoBusqueda(texto);
  if (!normalizado) return [];

  const palabras = normalizado.split(/\s+/).filter(Boolean);
  const significativas = palabras.filter(
    (palabra) => !PALABRAS_VACIAS.has(palabra)
  );

  return [
    ...new Set(significativas.length > 0 ? significativas : palabras),
  ];
}

export function coincideTextoBusqueda(texto, terminos) {
  const textoNormalizado = normalizarTextoBusqueda(texto);
  return terminos.every((termino) => textoNormalizado.includes(termino));
}
