import json
import urllib.request

def test_chat(message: str, preference: str):
    url = "http://127.0.0.1:8000/api/chat"
    data = json.dumps({
        "patient_id": "patient_001",
        "message": message,
        "ai_preference": preference
    }).encode("utf-8")
    
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"}
    )
    
    try:
        with urllib.request.urlopen(req) as resp:
            body = resp.read().decode("utf-8")
            result = json.loads(body)
            print(f"\n==========================================")
            print(f"QUESTION: {message}")
            print(f"PREFERENCE: {preference}")
            print(f"RESPONSE:\n{result.get('response')}")
            print(f"SOURCES RETRIEVED: {len(result.get('sources', []))}")
            print(f"==========================================")
    except Exception as e:
        print(f"Chat request error: {e}")

if __name__ == "__main__":
    # Test 1: Balanced (Matching Mockup Image 1)
    test_chat("Can you explain my recent lipid panel results? Is my LDL level concerning?", "Balanced")
    
    # Test 2: Simplified
    test_chat("Can you explain my recent lipid panel results? Is my LDL level concerning?", "Simplified")
    
    # Test 3: Clinical
    test_chat("Can you explain my recent lipid panel results? Is my LDL level concerning?", "Clinical")
