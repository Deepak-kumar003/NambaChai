import json
import urllib.request

def test_preference_explanations(pref: str):
    url = "http://127.0.0.1:8000/api/chat"
    data = json.dumps({
        "patient_id": "patient_001",
        "message": "Can you explain my recent lipid panel results?",
        "ai_preference": pref
    }).encode("utf-8")
    
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"}
    )
    
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode("utf-8"))
        print(f"\n==================== MODE: {pref} ====================")
        print(res.get("response"))

if __name__ == "__main__":
    test_preference_explanations("Simplified")
    test_preference_explanations("Balanced")
    test_preference_explanations("Clinical")
