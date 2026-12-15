# Анализ альтернативных архитектурных решений для голосового мессенджера

> Обзор проблем текущего плана (note/plan_1.md) и сравнение подходов к передаче звука через WebSocket

---

## 1. Хранение PCM-буфера: SharedArrayBuffer vs очередь в AudioWorklet

### Текущее решение (plan_1.md): SharedArrayBuffer с кольцевым буфером

```
Основной поток:  writeIndex → SharedArrayBuffer ← readIndex: AudioWorklet
```

**Проблемы:**
- Требует заголовков **COOP/COEP** (`Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy`). Без них `SharedArrayBuffer` выбрасывает ошибку.
- Vite dev-сервер по умолчанию не отдаёт эти заголовки. Нужно править `vite.config.ts`.
- HTTPS обязателен (Safari не поддерживает SAБ без HTTPS).
- Отладка сложнее — race condition между writeIndex и readIndex сложно отловить.

### Альтернатива (Рекомендуемая): очередь через AudioWorklet.port

```
Основной поток:  postMessage → AudioWorklet.port → internal queue → process() читает
```

```javascript
// Основной поток
workletNode.port.postMessage({ command: 'enqueue', data: float32Data });

// AudioWorkletProcessor
class AudioProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.queue = []; // простой Array
    this.port.onmessage = (e) => {
      if (e.data.command === 'enqueue') {
        this.queue.push(...e.data.data); // разворачиваем Uint8 → Float32 внутри
      }
    };
  }

  process(inputs, outputs) {
    const output = outputs[0];
    const out = output[0];
    const frameCount = out.length;

    for (let i = 0; i < frameCount; i++) {
      out[i] = this.queue.shift() || 0; // 0 = тишина, когда очередь пуста
    }
    return true;
  }
}
```

**Почему лучше:**
- **Ноль зависимостей от заголовков** — работает везде, даже без HTTPS в localhost
- **Проще отлаживать** — очередь видна через DevTools, нет race conditions
- **Меньше кода** — нет управления индексами записи/чтения, нет `Atomics`
- **Очередь AudioWorklet работает в отдельном высокоприоритетном потоке** — `process()` вызывается каждые ~128 сэмплов (2.7мс при 48кГц), очередь обрабатывается мгновенно

**Минусы:**
- `Array.shift()` — O(n) операция. Но для 1024 сэмплов (100мс при 48кГц / 4 канала) — это ничтожно.
- Данные копируются через `postMessage` (structured clone). ~4KB на пакет — это нормально для WebSocket-пакета.

---

## 2. Конвертация PCM: где делать — на отправителе или получателе?

### Вариант A (текущий план): конвертация на получателе

```typescript
// Отправитель: getByteTimeDomainData() → Uint8 (0-255)
// Получатель: (pcmData[i] - 128) / 128 → Float32 (-1.0 .. +1.0)
```

**Плюсы:** Проще на отправителе, меньше изменений.
**Минусы:** Конвертация на получателе — лишняя CPU нагрузка при воспроизведении. Ошибка конвертации = шум.

### Вариант B (Рекомендуемый): отправка Float32 с самого начала

```typescript
// Отправитель: getFloat32TimeDomainData() → Float32Array (-1.0 .. +1.0)
// Получатель: просто копируем в очередь — никаких преобразований
```

**Почему лучше:**
- `getFloat32TimeDomainData()` уже возвращает правильный формат — нулевая конвертация.
- **Нет artifacts** от `(value - 128) / 128` — 8-bit PCM имеет характерный квантовый шум.
- Единственное изменение в `talk_loop`: одна строка `getFloat32TimeDomainData` вместо `getByteTimeDomainData`.
- on the receiving side, the queue stores Float32 directly — даже проще.

**Минусы:** Размер пакета увеличивается в 4 раза (4KB → 16KB). При 10 пакетов/сек = 160Кбит/с. Это всё ещё малый трафик, но стоит учитывать.

---

## 3. Отправка аудио: setInterval vs MediaRecorder

### Текущий подход: setInterval + AnalyserNode

