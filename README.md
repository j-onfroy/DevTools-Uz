# DevTools.uz

> O'zbek dasturchilari uchun birinchi DevTools platformasi — JSON, JWT, Base64, Hash va boshqa kundalik tool'lar **o'zbek tilida** tushuntirish bilan.

## Loyiha haqida

Asosiy g'oya — har bir tool yonida **"Bu nima?"** va **"Qachon kerak?"** bo'limlari bo'lishi, hamda **AI yordamchi** orqali savol-javob qilish imkoniyati. Saytdagi barcha tool'lar bir xil dizayn shabloniga ega va mobile-friendly.

## Texnik stack

| Qism      | Texnologiya                                              |
| --------- | -------------------------------------------------------- |
| Backend   | Spring Boot 3.4, Java 21, Maven                          |
| Frontend  | React 18 + TypeScript, Vite, TailwindCSS, Framer Motion  |
| Database  | PostgreSQL 16                                            |
| AI        | Anthropic Claude API (5-bosqichda qo'shiladi)            |
| Deploy    | Docker Compose                                           |

## Loyiha tuzilishi

```
devtools-uz/
├── backend/                      # Spring Boot backend
│   ├── src/main/java/uz/devtools/
│   │   ├── DevToolsApplication.java
│   │   ├── controller/           # REST controller'lar
│   │   ├── service/              # Tool logikasi
│   │   ├── dto/                  # Request/Response obyektlari
│   │   └── config/               # CORS va boshqa sozlamalar
│   ├── src/main/resources/
│   │   └── application.yml
│   ├── Dockerfile
│   └── pom.xml
├── frontend/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── lib/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## Tezkor ishga tushirish (Docker bilan)

Bu eng oson yo'l — hech narsa lokal o'rnatish shart emas (Docker'dan tashqari).

```bash
# 1. Repository'ni klonlang va papkaga kiring
cd devtools-uz

# 2. Environment fayl yarating
cp .env.example .env

# 3. Hammasini ishga tushiring (postgres + backend + frontend)
docker compose up -d --build

# 4. Tekshiring
curl http://localhost:8080/api/health
# Frontend: http://localhost:3000
```

To'xtatish:

```bash
docker compose down              # konteynerlarni to'xtatadi
docker compose down -v           # ma'lumotlarni ham o'chiradi (postgres volume)
```

## Lokal rivojlantirish (dev rejimi)

### Talablar

- Java 21 (`java --version`)
- Maven 3.9+ (`mvn -v`)
- Node.js 20+ (`node -v`)
- PostgreSQL 16 (yoki `docker compose up -d postgres` bilan faqat DB)

### Backend

```bash
cd backend
mvn spring-boot:run
# Backend: http://localhost:8080
# Health:  http://localhost:8080/api/health
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Frontend: http://localhost:5173
# Vite avtomatik /api/* so'rovlarni 8080-portga proxy qiladi
```

## Endpoint'lar

Hozir mavjud:

| Method | Endpoint        | Tavsif                         |
| ------ | --------------- | ------------------------------ |
| GET    | `/api/health`   | Backend tirikligini tekshirish |

Keyingi bosqichlarda tool'lar uchun endpoint'lar qo'shiladi (`/api/tools/json/format`, `/api/tools/jwt/decode`, va h.k.).

## Bajarilish bosqichlari

- [x] **1-bosqich** — loyiha skeleti, Docker, health check
- [ ] **2-bosqich** — JSON Formatter (namuna tool)
- [ ] **3-bosqich** — Navbar, bosh sahifa, layout, Router
- [ ] **4-bosqich** — qolgan 9 ta tool
- [ ] **5-bosqich** — AI yordamchi (Claude API + streaming)
- [ ] **6-bosqich** — animatsiyalar, SEO, polish

## Xavfsizlik haqida

- **`ANTHROPIC_API_KEY`** hech qachon kodga yozilmaydi — faqat `.env` (gitignore'da) yoki environment variable orqali.
- `.env` fayli `.gitignore`'da, `.env.example` esa namuna sifatida repository'da turadi.
- CORS faqat ko'rsatilgan origin'larga ochiq.

## Hissa qo'shish

Bu O'zbekiston dasturchilar hamjamiyati uchun ochiq loyiha. PR'lar mamnuniyat bilan qabul qilinadi.

---

Made with ❤️ in Uzbekistan
