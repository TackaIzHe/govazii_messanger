# Шаг 2: Бэкенд отправляет sampleRate в состоянии Talk

## Что сделать

В файле `/home/tackaizhe/ssd_dir/govazii_messanger/BACK-END/src/controlers/socket_controler.ts` (строки 397-406) добавить `sampleRate: 48000` в объект `AudioOptions` при обработке состояния `ECallState.Talk`.

**Текущий код (строки 397-406):**
```typescript
case ECallState.Talk:
    await this.socketSetTalk(socket);

    const options:AudioOptions = {
        mimeType: 'audio/webm; codecs=opus',
        audioBitsPerSecond: 64000
    };

    await this.sendCallSigForGroup(socket, ECallState.Talk, options);
    break;
```

**Новый код:**
```typescript
case ECallState.Talk:
    await this.socketSetTalk(socket);

    const options:AudioOptions = {
        mimeType: 'audio/webm; codecs=opus',
        audioBitsPerSecond: 64000,
        sampleRate: 48000
    };

    await this.sendCallSigForGroup(socket, ECallState.Talk, options);
    break;
```

## Обоснование: почему бэкенд, а не фронтенд?

**Почему бэкенд — источник правды для sampleRate:**
1. Бэкенд — это точка согласования: каждое соединение начинается с определения `call_state = Idle`, и переход в `Talk` инициируется бэкендом через `socketCallEvents`
2. Фронтенд-приложение получателя не знает sampleRate до тех пор, пока не получит его из сигнала Talk
3. Бэкенд уже транслирует `AudioOptions` через `sendCallSigForGroup` (строка 643-662) — это единственное место, где `AudioOptions` отправляются через сокет
4. На фронтенде говорящего переменная `audio_options` (строка 83 в App.tsx) объявлена локально и не может быть отправлена — нет её копии, доступной в обработчике бэкенда

**Почему именно 48000 — см. обоснование в task_1.md.**

**Замечание о текущем коде:** `mimeType: 'audio/webm; codecs=opus'` не соответствует реальному формату данных. На самом деле отправляется Uint8Array из `AnalyserNode.getByteTimeDomainData()` — это сырой 8-bit PCM (unsigned), не opus. Но менять mimeType сейчас не нужно — это вопрос этапа 6 (улучшение качества).

## Зависимости
Шаг 1 (sampleRate должно быть определено в интерфейсе)

## Порядок выполнения
1. Открыть `/home/tackaizhe/ssd_dir/govazii_messanger/BACK-END/src/controlers/socket_controler.ts`
2. Добавить `, sampleRate: 48000` в объект `options` (строка 402)
