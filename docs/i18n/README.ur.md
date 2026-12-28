<div dir="rtl">

# OmniKit

[English](../../README.md) · اردو

تصاویر، PDF اور متن کے اوزاروں کا ایک مجموعہ، جسے آپ اپنے سرور پر بھی چلا سکتے ہیں۔ ویڈیو اور آڈیو ڈاؤن لوڈر صرف آپ کے اپنے سرور پر چلتے ہیں۔

ویب سائٹ: [omniikit.vercel.app](https://omniikit.vercel.app)

یہ مختصر ترجمہ ہے۔ مکمل تفصیل [انگریزی README](../../README.md) میں ہے۔

## یہ کیا کرتا ہے

- کل 43 ٹولز، جن میں سے 42 کام کرتے ہیں۔ Unlock PDF ابھی تیار نہیں۔
- تصویر کا سائز، فارمیٹ اور رنگ بدلیں، اور پس منظر ہٹائیں۔
- PDF کو جوڑیں، الگ کریں، گھمائیں اور چھوٹا کریں۔ پاس ورڈ والی فائلیں قبول نہیں ہوتیں۔
- QR کوڈ، JSON، Base64 اور دوسرے متنی اوزار۔
- اپنے سرور پر YouTube، Instagram، TikTok، X، Reddit اور Spotify سے ڈاؤن لوڈ۔

## اپنے سرور پر چلانا

</div>

```bash
git clone https://github.com/Abudora-0/omnikit.git
cd omnikit
cp .env.example .env
touch services/worker/cookies.txt
docker compose up -d --build
```

<div dir="rtl">

چلانے سے پہلے `.env` میں `ACCESS_PASSWORD` ضرور رکھیں۔ اس کے بغیر جسے بھی پتہ معلوم ہو وہ آپ کا سرور استعمال کر سکتا ہے۔ سرور کو HTTPS کے پیچھے رکھیں۔

ڈاؤن لوڈر صرف ذاتی استعمال کے لیے ہیں۔ ان سے متعلقہ سائٹوں کی شرائط یا کاپی رائٹ قانون کی خلاف ورزی ہو سکتی ہے۔

## لائسنس

MIT

</div>
