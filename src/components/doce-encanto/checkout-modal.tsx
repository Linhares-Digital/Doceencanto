import { ArrowRight, MapPin, X } from "lucide-react";
import type { FormEvent } from "react";

import { CatalogOverlay } from "./catalog-overlay";
import type { Customer } from "./catalog";

type CheckoutModalProps = {
  customer: Customer;
  onCustomerChange: (next: Customer) => void;
  today: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export function CheckoutModal({
  customer,
  onCustomerChange,
  today,
  onSubmit,
  onClose,
}: CheckoutModalProps) {
  return (
    <CatalogOverlay onClose={onClose}>
      <section className="bakery-modal">
        <div className="drawer-head">
          <div>
            <span className="eyebrow">VAMOS CONVERSAR</span>
            <h2>Solicitar encomenda</h2>
          </div>
          <button onClick={onClose} aria-label="Fechar">
            <X />
          </button>
        </div>
        <p className="modal-intro">
          Preencha seus dados para enviar sua solicitação à confeitaria. A data e a
          disponibilidade serão confirmadas no atendimento.
        </p>
        <form className="bakery-form" onSubmit={onSubmit}>
          <label>
            Seu nome
            <input
              required
              value={customer.name}
              onChange={(e) => onCustomerChange({ ...customer, name: e.target.value })}
              placeholder="Como podemos te chamar?"
            />
          </label>
          <label>
            WhatsApp para contato
            <input
              required
              value={customer.phone}
              onChange={(e) => onCustomerChange({ ...customer, phone: e.target.value })}
              placeholder="(00) 00000-0000"
            />
          </label>
          <label>
            Data desejada
            <input
              type="date"
              value={customer.date}
              {...(today ? { min: today } : {})}
              onChange={(e) => onCustomerChange({ ...customer, date: e.target.value })}
            />
          </label>
          <label>
            Como prefere receber?
            <select
              value={customer.fulfillment}
              onChange={(e) => onCustomerChange({ ...customer, fulfillment: e.target.value })}
            >
              <option>Retirada</option>
              <option>Entrega</option>
            </select>
          </label>
          {customer.fulfillment === "Entrega" && (
            <label className="wide">
              Endereço de entrega
              <input
                required
                value={customer.address}
                onChange={(e) => onCustomerChange({ ...customer, address: e.target.value })}
                placeholder="Rua, número, bairro e cidade"
              />
            </label>
          )}
          <label className="wide">
            Detalhes, sabores e personalizações
            <textarea
              rows={3}
              value={customer.notes}
              onChange={(e) => onCustomerChange({ ...customer, notes: e.target.value })}
              placeholder="Conte um pouco mais sobre sua encomenda..."
            />
          </label>
          <button className="bakery-button primary full wide" type="submit">
            Enviar solicitação pelo WhatsApp <ArrowRight size={17} />
          </button>
        </form>
        <p className="secure-note">
          <MapPin size={14} /> O pedido só será confirmado após retorno da confeitaria.
        </p>
      </section>
    </CatalogOverlay>
  );
}
