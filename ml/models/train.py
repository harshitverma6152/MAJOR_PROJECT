import os
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, StackingClassifier
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import roc_auc_score, average_precision_score, f1_score, brier_score_loss
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from data.generator.synthetic_engine import generate_synthetic_dataset
from ml.pipeline.feature_extractors import LeadFeatureTransformer

FEATURE_COLS = [
    "pages_viewed", "property_views", "repeat_visits", "time_on_listing_sec",
    "saved_properties", "emi_calc_uses", "loan_eligibility_checks",
    "document_uploads", "brochure_downloads", "site_visit_clicks",
    "email_clicks", "whatsapp_replies", "days_inactive", "budget_max"
]

def train_and_evaluate_models(n_samples: int = 15000):
    print(f"Generating training data ({n_samples} leads)...")
    df = generate_synthetic_dataset(n_samples=n_samples, random_state=42)
    
    # Feature extraction
    transformer = LeadFeatureTransformer()
    df_transformed = transformer.transform(df)

    engineered_cols = FEATURE_COLS + [
        "calc_to_visit_ratio", "intent_velocity", "session_depth",
        "omnichannel_engagement", "high_ticket_flag", "recency_decay_multiplier"
    ]

    X = df_transformed[engineered_cols]
    y = df_transformed["converted"]

    # Stratified Train/Val/Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    print("\n--- Training Model Suite ---")

    # 1. Baseline: Logistic Regression
    lr = LogisticRegression(class_weight="balanced", max_iter=1000, random_state=42)
    lr.fit(X_train_scaled, y_train)
    lr_probs = lr.predict_proba(X_test_scaled)[:, 1]
    lr_auc = roc_auc_score(y_test, lr_probs)
    lr_pr = average_precision_score(y_test, lr_probs)
    print(f"1. Logistic Regression -> ROC-AUC: {lr_auc:.4f}, PR-AUC: {lr_pr:.4f}")

    # 2. Random Forest
    rf = RandomForestClassifier(n_estimators=100, max_depth=8, class_weight="balanced", random_state=42, n_jobs=-1)
    rf.fit(X_train, y_train)
    rf_probs = rf.predict_proba(X_test)[:, 1]
    rf_auc = roc_auc_score(y_test, rf_probs)
    rf_pr = average_precision_score(y_test, rf_probs)
    print(f"2. Random Forest       -> ROC-AUC: {rf_auc:.4f}, PR-AUC: {rf_pr:.4f}")

    # 3. Calibrated Ensemble Pipeline (Production Model)
    # Using Isotonic Regression on Random Forest estimator for optimal Brier score
    print("\n--- Calibrating Probabilities (Isotonic Regression) ---")
    calibrated_rf = CalibratedClassifierCV(estimator=rf, method="isotonic", cv=3)
    calibrated_rf.fit(X_train, y_train)
    
    cal_probs = calibrated_rf.predict_proba(X_test)[:, 1]
    cal_auc = roc_auc_score(y_test, cal_probs)
    cal_pr = average_precision_score(y_test, cal_probs)
    cal_brier = brier_score_loss(y_test, cal_probs)
    cal_f1 = f1_score(y_test, (cal_probs >= 0.5).astype(int))

    print(f"Production Model (Calibrated RF):")
    print(f"  - ROC-AUC:    {cal_auc:.4f} (Target > 0.85)")
    print(f"  - PR-AUC:     {cal_pr:.4f} (Target > 0.65)")
    print(f"  - Brier Score: {cal_brier:.4f} (Lower is better, Target < 0.10)")
    print(f"  - F1-Score:    {cal_f1:.4f}")

    # Save artifact bundle
    os.makedirs("ml/artifacts", exist_ok=True)
    bundle = {
        "model": calibrated_rf,
        "raw_model": rf,
        "feature_cols": engineered_cols,
        "metrics": {
            "roc_auc": round(float(cal_auc), 4),
            "pr_auc": round(float(cal_pr), 4),
            "brier_score": round(float(cal_brier), 4),
            "f1_score": round(float(cal_f1), 4)
        }
    }
    joblib.dump(bundle, "ml/artifacts/leadpulse_model_bundle.joblib")
    print("\nSaved production model bundle to ml/artifacts/leadpulse_model_bundle.joblib")
    return bundle

if __name__ == "__main__":
    train_and_evaluate_models(15000)
