import {
  MENSAJE_CERRADO,
  estaAbierto,
  estaSincronizada,
  estaPermitidoWhatsAppCerrado,
} from "./horario";

const PATRON_URL_WHATSAPP =
  /^(?:https?:\/\/(?:wa\.me|(?:api|web|chat)\.whatsapp\.com)(?:[/?#]|$)|whatsapp:\/\/)/i;

const NativeElement = typeof Element !== "undefined" ? Element : null;

export function esUrlWhatsApp(url) {
  if (url === undefined || url === null) return false;
  try {
    return PATRON_URL_WHATSAPP.test(String(url).trim());
  } catch {
    return false;
  }
}

function instalarProteccionWindowOpen() {
  if (typeof window === "undefined" || typeof window.open !== "function") return;

  const descriptor = Object.getOwnPropertyDescriptor(window, "open");
  // Si ya está protegido de forma no configurable, no lo volvemos a tocar.
  if (descriptor && !descriptor.configurable) return;

  const abrirNativo = window.open.bind(window);
  const abrirProtegido = function abrirProtegido(url, ...resto) {
    // No bloquear hasta que la hora se haya sincronizado con el servidor.
    // Así evitamos falsos positivos por el reloj local del dispositivo.
    if (!estaSincronizada()) return abrirNativo(url, ...resto);
    if (esUrlWhatsApp(url) && !estaAbierto() && !estaPermitidoWhatsAppCerrado()) {
      throw new Error(MENSAJE_CERRADO);
    }
    return abrirNativo(url, ...resto);
  };

  try {
    Object.defineProperty(window, "open", {
      configurable: false,
      enumerable: descriptor ? descriptor.enumerable : true,
      writable: false,
      value: abrirProtegido,
    });
  } catch {
    try {
      window.open = abrirProtegido;
    } catch {
      // Si el navegador no permite sobrescribirlo, los guards internos siguen activos.
    }
  }
}

function instalarBloqueoEnlaces() {
  if (typeof document === "undefined") return;

  const bloquearEnlaceWhatsApp = (evento) => {
    if (!estaSincronizada()) return;
    if (estaAbierto()) return;

    const objetivo = evento.target;
    const elemento =
      NativeElement && objetivo instanceof NativeElement
        ? objetivo
        : objetivo?.parentElement;
    const enlace = elemento?.closest?.("a[href]");
    if (!enlace) return;

    const href = enlace.getAttribute("href") || "";
    if (esUrlWhatsApp(href) || esUrlWhatsApp(enlace.href)) {
      evento.preventDefault();
      evento.stopImmediatePropagation();
    }
  };

  document.addEventListener("click", bloquearEnlaceWhatsApp, true);
  document.addEventListener("auxclick", bloquearEnlaceWhatsApp, true);
}

instalarProteccionWindowOpen();
instalarBloqueoEnlaces();
