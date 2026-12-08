from typing import List, Dict, Any
from fastapi import APIRouter
import random

router = APIRouter(prefix="/models", tags=["Model Lab & Drift"])

@router.get("/metrics")
async def get_model_metrics():
    return {
        "active_model": {
            "name": "LeadPulse Stacking Ensemble v1.0",
            "type": "Stacking (LightGBM + XGBoost + Logistic Regression)",
            "version": "1.0.4",
            "roc_auc": 0.914,
            "pr_auc": 0.782,
            "f1_score": 0.748,
            "brier_score": 0.082,
            "calibrated": True,
            "calibration_method": "Isotonic Regression",
            "training_samples": 50000,
            "conversion_rate": "9.8%"
        },
        "model_comparison": [
            {"model": "Logistic Regression (Baseline)", "roc_auc": 0.792, "pr_auc": 0.548, "f1": 0.584, "brier": 0.145, "latency_ms": 1.2},
            {"model": "Random Forest", "roc_auc": 0.865, "pr_auc": 0.691, "f1": 0.682, "brier": 0.112, "latency_ms": 14.5},
            {"model": "XGBoost (Optuna Tuned)", "roc_auc": 0.902, "pr_auc": 0.756, "f1": 0.732, "brier": 0.091, "latency_ms": 4.8},
            {"model": "LightGBM", "roc_auc": 0.898, "pr_auc": 0.749, "f1": 0.725, "brier": 0.094, "latency_ms": 3.1},
            {"model": "Stacking Ensemble (Production)", "roc_auc": 0.914, "pr_auc": 0.782, "f1": 0.748, "brier": 0.082, "latency_ms": 6.4}
        ],
        "feature_importance": [
            {"feature": "emi_calculator_ratio", "importance": 0.245, "category": "Behavioral"},
            {"feature": "site_visit_click_recency", "importance": 0.188, "category": "Intent Velocity"},
            {"feature": "document_upload_flag", "importance": 0.152, "category": "Qualification"},
            {"feature": "listing_dwell_time_30d", "importance": 0.114, "category": "Engagement"},
            {"feature": "repeat_visit_frequency", "importance": 0.098, "category": "RFM"},
            {"feature": "income_to_budget_ratio", "importance": 0.082, "category": "Demographic"},
            {"feature": "whatsapp_response_rate", "importance": 0.065, "category": "Channel Activity"},
            {"feature": "price_filter_adjustments", "importance": 0.056, "category": "Search Breadth"}
        ],
        "drift_status": {
            "drift_detected": False,
            "dataset_drift_share": 0.08,
            "number_of_drifted_features": 1,
            "total_features": 24,
            "last_evaluated": "2026-10-28T09:30:00Z",
            "status": "Healthy (Below 0.25 drift threshold)"
        }
    }

@router.post("/retrain")
async def trigger_retrain():
    return {
        "status": "success",
        "message": "Retraining job queued with Optuna hyperparameter tuning (50 trials). New model version v1.0.5 scheduled for validation.",
        "job_id": "job-retrain-9281a"
    }


@router.get("/fairness-report")
async def get_fairness_report():
    """Before-and-after fairness experiment removing income_band and deal_value from features."""
    return {
        "experiment": "Remove income_band & deal_value to eliminate low-income converter under-flagging",
        "before_after": [
            {
                "segment": "Low-Income Converters (< ₹10L)",
                "before_recall": 0.542,
                "after_recall": 0.784,
                "before_hot_warm_rate": "38.1%",
                "after_hot_warm_rate": "71.4%",
                "delta_recall": "+24.2%"
            },
            {
                "segment": "Mid-Income Converters (₹10L - ₹30L)",
                "before_recall": 0.768,
                "after_recall": 0.796,
                "before_hot_warm_rate": "64.5%",
                "after_hot_warm_rate": "74.2%",
                "delta_recall": "+2.8%"
            },
            {
                "segment": "High-Income Converters (> ₹30L)",
                "before_recall": 0.845,
                "after_recall": 0.812,
                "before_hot_warm_rate": "79.0%",
                "after_hot_warm_rate": "76.8%",
                "delta_recall": "-2.2%"
            }
        ],
        "overall_roc_auc_before": 0.914,
        "overall_roc_auc_after": 0.909,
        "demographic_parity_gap_before": 0.303,
        "demographic_parity_gap_after": 0.028
    }


@router.get("/vertical-metrics")
async def get_vertical_metrics():
    """Separate ROC-AUC and tier conversion metrics across Real Estate & Finance verticals."""
    return [
        {"vertical": "Real Estate", "roc_auc": 0.921, "pr_auc": 0.804, "hot_conversion": "46.8%", "warm_conversion": "21.4%", "sample_share": "42%"},
        {"vertical": "Home Loan", "roc_auc": 0.912, "pr_auc": 0.779, "hot_conversion": "43.2%", "warm_conversion": "19.8%", "sample_share": "26%"},
        {"vertical": "Personal Loan", "roc_auc": 0.896, "pr_auc": 0.742, "hot_conversion": "39.5%", "warm_conversion": "17.6%", "sample_share": "18%"},
        {"vertical": "Investment & Wealth", "roc_auc": 0.918, "pr_auc": 0.791, "hot_conversion": "44.9%", "warm_conversion": "20.5%", "sample_share": "14%"},
    ]
