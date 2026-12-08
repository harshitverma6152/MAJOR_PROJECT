import numpy as np

def explain_lead_prediction(raw_model, feature_names, lead_values, base_score: float = 15.0):
    """
    Computes per-lead feature contribution waterfall and returns
    clear plain English positive and negative drivers.
    """
    # Feature importances as proxy weighting for tree ensemble feature contribution
    importances = raw_model.feature_importances_ if hasattr(raw_model, "feature_importances_") else np.ones(len(feature_names)) / len(feature_names)
    
    drivers = []
    readable_names = {
        "emi_calc_uses": "EMI Calculator Engagement",
        "site_visit_clicks": "Site Visit Booking Intent",
        "document_uploads": "Document Verification Readiness",
        "loan_eligibility_checks": "Pre-approved Eligibility Checks",
        "time_on_listing_sec": "High Listing Dwell Time",
        "property_views": "Active Inventory Exploration",
        "whatsapp_replies": "WhatsApp Messaging Responsiveness",
        "calc_to_visit_ratio": "Financial Preparedness Ratio",
        "intent_velocity": "High Velocity Action Frequency",
        "days_inactive": "Inactivity Recency Factor"
    }

    for name, val, imp in zip(feature_names, lead_values, importances):
        if name == "days_inactive":
            if val > 5:
                penalty = min(25.0, val * 1.6)
                drivers.append({
                    "feature": readable_names.get(name, name),
                    "impact": -round(penalty, 1),
                    "direction": "negative",
                    "explanation": f"{int(val)} days since last engagement signals cooling interest"
                })
        elif name in ["emi_calc_uses", "site_visit_clicks", "document_uploads", "loan_eligibility_checks"]:
            if val > 0:
                boost = min(30.0, val * (imp * 120.0))
                drivers.append({
                    "feature": readable_names.get(name, name),
                    "impact": round(boost, 1),
                    "direction": "positive",
                    "explanation": f"{int(val)} recorded actions indicating high conversion propensity"
                })
        elif name in ["time_on_listing_sec", "property_views", "whatsapp_replies"]:
            if val > 0:
                boost = min(15.0, (val / (60.0 if name == "time_on_listing_sec" else 1.0)) * (imp * 40.0))
                drivers.append({
                    "feature": readable_names.get(name, name),
                    "impact": round(boost, 1),
                    "direction": "positive",
                    "explanation": f"Strong engagement signal ({val} units logged)"
                })

    # Sort drivers by absolute magnitude
    drivers = sorted(drivers, key=lambda x: abs(x["impact"]), reverse=True)[:5]
    return drivers
