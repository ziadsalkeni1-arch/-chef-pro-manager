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

## Version 1.4 — Culinary academy / الأكاديمية والمكتبة

The **Academy** workspace is a personal library for lesson books and files. Add a PDF, DOC, or DOCX (up to 50 MB per file), choose a culinary category, add lesson/chapter details and study notes, then mark each file as not started, studying, or completed. Filter by category, progress, and text. PDF files can be opened locally; all files can be downloaded.

Files and metadata are saved in the current browser's IndexedDB, separately from kitchen data. They are not uploaded to the server, not publicly shared, and not included in the kitchen JSON backup. Browser data clearing deletes the local library; keep the original documents.

من قسم الأكاديمية ارفع كتاب الدروس أو ملف PDF أو Word، وصنّفه وأضف ملاحظاتك وحالة تقدمك. الملفات محفوظة على الجهاز فقط؛ احتفظ بالنسخ الأصلية. يمكن تنزيل الملفات وفتح PDF في المتصفح.

## Version 1.3 — Chef advisor / مساعد الشيف

The advisor uses the current local kitchen records to prioritize high food cost, missing sales prices, low stock and recorded waste. Ask a supported question in Arabic or English, select a recipe to see the largest cost contributors and target price, simulate a supplier discount without changing your inventory, or consolidate purchasing with an unconfirmed production plan. Waste analysis uses logged movements for a selected period.

المساعد التحليلي يعمل محليًا بقواعد وحسابات واضحة دون الاتصال بنموذج ذكاء اصطناعي أو إرسال البيانات إلى خادم. اختر الوصفة وحلل تكلفتها، جرّب تخفيض سعر المورد، وراجع نواقص المخزون والهدر. لا يمثل ميزانية كاملة أو توقعًا مضمونًا للربح. النتائج تعتمد على دقة البيانات المدخلة.

## Version 1.2 — Chef calculators / حاسبات الشيف

The dedicated **Calculators** screen contains 22 real-time, bilingual tools. Select a category or calculator, edit the inputs, and copy its results. Inputs are independent of inventory and do not deduct stock. Each calculator provides labeled units; invalid or impossible inputs show an error instead of misleading values.

**Kitchen techniques:** roux, recipe scaling, buffet portions, brine concentration, stock/sauce reduction, and concentrate dilution.

**Food cost and business:** portion cost and target selling price, edible yield (AP/EP), purchase quantity from yield, two-stage trim and cooking loss, pack/unit cost, supplier comparison, period food cost, break-even portions, and user-entered price tax.

**Baking and pastry:** baker’s percentages, pizza dough balls, gelatin dosage, and sugar syrup composition.

**Conversions:** weight, volume (explicit US customary measures), and temperature.

في قسم **الحاسبات** اختر حاسبة الرو أو أي حاسبة تقنية. تظهر النتائج فوراً بعد تغيير المقادير. نسبة الرو التقليدية 1:1 بالوزن، ويمكن تعديل جرعة الدقيق لكل لتر ونسبة الدهن. يمكنك حساب عائد التنظيف والطهي والمشتريات، تكاليف الحصص، المقادير عند تغيير عدد الضيوف، الترطيب وكرات العجين والمحلول الملحي. القيم الافتراضية أمثلة توضيحية وليست وصفات معتمدة أو حدود سلامة غذائية.

### Formula examples
- Roux: 5 L × 50 g flour/L = 250 g flour; a 1:1 fat-to-flour ratio gives 250 g fat and 500 g total roux.
- Edible yield: 7.5 kg edible from 10 kg purchased = 75% yield. With a SAR 22/kg purchase price, edible cost is SAR 22 ÷ 0.75 ≈ SAR 29.33/kg.
- Buffet: 50 guests × 1 portion × 1.10 contingency = 55 portions. At 180 g each, the prepared quantity is 9.9 kg.
- Brine: water-basis 3% using 5 kg water requires 150 g salt; if 3% means final-solution mass instead, the salt amount is approximately 154.639 g.
- Food cost: SAR 135 batch cost / 10 portions = SAR 13.50 per portion; a 30% target cost gives a SAR 45 net selling price.

### Culinary references
- [Professional Cooking, Chapter 9 (Escoffier educational resource)](https://resources.escoffier.edu/textbooks/gisslen/professional_cooking_09.pdf) — conventional equal-weight roux and the reduced thickening power of browned flour.
- [Culinary Institute of America — Kitchen Calculations](https://www.ciachef.edu/uploadedFiles/Pages/Admissions_and_Financial_Aid/Educators/Educational_Materials/Technique_of_the_Quarter/techniques-calculations.pdf) — as-purchased and edible-portion cost concepts.
- [Texas Education Agency — Culinary Math Formulas](https://www.txcte.org/sites/default/files/resources/documents/Culinary-Math-Formulas.pdf) — quantity scaling and food-cost mathematics.

These independent calculators are educational and planning tools, not validated food-preservation procedures, tax advice, or an accounting system.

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
Run the included culinary formula, costing, production, backup validation, shortage and simulated-DOM rendering tests with Node.js 18+:
```sh
node test.mjs
```

## Quality assurance
The test suite checks all 22 calculator formulas, invalid input handling, cost and production logic, and initial screen rendering with a simulated DOM. Full desktop/mobile browser interaction, printing and multi-tab concurrency have not yet been comprehensively tested. Do not treat the tool as a financial accounting or food-safety compliance system.

## Contributing
Report issues with reproducible steps and sample data that does not contain confidential kitchen or personal information. Pull requests are welcome; include a test for calculation changes.

## License
MIT — see LICENSE.
