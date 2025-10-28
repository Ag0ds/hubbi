import { api } from "./client";
import { Sale } from "../types";
export type CreateSalePayload = {
    customer?: string;
    items: Array<{ product_id: number; quantity: number; unit_price?: string | number }>;
};

export async function listSales(): Promise<Sale[]> {
    const { data } = await api.get("/sales/");
    return data;
}

export async function createSale(payload: CreateSalePayload) {
    const { data } = await api.post("/sales/", payload);
    return data;
}

export type ProductOption = { id: number; label: string; price: string };

export async function listProducts(): Promise<ProductOption[]> {
    const { data } = await api.get("/products/");
    return data.map((p: any) => ({ id: p.id, label: `${p.sku} — ${p.name}`, price: p.price }));
}