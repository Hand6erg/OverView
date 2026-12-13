# OverView 📊

Min personlige stats-skærm. Kører 24/7 på en Raspberry Pi med en lille skærm og viser live data om mig:
top ranks fra gaming, træningsstats fra [Løft](https://github.com/Hand6erg/workout-tracker) og mere med tiden.

- Rigtig version: https://hand6erg.github.io/OverView/
- Testversion: https://hand6erg.github.io/OverView/staging/

## Kom i gang (for udviklere)
```bash
npm install
npm run dev        # lokal udvikling
npm run check      # typecheck + tests + build + browsertests
```

## Raspberry Pi (kiosk)
Åbn siden i Chromium i fuld skærm, fx ved opstart:
```bash
chromium-browser --kiosk --noerrdialogs --disable-infobars https://hand6erg.github.io/OverView/
```
