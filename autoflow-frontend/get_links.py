import urllib.request, re

req = urllib.request.Request('https://espaciolanube.com/', headers={'User-Agent': 'Mozilla/5.0'})
resp = urllib.request.urlopen(req)
html = resp.read().decode('utf-8')
links = set(re.findall(r'href="(/[^"]+)"', html))
print('Links:', links)
