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

## Features
- Recipe ingredient costing with gram-to-kilogram and millilitre-to-litre conversion.
- Per-batch overhead, portion costing, target cost percentage, and suggested selling price.
- Ingredient inventory and low-stock threshold, measured in kg, litres or pieces.
- Receipt, usage and waste movements with historical recorded costs and stock checks.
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
This is a first release, designed for individual workstations. Data is saved in browser localStorage, not synced across devices. Clearing browser data removes it; export backups regularly. If localStorage is unavailable, the application shows a warning. Stock deductions are manual; saving a recipe does not deduct stock. Inventory valuation uses current recorded costs, not FIFO or weighted-average accounting. Sample data is illustrative and not a claim about actual users or restaurant usage.

## Tests
Run the included calculation and validation tests with Node.js 18+:
```sh
node test.mjs
```

## Contributing
Report issues with reproducible steps and sample data that does not contain confidential kitchen or personal information. Pull requests are welcome; include a test for calculation changes.

## License
MIT — see LICENSE.