```typescript
setInterval(() => {
  analyser.getByteTimeDomainData(dataArray);
  send_pack_to_room(socket, roomId, dataArray.buffer);
}, 100);
```

**Проблемы:**
- `setInterval` **не гарантирует тайминги**. В JS event loop может быть задержка.
- `new AudioContext()` создаётся **каждый раз** при вызове `talk_loop` (App.tsx:123) — утечка памяти + утечка аудио-устройств.
- `setInterval` **никогда не очищается** — возвращается Promise-промпт без cleanup.
- `AnalyserNode` не предназначен для захвата — это узел **анализа**, а не дублирования аудио.

### Альтернатива (Рекомендуемая): MediaRecorder

```typescript
const mediaRecorder = new MediaRecorder(voiceStream.current, {
  mimeType: 'audio/webm; codecs=opus',
});

mediaRecorder.ondataavailable = (event) => {
  if (event.data.size > 0) {
    send_pack_to_room(socket, roomId, await event.data.arrayBuffer());
  }
};
mediaRecorder.start(100); // срабатывает каждые 100мс
```

**Плюсы:**
- Браузер сам контролирует тайминги (встроенный аудио-захват, а не анализ).
- Опкус-кодирование на стороне браузера — **в 10 раз меньше трафика** (4КБ → ~400Б).
- Нет утечек — один MediaRecorder на звонок, никаких AudioContext.
- `ondataavailable` срабатывает ровно каждые 100мс, которые мы задали.

**Минусы:**
- Данные уже закодированы (Opus), а не PCM. Если нужен сырой PCM (для анализа на бэкенде) — не подходит.
- Но для мостового сценария (PCM → Opus → PCM) — Opus-пакет можно передать как бинарные данные без декодирования.

### Альтернатива 2 (Очень рекомендуемая): RTCPeerConnection (WebRTC)

```typescript
const peerConnection = new RTCPeerConnection({
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
});

peerConnection.addTrack(voiceStream.current.getAudioTracks()[0], voiceStream.current);
// ... SDP offer/answer через Socket.io
```

**Плюсы:**
- Встроенная буферизация, FEC, адаптивная частота, jitter buffer.
- Бэкенд вообще не трогает аудио — сигнализация через Socket.io, медиа через WebRTC.
- Стандарт де-факто для голосовой связи в вебе.

**Минусы:**
- **Существенное усложнение** — SDP exchange, ICE, NAT traversal.
- Бэкенд нужно менять (прозрачный мост → SFU/TURN).
- За пределами scope текущего плана.

**Вывод:** Для текущего этапа — MediaRecorder. Для долгосрочной перспективы — WebRTC.

---

## 4. Управление AudioContext: на каждый звонок vs единый экземпляр

### Текущий план: новый AudioContext на каждый звонок

```typescript
case ECallState.Talk:
  audioEngine.current = new AudioEngine();
  audioEngine.current.startPlayback(audioOptions.sampleRate || 48000);
```

**Проблема:** Каждый `new AudioContext()` захватывает аудио-устройство. Если пользователь переключается между чатами, устройства будут конфликтовать.

### Альтернатива (Рекомендуемая): единый AudioContext на всё приложение

```typescript
const audioContextRef = useRef<AudioContext | null>(null);

// Инициализация один раз при монтировании
useEffect(() => {
  audioContextRef.current = new AudioContext();
  audioContextRef.current.resume();
  return () => audioContextRef.current?.close();
}, []);
```

AudioContext можно создать один раз при старте приложения. Он лёгкий и не захватывает устройство активно — оборудование подключается только когда есть активные источники (AudioBufferSourceNode, MediaStreamSource).

**Это упрощает AudioEngine:**
- AudioEngine не создаёт AudioContext, а получает его из refs.
- AudioEngine управляет только источником и подключением.
- При Release — отключаем все BufferSources, но AudioContext жив.

---

## 5. Пути воспроизведения: полное сравнение

