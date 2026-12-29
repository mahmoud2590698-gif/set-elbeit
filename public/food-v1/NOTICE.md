# نموذج تمييز أطباق الطعام

الملف `model.onnx` أوزان MobileNetV2 مدرَّبة على Food-101 وأُعيد تصديرها إلى ONNX.
المصدر الأصلي: https://github.com/AlexKoff88/mobilenetv2_food101 و https://huggingface.co/AlexKoff88/mobilenet_v2_food101 بترخيص Apache-2.0.
ملف ONNX المنشور هناك ناقص، لذلك استُخدمت إعادة التصدير الموثّقة في https://github.com/WuQiangJP/food-prediction (SHA-256 `4e027088e8e0779308ab3ed8dcb7f3f8d0f50fd4ba665ec670b07beffd6abce5`).

الاستشهاد:
Bossard, L., Guillaumin, M. and Van Gool, L. Food-101 – Mining Discriminative Components with Random Forests. ECCV 2014.

صور Food-101 نفسها غير مضمّنة. التعرّف مساعدة للمراجعة وليس حكمًا على صلاحية الطعام أو مكوّناته.
تشغيل النموذج داخل المتصفح يستخدم ONNX Runtime Web بترخيص MIT وحقوق Microsoft.
