path = r'd:\college-s\New project\autoflow-frontend\src\pages\LandingPage.jsx'
with open(path, 'r', encoding='utf-8') as f:
    c = f.read()
if c.startswith('"'):
    c = c[1:]
if c.endswith('"'):
    c = c[:-1]
with open(path, 'w', encoding='utf-8') as f:
    f.write(c)
print('Fixed quotes in LandingPage.jsx')
