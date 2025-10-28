from __future__ import annotations
from typing import List, Dict, Any
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from core.models import Product
from .models import Sale, SaleItem


class ProductReadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ("id", "sku", "name", "price")


class SaleItemReadSerializer(serializers.ModelSerializer):
    product = ProductReadSerializer(read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = SaleItem
        fields = ("id", "product", "quantity", "unit_price", "subtotal")


class SaleItemWriteSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)
    unit_price = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)

    def validate(self, attrs):
        product_id = attrs["product_id"]
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            raise serializers.ValidationError({"product_id": "Produto inexistente."})
        if "unit_price" not in attrs or attrs["unit_price"] is None:
            attrs["unit_price"] = product.price

        if attrs["unit_price"] < Decimal("0"):
            raise serializers.ValidationError({"unit_price": "Preço unitário não pode ser negativo."})

        return attrs


class SaleWriteSerializer(serializers.ModelSerializer):
    items = SaleItemWriteSerializer(many=True, write_only=True)

    class Meta:
        model = Sale
        fields = ("id", "customer", "status", "created_at", "items")
        read_only_fields = ("id", "status", "created_at")

    def validate_items(self, items: List[Dict[str, Any]]):
        if not items:
            raise serializers.ValidationError("Inclua ao menos um item na venda.")

        seen = set()
        dupls = set()
        for it in items:
            pid = it["product_id"]
            if pid in seen:
                dupls.add(pid)
            seen.add(pid)
        if dupls:
            raise serializers.ValidationError(f"Há produtos repetidos na venda: {sorted(list(dupls))}")
        return items

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop("items")
        sale = Sale.objects.create(**validated_data) 
        si_objs = []
        for it in items_data:
            si_objs.append(
                SaleItem(
                    sale=sale,
                    product_id=it["product_id"],
                    quantity=it["quantity"],
                    unit_price=it["unit_price"],
                )
            )
        SaleItem.objects.bulk_create(si_objs)

        return sale


class SaleListSerializer(serializers.ModelSerializer):
    items = SaleItemReadSerializer(many=True, read_only=True)
    total = serializers.SerializerMethodField()
    attendance = serializers.SerializerMethodField()

    class Meta:
        model = Sale
        fields = ("id", "customer", "status", "created_at", "total", "attendance", "items")

    def get_total(self, obj: Sale) -> Decimal:
        return obj.total

    def get_attendance(self, obj: Sale) -> Dict[str, Any]:

        from purchases.models import PurchaseItem

        sold_by_product: Dict[int, int] = {}
        for s in obj.items.all():
            sold_by_product[s.product_id] = sold_by_product.get(s.product_id, 0) + int(s.quantity)

        purchased_by_product: Dict[int, int] = {}
        for p in obj.purchases.all():
            for pi in p.items.all():
                purchased_by_product[pi.product_id] = purchased_by_product.get(pi.product_id, 0) + int(pi.quantity)

        sold_total = sum(sold_by_product.values())
        purchased_total = sum(purchased_by_product.get(pid, 0) for pid in sold_by_product.keys())
        remaining_total = max(sold_total - purchased_total, 0)

        return {
            "sold_total": sold_total,
            "purchased_total": purchased_total,
            "remaining_total": remaining_total,
        }
