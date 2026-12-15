import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight, CakeSlice, ChefHat, Clock3, Heart, MapPin, Menu, Minus,
  Plus, ShoppingBag, Sparkles, Trash2, X,
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number | null;
  available: boolean;
  image: string;
};
type CartLine = { productId: string; quantity: number; note: string };

const initialProducts: Product[] = [
  { id: "bolo", name: "Bolos personalizados", category: "Bolos personalizados", description: "Criações feitas sob encomenda para celebrar do seu jeito.", price: null, available: true, image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85" },
  { id: "brigadeiro", name: "Brigadeiros", category: "Brigadeiros", description: "Pequenos momentos de felicidade, feitos à mão.", price: null, available: true, image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1000&q=85" },
  { id: "torta", name: "Tortas", category: "Tortas", description: "Receitas delicadas para compartilhar bons momentos.", price: null, available: true, image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1000&q=85" },
  { id: "doces", name: "Doces finos", category: "Doces finos", description: "Acabamento elegante para ocasiões especiais.", price: null, available: true, image: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=1000&q=85" },
  { id: "kit", name: "Kits para festas", category: "Kits para festas", description: "Uma seleção especial para deixar sua comemoração completa.", price: null, available: true, image: "https://images.unsplash.com/photo-1557308536-ee471ef2c390?auto=format&fit=crop&w=1000&q=85" },
];

const categories = ["Todos", "Bolos personalizados", "Brigadeiros", "Tortas", "Doces finos", "Kits para festas"];
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function DoceEncanto() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [category, setCategory] = useState("Todos");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [customer, setCustomer] = useState({ name: "", phone: "", date: "", fulfillment: "Retirada", address: "", notes: "" });
  const [whatsapp, setWhatsapp] = useState("");
  const [newProduct, setNewProduct] = useState({ name: "", category: "Bolos personalizados", description: "", price: "", image: "" });

  const visibleProducts = useMemo(() => products.filter((item) => category === "Todos" || item.category === category), [products, category]);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const total = cart.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    return sum + (product?.price ?? 0) * line.quantity;
  }, 0);
  const hasUnpriced = cart.some((line) => products.find((item) => item.id === line.productId)?.price === null);

  function addToCart(product: Product) {
    if (!product.available) return;
    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id);
      return existing
        ? current.map((line) => line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { productId: product.id, quantity: 1, note: "" }];
    });
    setNotice("Adicionado à sua sacola");
    setCartOpen(true);
    window.setTimeout(() => setNotice(""), 2200);
  }

  function updateQuantity(id: string, delta: number) {
    setCart((current) => current.map((line) => line.productId === id ? { ...line, quantity: line.quantity + delta } : line).filter((line) => line.quantity > 0));
  }

  function sendOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines = cart.map((line) => {
      const product = products.find((item) => item.id === line.productId);
      return `• ${line.quantity}x ${product?.name ?? "Produto"}${line.note ? ` — ${line.note}` : ""}`;
    }).join("%0A");
    const message = encodeURIComponent(
      `Olá! Gostaria de solicitar esta encomenda:%0A${decodeURIComponent(lines)}%0A%0ANome: ${customer.name}%0ATelefone: ${customer.phone}%0AData desejada: ${customer.date || "A combinar"}%0AEntrega/retirada: ${customer.fulfillment}%0AEndereço: ${customer.address || "Não informado"}%0AObservações: ${customer.notes || "—"}%0A%0A${hasUnpriced ? "Gostaria de receber um orçamento." : `Total estimado: ${money(total)}`}`
    );
    if (!whatsapp.trim()) {
      setNotice("Configure o WhatsApp no painel para enviar sua solicitação.");
      return;
    }
    window.open(`https://wa.me/${whatsapp.replace(/\\D/g, "")}?text=${message}`, "_blank", "noopener,noreferrer");
  }

  function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newProduct.name.trim()) return;
    const price = newProduct.price.trim() ? Number(newProduct.price.replace(",", ".")) : null;
    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      setNotice("Informe um preço válido ou deixe em branco para orçamento.");
      return;
    }
    setProducts((current) => [...current, {
      id: `item-${Date.now()}`, name: newProduct.name, category: newProduct.category,
      description: newProduct.description, price, available: true,
      image: newProduct.image || "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85",
    }]);
    setNewProduct({ name: "", category: "Bolos personalizados", description: "", price: "", image: "" });
    setNotice("Produto adicionado nesta demonstração.");
  }

  return (
    <main className="bakery-site">
      <div className="bakery-topline"><span>FEITO COM CARINHO, SERVIDO COM ENCANTO</span><span>ENCOMENDAS SOB CONSULTA</span></div>
      <header className="bakery-header">
        <a className="bakery-brand" href="#inicio" aria-label="Doce Encanto - início"><span className="brand-mark"><CakeSlice size={23} /></span><span>doce encanto<small>CONFEITARIA ARTESANAL</small></span></a>
        <button className="bakery-mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menu">{mobileMenu ? <X /> : <Menu />}</button>
        <nav className={mobileMenu ? "bakery-nav is-open" : "bakery-nav"}>
          <a href="#inicio" onClick={() => setMobileMenu(false)}>Início</a><a href="#cardapio" onClick={() => setMobileMenu(false)}>Cardápio</a><a href="#historia" onClick={() => setMobileMenu(false)}>Nossa essência</a><a href="#contato" onClick={() => setMobileMenu(false)}>Contato</a>
        </nav>
        <button className="bakery-cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={17} /> Sacola <span>{cartCount}</span></button>
      </header>

      <section className="bakery-hero" id="inicio">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={14} /> PEQUENOS DETALHES, GRANDES MEMÓRIAS</span>
          <h1>Cada momento merece <em>um doce especial.</em></h1>
          <p>Sabores, carinho e beleza em cada criação. Doces preparados para transformar seus momentos em lembranças inesquecíveis.</p>
          <div className="hero-actions"><a className="bakery-button primary" href="#cardapio">Explorar cardápio <ArrowRight size={17} /></a><a className="bakery-button text-button" href="#contato">Fazer minha encomenda</a></div>
          <div className="hero-signature"><span className="signature-line" /> Feito à mão, com afeto em cada camada.</div>
        </div>
        <div className="hero-art">
          <div className="hero-photo-frame"><img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1400&q=90" alt="Bolo decorado com flores delicadas" /></div>
          <div className="hero-sticker"><span>feito com</span><strong>amor</strong><Heart size={18} fill="currentColor" /></div>
          <span className="hero-sparkle sparkle-one">✳</span><span className="hero-sparkle sparkle-two">✧</span>
        </div>
        <div className="hero-bottom-note"><span>01 / 03</span><span>DOCE ENCANTO · CONFEITARIA</span><span>↓ ROLE PARA DESCOBRIR</span></div>
      </section>

      <section className="bakery-promise"><div><ChefHat /><span>Produção artesanal</span></div><i /><div><Heart /><span>Feito com carinho</span></div><i /><div><Clock3 /><span>Encomendas planejadas</span></div><i /><div><Sparkles /><span>Detalhes que encantam</span></div></section>

      <section className="bakery-menu-section" id="cardapio">
        <div className="section-heading"><div><span className="eyebrow">UM MUNDO DE SABORES</span><h2>Escolha seu próximo <em>momento doce.</em></h2></div><p>Cada criação é preparada com atenção aos detalhes. Explore nossas categorias e conte como podemos adoçar sua ocasião.</p></div>
        <div className="bakery-categories" role="group" aria-label="Filtrar categorias">{categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <div className="bakery-products">{visibleProducts.map((product, index) => <article className="bakery-product-card" key={product.id}>
          <div className="product-image"><img src={product.image} alt={product.name} loading="lazy" /><span className="product-index">0{index + 1}</span><button className="product-add" onClick={() => addToCart(product)} disabled={!product.available} aria-label={`Adicionar ${product.name} à sacola`}><Plus size={20} /></button></div>
          <div className="product-info"><div><span>{product.category}</span><h3>{product.name}</h3></div><p>{product.description}</p><div className="product-foot"><strong>{product.price === null ? "Sob consulta" : money(product.price)}</strong><button onClick={() => addToCart(product)} disabled={!product.available}>{product.available ? "Adicionar à sacola" : "Indisponível"}</button></div></div>
        </article>)}</div>
        <p className="catalog-note">Os itens e valores exibidos podem ser personalizados pela confeitaria. Produtos sem preço definido são enviados para orçamento.</p>
      </section>

      <section className="bakery-story" id="historia"><div className="story-image"><img src="https://images.unsplash.com/photo-1559622214-f8a9850965bb?auto=format&fit=crop&w=1100&q=85" alt="Detalhe de confeitaria artesanal" loading="lazy" /><span>DOCE, DELICADO, SEU.</span></div><div className="story-copy"><span className="eyebrow">MAIS QUE CONFEITARIA</span><h2>Um toque de afeto em <em>cada detalhe.</em></h2><p>Acreditamos que os melhores momentos merecem ser celebrados. Por isso, cada encomenda é pensada com cuidado, beleza e aquele sabor que faz a gente querer mais um pedacinho.</p><a href="#contato" className="bakery-link">Vamos criar algo especial? <ArrowRight size={16} /></a><div className="story-flower">✿</div></div></section>

      <section className="bakery-cta" id="contato"><div><span className="eyebrow">SUA CELEBRAÇÃO COMEÇA AQUI</span><h2>Tem uma ocasião especial chegando?</h2><p>Conte sua ideia, escolha seus sabores e vamos preparar uma encomenda com a sua cara.</p><a className="bakery-button light" href="#cardapio">Montar minha encomenda <ArrowRight size={17} /></a></div><div className="cta-decoration">✳</div></section>
      <footer className="bakery-footer"><a className="bakery-brand" href="#inicio"><span className="brand-mark"><CakeSlice size={23} /></span><span>doce encanto<small>CONFEITARIA ARTESANAL</small></span></a><span>Feito com carinho, para adoçar a vida.</span><div><a href="#cardapio">Cardápio</a><a href="#contato">Encomendas</a><button onClick={() => setAdminOpen(true)}>Área da confeitaria</button></div></footer>

      <button className="bakery-whatsapp" onClick={() => setCheckoutOpen(true)} aria-label="Solicitar atendimento"><span>✳</span> Encomendar</button>
      {notice && <div className="bakery-toast" role="status">{notice}</div>}

      {cartOpen && <div className="bakery-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}><aside className="bakery-drawer"><div className="drawer-head"><div><span className="eyebrow">SEU PEDIDO</span><h2>Sua sacola</h2></div><button onClick={() => setCartOpen(false)} aria-label="Fechar sacola"><X /></button></div>
        {cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={38} /><h3>Sua sacola está esperando</h3><p>Escolha suas delícias favoritas para começar.</p><button className="bakery-button primary" onClick={() => { setCartOpen(false); document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" }); }}>Ver cardápio</button></div> : <><div className="cart-lines">{cart.map((line) => { const product = products.find((item) => item.id === line.productId); if (!product) return null; return <div className="cart-line" key={line.productId}><img src={product.image} alt="" /><div className="cart-line-info"><strong>{product.name}</strong><span>{product.price === null ? "Orçamento sob consulta" : money(product.price)}</span><div className="quantity-control"><button onClick={() => updateQuantity(line.productId, -1)} aria-label="Diminuir"><Minus size={13} /></button><span>{line.quantity}</span><button onClick={() => updateQuantity(line.productId, 1)} aria-label="Aumentar"><Plus size={13} /></button></div></div><button className="remove-line" onClick={() => setCart((current) => current.filter((item) => item.productId !== line.productId))} aria-label="Remover item"><Trash2 size={16} /></button></div>; })}</div><div className="drawer-bottom"><div className="cart-total"><span>{hasUnpriced ? "Total parcial" : "Subtotal"}</span><strong>{money(total)}</strong></div>{hasUnpriced && <p>Alguns itens precisam de orçamento. O valor final será confirmado pela confeitaria.</p>}<button className="bakery-button primary full" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>Continuar encomenda <ArrowRight size={17} /></button></div></>}
      </aside></div>}

      {checkoutOpen && <div className="bakery-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false); }}><section className="bakery-modal"><div className="drawer-head"><div><span className="eyebrow">VAMOS CONVERSAR</span><h2>Solicitar encomenda</h2></div><button onClick={() => setCheckoutOpen(false)} aria-label="Fechar"><X /></button></div><p className="modal-intro">Preencha seus dados para enviar sua solicitação à confeitaria. A data e a disponibilidade serão confirmadas no atendimento.</p><form className="bakery-form" onSubmit={sendOrder}><label>Seu nome<input required value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder="Como podemos te chamar?" /></label><label>WhatsApp para contato<input required value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} placeholder="(00) 00000-0000" /></label><label>Data desejada<input type="date" value={customer.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setCustomer({ ...customer, date: e.target.value })} /></label><label>Como prefere receber?<select value={customer.fulfillment} onChange={(e) => setCustomer({ ...customer, fulfillment: e.target.value })}><option>Retirada</option><option>Entrega</option></select></label>{customer.fulfillment === "Entrega" && <label className="wide">Endereço de entrega<input required value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} placeholder="Rua, número, bairro e cidade" /></label>}<label className="wide">Detalhes, sabores e personalizações<textarea rows={3} value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} placeholder="Conte um pouco mais sobre sua encomenda..." /></label><button className="bakery-button primary full wide" type="submit">Enviar solicitação pelo WhatsApp <ArrowRight size={17} /></button></form><p className="secure-note"><MapPin size={14} /> O pedido só será confirmado após retorno da confeitaria.</p></section></div>}

      {adminOpen && <div className="bakery-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setAdminOpen(false); }}><section className="bakery-modal admin-modal"><div className="drawer-head"><div><span className="eyebrow">CONFIGURAÇÃO LOCAL DE DEMONSTRAÇÃO</span><h2>Área da confeitaria</h2></div><button onClick={() => setAdminOpen(false)} aria-label="Fechar"><X /></button></div><p className="modal-intro">Cadastre produtos e valores para visualizar o catálogo. Esta área ainda não possui autenticação nem banco de dados; não use para administrar pedidos reais.</p><form className="bakery-form" onSubmit={saveProduct}><label>Nome do produto<input required value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} /></label><label>Categoria<select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label>Preço em R$ (opcional)<input inputMode="decimal" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} placeholder="Em branco = orçamento" /></label><label>URL da foto<input value={newProduct.image} onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })} placeholder="https://..." /></label><label className="wide">Descrição<textarea rows={2} value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} /></label><button className="bakery-button primary full wide" type="submit">Adicionar produto <Plus size={17} /></button></form><div className="admin-settings"><label>WhatsApp da confeitaria (DDI + DDD + número)<input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="55 00 00000-0000" /></label><p>As alterações desta demonstração ficam apenas na memória desta página.</p></div></section></div>}
    </main>
  );
}

export const Route = createFileRoute("/doce-encanto")({\n  head: () => ({ meta: [{ title: "Doce Encanto Confeitaria | Cada momento merece um doce especial" }, { name: "description", content: "Bolos personalizados, brigadeiros, tortas, doces finos e kits para festas. Encomende com carinho." }] }),\n  component: DoceEncanto,\n});
