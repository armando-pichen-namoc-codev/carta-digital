import { ShoppingBag, ChevronRight } from "lucide-react";

export default function CartBar({ totalItems, subtotal, onOpenCart }) {
  // Si el carrito está vacío (0 platos), esta barra no se muestra
  if (totalItems === 0) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-30 mx-auto max-w-4xl lg:hidden">
      <button
        type="button"
        onClick={onOpenCart}
        className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-red-500 bg-red-600 px-4 py-3.5 text-white shadow-2xl shadow-black/50 transition-colors duration-300 ease-out hover:bg-red-500 sm:px-6"
      >
        {/* Lado izquierdo: Icono con circulito de cantidad + texto */}
        <div className="flex items-center gap-3">
          <div className="relative rounded-xl bg-black/20 p-2">
            <ShoppingBag className="h-5 w-5 text-white" />
            <span
              key={totalItems}
              className="cart-pop absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[11px] font-extrabold tabular-nums text-black shadow"
            >
              {totalItems}
            </span>
          </div>

          <div className="text-left">
            <p className="text-[11px] font-medium text-white/80 sm:text-xs">
              {totalItems === 1 ? "1 plato en tu pedido" : `${totalItems} platos en tu pedido`}
            </p>
            <p className="text-base leading-tight font-extrabold tracking-tight tabular-nums text-amber-400 sm:text-lg">
              S/ {subtotal.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Lado derecho: Llamado a la acción */}
        <div className="flex items-center gap-1 rounded-xl bg-black/20 px-3.5 py-2 text-xs font-bold sm:text-sm">
          <span>Ver pedido</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      </button>
    </div>
  );
}
