import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";

import { CatalogOverlay } from "./catalog-overlay";
import { money, type CartLine, type Product } from "./catalog";

type CartDrawerProps = {
  cart: CartLine[];
  products: Product[];
  total: number;
  hasUnpriced: boolean;
  onClose: () => void;
  onQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onContinue: () => void;
  onBrowse: () => void;
};

export function CartDrawer({
  cart,
  products,
  total,
  hasUnpriced,
  onClose,
  onQuantity,
  onRemove,
  onContinue,
  onBrowse,
}: CartDrawerProps) {
  return (
    <CatalogOverlay onClose={onClose}>
      <aside className="bakery-drawer">
        <div className="drawer-head">
          <div>
            <span className="eyebrow">SEU PEDIDO</span>
            <h2>Sua sacola</h2>
          </div>
          <button onClick={onClose} aria-label="Fechar sacola">
            <X />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={38} />
            <h3>Sua sacola está esperando</h3>
            <p>Escolha suas delícias favoritas para começar.</p>
            <button className="bakery-button primary" onClick={onBrowse}>
              Ver cardápio
            </button>
          </div>
        ) : (
          <>
            <div className="cart-lines">
              {cart.map((line) => {
                const product = products.find((item) => item.id === line.productId);
                if (!product) return null;
                return (
                  <div className="cart-line" key={line.productId}>
                    <img src={product.image} alt="" />
                    <div className="cart-line-info">
                      <strong>{product.name}</strong>
                      <span>
                        {product.price === null ? "Orçamento sob consulta" : money(product.price)}
                      </span>
                      <div className="quantity-control">
                        <button
                          onClick={() => onQuantity(line.productId, -1)}
                          aria-label="Diminuir"
                        >
                          <Minus size={13} />
                        </button>
                        <span>{line.quantity}</span>
                        <button
                          onClick={() => onQuantity(line.productId, 1)}
                          aria-label="Aumentar"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                    <button
                      className="remove-line"
                      onClick={() => onRemove(line.productId)}
                      aria-label="Remover item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="drawer-bottom">
              <div className="cart-total">
                <span>{hasUnpriced ? "Total parcial" : "Subtotal"}</span>
                <strong>{money(total)}</strong>
              </div>
              {hasUnpriced && (
                <p>
                  Alguns itens precisam de orçamento. O valor final será confirmado pela
                  confeitaria.
                </p>
              )}
              <button className="bakery-button primary full" onClick={onContinue}>
                Continuar encomenda <ArrowRight size={17} />
              </button>
            </div>
          </>
        )}
      </aside>
    </CatalogOverlay>
  );
}
