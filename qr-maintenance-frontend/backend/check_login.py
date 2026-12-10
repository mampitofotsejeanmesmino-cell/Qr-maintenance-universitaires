import urllib.request, json

data = json.dumps({'email': 'aymartont2026@gmail.com', 'password': 'admin123'}).encode()
req = urllib.request.Request(
    'http://127.0.0.1:8000/api/auth/login/',
    data=data,
    headers={'Content-Type': 'application/json'}
)
try:
    r = urllib.request.urlopen(req, timeout=5)
    print('Status:', r.status)
    print(r.read().decode()[:500])
except Exception as e:
    print('Erreur:', e)