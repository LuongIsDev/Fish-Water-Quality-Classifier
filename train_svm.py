import os
import time
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import joblib

from sklearn.model_selection import train_test_split, learning_curve
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.svm import SVC
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix, roc_curve, auc

MODEL_NAME = "SVM"
EVAL_DIR = f"danh_gia/{MODEL_NAME}"
MODEL_SAVE_DIR = f"saved_models/{MODEL_NAME}"

os.makedirs(EVAL_DIR, exist_ok=True)
os.makedirs(MODEL_SAVE_DIR, exist_ok=True)

def load_data(file_path):
    print(">>> 1. Đang tải dữ liệu...")
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Không tìm thấy file {file_path}.")
    df = pd.read_csv(file_path)
    
    # Subsampling for SVM to avoid extremely long training times
    if len(df) > 15000:
        print(f"Dataset is large ({len(df)} rows). Subsampling to 15000 rows for SVM to train in a reasonable time.")
        df = df.sample(n=15000, random_state=42)
        
    target_col = 'label' if 'label' in df.columns else 'Potability'
    cols_to_drop = [col for col in ['station', 'Date', 'Time'] if col in df.columns]
    df = df.drop(columns=cols_to_drop)
    return df, target_col

def visualize_data(df, target_col):
    """Trực quan hóa dữ liệu trước huấn luyện"""
    print(">>> 2. Xóa outliers và trực quan (nếu cần)...")
    plt.figure(figsize=(6,4))
    sns.countplot(data=df, x=target_col, palette='viridis')
    plt.title("Phân bố nhãn")
    plt.savefig(f"{EVAL_DIR}/data_distribution.png")
    plt.close()

def preprocess_data(df, target_col):
    print(">>> 3. Tiền xử lý dữ liệu (Imputation & Scaling)...")
    X = df.drop(columns=[target_col])
    y = df[target_col]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    imputer = SimpleImputer(strategy='median')
    X_train_imputed = imputer.fit_transform(X_train)
    X_test_imputed = imputer.transform(X_test)
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train_imputed)
    X_test_scaled = scaler.transform(X_test_imputed)
    
    joblib.dump(imputer, f"{MODEL_SAVE_DIR}/{MODEL_NAME}_imputer.pkl")
    joblib.dump(scaler, f"{MODEL_SAVE_DIR}/{MODEL_NAME}_scaler.pkl")
    return X_train_scaled, X_test_scaled, y_train, y_test

def train_model(X_train, y_train):
    print(">>> 4. Đang huấn luyện SVM...")
    start_time = time.time()
    
    model = SVC(kernel='rbf', C=1.0, random_state=42, probability=True)
    model.fit(X_train, y_train)
    
    time_taken = time.time() - start_time
    print(f"Hoàn thành trong {time_taken:.2f} giây.")
    joblib.dump(model, f"{MODEL_SAVE_DIR}/{MODEL_NAME}_model.pkl")
    return model, time_taken

def plot_learning_progress(model, X_train, y_train):
    """Vẽ Learning Curve (đóng vai trò xem tiến trình hội tụ như Epoch Loss đối với SVM)"""
    print(">>> 5. Tính toán Learning Curve (Train Loss/Score Progress)...")
    
    # Giảm CV xuống 2 cho SVM để chạy nhanh hơn khi tính learning_curve
    train_sizes, train_scores, val_scores = learning_curve(
        model, X_train, y_train, cv=2, n_jobs=-1, 
        train_sizes=np.linspace(0.1, 1.0, 5), scoring='accuracy'
    )
    
    train_scores_mean = np.mean(train_scores, axis=1)
    val_scores_mean = np.mean(val_scores, axis=1)
    
    plt.figure(figsize=(8,5))
    plt.plot(train_sizes, train_scores_mean, 'o-', color='r', label='Training score')
    plt.plot(train_sizes, val_scores_mean, 'o-', color='g', label='Cross-validation score')
    plt.title(f"Learning Curve ({MODEL_NAME}) - Train/Val Progress")
    plt.xlabel('Training examples')
    plt.ylabel('Score (Accuracy)')
    plt.legend(loc="best")
    plt.grid(True)
    plt.savefig(f"{EVAL_DIR}/training_progress_loss_curve.png")
    plt.close()

def evaluate_and_save_results(model, X_test, y_test, time_taken):
    print(">>> 6. Đánh giá và lưu các thang đo...")
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1] if hasattr(model, 'predict_proba') else None
    
    report = classification_report(y_test, y_pred)
    acc = accuracy_score(y_test, y_pred)
    with open(f"{EVAL_DIR}/metrics_report.txt", "w", encoding='utf-8') as f:
        f.write(f"MODEL: {MODEL_NAME}\n")
        f.write(f"Thời gian huấn luyện: {time_taken:.2f} s\n")
        f.write(f"Độ chính xác (Accuracy): {acc:.4f}\n\n")
        f.write("Báo cáo phân loại (Classification Report):\n")
        f.write(report)
    
    plt.figure(figsize=(5,4))
    sns.heatmap(confusion_matrix(y_test, y_pred), annot=True, fmt='d', cmap='Blues')
    plt.title(f"Confusion Matrix ({MODEL_NAME})")
    plt.savefig(f"{EVAL_DIR}/confusion_matrix.png")
    plt.close()
    
    if y_prob is not None:
        fpr, tpr, _ = roc_curve(y_test, y_prob)
        plt.figure(figsize=(6,5))
        plt.plot(fpr, tpr, color='orange', label=f'ROC curve (AUC = {auc(fpr, tpr):.2f})')
        plt.plot([0, 1], [0, 1], color='navy', linestyle='--')
        plt.title(f"ROC Curve ({MODEL_NAME})")
        plt.legend(loc="lower right")
        plt.savefig(f"{EVAL_DIR}/roc_curve.png")
        plt.close()

if __name__ == "__main__":
    filepath = 'Dataset2222222.csv'
    df, target_col = load_data(filepath)
    visualize_data(df, target_col)
    X_train, X_test, y_train, y_test = preprocess_data(df, target_col)
    model, time_taken = train_model(X_train, y_train)
    plot_learning_progress(model, X_train, y_train)
    evaluate_and_save_results(model, X_test, y_test, time_taken)
    print(f"\n=> Tất cả kết quả của {MODEL_NAME} đã lưu tại thư mục: {EVAL_DIR}/")
