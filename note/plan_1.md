# План реализации голосового мессенджера

## Контекст

Существует мессенджер на WebSocket (Socket.io) с реализованной сигнализацией (состояния вызова: Idle → Alert → Ring → Answer → Talk → Release → Disconnect). **Передача звука не работает**: отправка аудио-пакетов реализована (`talk_loop` в App.tsx:88 отправляет PCM данные через `send_pack_to_room`), но воспроизведение получаемого звука полностью закомментировано (App.tsx:236-308).

### Найденные проблемы

1. **Нет пути воспроизведения** — ветка обработки входящих аудио-пакетов полностью закомментирована
2. **Неверный формат данных** — `getByteTimeDomainData()` возвращает Uint8 (0-255), а Web Audio API требует Float32 (-1.0 до +1.0)
3. **Нет очереди пакетов** — пакеты приходят каждые 100мс, нужны буферизация и плавное воспроизведение
4. **Нет информации о sample rate** — receiver не знает, как восстановить аудио-буфер
5. **Memory leaks** — AudioContext создаётся для каждого вызова, setInterval не очищается
6. **AudioWorklet не работает** — метод `process()` пустой, в `audio.js:11` баг (`this.volume` вместо `this.buffer`)

---

## Архитектура решения

### Общий подход

```
Говорящий:                          Слушающий:
┌──────────────────┐               ┌───────────────────────────┐
│ Microphone       │               │  Incoming Packets         │
│   ↓              │               │     ↓                     │
│ AnalyserNode     │  sends        │  AudioEngine              │
│ getByteTimeDomain│  Uint8Array   │     ↓                     │
│   ↓              │  every 100ms  │  SharedArrayBuffer        │
│ Uint8Array       │  ──────────►  │     ↓                     │
│   ↓              │  Socket.io    │  AudioWorklet             │
│ send_pack_to_room│               │  process() → playback     │
└──────────────────┘               └───────────────────────────┘
```

**Ключевые решения:**
- **Socket.io binary transport** — отправляем `ArrayBuffer` напрямую, без копирования на сервер (сервер работает как "прозрачный мост")
- **SharedArrayBuffer** — zero-copy передача данных из основного потока в AudioWorklet
- **Ring buffer** — аудио-пакеты записываются в кольцевой буфер, AudioWorklet читает последовательно
- **Uint8 → Float32 конвертация** — `(value - 128) / 128` для преобразования unsigned 8-bit PCM в signed float

---

## Детальный план работ

### Шаг 1: Обновить типы AudioOptions

**Файлы:**
- `/home/tackaizhe/ssd_dir/govazii_messanger/Heders/interfaces.ts` (строка 58)
- `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/src/components/Headers/interfaces.ts` (строка 58)

Добавить `sampleRate: number` в интерфейс `AudioOptions`. Оба файла идентичны — обновить в обоих местах.

```typescript
export interface AudioOptions {
    mimeType: string,
    audioBitsPerSecond: number,
    sampleRate: number
}
```

### Шаг 2: Обновить бэкенд (отправка sampleRate)

**Файл:** `/home/tackaizhe/ssd_dir/govazii_messanger/BACK-END/src/controlers/socket_controler.ts` (строка 400-403)

В методе `socketCallEvents` при обработке `ECallState.Talk` добавить `sampleRate: 48000` в `AudioOptions`:

```typescript
const options:AudioOptions = {
    mimeType: 'audio/webm; codecs=opus',
    audioBitsPerSecond: 64000,
    sampleRate: 48000
};
```

### Шаг 3: Переписать AudioWorklet Processor

**Файл:** `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/public/media/audio.js`

Полная замена. Текущий `process()` пустой. Нужно:
- Принять SharedArrayBuffer через порт (через команду `initSharedBuffer`)
- В `process()` читать из буфера и выводить в outputChannel
- Использовать readIndex для последовательного чтения
- Возвращать тишину (0), когда буфер пуст
- Исправить `volume` по умолчанию с 10.0 на 1.0

### Шаг 4: Создать модуль AudioEngine

**Новый файл:** `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/src/audio/AudioEngine.ts`

Класс управляет полным жизненным циклом воспроизведения:
- `startPlayback(sampleRate: number)` — создаёт AudioContext, загружает audio.js, инициализирует SharedArrayBuffer и AudioWorkletNode
- `enqueuePcmData(pcmData: Uint8Array)` — конвертирует Uint8→Float32, пишет в ring buffer
- `stopPlayback()` — закрывает AudioContext, очищает всё

Механизм:
- SharedArrayBuffer размером 1024 Float32 значения (~4KB)
- writeIndex в основном потоке, readIndex в AudioWorklet
- Конвертация PCM: `(pcmData[i] - 128) / 128`

