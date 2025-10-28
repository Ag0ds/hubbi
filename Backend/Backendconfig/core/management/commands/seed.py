from django.core.management.base import BaseCommand
from core.models import Product

class Command(BaseCommand):
    help = "Seed básico"

    def handle(self, *args, **opts):
        data = [
            ("LAPTOP-13", "Laptop 13\"", 4500.00),
            ("HEADSET-PRO", "Headset Pro", 350.00),
            ("MOUSE-ERG", "Mouse Ergonômico", 199.90),
        ]
        for sku, name, price in data:
            Product.objects.get_or_create(sku=sku, defaults={"name": name, "price": price})
        self.stdout.write(self.style.SUCCESS("Seed OK"))
