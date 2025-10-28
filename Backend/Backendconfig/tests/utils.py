from rest_framework_simplejwt.tokens import AccessToken

def auth_headers_for(user):
    token = AccessToken.for_user(user)
    return {"HTTP_AUTHORIZATION": f"Bearer {str(token)}"}
