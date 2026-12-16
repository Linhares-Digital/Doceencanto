export type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number | null;
  available: boolean;
  image: string;
};

export type CartLine = { productId: string; quantity: number; note: string };

export type Customer = {
  name: string;
  phone: string;
  date: string;
  fulfillment: string;
  address: string;
  notes: string;
};

export type NewProduct = {
  name: string;
  category: string;
  description: string;
  price: string;
  image: string;
};

export const fallbackImage =
  "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85";

export const initialProducts: Product[] = [
  {
    id: "bolo",
    name: "Bolos personalizados",
    category: "Bolos personalizados",
    description: "Criações feitas sob encomenda para celebrar do seu jeito.",
    price: 149.00,
    available: true,
    image: fallbackImage,
  },
  {
    id: "brigadeiro",
    name: "Brigadeiros",
    category: "Brigadeiros",
    description: "Pequenos momentos de felicidade, feitos à mão.",
    price: 3.50,
    available: true,
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "torta",
    name: "Tortas",
    category: "Tortas",
    description: "Receitas delicadas para compartilhar bons momentos.",
    price: 89.00,
    available: true,
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "doces",
    name: "Doces finos",
    category: "Doces finos",
    description: "Acabamento elegante para ocasiões especiais.",
    price: 4.50,
    available: true,
    image: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "kit",
    name: "Kits para festas",
    category: "Kits para festas",
    description: "Uma seleção especial para deixar sua comemoração completa.",
    price: 129.00,
    available: true,
    image: "https://images.unsplash.com/photo-1557308536-ee471ef2c390?auto=format&fit=crop&w=1000&q=85",
  },
];

export const categories = [
  "Todos",
  "Bolos personalizados",
  "Brigadeiros",
  "Tortas",
  "Doces finos",
  "Kits para festas",
];

export const emptyCustomer: Customer = {
  name: "",
  phone: "",
  date: "",
  fulfillment: "Retirada",
  address: "",
  notes: "",
};

export const emptyNewProduct: NewProduct = {
  name: "",
  category: "Bolos personalizados",
  description: "",
  price: "",
  image: "",
};

export const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Reads a Brazilian-style amount such as "12,50" as a number, falling back to zero. */
export const toNumber = (value: string) => {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isProduct(value: unknown): value is Product {
  if (!isRecord(value)) return false;
  return (
    typeof value["id"] === "string" &&
    typeof value["name"] === "string" &&
    typeof value["category"] === "string" &&
    typeof value["description"] === "string" &&
    (value["price"] === null || typeof value["price"] === "number") &&
    typeof value["available"] === "boolean" &&
    typeof value["image"] === "string"
  );
}

export function isCartLine(value: unknown): value is CartLine {
  if (!isRecord(value)) return false;
  return (
    typeof value["productId"] === "string" &&
    typeof value["quantity"] === "number" &&
    typeof value["note"] === "string"
  );
}
