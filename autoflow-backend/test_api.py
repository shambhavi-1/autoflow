import sys
import httpx

def run():
    # Login
    r = httpx.post("http://localhost:8000/api/auth/login", json={"email":"admin@gmail.com", "password":"Admin@1234"})
    if r.status_code != 200:
        print("Login failed:", r.text)
        return
    token = r.json()["access_token"]
    
    # Get automations
    r = httpx.get("http://localhost:8000/api/automations", headers={"Authorization": f"Bearer {token}"})
    autos = r.json()
    if not autos:
        print("No automations found")
        return
    
    job_id = autos[0]["id"]
    print(f"Testing automation {job_id}...")
    
    try:
        r = httpx.post(f"http://localhost:8000/api/automations/{job_id}/query", 
                       json={"query": "Who hasn't paid?"},
                       headers={"Authorization": f"Bearer {token}"},
                       timeout=60.0)
        print("Response code:", r.status_code)
        print("Response body:", r.text)
    except Exception as e:
        print("Error:", e)

run()
