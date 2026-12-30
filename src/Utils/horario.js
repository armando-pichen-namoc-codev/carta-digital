// Horario de atención: 7:00 p.m. a 1:30 a.m. (hora de Perú).
const HORA_APERTURA = 19 * 60;
const HORA_CIERRE = 1 * 60 + 30;

// Guardamos referencias nativas al cargar el módulo para que la hora no pueda
// alterarse desde la consola cambiando Date o performance.
const NativeDate = Date;
const nativeDateNow = NativeDate.now.bind(NativeDate);
const nativeDateParse = NativeDate.parse.bind(NativeDate);
const nativePerformanceNow =
  typeof performance !== "undefined" &&
  typeof performance.now === "function"
    ? performance.now.bind(performance)
    : null;
const nativeFetch =
  typeof window !== "undefined" && typeof window.fetch === "function"
    ? window.fetch.bind(window)
    : null;

const formateadorHora = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Lima",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const formatearPartes = formateadorHora.formatToParts.bind(formateadorHora);

let baseTiempoServidor = null;
let desfaseServidorSinPerformance = 0;
let sincronizacionEnCurso = null;
let horaSincronizada = false;
let whatsAppCerradoPermitido = false;

export function permitirWhatsAppCerrado(permitir) {
  whatsAppCerradoPermitido = permitir;
}

export function estaPermitidoWhatsAppCerrado() {
  return whatsAppCerradoPermitido;
}

export const MENSAJE_CERRADO_TITULO = "Aún no abrimos,";
export const MENSAJE_CERRADO_GRACIAS = "gracias por tu preferencia";
export const MENSAJE_CERRADO = `${MENSAJE_CERRADO_TITULO} ${MENSAJE_CERRADO_GRACIAS}.`;

export const HORARIO_ATENCION_TEXTO = "7:00 p.m. a 1:30 a.m.";

export function estaSincronizada() {
  return horaSincronizada;
}

export function marcarSincronizada() {
  horaSincronizada = true;
}

function obtenerMinutosDelDiaPeru(epochMs) {
  const partes = formatearPartes(new NativeDate(epochMs));

  const hora = Number(partes.find((parte) => parte.type === "hour")?.value);
  const minuto = Number(partes.find((parte) => parte.type === "minute")?.value);

  return (
    (Number.isFinite(hora) ? hora : 0) * 60 +
    (Number.isFinite(minuto) ? minuto : 0)
  );
}

export function ahoraMs() {
  if (baseTiempoServidor && nativePerformanceNow) {
    return (
      baseTiempoServidor.servidorMs +
      (nativePerformanceNow() - baseTiempoServidor.performanceMs)
    );
  }
  return nativeDateNow() + desfaseServidorSinPerformance;
}

export function estaAbierto(fecha) {
  let epochMs;

  if (fecha === undefined) {
    epochMs = ahoraMs();
  } else if (fecha instanceof NativeDate) {
    epochMs = fecha.getTime();
  } else if (typeof fecha === "number") {
    epochMs = fecha;
  } else if (typeof fecha === "string") {
    epochMs = nativeDateParse(fecha);
  } else {
    epochMs = ahoraMs();
  }

  if (!Number.isFinite(epochMs)) epochMs = nativeDateNow();

  const minutos = obtenerMinutosDelDiaPeru(epochMs);
  return minutos >= HORA_APERTURA || minutos < HORA_CIERRE;
}

// Sincroniza la hora con la cabecera HTTP Date del propio servidor. Así,
// aunque el reloj del dispositivo o Date se manipulen, el horario real manda.
export function sincronizarHoraServidor() {
  if (sincronizacionEnCurso) return sincronizacionEnCurso;

  if (!nativeFetch || typeof window === "undefined" || !window.location?.href) {
    return Promise.resolve(false);
  }

  sincronizacionEnCurso = (async () => {
    try {
      const inicio = nativePerformanceNow ? nativePerformanceNow() : nativeDateNow();
      const respuesta = await nativeFetch(window.location.href, {
        method: "HEAD",
        cache: "no-store",
        credentials: "same-origin",
        redirect: "follow",
      });
      const fin = nativePerformanceNow ? nativePerformanceNow() : nativeDateNow();

      if (!respuesta || !respuesta.ok) return false;

      const cabeceraFecha = respuesta.headers.get("date");
      if (!cabeceraFecha) return false;

      const servidorMsCabecera = nativeDateParse(cabeceraFecha);
      if (!Number.isFinite(servidorMsCabecera)) return false;

      const duracion = Math.max(0, fin - inicio);
      // La cabecera HTTP Date se trunca a segundos; centramos ese segundo.
      const servidorMs = servidorMsCabecera + 500 + duracion / 2;

      if (nativePerformanceNow) {
        baseTiempoServidor = { servidorMs, performanceMs: fin };
      } else {
        desfaseServidorSinPerformance = servidorMs - nativeDateNow();
      }

      return true;
    } catch {
      return false;
    }
  })().finally(() => {
    sincronizacionEnCurso = null;
    marcarSincronizada();
  });

  return sincronizacionEnCurso;
}
