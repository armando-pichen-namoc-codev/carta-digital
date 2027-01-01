import { ShoppingBag } from "lucide-react";

export default function CartBar({ totalItems, subtotal, onOpenCart }) {
  // Si el carrito está vacío (0 platos), esta barra no se muestra.
  if (totalItems === 0) return null;

  return (
    <div
      data-bar="entering"
      className="fixed inset-x-3 bottom-4 z-40 mx-auto max-w-3xl lg:hidden"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/85 px-3.5 py-2.5 shadow-2xl shadow-black/70 backdrop-blur-md sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-300"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white shadow-sm shadow-red-950/50">
              {totalItems}
            </span>
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-zinc-400">
              {totalItems} {totalItems === 1 ? "ítem" : "ítems"} en tu pedido
            </p>
            <p className="text-base font-extrabold tabular-nums leading-tight text-white">
              S/ {subtotal.toFixed(2)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className="shrink-0 cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-950/40 transition duration-200 ease-out hover:bg-red-500 active:scale-[0.97]"
        >
          Ver pedido
        </button>
      </div>
    </div>
  );
}
