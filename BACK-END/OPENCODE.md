# Дорожная карта проекта

## 1. Общая структура проекта

### Основные папки
- `/src/` - Исходные файлы приложения
- `/src/controllers/` - Контроллеры (обработчики запросов)
- `/src/routers/` - Роутеры (описание API маршрутов)
- `/src/tests/API/methods/` - Методы для тестирования API
- `/doc/` - Документация проекта (создано автоматически)
- `/readme_file/` - Файлы документации по API

### Важные файлы
- `/src/index.ts` - Точка входа в приложение
- `/src/types/` - Типы данных проекта
- `/src/database/` - Конфигурация базы данных
- `/src/middleware/` - Middleware для обработки запросов

## 2. Текущее состояние API

### Маршруты
- [User API](readme_file/API/user.md) - `/src/routers/user_router.ts`
- [Chat API](readme_file/API/chat.md) - `/src/routers/chat_router.ts`
- [Message API](readme_file/API/message.md) - `/src/routers/message_router.ts`
- [Reaction API](readme_file/API/reaction.md) - `/src/routers/reaction_router.ts`
- [Review API](readme_file/API/review.md) - `/src/routers/review_router.ts`

### Контроллеры
- [User Controller](doc/API/controlers.md#L17) - `/src/controlers/user_controler.ts`
- [Chat Controller](doc/API/controlers.md#L24) - `/src/controlers/chat_controler.ts`
- [Message Controller](doc/API/controlers.md#L31) - `/src/controlers/message_controler.ts`
- [Reaction Controller](doc/API/controlers.md#L38) - `/src/controlers/reaction_controler.ts`
- [Review Controller](doc/API/controlers.md#L45) - `/src/controlers/review_controler.ts`

### Роутеры
- [User Router](doc/API/routers.md#L17) - `/src/routers/user_router.ts`
- [Chat Router](doc/API/routers.md#L24) - `/src/routers/chat_router.ts`
- [Message Router](doc/API/routers.md#L31) - `/src/routers/message_router.ts`
- [Reaction Router](doc/API/routers.md#L38) - `/src/routers/reaction_router.ts`
- [Review Router](doc/API/routers.md#L45) - `/src/routers/review_router.ts`

## 3. Тестирование API

### Методы Обращения к API
- Файлы методов обращения к API находятся в `/src/tests/API/methods/`
- [Методы пользователя](src/tests/API/methods/user.ts)
- [Методы чатов](src/tests/API/methods/chat.ts)
- [Методы сообщений](src/tests/API/methods/message.ts)
- [Методы реакций](src/tests/API/methods/reaction.ts)
- [Методы отзывов](src/tests/API/methods/review.ts)

### Методы тестирования
- Файлы тестирования API находятся в `/src/tests/API/`
- [Тестирование пользователя](src/tests/API/user.test.ts)
- [Тестирование чатов](src/tests/API/chat.test.ts)
- [Тестирование сообщений](src/tests/API/message.test.ts)
- [Тестирование реакций](src/tests/API/reaction.test.ts)
- [Тестирование отзывов](src/tests/API/review.test.ts)

## 4. Типизация и кодстайл

### TypeScript стайлгайд
- [Кодстайл для TypeScript](doc/ts_codestyle.md)

### Типы данных
- Типы находятся в `/src/types/`
- Основные интерфейсы и типы для API запросов и ответов

## 5. Документация

### Файлы документации
- [Описание контроллеров](doc/API/controlers.md)
- [Описание роутеров](doc/API/routers.md)
- [Стиль кодирования](doc/ts_codestyle.md)
- [API описания](readme_file/API/)

### Структура API
- [User API](readme_file/API/user.md)
- [Chat API](readme_file/API/chat.md)
- [Message API](readme_file/API/message.md)
- [Reaction API](readme_file/API/reaction.md)
- [Review API](readme_file/API/review.md)

## 6. Отчёты
Отчёты о проделанной работе хранятся в папке doc

## 7. Кодстайл проекта находится в файле doc/ts_codestyle.md