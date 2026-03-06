# Пивной архив — Tilda-compatible beer review frontend

## Архитектура

Проект полностью фронтендовый (HTML/CSS/JS) и подходит для вставки в Tilda T123 HTML block:

1. **UI слой** (`index.html` + `styles.css`):
   - геро-блок, фильтры, поиск, сортировка;
   - карточный каталог;
   - модальное окно деталей;
   - модальное окно импорта.
2. **Данные + логика** (`app.js`):
   - массив обзоров по заданной схеме;
   - фильтрация / поиск / сортировка;
   - рендер карточек и детальной модалки;
   - импорт через опциональный внешний endpoint;
   - ручной fallback для ввода данных.
3. **Опциональный import endpoint (вне Tilda)**:
   - клиент отправляет `POST { query }`;
   - сервер (webhook) уже на своей стороне получает данные из WineStyle;
   - клиент получает безопасный JSON и добавляет карточку.

> Важно: клиент **не делает fragile scraping WineStyle напрямую**. Любая интеграция с WineStyle выносится во внешний серверный endpoint.

---

## Схема обзора

Используется следующая структура полей:

- №
- Название
- Категория
- Стиль
- Градусы
- OG
- IBU
- Производитель
- Страна
- Впечатление
- Моя оценка (1–10)
- Еще буду брать

Дополнительно для импорта/визуала используются:
- `description`
- `image`
- `sourceUrl`

---

## Структура файлов

```text
/workspace/test2
├── index.html               # split-версия: подключает styles.css и app.js
├── styles.css               # стили и адаптив
├── app.js                   # данные, рендер, фильтры, импорт
├── tilda-single-file.html   # single-file версия для T123
└── README.md
```

---

## Optional external import endpoint (spec)

### Request
`POST https://your-domain/api/winestyle-beer`

```json
{
  "query": "Gulden Draak"
}
```

`query` может быть названием пива или URL WineStyle.

### Response (пример)

```json
{
  "name": "Gulden Draak",
  "category": "Эль",
  "style": "Belgian Strong Dark Ale",
  "abv": 10.5,
  "og": 1.085,
  "ibu": 30,
  "producer": "Brouwerij Van Steenberge",
  "country": "Бельгия",
  "description": "...",
  "image": "https://...jpg",
  "sourceUrl": "https://www.wine-style.ru/..."
}
```

Если endpoint недоступен, пользователь может нажать «Заполнить вручную» и внести всё руками.

---

## Tilda T123 embedding instructions

### Вариант A (рекомендовано): single-file
1. Откройте `tilda-single-file.html`.
2. Скопируйте весь код.
3. В Tilda добавьте блок **T123 (HTML-код)**.
4. Вставьте код и опубликуйте страницу.

### Вариант B: split (для разработки)
1. Используйте `index.html`, `styles.css`, `app.js` локально.
2. Для Tilda объедините их в один HTML (уже сделано в `tilda-single-file.html`).

---

## Что уже реализовано

- Каталог пива (карточки)
- Детальная карточка (modal)
- Поиск
- Фильтры
- Сортировка
- Отображение рейтинга
- Badge «Еще буду брать»
- Мобильная адаптация
- Импорт по названию/URL через внешний endpoint + ручной fallback
