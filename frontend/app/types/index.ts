export type Product = {
    id: number;
    sku: string;
    name: string;
    price: string;
};

export type SaleItem = {
    id: number;
    product: Product;
    quantity: number;
    unit_price: string;
    subtotal: string;
};

export type Sale = {
    id: number;
    customer: string;
    status: "PENDING" | "PARTIAL" | "FULFILLED";
    created_at: string;
    total: string;
    attendance: {
    sold_total: number;
    purchased_total: number;
    remaining_total: number;
    };
    items: SaleItem[];
};

export type PurchaseItem = {
  id: number;
  product: { id: number; sku: string; name: string };
  quantity: number;
  unit_cost: string;
};

export type Purchase = {
  id: number;
  sale: number;
  supplier: string;
  created_at: string;
  items: PurchaseItem[];
};