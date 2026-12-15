# GOVAZII MESSANGER — Руководство по проекту для AI

## Обзор

Мессенджер с голосовой связью на базе React-фронтенда (Vite) и Express-бэкенда (TypeScript). Взаимодействие в реальном времени через WebSocket (Socket.io) с передачей PCM-аудио по типу WebRTC.

---

## Структура проекта

```
govazii_messanger/
├── FRONT-END/                 # React + TypeScript фронтенд
│   ├── src/
│   │   ├── App.tsx            # Главное приложение: аудио-движок, Socket.io, состояния вызова
│   │   ├── components/
│   │   │   ├── Headers/interfaces.ts  # Общие определения типов
│   │   │   ├── API/
│   │   │   │   ├── socket.ts        # Клиент Socket.io и утилиты WebSocket
│   │   │   │   └── message.ts       # Вызовы REST API (axios)
│   │   └── ...
│   ├── public/media/audio.js     # Процессор AudioWorklet (Web Audio API)
│   ├── package.json              # React 19, socket.io-client, Vite
│   └── readme_file/env_file.md   # Конфигурация env фронтенда
│
├── BACK-END/                  # Express + TypeScript бэкенд
│   ├── src/
│   │   ├── server.ts              # Настройка Express-сервера
│   │   ├── index.ts               # Точка входа (HTTP + HTTPS + Socket.io)
│   │   ├── controlers/
│   │   │   ├── socket_controler.ts   # Обработчики WebSocket, управление комнатами, состояния вызовов
│   │   │   └── message_controler.ts  # Контроллеры REST API
│   │   ├── routers/
│   │   │   └── socket_router.ts      # Настройка маршрутизации Socket.io
│   │   ├── objects/
│   │   │   ├── socket_obj.ts         # Утилиты Socket (вход/выход/рассылка по комнатам)
│   │   │   └── jwt_payload.ts        # Струк��ура JWT-токена
│   │   ├── middleware/
│   │   │   ├── socket_io_middleware.ts  # Мiddleware аутентификации Socket.io
│   │   │   └── index.ts              # Остальные middleware
│   │   ├── entity/
│   │   │   ├── user.ts               # Entity пользователя TypeORM
│   │   │   └── chat.ts              # Entity чата TypeORM
│   │   └── tests/                       # Jest-тесты (API + БД)
│   ├── readme_file/
│   │   ├── API/                         # Документация API
│   │   │   ├── chat.md                  # Эндпоинты чатов
│   │   │   ├── message.md               # Эндпоинты сообщений
│   │   │   ├── user.md                  # Эндпоинты пользователей
│   │   │   ├── reaction.md              # Эндпоинты реакций
│   │   │   └── review.md                # Эндпоинты отзывов
│   │   ├── env_file.md                  # Конфигурация env бэкенда
│   │   └── for_install.md               # Руководство по установке
│   ├── doc/
│   │   └── testing_guide.md             # Документация по тестированию
│   └── package.json                     # Express 5, Socket.io 4, TypeORM, Jest
│
├── Heders/interfaces.ts              # Дубликат в корне проекта (синхронизирован с FRONT-END/src/components/Headers/interfaces.ts)
└── note/plan_1.md                    # Текущий план работ
```

---

## Ключевые файлы и концепции

### Машина состояний вызова
Состояния: `Idle → Alert → Ring → Answer → Talk → Release → Disconnect`
Обрабатываются в `BACK-END/src/controlers/socket_controler.ts` через enum `ECallState`.

### Аудиопоток (PCM через WebSocket)
1. Диктор: `AnalyserNode.getByteTimeDomainData()` → Uint8Array → отправка каждые 100мс через бинарный Socket.io
2. Бэкенд: прозрачный мост (без обработки аудио)
3. Приёмник: AudioWorklet (`FRONT-END/public/media/audio.js`) → кольцевой буфер → воспроизведение

### Типы TypeScript (в `Heders/interfaces.ts` и `FRONT-END/src/components/Headers/interfaces.ts`)
- `AudioOptions` — mimeType, audioBitsPerSecond, sampleRate
- `ECallState` — Idle, Alert, Ring, Answer, Talk, Release, Disconnect
- `EMessageType` — Различные типы сообщений для сигнализации

### Переменные окружения

**Бэкенд** (`BACK-END/.env`):
- `PORT` — Порт сервера (по умолчанию 2000)
- `SIKRET_KEY` — Секретный ключ JWT

**Фронтенд** (`FRONT-END/.env`):
- `PORT` — Порт dev-сервера (по умолчанию 45000)
- `HOST` — Хост бэкенда

### HTTPS-сертификаты
Обе стороны поддерживают самоподписанные сертификаты:
```bash
npm run init-cert-for-https   # Создаёт каталог ./cert/ с key.pem, csr.pem, cert.pem
```

---

## Команды

### Бэкенд
```bash
cd BACK-END
npm run dev          # Запуск с nodemon (автоперезапуск)
npm run test         # Запуск Jest-тестов
npm run test:watch   # Режим наблюдения
npm run test:coverage
```

### Фронтенд
```bash
cd FRONT-END
npm start   # Запуск dev-сервера
npm test    # Запуск тестов
```

---

## Текущий план работ

**Активный план: `note/plan_1.md`**

Цель: починить голосовой мессенджер — реализовать рабочее воспроизведение звука для пайплайна PCM поверх WebSocket.

Планируемые изменения:
1. Добавить `sampleRate` в интерфейс `AudioOptions`
2. Бэкенд отправляет `sampleRate: 48000` в состоянии Talk
3. Переписать процессор AudioWorklet (`audio.js`) с правильной реализацией `process()`
4. Создать класс `AudioEngine` для управления воспроизведением (SharedArrayBuffer + кольцевой буфер)
5. Переписать `App.tsx` — исправить обработчик Talk, восстановить обработку аудио-пакетов, очистка при Release
6. (Опционально) Улучшить качество отправки через `getFloat32TimeDomainData()`

Полные детали см. в `note/plan_1.md`.

---

## Соглашения по коду

- TypeScript повсеместно (бэкенд в строгом режиме)
- Комнаты Socket.io для маршрутизации чатов и сообщений
- REST API: CRUD через Express + сущности TypeORM (SQLite)
- JWT-аутентификация через cookies (`cookie-parser`)
- Jest для тестирования API и базы данных
- Бинарный транспорт WebSocket для аудио-пакетов (Uint8Array/ArrayBuffer)
- Web Audio API для захвата и воспроизведения микрофона (AudioWorklet)
