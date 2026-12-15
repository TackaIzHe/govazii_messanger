# Шаг 5: Интеграция AudioEngine в App.tsx

## Что сделать

Файл `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/src/App.tsx` — основной файл, требующий тщательных изменений.

---

## 5a. Импорт и добавление ref

**В импорты добавить:**
```typescript
import { AudioEngine } from './audio/AudioEngine';
```

**Добавить ref (после строки 80, после строки 80):**
```typescript
const audioEngineRef = useRef<AudioEngine | null>(null);
```

---

## 5b. Удалить сломанную инициализацию AudioContext

**УДАЛИТЬ (строки 157-171):**
```typescript
socket.on('connect', async()=>{
  const audio = new AudioContext()
  await audio.audioWorklet.addModule("/media/audio.js")
  const source = audio.createBufferSource()
  const workletNode = new AudioWorkletNode(audio, 'audio-processor', {
    // processorOptions: {audio_buffer: array_pack}
  });
  source.connect(workletNode)
  source.start()
```

**Почему удалять:**
- `new AudioContext()` создаёт контекст без подключения к `destination` — это мёртвый контекст
- `createBufferSource()` создаёт источник, который играет один раз и останавливается
- `source.connect(workletNode)` — неправильно: `BufferSource` имеет один выход, а `AudioWorkletNode` ожидает аудио-вход (который у process() пустой)
- Эта инициализация выполняется один раз при подключении сокета, но AudioContext один на всё приложение — каждый последующий вызов не может создать новый контекст (в Chrome только один AudioContext на страницу)
- Нет очистки при `disconnect`

---

## 5c. Убрать talk_loop

**УДАЛИТЬ целиком функцию `talk_loop` (строки 88-147):**

**Почему удалять:**
1. `talk_loop` создаёт **новый AudioContext** при каждом вызове (строка 123) — это убивает аудио-устройство, т.к. Chrome позволяет только один активный AudioContext
2. `setInterval(qwer, 100)` внутри функции — setInterval никогда не очищается, вызов порождает утечку setInterval
3. Функция использует `voice_steam.current` (ref, зависящий от effect) — это может привести к разрушенным потокам

---

## 5d. Обновить `audio_options` с sampleRate

**Заменить (строки 83-86):**
```typescript
const audio_options:AudioOptions = {
  mimeType: 'audio/webm; codecs=opus',
  audioBitsPerSecond: 64000,
  sampleRate: 48000
}
```

**Почему:** согласование с task_1 и task_2 — определять sampleRate на стороне отправителя тоже полезно (будет использоваться для отладки и в будущем).

---

## 5e. Обновить обработчик Talk

**Заменить (строки 217-228):**
```typescript
case ECallState.Talk:
  {
    const roomId = Number(msg_type.split("-")[2]);
    if (!audioEngineRef.current) {
      audioEngineRef.current = new AudioEngine();
      audioEngineRef.current.startPlayback(audio_options.sampleRate || 48000);
    }
    // Запускаем отправку аудио от говорящего
    startTalking(roomId);
  }
  break;
```

**Почему Talk вызывает startTalking, а не talk_loop:**
- Talk — это сигнал "начать разговор"
- Говорящий должен начать ОТПРАВКУ аудио, слушающий должен начать ВОСПРОИЗВЕДЕНИЕ
- startTalking — это новая функция, которая заменит talk_loop. Она будет:
  - Использовать существующий `voice_steam.current`
  - Создавать один AnalyserNode на весь разговор
  - Использовать setInterval для отправки, сохраняя id для очистки
  - НЕ создавать AudioContext для отправки

---

## 5f. Восстановить обработчик аудио-пакетов

**Заменить (строки 236-312) — весь else-if блок с pack:**
```typescript
else if (pack && audioEngineRef.current) {
  const pcmData = new Uint8Array(pack);
  audioEngineRef.current.enqueuePcmData(pcmData);
}
```

**Почему так просто:**
- `pack` — это ArrayBuffer, пришедший через Socket.io
- Он содержит Uint8 данные из `AnalyserNode.getByteTimeDomainData()`
- `AudioEngine.enqueuePcmData()` сам выполнит конвертацию Uint8 → Float32 и отправку в AudioWorklet
- Никакой промежуточной логики — делегируем AudioEngine

---

## 5g. Обновить обработчик Release

**Заменить (строки 230-233):**
```typescript
case ECallState.Release:
  if (alert_ref.current)
    alert_ref.current.src = "/sounds/usr_discon.mp3";
  // Останавливаем воспроизведение
  if (audioEngineRef.current) {
    audioEngineRef.current.stopPlayback();
    audioEngineRef.current = null;
  }
  break;
```

**Почему null после stopPlayback:**
- Обнуление ref гарантирует, что следующее событие Talk создаст новый AudioEngine
- Предотвращает повторное использование закрытого AudioContext

---

## 5h. Добавить useEffect для очистки при размонтировании

**Добавить (после всех useEffect, но в том же компоненте):**
```typescript
useEffect(() => {
  return () => {
    if (audioEngineRef.current) {
      audioEngineRef.current.stopPlayback();
      audioEngineRef.current = null;
    }
  };
}, []);
```

**Почему:**
- При навигации на страницу логина/регистрации компонент App перемонтируется
- Без очистки AudioContext останется "висячим" и заблокирует аудио-устройство
- Следующий пользователь при входе не сможет получить доступ к микрофону

---

## 5i. Создать startTalking

**Добавить функцию в компонент:**
```typescript
let talkIntervalId: number | null = null;

const startTalking = (roomId: number) => {
  if (talkIntervalId !== null) {
    clearInterval(talkIntervalId);
  }

  if (voice_steam.current) {
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const source = audioContext.createMediaStreamSource(voice_steam.current);
    source.connect(analyser);

    talkIntervalId = window.setInterval(() => {
      analyser.getByteTimeDomainData(dataArray);
      send_pack_to_room(socket, roomId, dataArray.buffer);
    }, 100);
  }
};
```

**Почему вынести за talk_loop:**
1. `AudioContext` создаётся только при `connect` и переиспользуется (не при каждом пакете)
2. id таймера сохраняется для очистки в `startTalking` — предыдущий интервал удаляется перед созданием нового
3. Нет вложенных async-функций — упрощает отладку

**Почему AudioContext только для отправки:**
- Отправка аудио не требует подключения к destination
- Можно создать один AudioContext для analyser (не для воспроизведения)
- Этот контекст "установит" (dispose) при завершении вызова — но в рамках текущего MVP это вторично

## Обоснование: почему не оставить talk_loop с небольшими правками?

**Почему полный рефакторинг:**
1. Talk_loop создаёт AudioContext внутри setInterval-колбэка — каждый пакет порождает новый контекст
2. `setInterval` внутри talk_loop не очищается — если вызов переподключится, setInterval продолжит работать
3. talk_loop использует `voice_steam.current` — если поток будет уничтожен (например, разрешение камеры отозвано), получим ошибку
4. talk_loop привязан к App.tsx — логика отправки смешана с логикой воспроизведения
5. Нет возможности повторного использования — `AudioEngine` для воспроизведения и отправка — это два разных действия

## Зависимости
Шаги 1-4 должны быть выполнены

## Порядок выполнения
1. Обновить импорты
2. Добавить audioEngineRef
3. Удалить сломанную инициализацию AudioContext
4. Удалить talk_loop
5. Обновить audio_options
6. Обновить обработчик Talk
7. Обновить обработчик Release
8. Восстановить обработчик packet (pack)
9. Добавить cleanup useEffect
10. Создать startTalking
