import httpx, json, os

BASE = 'http://127.0.0.1:8000'

# 1. Login or Register
print('Step 1: Authenticating...')
email = 'newtestuser@gmail.com'
password = 'Password@1234'

# Try to register first (in case the user doesn't exist)
try:
    reg = httpx.post(f'{BASE}/auth/register', json={'email': email, 'password': password}, timeout=10)
    print('  Register status:', reg.status_code)
except Exception as e:
    print('  Register failed (might already exist):', e)

login = httpx.post(f'{BASE}/auth/login', json={'email': email, 'password': password}, timeout=10)
print('  Login status:', login.status_code)
if login.status_code != 200:
    print('  Error:', login.text)
    exit()

token = login.json()['access_token']
headers = {'Authorization': f'Bearer {token}'}
print('  OK - got token')

# 2. Find an existing uploaded CSV or fall back to attendance_sample
csv_path = r'D:\college-s\New project\autoflow-backend\uploads'
csv_file = None
for root, dirs, files in os.walk(csv_path):
    for f in files:
        if f.endswith('.csv'):
            csv_file = os.path.join(root, f)
            break
    if csv_file:
        break

if not csv_file:
    csv_file = r'D:\college-s\New project\attendance_sample.csv'

csv_basename = os.path.basename(csv_file)
print(f'Step 2: Using CSV: {csv_basename}')

# 3. Create automation with the exact sentence that was failing
print('Step 3: Creating automation...')
sentence = 'Send a telegram reminder to customers overdue by more than 7 days every Saturday at 7:20AM'
with open(csv_file, 'rb') as f:
    resp = httpx.post(
        f'{BASE}/api/automations/create',
        headers=headers,
        data={'sentence': sentence},
        files={'file': (csv_basename, f, 'text/csv')},
        timeout=60
    )

print('  Status:', resp.status_code)
if resp.status_code in (200, 201):
    data = resp.json()
    print('  SUCCESS! Automation created:')
    name = data.get('name')
    template = data.get('template')
    status_val = data.get('status')
    cron = data.get('cron_expression')
    print(f'    Name: {name}')
    print(f'    Template: {template}')
    print(f'    Status: {status_val}')
    print(f'    Schedule: {cron}')
else:
    print('  Error:', resp.text[:800])
