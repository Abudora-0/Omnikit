<div dir="rtl">

# OmniKit

[English](../../README.md) · العربية

مجموعة أدوات للصور وملفات PDF والنصوص يمكنك استضافتها بنفسك. أدوات تنزيل الفيديو والصوت تعمل على خادمك الخاص فقط.

الموقع: [omniikit.vercel.app](https://omniikit.vercel.app)

هذه ترجمة مختصرة. التفاصيل الكاملة في [ملف README بالإنجليزية](../../README.md).

## ماذا يفعل

- 46 أداة، تعمل منها 45 حاليًا. أداة Unlock PDF لم تجهز بعد.
- تغيير حجم الصور وصيغتها وألوانها، وإزالة الخلفية.
- دمج ملفات PDF وتقسيمها وتدويرها وضغطها. الملفات المحمية بكلمة مرور مرفوضة.
- تحويل الملفات الصوتية إلى MP3 أو WAV، وإزالة الضجيج من الكلام، وتحسين تسجيلات الصوت. كل ذلك داخل المتصفح.
- رموز QR وأدوات JSON وBase64 وأدوات نصية أخرى.
- على خادمك: التنزيل من YouTube وInstagram وTikTok وX وReddit وSpotify.

## التشغيل على خادمك

</div>

```bash
git clone https://github.com/Abudora-0/omnikit.git
cd omnikit
cp .env.example .env
touch services/worker/cookies.txt
docker compose up -d --build
```

<div dir="rtl">

قبل التشغيل، اضبط `ACCESS_PASSWORD` في ملف `.env`. بدونها يستطيع أي شخص يعرف العنوان استخدام خادمك. ضع الخادم خلف HTTPS.

أدوات التنزيل للاستخدام الشخصي فقط، وقد يخالف استخدامها شروط تلك المواقع أو قوانين حقوق النشر.

## الرخصة

MIT

</div>
