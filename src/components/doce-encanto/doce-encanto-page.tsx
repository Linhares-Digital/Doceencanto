import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CakeSlice,
  ChefHat,
  Clock3,
  Heart,
  Menu,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";

import { AdminModal } from "./admin-modal";
import { CartDrawer } from "./cart-drawer";
import { CheckoutModal } from "./checkout-modal";
import {
  categories,
  emptyCustomer,
  emptyNewProduct,
  fallbackImage,
  initialProducts,
  isCartLine,
  isProduct,
  money,
  toNumber,
  type CartLine,
  type Customer,
  type NewProduct,
  type Product,
} from "./catalog";

const heroImage =
  "https://www.thepostoakhotel.com/img/bouchee/3.jpg";
const API_BASE_URL = "https://doce-encanto-api.yurilinharespz.workers.dev";

export function bakeryHead() {
  return {
    meta: [
      { title: "Doce Encanto Confeitaria | Cada momento merece um doce especial" },
      {
        name: "description",
        content:
          "Bolos personalizados, brigadeiros, tortas, doces finos e kits para festas. Encomende com carinho.",
      },
      { property: "og:title", content: "Doce Encanto Confeitaria" },
      {
        property: "og:description",
        content:
          "Bolos personalizados, brigadeiros, tortas, doces finos e kits para festas. Encomende com carinho.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: heroImage },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: heroImage },
    ],
  };
}

export function DoceEncantoPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [category, setCategory] = useState("Todos");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [whatsapp, setWhatsapp] = useState("62994897943");
  const [newProduct, setNewProduct] = useState<NewProduct>(emptyNewProduct);
  const [today, setToday] = useState("");
  const [deliveryFee, setDeliveryFee] = useState("0");
  const [storageReady, setStorageReady] = useState(false);

  // The clock and the browser storage are read after mount so the server and the
  // browser render the same markup.
  useEffect(() => {
    const now = new Date();
    setToday(new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
    try {
      const savedProducts = localStorage.getItem("doce-encanto-products");
      const savedCart = localStorage.getItem("doce-encanto-cart");
      const savedWhatsapp = localStorage.getItem("doce-encanto-whatsapp");
      const savedDeliveryFee = localStorage.getItem("doce-encanto-delivery-fee");
      if (savedProducts) {
        const parsed: unknown = JSON.parse(savedProducts);
        if (Array.isArray(parsed)) setProducts(parsed.filter(isProduct));
      }
      if (savedCart) {
        const parsed: unknown = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed.filter(isCartLine));
      }
      if (savedWhatsapp) setWhatsapp(savedWhatsapp);
      if (savedDeliveryFee) setDeliveryFee(savedDeliveryFee);
    } catch {
      setNotice("Não foi possível recuperar as configurações salvas neste navegador.");
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    localStorage.setItem("doce-encanto-products", JSON.stringify(products));
    localStorage.setItem("doce-encanto-cart", JSON.stringify(cart));
    localStorage.setItem("doce-encanto-whatsapp", whatsapp);
    localStorage.setItem("doce-encanto-delivery-fee", deliveryFee);
  }, [products, cart, whatsapp, deliveryFee, storageReady]);

  const visibleProducts = useMemo(
    () => products.filter((item) => category === "Todos" || item.category === category),
    [products, category],
  );
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const total = cart.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    return sum + (product?.price ?? 0) * line.quantity;
  }, 0);
  const hasUnpriced = cart.some(
    (line) => products.find((item) => item.id === line.productId)?.price === null,
  );

  function addToCart(product: Product) {
    if (!product.available) return;
    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id);
      return existing
        ? current.map((line) =>
            line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line,
          )
        : [...current, { productId: product.id, quantity: 1, note: "" }];
    });
    setNotice("Adicionado à sua sacola");
    setCartOpen(true);
    window.setTimeout(() => setNotice(""), 2200);
  }

  function updateQuantity(id: string, delta: number) {
    setCart((current) =>
      current
        .map((line) =>
          line.productId === id ? { ...line, quantity: line.quantity + delta } : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }

  function removeLine(id: string) {
    setCart((current) => current.filter((item) => item.productId !== id));
  }

  async function sendOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!whatsapp.trim()) {
      setNotice("Configure o WhatsApp no painel para enviar sua solicitação.");
      return;
    }

    const items = cart.map((line) => {
      const product = products.find((item) => item.id === line.productId);
      const note = line.note ? ` — ${line.note}` : "";
      return `• ${line.quantity}x ${product?.name ?? "Produto"}${note}`;
    });
    const message = [
      "Olá! Gostaria de solicitar esta encomenda:",
      ...items,
      "",
      `Nome: ${customer.name}`,
      `Telefone: ${customer.phone}`,
      `Data desejada: ${customer.date || "A combinar"}`,
      `Entrega/retirada: ${customer.fulfillment}`,
      `Endereço: ${customer.address || "Não informado"}`,
      `Taxa de entrega configurada: ${customer.fulfillment === "Entrega" ? money(toNumber(deliveryFee)) : "R$ 0,00"}`,
      `Observações: ${customer.notes || "—"}`,
      "",
      hasUnpriced ? "Gostaria de receber um orçamento." : `Subtotal ilustrativo: ${money(total)}`,
      !hasUnpriced && customer.fulfillment === "Entrega"
        ? `Total estimado com entrega: ${money(total + toNumber(deliveryFee))}`
        : "",
    ].join("\n");

    try {
      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: customer.name,
            phone: customer.phone,
            date: customer.date,
            fulfillment: customer.fulfillment,
            address: customer.address,
            notes: customer.notes,
          },
          items: cart.map((line) => ({ productId: line.productId, quantity: line.quantity })),
        }),
      });
      const result = await response.json().catch(() => ({})) as { whatsappUrl?: string; checkoutUrl?: string };
      if (response.ok && result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return;
      }
      if (response.ok && result.whatsappUrl) {
        setCart([]);
        setCheckoutOpen(false);
        setCartOpen(false);
        window.location.href = result.whatsappUrl;
        return;
      }
    } catch {
      // The WhatsApp fallback below keeps the customer able to send the request.
    }

    window.location.href = `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  }

  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newProduct.name.trim()) return;

    const price = newProduct.price.trim() ? Number(newProduct.price.replace(",", ".")) : null;
    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      setNotice("Informe um preço válido ou deixe em branco para orçamento.");
      return;
    }

    setProducts((current) => [
      ...current,
      {
        id: `item-${Date.now()}`,
        name: newProduct.name,
        category: newProduct.category,
        description: newProduct.description,
        price,
        available: true,
        image: newProduct.image || fallbackImage,
      },
    ]);
    setNewProduct(emptyNewProduct);
    setNotice("Produto adicionado nesta demonstração.");
  }

  function browseCatalog() {
    setCartOpen(false);
    document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className="bakery-site">
      <div className="bakery-topline">
        <span>FEITO COM CARINHO, SERVIDO COM ENCANTO</span>
        <span>ENCOMENDAS SOB CONSULTA</span>
      </div>

      <header className="bakery-header">
        <a className="bakery-brand" href="#inicio" aria-label="Doce Encanto - início">
          <span className="brand-mark">
            <CakeSlice size={23} />
          </span>
          <span>
            doce encanto<small>CONFEITARIA ARTESANAL</small>
          </span>
        </a>
        <button
          className="bakery-mobile-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Abrir menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
        <nav className={mobileMenu ? "bakery-nav is-open" : "bakery-nav"}>
          <a href="#inicio" onClick={() => setMobileMenu(false)}>Início</a>
          <a href="#cardapio" onClick={() => setMobileMenu(false)}>Cardápio</a>
          <a href="#historia" onClick={() => setMobileMenu(false)}>Nossa essência</a>
          <a href="#contato" onClick={() => setMobileMenu(false)}>Contato</a>
        </nav>
        <button className="bakery-cart-button" onClick={() => setCartOpen(true)}>
          <ShoppingBag size={17} /> Sacola <span>{cartCount}</span>
        </button>
      </header>

      <section className="bakery-hero bakery-hero-premium bakery-hero-signature" id="inicio">
        <div className="signature-copy">
          <span className="signature-overline"><i /> 🍫 UMA EXPERIÊNCIA FEITA PARA SER SABOREADA ✨</span>
          <h1>
            Pequenos prazeres.<br />
            <em>Grandes momentos.</em>
          </h1>
          <p>
            Da primeira colherada ao último detalhe, criamos doces artesanais para deixar cada
            celebração ainda mais especial.
          </p>
          <div className="signature-actions">
            <a className="bakery-button primary" href="#cardapio">Conheça nossas delícias <ArrowRight size={17} /></a>
            <a className="signature-secondary" href="#contato">Faça sua encomenda <span>↗</span></a>
          </div>
          <div className="signature-foot"><span>🍰 DOCE ENCANTO</span><b /> CONFEITARIA ARTESANAL ☕</div>
        </div>
        <div className="signature-visual">
          <div className="signature-photo">
            <img src={heroImage} alt="Seleção de doces finos e sobremesas artesanais da confeitaria" />
          </div>
          <div className="signature-photo-shape" />
          <div className="signature-stamp"><span>FEITO</span><strong>com<br/>carinho</strong><i>✳</i></div>
          <div className="signature-chocolate" aria-hidden="true"><span/><span/><span/></div>
          <div className="signature-photo-note"><small>O prazer mora</small><strong>nos detalhes.</strong></div>
        </div>
        <div className="signature-bottom">
          <span>🍫 BOLOS & SOBREMESAS</span><span>🍓 DOCES FEITOS À MÃO</span><span>🎂 ENCOMENDAS ESPECIAIS</span>
        </div>
      </section>

      <section className="bakery-promise">
        <div>
          <ChefHat />
          <span>🍰 Produção artesanal</span>
        </div>
        <i />
        <div>
          <Heart />
          <span>🤎 Feito com carinho</span>
        </div>
        <i />
        <div>
          <Clock3 />
          <span>🎁 Encomendas planejadas</span>
        </div>
        <i />
        <div>
          <Sparkles />
          <span>✨ Detalhes que encantam</span>
        </div>
      </section>

      <section className="bakery-menu-section" id="cardapio">
        <div className="section-heading">
          <div>
            <span className="eyebrow">UM MUNDO DE SABORES</span>
            <h2>
              Escolha seu próximo <em>momento doce.</em>
            </h2>
          </div>
          <p>
            Cada criação é preparada com atenção aos detalhes. Explore nossas categorias e conte
            como podemos adoçar sua ocasião.
          </p>
        </div>

        <div className="bakery-categories" role="group" aria-label="Filtrar categorias">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="bakery-products">
          {visibleProducts.map((product, index) => (
            <article className="bakery-product-card" key={product.id}>
              <div className="product-image">
                <img src={product.image} alt={product.name} loading="lazy" />
                <span className="product-index">0{index + 1}</span>
                <button
                  className="product-add"
                  onClick={() => addToCart(product)}
                  disabled={!product.available}
                  aria-label={`Adicionar ${product.name} à sacola`}
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="product-info">
                <div>
                  <span>{product.category}</span>
                  <h3>{product.name}</h3>
                </div>
                <p>{product.description}</p>
                <div className="product-foot">
                  <strong>{product.price === null ? "Sob consulta" : money(product.price)}</strong>
                  <button onClick={() => addToCart(product)} disabled={!product.available}>
                    {product.available ? "Adicionar à sacola" : "Indisponível"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="catalog-note">
          Produtos, fotos e preços são ilustrativos para demonstração. Confirme valores, tamanhos, personalizações e disponibilidade diretamente com a confeitaria pelo WhatsApp.
        </p>
      </section>

      <section className="bakery-story" id="historia">
        <div className="story-image">
          <img
            src="https://images.unsplash.com/photo-1559622214-f8a9850965bb?auto=format&fit=crop&w=1100&q=85"
            alt="Detalhe de confeitaria artesanal"
            loading="lazy"
          />
          <span>DOCE, DELICADO, SEU.</span>
        </div>
        <div className="story-copy">
          <span className="eyebrow">MAIS QUE CONFEITARIA</span>
          <h2>
            Um toque de afeto em <em>cada detalhe.</em>
          </h2>
          <p>
            Acreditamos que os melhores momentos merecem ser celebrados. Por isso, cada encomenda é
            pensada com cuidado, beleza e aquele sabor que faz a gente querer mais um pedacinho.
          </p>
          <a href="#contato" className="bakery-link">
            Vamos criar algo especial? <ArrowRight size={16} />
          </a>
          <div className="story-flower">✿</div>
        </div>
      </section>

      <section className="bakery-cta" id="contato">
        <div>
          <span className="eyebrow">SUA CELEBRAÇÃO COMEÇA AQUI</span>
          <h2>Tem uma ocasião especial chegando?</h2>
          <p>
            Conte sua ideia, escolha seus sabores e vamos preparar uma encomenda com a sua cara.
          </p>
          <a className="bakery-button light" href="#cardapio">
            Montar minha encomenda <ArrowRight size={17} />
          </a>
        </div>
        <div className="cta-decoration">✳</div>
      </section>

      <footer className="bakery-footer">
        <a className="bakery-brand" href="#inicio">
          <span className="brand-mark">
            <CakeSlice size={23} />
          </span>
          <span>
            doce encanto<small>CONFEITARIA ARTESANAL</small>
          </span>
        </a>
        <span>Feito com carinho, para adoçar a vida.</span>
        <div>
          <a href="#cardapio">Cardápio</a>
          <a href="#contato">Encomendas</a>
          <button onClick={() => setAdminOpen(true)}>Área da confeitaria</button>
        </div>
      </footer>

      <button
        className="bakery-whatsapp"
        onClick={() => setCheckoutOpen(true)}
        aria-label="Solicitar atendimento"
      >
        <span>✳</span> Encomendar
      </button>

      {notice && (
        <div className="bakery-toast" role="status">
          {notice}
        </div>
      )}

      {cartOpen && (
        <CartDrawer
          cart={cart}
          products={products}
          total={total}
          hasUnpriced={hasUnpriced}
          onClose={() => setCartOpen(false)}
          onQuantity={updateQuantity}
          onRemove={removeLine}
          onContinue={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
          }}
          onBrowse={browseCatalog}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          customer={customer}
          onCustomerChange={setCustomer}
          today={today}
          onSubmit={sendOrder}
          onClose={() => setCheckoutOpen(false)}
        />
      )}

      {adminOpen && (
        <AdminModal
          newProduct={newProduct}
          onNewProductChange={setNewProduct}
          whatsapp={whatsapp}
          onWhatsappChange={setWhatsapp}
          deliveryFee={deliveryFee}
          onDeliveryFeeChange={setDeliveryFee}
          onSubmit={saveProduct}
          onClose={() => setAdminOpen(false)}
        />
      )}
    </main>
  );
}
