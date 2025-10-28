from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase
from core.models import Product

User = get_user_model()

class ProductsApiTests(APITestCase):
    def setUp(self):
        self.url = reverse("products-list")
        self.admin = User.objects.create_user("admin", password="x", is_staff=True)
        self.user = User.objects.create_user("user", password="x")

    def test_list_products_open(self):
        Product.objects.create(name="P1", sku="SKU1", price=10)
        res = self.client.get(self.url)
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.json()), 1)

    def test_create_product_requires_staff(self):
        # 401/403 for anon
        res_anon = self.client.post(self.url, {"name": "P2", "sku": "SKU2", "price": 20})
        self.assertIn(res_anon.status_code, (401, 403))

        # user normal -> 403
        self.client.login(username="user", password="x")
        res_user = self.client.post(self.url, {"name": "P3", "sku": "SKU3", "price": 30})
        self.assertEqual(res_user.status_code, 403)
        self.client.logout()

        # staff -> 201
        self.client.login(username="admin", password="x")
        res_admin = self.client.post(self.url, {"name": "P4", "sku": "SKU4", "price": 40})
        self.assertEqual(res_admin.status_code, 201)
        self.assertTrue(Product.objects.filter(sku="SKU4").exists())
