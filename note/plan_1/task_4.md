# Шаг 4: Создать AudioEngine — менеджер воспроизведения

## Что сделать

Создать новый файл `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/src/audio/AudioEngine.ts`.

Этот класс — единый интерфейс управления воспроизведением звука на стороне слушателя. Он инкапсулирует:
- Создание и конфигурацию `AudioContext`
- Загрузку AudioWorklet модуля
- Конвертацию PCM данных из формата отправителя
- Копирование сэмплов в буфер процессора

## Реализация

```typescript
export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private animFrameId: number | null = null;
  private isPlaying = false;
  private chunkSize = 480; // сэмплов на пакет (100мс @ 48000Hz)

  /**
   * Запуск аудио-движка.
   * @param sampleRate — частота дискретизации (обычно 48000)
   * @param bufferSize — размер буфера для плаваного воспроизведения (обычно 2048)
   */
  async startPlayback(sampleRate: number = 48000, bufferSize: number = 2048): Promise<void> {
    if (this.audioContext && this.audioContext.state !== 'closed') {
      // Уже запущен — ничего не делаем
      return;
    }

    this.audioContext = new AudioContext({ sampleRate });

    await this.audioContext.audioWorklet.addModule('/media/audio.js');

    this.workletNode = new AudioWorkletNode(this.audioContext, 'audio-processor', {
      processorOptions: { bufferSize }
    });

    // Подключаем к выходу (колонкам/наушникам)
    this.workletNode.connect(this.audioContext.destination);

    this.isPlaying = true;
  }

  /**
   * Добавить PCM-пакет в очередь воспроизведения.
   * @param pcmData — Uint8Array, полученные данные от отправителя (unsigned 8-bit PCM)
   */
  enqueuePcmData(pcmData: Uint8Array): void {
    if (!this.audioContext || !this.workletNode) {
      return; // Движок не запущен
    }

    if (!this.isPlaying) {
      return;
    }

    // Конвертация Uint8 (0-255) → Float32 (-1.0 до +1.0)
    // Формула: (value - 128) / 128
    // 0 → -1.0, 128 → 0.0, 255 → +1.0
    const floatData = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      floatData[i] = (pcmData[i] - 128) / 128;
    }

    // Отправляем сэмплы в AudioWorklet через порт
    this.workletNode.port.postMessage({
      command: 'enqueue',
      data: floatData
    });
  }

  /**
   * Остановить воспроизведение.
   * Очищает контекст и освобождает ресурсы.
   */
  stopPlayback(): void {
    if (!this.audioContext) return;

    this.isPlaying = false;

    // Уведомляем процессор о завершении
    if (this.workletNode) {
      this.workletNode.port.postMessage({ command: 'stop' });
      this.workletNode.disconnect();
      this.workletNode = null;
    }

    // Закрываем AudioContext — это освобождает аудио-ресурсы ОС
    this.audioContext.close();
    this.audioContext = null;
  }

  /**
   * Текущее состояние.
   */
  get isRunning(): boolean {
    return this.audioContext?.state === 'running' && this.isPlaying;
  }
}
```

## Обоснование дизайна

### Почему класс, а не функциональная сборка?

**Проблема текущего кода:** `App.tsx` создаёт `new AudioContext()` внутри `socket.on('connect')` (строка 158) — один контекст на всё приложение, но без подключения к `destination`. Кроме того, `talk_loop` создаёт **новый** `AudioContext` для каждой отправки (строка 123).

**Почему класс решает проблему:**
1. **Единая точка контроля** — один экземпляр на всё время вызова, автоматическая очистка при `Release`
2. **Нет утечек** — `stopPlayback()` закрывает AudioContext, что освобождает аудио-устройство ОС
3. **Защита от дублей** — `startPlayback` проверяет, не запущен ли уже контекст
4. **Проверяемое состояние** — свойство `isRunning` позволяет проверять состояние без доступа к приватным полям

### Почему не использовать `<audio>` элемент?

**Проблема текущей попытки:** в `App.tsx` есть `<audio ref={audio_ref}>`, и в закомментированном коде (строки 268-305) пробовали использовать `MediaSource.appendBuffer()`.

**Почему это не работает:**
1. `MediaSource` работает с видео/аудио-потоками (mp4, webm), а не с PCM
2. Конвертация ArrayBuffer (PCM) в поддерживаемый формат для `MediaSource` — это дополнительная кодировка, которую браузер не поддерживает через JS API
3. `MediaSource` — тяжёлый механизм для простой задачи воспроизведения PCM

**Почему AudioWorklet + AudioContext лучше:**
1. `AudioWorklet` работает на уровне сэмплов — прямо записываем Float32 в буфер
2. Контроль над буферизацией — нам нужно именно плавное воспроизведение, а не потоковая загрузка
3. Нет накладных расходов на декодирование/парсинг медиа-формата

### Почему преобразуем PCM в Float32?

**Формат данных от отправителя:** `Uint8Array` из `AnalyserNode.getByteTimeDomainData()`.
- Диапазон: 0–255 (unsigned 8-bit)
- Значение 128 = тишина (0.0)

**Формат, требуемый Web Audio API:** `Float32Array`.
- Диапазон: -1.0 до +1.0
- Значение 0.0 = тишина

**Преобразование:** `(value - 128) / 128`
- `0 → (0-128)/128 = -1.0` (минимальная амплитуда)
- `128 → (128-128)/128 = 0.0` (тишина)
- `255 → (255-128)/128 = 0.99` (максимальная амплитуда)

Это стандартный способ конвертации unsigned PCM signed float, описанный в [MDN](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode/getByteTimeDomainData).

### Почему chunkSize = 480?

- При 48000 Гц и отправке каждые 100мс: 48000 × 0.1 = 4800 сэмплов/сек × 0.1 сек = 480 сэмплов на пакет
- `AnalyserNode` при `fftSize = 2048` возвращает `frequencyBinCount = 1024` сэмплов
- Фактический размер `dataArray` в `talk_loop` = 1024 байта (Uint8Array)
- chunkSize — это ориентир, реальный размер пакета берётся из входных данных

### Почему constructor не принимает параметры?

- `AudioWorkletProcessor` не может принимать параметры в конструкторе напрямую
- `processorOptions` передаются через `AudioWorkletNode` constructor, но наш процессор не использует их (мы используем `port.onmessage`)
- `sampleRate` и `bufferSize` передаются через конструктор `AudioContext`

## Зависимости
Шаги 1-2 (интерфейс должен быть обновлён)
Шаг 3 (audio.js должен быть переписан)

## Порядок выполнения
1. Создать каталог `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/src/audio/`
2. Создать файл `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/src/audio/AudioEngine.ts`
