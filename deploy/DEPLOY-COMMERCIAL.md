# دليل الإطلاق التجاري — ست البيت (Web PWA + Licensing + Stores)

## 1) تفعيل بوابة الدفع وخادم التحقق الخفيف (Cloudflare Worker)
1. انشر العامل الخفيف في `deploy/license-worker`:
   ```bash
   cd deploy/license-worker
   npx wrangler secret put LICENSE_SECRET
   npx wrangler secret put ADMIN_TOKEN
   npx wrangler deploy
   ```
2. أضف رابط العامل في متغير بيئة البناء `VITE_LICENSE_API_URL` (مثل `https://set-elbeit-license-worker.<account>.workers.dev`)، واضبط `VITE_COMMERCIAL_LIVE=1` لإخفاء أزرار المعاينة التجريبية تلقائياً وإلزام التحقق الصارم عبر الخادم.
3. أضف روابط الدفع الفعلية (Paymob / Moyasar / Lemon Squeezy / Gumroad) في حقل `checkoutUrl` لكل باقة في `src/shell/commercial.ts` وقم بتعيين `checkoutConfigured: true`.
4. عند نجاح الدفع في Paymob أو Lemon Squeezy، استدعِ `POST /issue` باستخدام `ADMIN_TOKEN` لإصدار كود التفعيل وإرساله للمشترية بالبريد أو الواتساب.

## 2) تغليف المتاجر (Google Play / App Store via Capacitor)
عند الرغبة في النشر على Google Play أو App Store:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init "ست البيت" "com.setelbeit.app" --web-dir=dist
npm run build
npx cap add android
npx cap add ios
npx cap sync
```
ملاحظة: متاجر Google Play وApple App Store تشترط استخدام In-App Purchases (Play Billing / StoreKit) للاشتراكات داخل التطبيق بدلاً من روابط الدفع الخارجية.