| Подход | Сложность | COEP нужен? | Качество | Надёжность |
|--------|-----------|-------------|----------|------------|
| SharedArrayBuffer + Ring | Средняя | **Да** | Высокое | Низкая (требует заголовков) |
| **AudioWorklet.port очередь** | **Низкая** | **Нет** | **Высокое** | **Высокая** |
| ScriptProcessorNode (deprecated) | Низкая | Нет | Низкое | Средняя (тормозит main thread) |
| AudioBufferSourceNode цепочка | Средняя | Нет | Среднее | Средняя (нужно планировать переключение) |
| MediaSource Extensions | Высокая | Нет | Зависит | Низкая (API нестабилен) |

---

## 6. Итоговые рекомендации

### Что стоит делать:

1. **AudioWorklet.port очередь вместо SharedArrayBuffer** — работает везде, просто, надёжно. Данные приходят из основного потока через `postMessage`, хранятся в `this.queue[]`, `process()` читает по одному сэмплу.

2. **Float32 вместо Uint8** на отправителе (`getFloat32TimeDomainData`) — чище звук, проще конвертация. Если потом захочется сжатие — переходить на MediaRecorder.

3. **Единый AudioContext** на всё приложение — не пересоздавать при каждом звонке.

4. **cleans up** — обязательно `clearInterval` для talk_loop, закрывать все MediaStream-треки при размонтировании.

### Что НЕ стоит делать:

1. **SharedArrayBuffer** — требует COOP/COEP заголовков, ломается на Vite dev, сложно гуглить ошибки. Для голосового мостового сценария это over-engineering.

2. **ScriptProcessorNode** — deprecated, работает в main thread, вызывает дроп аудио при нагрузке.

3. **Пересоздание AudioContext** на каждый звонок — конфликт аудио-устройств, утечки.

4. **Полная переписывание на WebRTC** прямо сейчас — слишком большой скачок сложности. Но держать как долгосрочный план.

5. **Медиа-кодирование на бэкенде** — бэкенд должен оставаться прозрачным мостом. Кодирование/декодирование — задача браузера.

---

## 7. Сра��нение реализации (код)

### Как НЕ надо (текущий план — SharedArrayBuffer):

```typescript
// AudioEngine.ts
class AudioEngine {
  constructor() {
    this.sharedBuffer = new SharedArrayBuffer(4096); // 1024 * Float32
    this.writeIndex = 0;
  }

  enqueuePcmData(pcmData: Uint8Array) {
    // Нужно конвертировать и писать в SAБ
    // + синхронизация через Atomics
    for (let i = 0; i < pcmData.length; i++) {
      // Atomics.store — дорого
      // + надо следить за readIndex в worklet
    }
  }
}
```

### Как надо (через port):

```typescript
// AudioEngine.ts
class AudioEngine {
  audioContext: AudioContext;
  workletNode: AudioWorkletNode;

  constructor() {
    this.audioContext = new AudioContext({ sampleRate: 48000 });
    await this.audioContext.audioWorklet.addModule('/media/audio.js');
    this.workletNode = new AudioWorkletNode(this.audioContext, 'audio-processor');
    this.workletNode.connect(this.audioContext.destination);
  }

  enqueuePcmData(pcmData: Uint8Array) {
    // Конвертируем в Float32
    const float32 = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      float32[i] = (pcmData[i] - 128) / 128;
    }
    // Отправляем в поток
    this.workletNode.port.postMessage({ command: 'enqueue', data: float32 });
  }
}

// audio.js
class AudioProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.queue = [];
    this.port.onmessage = (e) => {
      if (e.data.command === 'enqueue') {
        this.queue.push(...e.data.data);
      }
    };
  }

  process(inputs, outputs) {
    const output = outputs[0][0];
    for (let i = 0; i < output.length; i++) {
      output[i] = this.queue.shift() || 0;
    }
    return true;
  }
}
```

---

## 8. Рекомендуемый обновлённый порядок шагов

1. **Шаг 1** — обновить типы (без изменений)
2. **Шаг 2** — добавить sampleRate на бэкенде (без изменений)
3. **Шаг 3** — переписать audio.js с простой очереью (port.postMessage)
4. **Шаг 4** — AudioEngine без SharedArrayBuffer, с единым AudioContext
5. **Шаг 5** — интеграция в App.tsx, единый AudioContext на компонент
6. **Шаг 6** — переписать talk_loop на Float32 + cleanup
