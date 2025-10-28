from django.db import models
from core.models import Product

class SaleStatus(models.TextChoices):
    PENDING = "PENDING", "Pendente"
    PARTIAL = "PARTIAL", "Parcial"
    FULFILLED = "FULFILLED", "Atendida"

class Sale(models.Model):
    customer = models.CharField(max_length=120, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=10, choices=SaleStatus.choices, default=SaleStatus.PENDING)

    def __str__(self):
        return f"Sale #{self.pk} - {self.status}"

    @property
    def total(self):
        return sum(item.subtotal for item in self.items.all())

    def sold_qty_for(self, product: Product) -> int:
        return sum(i.quantity for i in self.items.filter(product=product))

class SaleItem(models.Model):
    sale = models.ForeignKey(Sale, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        unique_together = ("sale", "product")

    @property
    def subtotal(self):
        return self.quantity * self.unit_price
