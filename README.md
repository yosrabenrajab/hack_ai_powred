# ⚡ دليل التشغيل السريع لمشروع LearnWithAI

اتبع هذه الخطوات لتشغيل المشروع على جهازك بأسرع وقت.

## 1. 🧠 تشغيل الذكاء الاصطناعي (LM Studio)
1.  افتح برنامج **LM Studio**.
2.  تأكد من تحميل واختيار نموذج **`qwen3 1.7b`**.
3.  اذهب لتبويب الخادم (Server) واضغط **Start Server**.

## 2. 🗄️ إعداد قاعدة البيانات
1.  قم بإنشاء قاعدة بيانات PostgreSQL جديدة باسم **`learnwithai`** بالطريقة التي تفضلها (pgAdmin أو سطر الأوامر).

```important
    **هام جداً:** اذهب للملف `learnwithai_backend/learnwithai/settings.py` وتأكد أن إعدادات `DATABASES` (اسم المستخدم وكلمة المرور) تتطابق مع إعدادات جهازك.
```

## 3. 🐍 تهيئة الخلفية (Backend)
افتح نافذة **Terminal** في مجلد `learnwithai_backend` ونفذ الأوامر التالية بالترتيب:

1.  **تثبيت المكتبات:**
    ```powershell
    pip install -r requirements.txt
    ```
2.  **بناء قاعدة البيانات:**
    ```powershell
    python manage.py migrate
    ```
3.  **إضافة بيانات تجريبية:**
    ```powershell
    python manage.py seed_data
    ```

    سوف يتم أضافة بيانات تجريبية لمستخدم جديد ودرسين تجريبيين:
    
    ```important
        - المستخدم: testuser
        - كلمة المرور: password123
    ```
---

## 4. ⚛️ تهيئة الواجهة (Frontend)
افتح نافذة **Terminal جديدة** في مجلد `learnwithai-frontend` ونفذ:

```powershell
npm install
```

---

## ▶️ تشغيل النظام (هام: استخدم 3 نوافذ منفصلة)

يجب أن تفتح **3 نوافذ Terminal مختلفة** وتبقيها مفتوحة ليعمل النظام:

**النافذة 1 (Backend API):**
*(داخل مجلد `learnwithai_backend`)*
```powershell
python manage.py runserver
```

**النافذة 2 (AI Worker):**
*(داخل مجلد `learnwithai_backend`)*
```powershell
python manage.py qcluster
```

**النافذة 3 (Frontend UI):**
*(داخل مجلد `learnwithai-frontend`)*
```powershell
npm run dev
```

---

**الرابط:**
*   الموقع: `http://localhost:5173`