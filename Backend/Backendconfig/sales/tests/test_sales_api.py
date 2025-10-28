from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase
from core.models import Product
from sales.models import Sale, SaleItem

User = get_user_model()

class SalesApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user("admin", password="x", is_staff=True)
        self.user = User.objects.create_user("user", password="x")
        self.p1 = Product.objects.create(name="Laptop", sku="LAPTOP-13", price=4500)
        self.p2 = Product.objects.create(name="Headset", sku="HEADSET-PRO", price=350)
        self.url = reverse("sales-list")

    def test_anonymous_cannot_post_sale(self):
        payload = {"customer":"ACME","items":[{"product_id": self.p1.id, "quantity":2}]}
        res = self.client.post(self.url, payload, format="json")
        self.assertIn(res.status_code, (401, 403))
        self.assertEqual(Sale.objects.count(), 0)

    def test_authenticated_can_create_sale(self):
        self.client.login(username="user", password="x")
        payload = {
            "customer":"ACME",
            "items":[
                {"product_id": self.p1.id, "quantity": 2},
                {"product_id": self.p2.id, "quantity": 1, "unit_price": "329.90"}
            ]
        }
        res = self.client.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Sale.objects.count(), 1)
        sale = Sale.objects.first()
        self.assertEqual(sale.items.count(), 2)
        list_res = self.client.get(self.url)
        self.assertEqual(list_res.status_code, 200)
        body = list_res.json()
        self.assertGreaterEqual(len(body), 1)
        self.assertEqual(body[0]["attendance"]["purchased_total"], 0)

    def test_duplicate_products_in_sale_is_rejected(self):
        self.client.login(username="user", password="x")
        payload = {
            "customer":"Dup",
            "items":[
                {"product_id": self.p1.id, "quantity": 1},
                {"product_id": self.p1.id, "quantity": 2}
            ]
        }
        res = self.client.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("produtos repetidos", str(res.content).lower())
