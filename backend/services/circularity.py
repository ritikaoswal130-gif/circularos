from typing import List, Dict, Any, Tuple

def calculate_recommendation(
    condition: str,
    functional: str,
    repairability: str,
    damage: List[str]
) -> Dict[str, Any]:
    """
    Computes explainable circularity recommendation based on condition, functionality,
    repairability, and damage inspection with strict safety override rules.
    """
    damage_summary = ", ".join(damage) if damage else "No significant damage"
    factors = [condition, functional, repairability, damage_summary]
    
    # Safety Check: Swollen battery, water damage, or extensively damaged triggers immediate recycling override
    unsafe_damage = any(d in ["Swollen battery", "Water damage"] for d in damage)
    if condition == "Extensively damaged" or unsafe_damage:
        return {
            "action": "Recycle",
            "reason": "Safety override: the reported damage needs controlled handling and material recovery.",
            "factors": factors,
            "isSafetyOverride": True
        }
    
    if functional == "Fully functional" and condition in ["Excellent", "Good"] and not damage:
        return {
            "action": "Reuse",
            "reason": "The item is functional and in a condition suitable for direct reuse.",
            "factors": factors,
            "isSafetyOverride": False
        }
        
    if functional == "Partially functional" and repairability != "Not repairable" and (damage or condition != "Poor"):
        return {
            "action": "Repair",
            "reason": "A specific fault appears repairable, making repair the most circular next step.",
            "factors": factors,
            "isSafetyOverride": False
        }
        
    if functional == "Partially functional" and condition in ["Fair", "Poor"]:
        return {
            "action": "Refurbish",
            "reason": "Multiple condition issues suggest refurbishment rather than a single repair.",
            "factors": factors,
            "isSafetyOverride": False
        }
        
    if functional == "Not functional" and condition != "Poor":
        return {
            "action": "Repurpose",
            "reason": "The item may still have useful components despite no longer serving its original function.",
            "factors": factors,
            "isSafetyOverride": False
        }
        
    return {
        "action": "Recycle",
        "reason": "Material recovery is the safest and most practical fallback for this item.",
        "factors": factors,
        "isSafetyOverride": False
    }
