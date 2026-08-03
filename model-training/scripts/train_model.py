import os
import json
import numpy as np
import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, roc_curve
)
import matplotlib.pyplot as plt
import seaborn as sns

def generate_synthetic_phishing_dataset(n_samples=2500, random_state=42):
    """
    Generates a realistic synthetic email feature dataset for training PhishLens-X XGBoost model.
    Features:
    - url_count: int
    - contains_ip_url: int (0 or 1)
    - url_length_avg: float
    - is_freemail_sender: int (0 or 1)
    - sender_domain_age_days: int
    - urgency_keyword_count: int
    - uppercase_ratio: float
    - body_length: int
    - has_suspicious_tld: int (0 or 1)
    """
    np.random.seed(random_state)
    
    # 50% Phishing, 50% Legitimate
    is_phishing = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    
    data = []
    for target in is_phishing:
        if target == 1:
            # Phishing profile
            url_count = np.random.poisson(lam=3.2)
            contains_ip_url = np.random.choice([0, 1], p=[0.7, 0.3])
            url_length_avg = np.random.normal(loc=75, scale=25)
            is_freemail = np.random.choice([0, 1], p=[0.4, 0.6])
            domain_age = np.random.exponential(scale=45) # New domains
            urgency_keywords = np.random.poisson(lam=3.5)
            uppercase_ratio = np.random.beta(a=2, b=5) * 0.35 + 0.05
            body_length = int(np.random.normal(loc=350, scale=150))
            suspicious_tld = np.random.choice([0, 1], p=[0.55, 0.45])
        else:
            # Legitimate profile
            url_count = np.random.poisson(lam=1.1)
            contains_ip_url = np.random.choice([0, 1], p=[0.99, 0.01])
            url_length_avg = np.random.normal(loc=35, scale=12)
            is_freemail = np.random.choice([0, 1], p=[0.75, 0.25])
            domain_age = np.random.exponential(scale=1800) + 100 # Established domains
            urgency_keywords = np.random.poisson(lam=0.4)
            uppercase_ratio = np.random.beta(a=1, b=8) * 0.15
            body_length = int(np.random.normal(loc=800, scale=300))
            suspicious_tld = np.random.choice([0, 1], p=[0.96, 0.04])
            
        data.append({
            'url_count': max(0, int(url_count)),
            'contains_ip_url': int(contains_ip_url),
            'url_length_avg': max(10.0, round(float(url_length_avg), 2)),
            'is_freemail_sender': int(is_freemail),
            'sender_domain_age_days': max(1, int(domain_age)),
            'urgency_keyword_count': max(0, int(urgency_keywords)),
            'uppercase_ratio': max(0.0, min(1.0, round(float(uppercase_ratio), 4))),
            'body_length': max(20, int(body_length)),
            'has_suspicious_tld': int(suspicious_tld),
            'is_phishing': target
        })
        
    return pd.DataFrame(data)

