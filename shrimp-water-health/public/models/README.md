# 📦 Đặt model ONNX vào đây

Sau khi convert từ `.pkl` sang `.onnx` (xem `convert_to_onnx.py` ở thư mục gốc),
copy 3 file sau vào thư mục này:

```
public/models/AdaBoost_imputer.onnx
public/models/AdaBoost_scaler.onnx
public/models/AdaBoost_model.onnx
```

App sẽ tự động fetch chúng tại runtime qua `/models/*.onnx`.

> Nếu bạn muốn merge cả 3 thành 1 file ONNX duy nhất (pipeline) thì đổi tên
> thành `AdaBoost_pipeline.onnx` và sửa `src/lib/predict.ts` cho phù hợp.
