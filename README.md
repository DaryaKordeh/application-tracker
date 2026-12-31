<img src="screenshot/desktop.png" width="500">


# Darya-application-tracker
اپ ساده برای مدیریت درخواست‌های کارشناسی ارشد: دانشگاه، ددلاین، وضعیت و مدارک.
ساخته‌شده با HTML، CSS و Vanilla JavaScript؛ داده‌ها در `localStorage` همان مرورگر ذخیره می‌شوند.

## اجرا

فایل `index.html` را در مرورگر باز کنید. نصب یا build لازم نیست.
(فونت Vazirmatn از CDN بارگذاری می‌شود؛ بدون اینترنت فونت سیستم استفاده می‌شود.)

## ساختار

```
index.html      ساختار صفحه
style.css       ظاهر، حالت تیره و چیدمان responsive
app.js          منطق برنامه و ذخیره‌سازی
tests/test.py   تست خودکار با Playwright
screenshots/    تصاویر
```


### ویژگی‌ها

| ویژگی | توضیح | وضعیت تست |
|---|---|---|
| افزودن | دانشگاه، برنامه، ددلاین، وضعیت، مدارک | 
| ویرایش | با همان فرم | |
| حذف | همراه با تأیید | 
| فیلتر وضعیت | ۵ وضعیت و «همه»، با شمارنده | 
| ذخیره محلی | ماندگاری بعد از رفرش | 
| داده خراب | نمایش هشدار به‌جای از کار افتادن | 
| Responsive | بدون اسکرول افقی در عرض 375px | 
| مرتب‌سازی و شمارش معکوس | نزدیک‌ترین ددلاین اول؛ قرمز برای ۱۴ روز یا کمتر | بررسی چشمی |

### نمونه خروجی

داده ذخیره‌شده در کلید `darya-applications` (نمونه، دانشگاه‌ها فرضی‌اند):

```json
[
  {
    "id": "s1",
    "university": "دانشگاه نمونه آلمان",
    "program": "MSc Computer Science",
    "deadline": "2027-01-06",
    "status": "preparing",
    "docs": ["cv", "transcript", "passport"]
  }
]
```

خروجی تست:

```
add PASS
persist PASS
edit PASS
filter PASS
delete PASS
delete persists PASS
sample PASS
no horizontal scroll at 375px PASS
corrupt data PASS
errors []
```

### اسکرین‌شات

دسکتاپ:

![نمای دسکتاپ](screenshots/desktop.png)

موبایل:

<img src="screenshots/mobile.png" alt="نمای موبایل" width="300">

### دمو

برای دموی آنلاین در GitHub: `Settings → Pages → Deploy from a branch → main / (root)`

## تست

```bash
pip install playwright
playwright install chromium
python tests/test.py
```

## محدودیت‌ها

- داده‌ها فقط در همان مرورگر و دستگاه می‌مانند و با پاک کردن داده مرورگر حذف می‌شوند.
- فایل مدارک آپلود نمی‌شود؛ فقط آماده بودن آن‌ها ثبت می‌شود.
- تاریخ‌ها میلادی هستند.
