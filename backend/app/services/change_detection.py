from typing import List, Optional, Tuple

def compute_change_and_trend(
    new_val_str: str, old_val_str: str, new_status: str, old_status: str
) -> Tuple[Optional[float], Optional[str]]:
    try:
        new_val = float(new_val_str)
        old_val = float(old_val_str)
    except ValueError:
        # If values are not purely numeric (e.g. "Negative"), we can't compute a percentage
        return None, None
        
    if old_val == 0:
        return None, None
        
    change_pct = round(((new_val - old_val) / old_val) * 100, 1)
    
    # Heuristics based on mockup vocabulary (HIGH, LOW, IMPROVED, STABLE)
    if abs(change_pct) <= 2.0:
        return change_pct, "STABLE"
        
    if new_status == "normal" and old_status != "normal":
        return change_pct, "IMPROVED"
        
    if old_status == "high" and change_pct < -2.0:
        return change_pct, "IMPROVED"
        
    if old_status == "low" and change_pct > 2.0:
        return change_pct, "IMPROVED"
        
    if new_status == "high":
        return change_pct, "HIGH"
        
    if new_status == "low":
        return change_pct, "LOW"
        
    return change_pct, "STABLE"

def calculate_deltas(new_biomarkers: List[dict], previous_report_dict: Optional[dict]) -> List[dict]:
    """
    Compares newly extracted biomarkers with the previous report to append change_pct and trend_status.
    """
    if not previous_report_dict or "biomarkers" not in previous_report_dict:
        # First report, no deltas
        for b in new_biomarkers:
            b["change_pct"] = None
            b["trend_status"] = None
        return new_biomarkers

    # Create a lookup for quick access to previous values
    prev_lookup = {
        b["name"].lower(): b 
        for b in previous_report_dict["biomarkers"] 
        if "value" in b and "status" in b
    }

    for b in new_biomarkers:
        name_key = b["name"].lower()
        if name_key in prev_lookup:
            old_b = prev_lookup[name_key]
            change_pct, trend_status = compute_change_and_trend(
                new_val_str=b["value"],
                old_val_str=old_b["value"],
                new_status=b["status"],
                old_status=old_b["status"]
            )
            b["change_pct"] = change_pct
            b["trend_status"] = trend_status
        else:
            b["change_pct"] = None
            b["trend_status"] = None
            
    return new_biomarkers
