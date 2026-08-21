import json
import urllib.request
import urllib.error

BASE_URL = "http://127.0.0.1:8000"

def test_m5_clinical():
    print("\n--- 1. Testing POST /api/clinical-sessions ---")
    create_url = f"{BASE_URL}/api/clinical-sessions"
    req_data = json.dumps({"patient_id": "patient_001"}).encode("utf-8")
    
    req = urllib.request.Request(
        create_url,
        data=req_data,
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as resp:
        session_data = json.loads(resp.read().decode("utf-8"))
        print("Generated Clinical Session:")
        print(json.dumps(session_data, indent=2))
        token = session_data["token"]

    print(f"\n--- 2. Testing GET /api/clinical/{token} ---")
    get_url = f"{BASE_URL}/api/clinical/{token}"
    with urllib.request.urlopen(get_url) as resp:
        clinical_view = json.loads(resp.read().decode("utf-8"))
        print(f"Patient Name: {clinical_view['patient']['name']}")
        print(f"Patient Code: {clinical_view['patient']['patient_code']}")
        print(f"Vitals: {clinical_view['patient']['vitals']}")
        print(f"Timeline entries count: {len(clinical_view['timeline'])}")
        print("What Changed biomarkers count:", len(clinical_view["what_changed"]))
        for b in clinical_view["what_changed"]:
            print(f"  - {b['name']}: Current {b['current_value']}{b['unit']} | Prev {b['previous_value']}{b['unit']} | Trend: {b['trend_status']} ({b['change_pct']}%)")
            if b.get("warning_note"):
                print(f"    WARNING: {b['warning_note']}")

    print("\n--- 3. Testing GET /api/clinical/invalid_token (Expect 401) ---")
    invalid_url = f"{BASE_URL}/api/clinical/invalid_token_xyz"
    try:
        urllib.request.urlopen(invalid_url)
        print("FAIL: Invalid token was unexpectedly accepted!")
    except urllib.error.HTTPError as e:
        print(f"SUCCESS: Rejected invalid token with HTTP {e.code}: {e.reason}")

if __name__ == "__main__":
    test_m5_clinical()
