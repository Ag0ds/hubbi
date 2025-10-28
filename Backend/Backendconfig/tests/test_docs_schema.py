from django.urls import reverse
from rest_framework.test import APITestCase

class DocsSchemaTests(APITestCase):
    def test_openapi_schema_available(self):
        url = reverse("schema")  # /api/schema/
        res = self.client.get(url)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        paths = data.get("paths", {})
        self.assertTrue(any(p.startswith("/api/sales") for p in paths.keys()))
        self.assertTrue(any(p.startswith("/api/purchases") for p in paths.keys()))
        self.assertTrue(any(p.startswith("/api/products") for p in paths.keys()))
        components = data.get("components", {})
        sec = components.get("securitySchemes", {})
        self.assertIn("BearerAuth", sec)
