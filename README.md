# ![Currency Calculator](https://readme-typing-svg.demolab.com/?font=Fira+Code&weight=600&size=32&duration=1600&pause=3000&color=38966F&vCenter=true&repeat=false&width=430&height=56&lines=Currency+Calculator)

**Fast Currency Change** — O‘zbekiston Markaziy bankining rasmiy kurslari asosida ishlaydigan valyuta kalkulyatori. Masalan, 100 AQSH dollari qancha so‘m yoki yevro bo‘lishini bilish uchun summani kiriting va ikkita valyutani tanlang. Natija darhol o‘zgaradi. **⇄** tugmasi hisoblash yo‘nalishini almashtiradi.

## Localhostda ishga tushirish

1. Kompyuteringizga **Node.js 24 LTS** o‘rnating. npm u bilan birga o‘rnatiladi.
2. Loyiha papkasini oching. Terminalda `package.json` joylashgan papkaga o‘tib, quyidagi buyruqlarni bajaring.

   ```sh
   npm install
   npm run dev
   ```

3. Terminalda `Local` yonida chiqqan manzilni brauzerda oching. Standart manzil — [localhost:3000](http://localhost:3000).

Keyingi safar saytni ishga tushirish uchun `npm run dev` kifoya. Tayyor versiyani tekshirish uchun `npm run build`, so‘ng `npm run preview` buyrug‘ini bajaring.

## Kurslar qayerdan olinadi?

Kalkulyator O‘zbekiston Markaziy bankining ochiq JSON xizmatidan foydalanadi. API kaliti talab qilinmaydi. Har bir yozuvda valyuta kodi, kursi, shu kurs nechta birlik uchun berilgani va amal qilish sanasi keladi. Jadvalda valyutani nomi yoki kodi bo‘yicha qidirish mumkin. [Rasmiy JSON ma’lumotlari](https://cbu.uz/uz/arkhiv-kursov-valyut/json/) · [API hujjatlari](https://cbu.uz/uz/arkhiv-kursov-valyut/veb-masteram/)

Sahifa ochilganda, unga qaytilganda, internet qayta ulanganda va sahifa ochiq turganida har 30 daqiqada kurslar tekshiriladi. **Yangilash** tugmasi bilan ham tekshirish mumkin. **Kurs sanasi** Markaziy bank e’lon qilgan kurs qaysi kundan amal qilishini bildiradi.

Agar manba javob bermasa, kalkulyator brauzerda saqlangan oxirgi kursdan foydalanadi. Birinchi tashrifda saqlangan ma’lumot bo‘lmasa, ilovaga kiritilgan yettita arxiv kursi ishlatiladi. Hisoblashda qaysi kurs ishlatilganini natija ostidagi belgi va sanadan bilib olasiz.

## Natija qanday hisoblanadi?

Avval har bir valyutaning **1 birligi necha so‘m** turishi aniqlanadi. Masalan, kurs 100 birlik uchun berilgan bo‘lsa, dastur uni 100 ga bo‘ladi. Keyin kiritilgan summani boshlang‘ich valyutaning birlik kursiga ko‘paytirib, tanlangan valyutaning birlik kursiga bo‘ladi.

```text
1 birlik kursi = Rate / Nominal
Natija = summa × boshlang‘ich valyuta birlik kursi / tanlangan valyuta birlik kursi
```

So‘mning birlik kursi 1 ga teng. Bank kassasidagi yakuniy summa sotib olish yoki sotish kursi va komissiyaga qarab farq qilishi mumkin.