### Шаг 5: Переписать App.tsx — основной файл

**Файл:** `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/src/App.tsx`

#### 5a. Добавить новые refs (после строки 80):
```typescript
const audioEngine = useRef<AudioEngine | null>(null);
```

#### 5b. Удалить сломанную инициализацию AudioContext (строки 158-165):
```typescript
// УДАЛИТЬ: новый AudioContext на каждый connect, без подключения к destination
const audio = new AudioContext()
await audio.audioWorklet.addModule("/media/audio.js")
const source = audio.createBufferSource()
const workletNode = new AudioWorkletNode(audio, 'audio-processor')
source.connect(workletNode)
source.start()
```

#### 5c. Исправить обработчик Talk (строки 217-228):
Сейчас `talk_loop()` вызывается при получении Talk — это ОШИБКА, т.к. talk_loop запускает ОТПРАВКУ, а не прием.

Заменить на:
```typescript
case ECallState.Talk: {
    if (audioOptions) {
        const roomId = Number(msg_type.split("-")[2]);
        if (!audioEngine.current) {
            audioEngine.current = new AudioEngine();
            audioEngine.current.startPlayback(audioOptions.sampleRate || 48000);
        }
    }
    break;
}
```

#### 5d. Восстановить и упростить обработчик аудио-пакетов (строки 236-308):
Заменить весь закомментированный блок на:
```typescript
else if (pack && audioEngine.current) {
    const pcmData = new Uint8Array(pack);
    audioEngine.current.enqueuePcmData(pcmData);
}
```

#### 5e. Добавить очистку при Release (строка 230-233):
```typescript
case ECallState.Release:
    if (audioEngine.current) {
        audioEngine.current.stopPlayback();
        audioEngine.current = null;
    }
    break;
```

#### 5f. Добавить cleanup при размонтировании компонента:
```typescript
useEffect(() => {
    return () => {
        if (audioEngine.current) {
            audioEngine.current.stopPlayback();
        }
    };
}, []);
```

#### 5g. Удалить/оптимизировать talk_loop (строки 88-147):
Функция `talk_loop` создаёт новый AudioContext для каждой отправки. Нужно:
- Либо удалить (если использовать более качественный метод отправки)
- Либо оптимизировать: вынести создание AudioContext за пределы функции, добавить clearInterval

### Шаг 6 (опционально): Улучшить качество отправки

Текущий `talk_loop` использует `getByteTimeDomainData()` (8-bit PCM). Для лучшего качества можно использовать `getFloat32TimeDomainData()` и отправлять Float32Array напрямую. Тогда конвертация на стороне приёмника упростится до `new Float32Array(pcmData.buffer)`.

---

## Файлы для изменения

| Файл | Действие | Описание |
|------|----------|----------|
| `Heders/interfaces.ts` | Изменить | Добавить sampleRate в AudioOptions |
| `FRONT-END/src/components/Headers/interfaces.ts` | Изменить | Добавить sampleRate в AudioOptions |
| `BACK-END/src/controlers/socket_controler.ts` | Изменить | Добавить sampleRate в Talk AudioOptions |
| `FRONT-END/public/media/audio.js` | Переписать | Реализовать process(), initSharedBuffer |
| `FRONT-END/src/audio/AudioEngine.ts` | **Создать** | Новый модуль управления воспроизведением |
| `FRONT-END/src/App.tsx` | Переписать | Интеграция AudioEngine, исправление talk_loop |
| `FRONT-END/src/components/ChatSpace.tsx` | Изменить | Добавить состояние вызова и mute toggle |

---

## Порядок выполнения

1. **Шаги 1-2** — обновить типы (низкий риск, нет runtime влияния)
2. **Шаг 3** — переписать audio.js (standalone, нет зависимостей)
3. **Шаг 4** — создать AudioEngine.ts (standalone модуль)
4. **Шаг 5** — переписать App.tsx (интеграция, основной риск)
5. **Шаг 6** — улучшить качество отправки (опционально)

---

## Проверка (Verification)

1. Запустить бэкенд (`npm start` в BACK-END)
2. Запустить фронтенд (`npm start` в FRONT-END)
3. Открыть 2 браузера, авторизоваться под разными пользователями
4. Создать чат с обоими пользователями
5. Нажать "Вызов" в одном из браузеров
6. Убедиться, что:
   - Звук уведомления проигрывается
   - На второй стороне воспроизводится голос говорящего
   - Звук чистый, без шума (проверка конвертации PCM)
   - При "Отключиться" воспроизведение останавливается
7. Проверить отсутствие утечек памяти в DevTools
