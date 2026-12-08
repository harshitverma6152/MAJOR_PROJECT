import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin

class LeadFeatureTransformer(BaseEstimator, TransformerMixin):
    """
    Computes domain-specific behavioral aggregates, RFM proxies, and interaction terms
    for Real Estate & Finance predictive intent scoring.
    """
    def __init__(self):
        pass

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        df = X.copy()
        
        # 1. Calculator to Visit Ratio
        df["calc_to_visit_ratio"] = df["emi_calc_uses"] / (df["property_views"] + 1.0)
        
        # 2. Intent Velocity Index
        df["intent_velocity"] = (
            (df["site_visit_clicks"] * 3.0) +
            (df["document_uploads"] * 4.0) +
            (df["loan_eligibility_checks"] * 2.5)
        ) / (df["days_inactive"] + 1.0)
        
        # 3. Session Depth & Dwell intensity
        df["session_depth"] = df["pages_viewed"] * (df["time_on_listing_sec"] / 60.0)
        
        # 4. Omnichannel Engagement Score
        df["omnichannel_engagement"] = (
            df["email_clicks"] * 1.0 +
            df["whatsapp_replies"] * 2.5 +
            df["brochure_downloads"] * 1.8
        )
        
        # 5. High-ticket Qualification Flag
        df["high_ticket_flag"] = (df["budget_max"] >= 20000000).astype(int)
        
        # 6. Recency Decay Multiplier
        df["recency_decay_multiplier"] = np.exp(-0.05 * df["days_inactive"])
        
        return df
