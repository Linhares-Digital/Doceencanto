import { Plus, X } from "lucide-react";
import type { FormEvent } from "react";

import { CatalogOverlay } from "./catalog-overlay";
import { categories, type NewProduct } from "./catalog";

type AdminModalProps = {
  newProduct: NewProduct;
  onNewProductChange: (next: NewProduct) => void;
  whatsapp: string;
  onWhatsappChange: (value: string) => void;
  deliveryFee: string;
  onDeliveryFeeChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export function AdminModal({
  newProduct,
  onNewProductChange,
  whatsapp,
  onWhatsappChange,
  deliveryFee,
  onDeliveryFeeChange,
  onSubmit,
  onClose,
}: AdminModalProps) {
  return (
    <CatalogOverlay onClose={onClose}>
      <section className="bakery-modal admin-modal">
        <div className="drawer-head">
          <div>
            <span className="eyebrow">CONFIGURAÇÃO LOCAL DE DEMONSTRAÇÃO</span>
            <h2>Área da confeitaria</h2>
          </div>
          <button onClick={onClose} aria-label="Fechar">
            <X />
          </button>
        </div>
        <p className="modal-intro">
          Cadastre produtos e valores para visualizar o catálogo. Esta área ainda não possui
          autenticação nem banco de dados; não use para administrar pedidos reais.
        </p>
        <form className="bakery-form" onSubmit={onSubmit}>
          <label>
            Nome do produto
            <input
              required
              value={newProduct.name}
              onChange={(e) => onNewProductChange({ ...newProduct, name: e.target.value })}
            />
          </label>
          <label>
            Categoria
            <select
              value={newProduct.category}
              onChange={(e) => onNewProductChange({ ...newProduct, category: e.target.value })}
            >
              {categories.slice(1).map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Preço em R$ (opcional)
            <input
              inputMode="decimal"
              value={newProduct.price}
              onChange={(e) => onNewProductChange({ ...newProduct, price: e.target.value })}
              placeholder="Em branco = orçamento"
            />
          </label>
          <label>
            URL da foto
            <input
              value={newProduct.image}
              onChange={(e) => onNewProductChange({ ...newProduct, image: e.target.value })}
              placeholder="https://..."
            />
          </label>
          <label className="wide">
            Descrição
            <textarea
              rows={2}
              value={newProduct.description}
              onChange={(e) => onNewProductChange({ ...newProduct, description: e.target.value })}
            />
          </label>
          <button className="bakery-button primary full wide" type="submit">
            Adicionar produto <Plus size={17} />
          </button>
        </form>
        <div className="admin-settings">
          <label>
            WhatsApp da confeitaria (DDI + DDD + número)
            <input
              value={whatsapp}
              onChange={(e) => onWhatsappChange(e.target.value)}
              placeholder="55 00 00000-0000"
            />
          </label>
          <label>
            Taxa de entrega (R$)
            <input
              inputMode="decimal"
              value={deliveryFee}
              onChange={(e) => onDeliveryFeeChange(e.target.value)}
              placeholder="0,00"
            />
          </label>
          <p>Produtos, WhatsApp, taxa de entrega e sacola ficam salvos neste navegador. Esta área ainda não possui login seguro nem banco de dados compartilhado.</p>
        </div>
      </section>
    </CatalogOverlay>
  );
}
