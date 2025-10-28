from rest_framework import viewsets, mixins
from rest_framework.response import Response
from rest_framework.request import Request
from core.permissions import IsStaffOrAuthenticatedCreate
from django.db.models import Prefetch
from drf_spectacular.utils import extend_schema, OpenApiExample, OpenApiResponse

from .models import Sale, SaleItem
from .serializers import SaleWriteSerializer, SaleListSerializer

@extend_schema(
    tags=["Sales"],
    request=None,  # no GET
    responses=SaleListSerializer,
)


class SaleViewSet(mixins.ListModelMixin,
                  mixins.CreateModelMixin,
                  mixins.RetrieveModelMixin,
                  viewsets.GenericViewSet):

    serializer_class = SaleListSerializer
    permission_classes = [IsStaffOrAuthenticatedCreate]
    http_method_names = ["get", "post"]

    def get_queryset(self):
        return (
            Sale.objects
            .prefetch_related(
                Prefetch("items", queryset=SaleItem.objects.select_related("product")),
                "purchases__items__product",
            )
            .order_by("-created_at", "-id")
        )

    def get_serializer_class(self):
        if self.action == "create":
            return SaleWriteSerializer
        return SaleListSerializer

from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers

class SaleCreateItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)
    unit_price = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)

class SaleCreateSerializer(serializers.Serializer):
    customer = serializers.CharField(required=False, allow_blank=True)
    items = SaleCreateItemSerializer(many=True)

@extend_schema(
    tags=["Sales"],
    request=SaleCreateSerializer,
    responses={
        201: OpenApiResponse(description="Venda criada"),
        400: OpenApiResponse(description="Erro de validação"),
    },
    examples=[
        OpenApiExample(
            "Exemplo de criação de venda",
            value={
                "customer": "ACME Ltda",
                "items": [
                    {"product_id": 1, "quantity": 2},
                    {"product_id": 2, "quantity": 1, "unit_price": "329.90"}
                ]
            },
        )
    ],
)
def create(self, request, *args, **kwargs):
    return super().create(request, *args, **kwargs)