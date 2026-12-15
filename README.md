# Портфолио проектов — ЛР8

Итоговый мини-проект по курсу «Web-технологии», вариант 17.
Стек: Node.js + Express + SQLite (`node:sqlite`), фронтенд — HTML, CSS, JavaScript без библиотек.

## Запуск

```bash
npm install
npm start
# открыть http://localhost:3000
```

Порт можно переопределить: `PORT=8080 npm start`.

## Возможности

- CRUD проектов: добавление, просмотр, редактирование, удаление.
- Поиск по названию (`?q=`).
- Фильтр по стеку технологий (кнопки-теги, `?tech=`).
- Сортировка по дате: новые сверху.
- Карточки проектов, переключение вид «сетка / список».
- Модальное окно (`<dialog>`) для добавления и редактирования.
- Адаптивная вёрстка (3 / 2 / 1 колонка), семантические теги, `aria`-атрибуты.
- Валидация на клиенте (`required`, `type="url"`, `type="date"`) и на сервере (400 / 404).
- PWA: `manifest.json` + service worker (офлайн-кэш статики).

## Схема БД

SQLite-файл `projects.db`, таблица `projects` (см. `schema.sql`):

| Поле | Тип | Описание |
|---|---|---|
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | идентификатор |
| `title` | TEXT NOT NULL | название проекта |
| `description` | TEXT | описание |
| `tech_stack` | TEXT | стек технологий через запятую |
| `link` | TEXT | ссылка (http/https) |
| `date` | TEXT NOT NULL | дата `YYYY-MM-DD` |
| `created_at` | TEXT DEFAULT CURRENT_TIMESTAMP | когда создана запись |

## API

| Метод | Маршрут | Назначение |
|---|---|---|
| GET | `/api/projects?q=&tech=` | список проектов (сортировка `date DESC`), поиск по названию и фильтр по тегу |
| GET | `/api/projects/:id` | один проект |
| POST | `/api/projects` | создать проект |
| PUT | `/api/projects/:id` | обновить проект |
| DELETE | `/api/projects/:id` | удалить проект |
| GET | `/api/tech` | список всех тегов (для фильтра) |

Тело запроса POST/PUT:

```json
{
  "title": "Словарь немецкого",
  "description": "Карточки слов с переводом",
  "tech_stack": "javascript, css, localStorage",
  "link": "https://github.com/AsmanovLev/…",
  "date": "2026-12-15"
}
```

Ошибки: пустой `title` или дата не в формате `YYYY-MM-DD` → `400 { error }`;
несуществующий `id` → `404 { error }`.

## Файлы

```
lab8/
├─ server.js          Express: статика, /about, API
├─ db.js              запросы к SQLite (node:sqlite)
├─ schema.sql         схема таблицы projects
├─ package.json
└─ public/
   ├─ index.html      страница портфолио
   ├─ about.html      описание проекта
   ├─ app.js          логика: fetch, рендер карточек, модалка
   ├─ style.css       стили (бирюзово-белая тема, брутал-моно)
   ├─ manifest.json   PWA-манифест
   ├─ service-worker.js
   └─ icon-192.png, icon-512.png
```
