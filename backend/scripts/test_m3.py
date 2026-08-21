from app.services.change_detection import calculate_deltas
import json

def test_deltas():
    # Previous Report simulating our "Comprehensive" mockup baseline
    previous_report = {
        "biomarkers": [
            {
                "name": "Creatinine, Serum",
                "value": "1.3",
                "status": "normal"
            },
            {
                "name": "LDL Cholesterol",
                "value": "135",
                "status": "high"
            },
            {
                "name": "Hemoglobin A1c",
                "value": "5.7",
                "status": "normal"
            }
        ]
    }

    # New Report mimicking the mockups (values from "What Changed" widget)
    new_biomarkers = [
        {
            "name": "Creatinine, Serum",
            "value": "1.8",
            "status": "high"
        },
        {
            "name": "LDL Cholesterol",
            "value": "110",
            "status": "high" # It's still > 100 but improved
        },
        {
            "name": "Hemoglobin A1c",
            "value": "5.8",
            "status": "normal"
        }
    ]

    result = calculate_deltas(new_biomarkers, previous_report)
    print("=== M3 Change Detection Test ===")
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    test_deltas()
