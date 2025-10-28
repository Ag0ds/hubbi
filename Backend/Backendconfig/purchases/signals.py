from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import PurchaseItem
from sales.models import SaleStatus

@receiver([post_save, post_delete], sender=PurchaseItem)
def update_sale_status(sender, instance: PurchaseItem, **kwargs):
    sale = instance.purchase.sale
    fully_attended = True
    partially_attended = False

    for s_item in sale.items.select_related("product"):
        purchased_qty = 0
        for p in sale.purchases.all().prefetch_related("items"):
            for p_item in p.items.all():
                if p_item.product_id == s_item.product_id:
                    purchased_qty += p_item.quantity

        if purchased_qty == 0:
            fully_attended = False
        if purchased_qty < s_item.quantity:
            fully_attended = False
            if purchased_qty > 0:
                partially_attended = True

    if fully_attended and sale.items.exists():
        sale.status = SaleStatus.FULFILLED
    elif partially_attended:
        sale.status = SaleStatus.PARTIAL
    else:
        sale.status = SaleStatus.PENDING

    sale.save(update_fields=["status"])
