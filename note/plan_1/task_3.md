# Шаг 3: Переписать AudioWorklet Processor

## Что сделать

Полностью переписать файл `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/public/media/audio.js`.

**Текущие проблемы:**
1. Конструктор: `this.volume = 10.0` — баг, по умолчанию объём записывается в `this.volume`, а не буфер
2. `this.volume = event.data.value` в handler `setdata` — вместо того чтобы записать данные, перезаписывает громкость
3. `process()` пустой — всегда возвращает `true`, но не производит никаких выходных данных
4. `static get parameterDescriptors()` — не нужно для простого плеера, это параметры для внешних подключений к процессору
5. `this.pack_counter` — плохая идея для циклического буфера

## Реализация

```javascript
class AudioProcessor extends AudioWorkletProcessor {
  constructor() {
    super();

    // Кольцевой буфер: 2048 семплов Float32 (~8KB)
    this.bufferSize = 2048;
    this.buffer = new Float32Array(this.bufferSize);
    this.writeIndex = 0;  // инкрементируется в process() при чтении
    this.readIndex = 0;   // инкрементируется из основного потока через postMessage

    // Начальная тишина
    this.buffer.fill(0);

    // Порт связи с основным потоком
    this.port.onmessage = (event) => {
      if (event.data.command === 'initBuffer') {
        // В будущем: расширенный конфиг
        // Пока просто подтверждаем инициализацию
      }
      else if (event.data.command === 'enqueue') {
        // Основной поток пишет сэмплы в буфер
        const data = event.data.data; // Float32Array
        for (let i = 0; i < data.length; i++) {
          const idx = this.readIndex + i;
          if (idx < this.bufferSize) {
            this.buffer[idx] = data[i];
          }
        }
        // Сдвигаем readIndex
        this.readIndex = (this.readIndex + data.length) % this.bufferSize;
      }
      else if (event.data.command === 'stop') {
        // Завершаем процессор
        this.buffer.fill(0);
        this.writeIndex = 0;
        this.readIndex = 0;
      }
    };
  }

  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const outputChannel = output[0];
    const frameCount = outputChannel.length;

    for (let i = 0; i < frameCount; i++) {
      outputChannel[i] = this.buffer[this.writeIndex];
      this.writeIndex = (this.writeIndex + 1) % this.bufferSize;
    }

    return true; // не усылять процессор
  }
}

registerProcessor('audio-processor', AudioProcessor);
```

## Обоснование архитектуры

### Почему кольцевой буфер в самом процессоре?

**Альтернатива 1: SharedArrayBuffer** — не используем пока.
- SharedArrayBuffer требует заголовков COOP/COEP (`Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy`), которые обычно отсутствуют на локальном dev-сервере (localhost)
- Для SharedArrayBuffer сервер должен отдавать заголовки:
  ```
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
  ```
- Это усложняет настройку dev-сервера
- Для production можно рассмотреть, но это добавляет инфраструктурную сложность

**Альтернатива 2: Сообщения порта (port.postMessage)** — используем этот подход.
- AudioWorklet `port.onmessage` работает в том же воркере, но в отдельном потоке
- Сообщения передаются асинхронно, без блокировки основного потока
- Каждый `enqueue` отправляет чанк сэмплов (~480 сэмплов при 100мс и 48000 Гц)
- Процессор читает эти сэмплы из кольцевого буфера в `process()`, который вызывается каждые 128 сэмплов (~2.7мс при 48000 Гц)

### Почему 2048 сэмплов (буфер ~8KB)?
- При 48000 Гц: 2048 сэмплов = ~42.7мс воспроизведения
- Приходящие пакеты каждые 100мс содержат ~480 сэмплов
- Буфер вмещает ~4 пакета одновременно — это даёт запас для плавного воспроизведения при небольших задержках сети
- При 8KB размер минимальный, но достаточный для буферизации
- Увеличение буфера улучшит устойчивость к джиттеру, но добавит задержку

### Почему postMessage вместо processorOptions?

**processorOptions vs port.postMessage — детальное сравнение:**

| | processorOptions | port.postMessage |
|---|---|---|
| Когда передаётся | При конструировании AudioWorkletNode | Любой момент (асинхронно) |
| Количество раз | Один (синхронно, в конструкторе) | Неограниченно |
| Тип данных | JSON-сериализуемые объекты | ArrayBuffer, TypedArray, FormData, File, любые объекты |
| Пригодно для stream | Нет (данные один раз) | Да |
| Задержка | Нет (синхронно) | +1 message queue tick (~0.1мс) |

**Вывод:** processorOptions позволяет передать конфигурацию **один раз** при создании процессора. Но для наших задач:

1. Нам нужно отправлять PCM-данные каждые 100мс → только `port.postMessage`
2. processorOptions не подходит для передачи TypedArray (нет поддержки сериализации Uint8Array через WebIDL конверсию)

**Когда processorOptions МОЖНО использовать:**
- Для передачи констант: `bufferSize: 2048`
- Для передачи простых объектов: `{ maxLatency: 0.1 }`

Но в данном случае даже для конфигурации проще и единообразнее использовать `port.postMessage` — один механизм для всего.

### Почему не использовать input-канал?
- Наш процессор только воспроизводит, не обрабатывает входящий сигнал
- `inputs[0]` пуст (нет микрофонного входа), поэтому работаем только с `outputs[0]`

### Почему процессор всегда возвращает `true`?
- `process()` вызывается JavaScript-движком каждые 128 сэмплов (внутренний буфер AudioContext)
- Возврат `false` усыпит процессор, и он перестанет вызываться
- Нам нужно непрерывное воспроизведение, пока идёт вызов

## Зависимости
Нет. Этот файл независимый модуль.

## Порядок выполнения
1. Переписать `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/public/media/audio.js`
