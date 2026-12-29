# Chef Pro Manager 🍽️
A bilingual, offline-first kitchen management tool for chefs and small restaurants.

**العربية** — تطبيق مفتوح المصدر للشيفات والمطاعم الصغيرة، لحساب تكاليف الوصفات، والتسعير، وإدارة المخزون والهدر.

## Start using it / التشغيل
Open `index.html` in a recent desktop or mobile browser. No installation, backend, dependencies or API keys are needed. To run from a local web server:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Set the preferred language from the header. Sample data is clearly marked; clear it in Settings before entering real kitchen data.

افتح ملف `index.html` في المتصفح، واختر العربية أو English. من الإعدادات امسح البيانات التجريبية ثم أضف المواد الأولية الفعلية. احفظ نسخة JSON احتياطية بانتظام.

## Version 1.1 — production planning / تخطيط الإنتاج
Plan a catering event, hotel buffet, or meal service using multiple recipes:
1. Open **Production** and name the batch.
2. Select recipes and enter the required portions for each.
3. Review the consolidated shopping and prep list, stock shortages, and estimated costs.
4. Print the per-dish prep list if needed.
5. Confirm production only when ingredients are actually issued. The application deducts every required ingredient and records usage and a production batch together. If any ingredient is short, it records nothing.

من شاشة **الإنتاج** حدّد أطباق البوفيه أو المناسبة وعدد حصص كل طبق. تظهر المقادير لكل طبق، وإجمالي المواد والتكاليف والنواقص. يمكنك طباعة قائمة التحضير. بعد صرف المواد فعليًا اضغط تأكيد الإنتاج؛ يُخصم المخزون وتُسجل الحركات والدفعة. لا يتم الخصم إذا كان المخزون غير كافٍ.

**Example:** scaling 6 portions of chicken kabsa to 50 uses 50/6 times the recipe quantities; 1.5 kg of chicken becomes 12.5 kg. Combining kabsa and another chicken recipe automatically totals both chicken requirements.

## Features
- Recipe ingredient costing with gram-to-kilogram and millilitre-to-litre conversion.
- Per-batch overhead, portion costing, target cost percentage, and suggested selling price.
- Ingredient inventory and low-stock threshold, measured in kg, litres or pieces.
- Receipt, usage and waste movements with historical recorded costs and stock checks.
- Multi-recipe production planning, per-dish scaled prep sheets, combined ingredient requirements, shortage checks, and confirmed stock deductions with production history.
- Arabic RTL and English UI, mobile layout, browser-local data and JSON backup/restore.

## Cost methodology
- Ingredient cost = amount in base unit × cost per base unit.
- Batch cost = sum of ingredient costs + additional batch cost.
- Portion cost = batch cost ÷ portions.
- Suggested selling price = portion cost ÷ (target cost percentage / 100).
- Cost percentage = portion cost ÷ actual selling price × 100.
- Contribution after cost = selling price − portion cost; this is **not net profit**.
- Waste value is captured using the ingredient price at recording time.

Currency is SAR. The application does not compute VAT, labour, rent, yield losses or other overhead automatically. Include applicable extra costs manually; use edible quantities and appropriate purchase-cost/yield adjustments.

## Data and limitations
This is an early release, designed for individual workstations. Data is saved in browser localStorage, not synced across devices. Clearing browser data removes it; export backups regularly. If localStorage is unavailable, the application shows a warning. Saving a recipe or previewing a production plan does not deduct stock. Confirmed production deducts stock based on the calculated recipe requirements; manual movements remain available. Recipe and overhead costs scale linearly. Combined production quantities round up to a millionth of a base stock unit; production history records estimated costs, not actual sales. Existing v1.0 backups are migrated without dropping ingredients, recipes or movements. Inventory valuation uses current recorded costs, not FIFO or weighted-average accounting. Sample data is illustrative and not a claim about actual users or restaurant usage.

## Tests
Run the included costing, production, backup validation, shortage and simulated-DOM rendering tests with Node.js 18+:
```sh
node test.mjs
```

## Quality assurance
The test suite checks calculation logic and initial screen rendering with a simulated DOM. Full desktop/mobile browser interaction, printing and multi-tab concurrency have not yet been comprehensively tested. Do not treat the tool as a financial accounting or food-safety compliance system.

## Contributing
Report issues with reproducible steps and sample data that does not contain confidential kitchen or personal information. Pull requests are welcome; include a test for calculation changes.

## License
MIT — see LICENSE.
