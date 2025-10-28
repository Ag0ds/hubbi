from django.db import models
from core.models import Product
from sales.models import Sale, SaleStatus

class Purchase(models.Model):
    sale = models.ForeignKey(Sale, related_name="purchases", on_delete=models.CASCADE)
    supplier = models.CharField(max_length=120, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Purchase #{self.pk} for Sale #{self.sale_id}"

class PurchaseItem(models.Model):
    purchase = models.ForeignKey(Purchase, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    unit_cost = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        unique_together = ("purchase", "product")
