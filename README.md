# Atlantis — 3D-карта

Одностраничное приложение на Next.js с интерактивной 3D-картой предприятий
(three.js / react-three-fiber). Карта открывается на `/`.

## Запуск

```bash
yarn install
yarn dev
```

## Переменные окружения

См. `.env.example`: `NEXT_PUBLIC_API_LINK` — адрес API, откуда берутся карточки
предприятий (`map/enterprises/?lang=ru|en`).

## Структура

- `src/app/page.tsx` — страница карты
- `src/views/NewMap` — сцена, модели, метки и точки на карте
- `src/components/MapModal` — модальное окно с информацией о предприятии
- `public/models`, `public/images/map` — 3D-модели, HDRI и текстуры (KTX2)
