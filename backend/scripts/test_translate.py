import json
import urllib.request

def test_translation():
    url = "http://127.0.0.1:8000/api/translate"
    data = json.dumps({
        "text": "Attention Required on Recent Labs",
        "target_language": "Spanish"
    }).encode("utf-8")
    
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"}
    )
    
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode("utf-8"))
        print(f"Translation Result:\n{json.dumps(res, indent=2)}")

if __name__ == "__main__":
    test_translation()
