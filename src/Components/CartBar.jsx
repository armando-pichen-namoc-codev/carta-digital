import { ShoppingBag } from "lucide-react";

export default function CartBar({ totalItems, subtotal, onOpenCart }) {
  // Si el carrito está vacío (0 platos), esta barra no se muestra
  if (totalItems === 0) return null;

  return (
    <div
      data-bar="entering"
      className="fixed inset-x-4 bottom-4 z-30 mx-auto max-w-4xl lg:hidden"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <button
        type="button"
        onClick={onOpenCart}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-red-500 bg-red-600 px-4 py-3.5 text-sm font-extrabold text-white shadow-2xl shadow-red-950/40 backdrop-blur-md transition-colors duration-300 ease-out hover:bg-red-500 active:bg-red-700 sm:text-base"
      >
        <ShoppingBag aria-hidden="true" className="h-5 w-5 shrink-0 text-white" />
        <span className="tabular-nums">
          Ver pedido ({totalItems}) • S/ {subtotal.toFixed(2)}
        </span>
      </button>
    </div>
  );
}
