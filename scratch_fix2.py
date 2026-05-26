import ast
import codecs

path = r'C:\Users\shamb\.gemini\antigravity-ide\brain\1cab0031-f769-4a79-b415-58d82c99a77e\scratch\landing_page_step_512.jsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

try:
    decoded = ast.literal_eval(content)
except Exception as e:
    # If it fails, maybe it's just raw with some escape sequences
    decoded = codecs.decode(content, 'unicode_escape')

if decoded.startswith('"') and decoded.endswith('"'):
    decoded = decoded[1:-1]

with open(r'd:\college-s\New project\autoflow-frontend\src\pages\LandingPage.jsx', 'w', encoding='utf-8') as f:
    f.write(decoded)

print('Restored LandingPage.jsx properly')
