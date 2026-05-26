import urllib.request, urllib.parse, json, html, re

def test_route(pathname):
    data = urllib.parse.urlencode({
        'functionToCall': 'getSkin',
        'views': json.dumps(pathname),
        'ops': json.dumps({'base': 'http://localhost:5173'})
    }).encode()
    req = urllib.request.Request(
        'http://localhost:8000/main',
        data=data,
        headers={'Content-Type': 'application/x-www-form-urlencoded'}
    )
    try:
        resp = urllib.request.urlopen(req, timeout=5)
        body = json.loads(resp.read())
        skin = html.unescape(body.get('skin', ''))
        m = re.search(r'<main[^>]*>', skin)
        tag = m.group(0)[:120] if m else 'no <main> found'
        print(f"  {pathname:20s} => {tag}")
    except Exception as e:
        print(f"  {pathname:20s} => ERROR: {e}")

for route in ['/', '/info', '/work', '/product/nube02']:
    test_route(route)
