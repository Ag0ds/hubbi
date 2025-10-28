from __future__ import annotations
from typing import List, Dict, Any
from decimal import Decimal
from django.db import transaction
from rest_framework import serializers

from core.models import Product
from sales.models import Sale, SaleItem
from .models import Purchase, PurchaseItem


class PurchaseItemReadSerializer(serializers.ModelSerializer):
    product = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseItem
        fields = ("id", "product", "quantity", "unit_cost")

    def get_product(self, obj):
        p = obj.product
        return {"id": p.id, "sku": p.sku, "name": p.name}


class PurchaseReadSerializer(serializers.ModelSerializer):
    sale = serializers.IntegerField(source="sale_id", read_only=True)
    items = PurchaseItemReadSerializer(many=True, read_only=True)

    class Meta:
        model = Purchase
        fields = ("id", "sale", "supplier", "created_at", "items")


class PurchaseItemWriteSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)
    unit_cost = serializers.DecimalField(max_digits=12, decimal_places=2)

    def validate(self, attrs):
        pid = attrs["product_id"]
        if not Product.objects.filter(id=pid).exists():
            raise serializers.ValidationError({"product_id": "Produto inexistente."})
        if attrs["unit_cost"] < Decimal("0"):
            raise serializers.ValidationError({"unit_cost": "Custo não pode ser negativo."})
        return attrs


class PurchaseWriteSerializer(serializers.ModelSerializer):
    sale_id = serializers.IntegerField(write_only=True)
    items = PurchaseItemWriteSerializer(many=True, write_only=True)

    class Meta:
        model = Purchase
        fields = ("id", "sale_id", "supplier", "items", "created_at")
        read_only_fields = ("id", "created_at")

    def validate(self, data):
        sale_id = data["sale_id"]
        try:
            sale = Sale.objects.prefetch_related("items").get(id=sale_id)
        except Sale.DoesNotExist:
            raise serializers.ValidationError({"sale_id": "Venda não encontrada."})

        items = data.get("items", [])
        if not items:
            raise serializers.ValidationError({"items": "Inclua ao menos um item."})

        sold_by_product: Dict[int, int] = {}
        for si in sale.items.all():
            sold_by_product[si.product_id] = sold_by_product.get(si.product_id, 0) + int(si.quantity)

        if not sold_by_product:
            raise serializers.ValidationError("A venda não possui itens.")

        purchased_by_product: Dict[int, int] = {}
        for p in sale.purchases.all():
            for pi in p.items.all():
                purchased_by_product[pi.product_id] = purchased_by_product.get(pi.product_id, 0) + int(pi.quantity)

        errs = {}
        want_by_product: Dict[int, int] = {}
        for it in items:
            pid = it["product_id"]
            qty = int(it["quantity"])
            want_by_product[pid] = want_by_product.get(pid, 0) + qty

        for pid, want in want_by_product.items():
            sold = sold_by_product.get(pid, 0)
            already = purchased_by_product.get(pid, 0)
            remaining = max(sold - already, 0)
            if want > remaining:
                errs[pid] = f"Solicitado {want}, restante {remaining} para o produto {pid} na venda {sale_id}."
        if errs:
            raise serializers.ValidationError({"items": errs})

        self.context["__sale"] = sale
        return data

    @transaction.atomic
    def create(self, validated_data):
        sale = self.context["__sale"]
        items = validated_data.pop("items")

        purchase = Purchase.objects.create(sale=sale, **validated_data)

        pi_objs = []
        for it in items:
            pi_objs.append(
                PurchaseItem(
                    purchase=purchase,
                    product_id=it["product_id"],
                    quantity=it["quantity"],
                    unit_cost=it["unit_cost"],
                )
            )
        PurchaseItem.objects.bulk_create(pi_objs)
        return purchase