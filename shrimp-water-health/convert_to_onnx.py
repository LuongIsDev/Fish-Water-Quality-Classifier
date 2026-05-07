import os
import joblib
from sklearn.pipeline import Pipeline
from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType

# Cấu hình đường dẫn
MODEL_DIR = "../saved_models/AdaBoost"
OUT_PATH = "public/models/AdaBoost_pipeline.onnx"
os.makedirs("public/models", exist_ok=True)

# 1. Load các file đã lưu từ quá trình train
# Chú ý: joblib.load thay vì pickle.load
imputer = joblib.load(os.path.join(MODEL_DIR, "AdaBoost_imputer.pkl"))
scaler = joblib.load(os.path.join(MODEL_DIR, "AdaBoost_scaler.pkl"))
model = joblib.load(os.path.join(MODEL_DIR, "AdaBoost_model.pkl"))

# 2. Xây dựng lại Pipeline (Giống hệt logic lúc bạn train)
pipeline = Pipeline([
    ('imputer', imputer),
    ('scaler', scaler),
    ('model', model)
])

# 3. Định nghĩa kiểu dữ liệu đầu vào (7 đặc trưng như bạn đã xác định)
# [NITRATE, PH, AMMONIA, TEMP, DO, TURBIDITY, MANGANESE]
initial_type = [("input", FloatTensorType([None, 7]))]

# 4. Convert toàn bộ Pipeline sang ONNX
print(">>> Đang convert Pipeline sang ONNX...")
onx = convert_sklearn(pipeline, initial_types=initial_type, target_opset=15)

# 5. Lưu file
with open(OUT_PATH, "wb") as f:
    f.write(onx.SerializeToString())

print(f"✅ Thành công! Model đã lưu tại: {OUT_PATH}")