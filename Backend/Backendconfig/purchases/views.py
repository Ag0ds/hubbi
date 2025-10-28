from rest_framework import mixins, viewsets
from django.db.models import Prefetch
from core.permissions import IsStaffOrAuthenticatedCreate

from .models import Purchase, PurchaseItem
from .serializers import PurchaseWriteSerializer, PurchaseReadSerializer

class PurchaseViewSet(mixins.CreateModelMixin,
                      mixins.ListModelMixin,
                      mixins.RetrieveModelMixin,
                      viewsets.GenericViewSet):
    http_method_names = ["get", "post"]
    permission_classes = [IsStaffOrAuthenticatedCreate]

    def get_queryset(self):
        return (
            Purchase.objects
            .select_related("sale")
            .prefetch_related(Prefetch("items", queryset=PurchaseItem.objects.select_related("product")))
            .order_by("-created_at", "-id")
        )

    def get_serializer_class(self):
        if self.action == "create":
            return PurchaseWriteSerializer
        return PurchaseReadSerializer
