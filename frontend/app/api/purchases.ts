import { api } from "./client";
import type { Purchase } from "../types";

export type CreatePurchasePayload = {
  sale_id: number;
  supplier?: string;
  items: Array<{ product_id: number; quantity: number; unit_cost: string | number }>;
};

export async function listPurchases(): Promise<Purchase[]> {
  const { data } = await api.get("/purchases/");
  return data;
}

export async function createPurchase(payload: CreatePurchasePayload) {
  const { data } = await api.post("/purchases/", payload);
  return data;
}