def main():
    print("[PhishLens-X] Starting Model Training & Metrics Generation Pipeline...")
    
    # Create output directories
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_dir = os.path.join(base_dir, "data")
    os.makedirs(data_dir, exist_ok=True)
    
    # Also save plots into artifacts dir for easy viewing
    artifacts_dir = r"C:\Users\schak\.gemini\antigravity-ide\brain\0f7d249d-6262-4656-899d-0e7cbb8108b2"
    os.makedirs(artifacts_dir, exist_ok=True)
    
    backend_models_dir = os.path.join(os.path.dirname(base_dir), "backend-api", "app", "models")
    os.makedirs(backend_models_dir, exist_ok=True)

    # 1. Dataset Generation & Splitting
    df = generate_synthetic_phishing_dataset(n_samples=3000, random_state=42)
    df.to_csv(os.path.join(data_dir, "phishing_dataset.csv"), index=False)
    
    X = df.drop(columns=['is_phishing'])
    y = df['is_phishing']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # 2. Train XGBoost Classifier
    print("[PhishLens-X] Training XGBoost Structural Risk Engine...")
    model = xgb.XGBClassifier(
        n_estimators=150,
        max_depth=4,
        learning_rate=0.08,
        subsample=0.8,
        colsample_bytree=0.8,
        eval_metric='logloss',
        random_state=42
    )
    
    model.fit(X_train, y_train)
    
    # Save model
    model_json_path = os.path.join(backend_models_dir, "phishlens_xgb.json")
    model.save_model(model_json_path)
    print(f"[PhishLens-X] Model saved to {model_json_path}")
    
    # 3. Model Evaluation
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]
    
    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred))
    rec = float(recall_score(y_test, y_pred))
    f1 = float(f1_score(y_test, y_pred))
    roc_auc = float(roc_auc_score(y_test, y_proba))
    
    cm = confusion_matrix(y_test, y_pred)
    tn, fp, fn, tp = cm.ravel()
    
    metrics_summary = {
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1_score": round(f1, 4),
        "roc_auc": round(roc_auc, 4),
        "confusion_matrix": {
            "true_negatives": int(tn),
            "false_positives": int(fp),
            "false_negatives": int(fn),
            "true_positives": int(tp)
        },
        "feature_importances": dict(zip(X.columns, [round(float(val), 4) for val in model.feature_importances_]))
    }
    
    with open(os.path.join(data_dir, "metrics_summary.json"), "w") as f:
        json.dump(metrics_summary, f, indent=2)
        
    with open(os.path.join(backend_models_dir, "metrics_summary.json"), "w") as f:
        json.dump(metrics_summary, f, indent=2)

    print(f"[PhishLens-X] Evaluation Results:")
    print(f"  Accuracy:  {acc*100:.2f}%")
    print(f"  Precision: {prec*100:.2f}%")
    print(f"  Recall:    {rec*100:.2f}%")
    print(f"  F1 Score:  {f1*100:.2f}%")
    print(f"  ROC-AUC:   {roc_auc:.4f}")
    
    # 4. Generate Visual Plots for LinkedIn Post 4
    plt.style.use('dark_background')
    
    # Plot 1: Confusion Matrix
    fig, ax = plt.subplots(figsize=(6, 5), facecolor='#0f172a')
    ax.set_facecolor('#0f172a')
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', cbar=False,
                xticklabels=['Legitimate', 'Phishing'],
                yticklabels=['Legitimate', 'Phishing'], ax=ax,
                annot_kws={"size": 16, "weight": "bold"})
    plt.title("PhishLens-X Confusion Matrix", fontsize=14, color='#f8fafc', pad=15, fontweight='bold')
    plt.xlabel("Predicted Class", fontsize=12, color='#cbd5e1', labelpad=10)
    plt.ylabel("Actual Class", fontsize=12, color='#cbd5e1', labelpad=10)
    plt.tight_layout()
    
    cm_path = os.path.join(artifacts_dir, "confusion_matrix.png")
    plt.savefig(cm_path, dpi=300, bbox_inches='tight')
    plt.savefig(os.path.join(data_dir, "confusion_matrix.png"), dpi=300, bbox_inches='tight')
    plt.close()
    
    # Plot 2: ROC-AUC Curve
    fpr, tpr, _ = roc_curve(y_test, y_proba)
    fig, ax = plt.subplots(figsize=(7, 5), facecolor='#0f172a')
    ax.set_facecolor('#0f172a')
    plt.plot(fpr, tpr, color='#38bdf8', lw=2.5, label=f'XGBoost Engine (AUC = {roc_auc:.4f})')
    plt.plot([0, 1], [0, 1], color='#64748b', lw=1.5, linestyle='--')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate', fontsize=12, color='#cbd5e1')
    plt.ylabel('True Positive Rate (Recall)', fontsize=12, color='#cbd5e1')
    plt.title('PhishLens-X ROC-AUC Evaluation Curve', fontsize=14, color='#f8fafc', fontweight='bold')
    plt.legend(loc="lower right", facecolor='#1e293b', edgecolor='#334155', fontsize=11)
    plt.grid(True, color='#334155', linestyle=':', alpha=0.6)
    plt.tight_layout()
    
    roc_path = os.path.join(artifacts_dir, "roc_auc_curve.png")
    plt.savefig(roc_path, dpi=300, bbox_inches='tight')
    plt.savefig(os.path.join(data_dir, "roc_auc_curve.png"), dpi=300, bbox_inches='tight')
    plt.close()

    # Plot 3: Feature Importances Bar Chart
    feat_imp = pd.Series(model.feature_importances_, index=X.columns).sort_values(ascending=True)
    fig, ax = plt.subplots(figsize=(8, 5), facecolor='#0f172a')
    ax.set_facecolor('#0f172a')
    feat_imp.plot(kind='barh', color='#10b981', ax=ax)
    plt.title('TAPIA XGBoost Structural Feature Importances', fontsize=14, color='#f8fafc', fontweight='bold')
    plt.xlabel('Relative Importance Score', fontsize=12, color='#cbd5e1')
    plt.grid(True, color='#334155', linestyle=':', alpha=0.6)
    plt.tight_layout()
    
    feat_path = os.path.join(artifacts_dir, "feature_importance.png")
    plt.savefig(feat_path, dpi=300, bbox_inches='tight')
    plt.savefig(os.path.join(data_dir, "feature_importance.png"), dpi=300, bbox_inches='tight')
    plt.close()
    
    print(f"[PhishLens-X] Visual plots saved successfully to {artifacts_dir}!")

if __name__ == "__main__":
    main()
