from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase
from core.models import Product
from sales.models import Sale, SaleItem, SaleStatus
from purchases.models import Purchase, PurchaseItem

User = get_user_model()

class PurchasesApiTests(APITestCase):
    def setUp(self):
        self.staff = User.objects.create_user("staff", password="x", is_staff=True)
        self.user = User.objects.create_user("user", password="x")
        self.p1 = Product.objects.create(name="Laptop", sku="LAPTOP-13", price=4500)
        self.p2 = Product.objects.create(name="Headset", sku="HEADSET-PRO", price=350)

        self.sale = Sale.objects.create(customer="ACME")
        SaleItem.objects.create(sale=self.sale, product=self.p1, quantity=2, unit_price=4500)
        SaleItem.objects.create(sale=self.sale, product=self.p2, quantity=1, unit_price=300)

        self.url = reverse("purchases-list")

    def test_purchase_cannot_exceed_remaining(self):
        self.client.login(username="user", password="x")
        payload = {
            "sale_id": self.sale.id,
            "supplier": "XYZ",
            "items":[{"product_id": self.p1.id, "quantity":3, "unit_cost":4200}]
        }
        res = self.client.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("restante 2", str(res.content).lower())

    def test_purchase_updates_sale_status(self):
        self.client.login(username="user", password="x")
        payload = {
            "sale_id": self.sale.id,
            "supplier": "XYZ",
            "items":[
                {"product_id": self.p1.id, "quantity":1, "unit_cost":4400},
                {"product_id": self.p2.id, "quantity":1, "unit_cost":320}
            ]
        }
        res = self.client.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, 201)
        self.sale.refresh_from_db()
        self.assertEqual(self.sale.status, SaleStatus.PARTIAL)

        payload2 = {
            "sale_id": self.sale.id,
            "supplier": "XYZ",
            "items":[{"product_id": self.p1.id, "quantity":1, "unit_cost":4400}]
        }
        res2 = self.client.post(self.url, payload2, format="json")
        self.assertEqual(res2.status_code, 201)
        self.sale.refresh_from_db()
        self.assertEqual(self.sale.status, SaleStatus.FULFILLED)
