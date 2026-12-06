# استقرار بک‌اند GainTrack روی سرویس رایگان

هدف: اجرای API بدون نیاز به روشن ماندن کامپیوتر شخصی.

## گزینه‌ها (وضعیت ۲۰۲۶)

| گزینه | هزینه | همیشه روشن؟ | نکته |
| --- | --- | --- | --- |
| Render Free + Neon Free | ۰ | نه (بعد از ۱۵ دقیقه بی‌کاری می‌خوابد) | ساده‌ترین راه؛ اولین درخواست بعد از خواب ~۳۰–۶۰ ثانیه طول می‌کشد |
| Oracle Cloud Always Free (VM) | ۰ | بله | نیاز به کارت بانکی برای تأیید و راه‌اندازی دستی VM |
| Koyeb Free | ۰ | بعد از ۱ ساعت بی‌کاری می‌خوابد | برای فعال‌سازی حدود ۲۹ دلار هولد کارت لازم است |
| Fly.io / Railway | — | — | free tier واقعی ندارند (فقط اعتبار ناچیز) |

پیشنهاد پیش‌فرض: **Render Free برای اپ + Neon Free برای PostgreSQL**.

## مرحله ۱ — دیتابیس روی Neon

1. در <https://neon.com> ثبت‌نام کنید (بدون کارت).
2. یک پروژه و دیتابیس با نام `gaintrack` بسازید.
3. رشته اتصال (Connection string) را کپی کنید؛ چیزی شبیه:
   `postgresql://user:pass@ep-xxx.aws.neon.tech/gaintrack?sslmode=require`
4. همین مقدار را در متغیر `DATABASE_URL` سرویس Render قرار می‌دهیم.

`app/core/config.py` هم `DATABASE_URL` را قبول می‌کند و هم متغیرهای قدیمی `DB_*` را؛
پیشوند `postgresql://` هم به‌صورت خودکار به درایور `psycopg` نگاشت می‌شود.

## مرحله ۲ — دیپلوی روی Render

1. کد را در یک ریپازیتوری GitHub بگذارید.
2. در <https://render.com> → New → **Blueprint** → ریپو را انتخاب کنید.
   فایل `render.yaml` در ریشه ریپو سرویس `gaintrack-api` را می‌سازد (Docker، پلن free).
3. متغیر `DATABASE_URL` را با مقدار Neon تنظیم کنید.
4. بعد از دیپلوی، آدرس سرویس را بردارید، مثل `https://gaintrack-api.onrender.com`.
   سلامت سرویس: `https://<host>/health`.

نکته: پلن free رندر بعد از ۱۵ دقیقه بی‌کاری می‌خوابد. برای کم‌کردن تأخیر می‌توانید
یک پینگ رایگان (مثلاً cron-job.org) هر ۱۰ دقیقه روی `/health` بگذارید؛ ۷۵۰ ساعت
رایگان ماهانه برای یک سرویسِ همیشه‌بیدار کافی است.

## مرحله ۳ — ساخت جدول‌ها (نیاز به تأیید صریح)

روی دیتابیس تازه هیچ جدولی وجود ندارد. اجرای مایگریشن باید با تأیید شما انجام شود:

```bash
cd backend
DATABASE_URL='postgresql://...' .venv/bin/alembic upgrade head
```

## مرحله ۴ — ورود داده غذاها

```bash
cd backend
DATABASE_URL='postgresql://...' .venv/bin/python scripts/seed_foods.py
```

## مرحله ۵ — بیلد مجدد اپ اندروید

آدرس API در زمان بیلد داخل اپ ثابت می‌شود، پس بعد از هر تغییر آدرس باید دوباره بیلد شود:

```bash
EXPO_PUBLIC_API_URL='https://<host>/api/v1' bash frontend/scripts/build-android.sh
```

## متغیرهای محیطی سرویس

| نام | الزامی | توضیح |
| --- | --- | --- |
| `DATABASE_URL` | بله (یا `DB_*`) | رشته اتصال PostgreSQL |
| `CORS_ORIGINS` | خیر | لیست جدا‌شده با کاما؛ پیش‌فرض `http://localhost:8081` |
| `PORT` | خودکار | پلتفرم مقدار می‌دهد؛ Dockerfile از آن استفاده می‌کند |
