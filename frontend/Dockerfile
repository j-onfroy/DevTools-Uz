# Multi-stage: avval build, keyin engil runtime image (Vite preview)
FROM node:20-alpine AS build
WORKDIR /app

# Avval package fayllar — npm cache layeri uchun
COPY package.json package-lock.json* ./
RUN npm install

# Source kod
COPY . .

# Build vaqtida API URL'ini o'tkazamiz — Vite import.meta.env.VITE_API_URL'ni
# build paytida static qiymatga o'rnatadi. Bo'sh bo'lsa — bo'sh string.
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Runtime — vite preview server orqali statik fayllarni xizmat qiladi.
# Production'da odatda nginx ishlatiladi, lekin MVP uchun shu yetarli.
FROM node:20-alpine
WORKDIR /app

COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules

EXPOSE 3000

CMD ["npm", "run", "preview"]
