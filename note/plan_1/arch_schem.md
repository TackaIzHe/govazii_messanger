# Архитектура передачи звука — Schematex

> Пайплайн голосового мессенджера: от микрофона до динамиков слушателя

---

## 1. Полный пайплайн: Отправитель → Бэкенд → Получатель (обзор)

```schematex
flowchart LR
    sub_sender[/"=== ОТПРАВИТЕЛЬ ==="/]
    sub_backend[/"=== БЭКЕНД ===\nПрозрачный мост"/]
    sub_receiver[/"=== ПОЛУЧАТЕЛЬ ==="/]

    sub_sender --> sock_send[Socket.io<br>binary transport<br>ArrayBuffer]
    sock_send -.-> backend[socket.on("chat message")<br>voicePack: ArrayBuffer]
    backend --> sock_receive[Socket.onAny()<br>pack: ArrayBuffer]
    sock_receive --> sub_receiver

    style sub_sender fill:#000000,stroke:#008080,stroke-width:2px
    style sub_backend fill:#000000,stroke:#cc8800,stroke-width:2px
    style sub_receiver fill:#000000,stroke:#800080,stroke-width:2px
    style sub_sender fill:#000000,stroke:#008080,stroke-width:2px
    style sock_send fill:#000000,stroke:#008080,stroke-width:2px
    style backend fill:#000000,stroke:#008080,stroke-width:2px
    style sock_receive fill:#000000,stroke:#008080,stroke-width:2px
```

---

## 2. Отправитель: захват и отправка звука

```schematex
flowchart TD
    mic[("Микрофон<br>navigator.mediaDevices<br>.getUserMedia()")]
    asm[MediaStream<br>voice_steam.current<br>getUserMedia<br>{audio:true}]
    ac[AudioContext<br>(новый, не коннектится<br> destination)<br>src: App.tsx startTalking]
    source[MediaStreamSource<br>ac.createMediaStreamSource<br>(voice_steam)]
    analyser[AnalyserNode<br>ac.createAnalyser()<br>fftSize = 2048<br>frequencyBinCount = 1024]
    data[Uint8Array1024<br>dataArray<br>заполняется каждым вызовом<br>каждый байт: 0-255]
    loop_call[setInterval 100ms<br>1. analyser.getByteTimeDomainData(dataArray)<br>2. send_pack_to_room(socket, roomId, dataArray.buffer)]

    mic --> asm
    asm --> ac
    ac --> source
    source --> analyser
    analyser --> data
    data --> loop_call

    style mic fill:#000000,stroke:#1a1a1a
    style asm fill:#000000,stroke:#1a1a1a
    style ac fill:#000000,stroke:#1a1a1a
    style source fill:#000000,stroke:#1a1a1a
    style analyser fill:#000000,stroke:#1a1a1a
    style data fill:#000000,stroke:#1a1a1a
    style loop_call fill:#000000,stroke:#ff0000,stroke-width:3px
```

---

## 3. Бэкенд: прозрачный мост

```schematex
flowchart TB
    sub_class[Socket_controler]
    sub_class --> sock_pack[socketPack(socket)]
    sock_pack --> check_type[pack_type: Voice]
    check_type --> send_pack[sendCallPackForGroup(socket, voicePack)]
    send_pack --> find_room[const room = call-room-${call_room_id}]
    find_room --> emit[socket.in(room).emit(room, null, null, pack)]

    sub_class --> note[ЗАМЕЧАНИЕ: бэкенд не обрабатывает аудио. Принимает ArrayBuffer → переотправляет без изменений.]

    style sub_class fill:#000000,stroke:#cc8800,stroke-width:2px
    style emit fill:#000000,stroke:#cc8800
    style note fill:#000000,stroke:#1a1a1a,font-style:italic
    style sock_pack fill:#000000,stroke:#1a1a1a,font-style:italic
    style check_type fill:#000000,stroke:#1a1a1a,font-style:italic
    style send_pack fill:#000000,stroke:#1a1a1a,font-style:italic
    style find_room fill:#000000,stroke:#1a1a1a,font-style:italic
```

---

## 4. Получатель: приём и конвертация PCM

```schematex
flowchart LR
    step1[("Socket.onAny()<br>pack = ArrayBuffer<br>содержит Uint8 PCM 0-255")]
    step2["new Uint8Array(pack)<br>Uint8Array 1024<br>Каждый байт: 0..255<br>128 = тишина"]
    step3["Конвертация:<br>for i: float = (uint8 - 128) / 128<br>0 → -1.0 (мин амплитуда)<br>128 → 0.0  (тишина)<br>255 → +1.0 (макс амплитуда)"]
    step4["Float32Array1024<br>port.postMessage → AudioWorklet воркер"]
    step5[("Динамики звук!")]

    step1 --> step2 --> step3 --> step4 --> step5

    style step1 fill:#000000,stroke:#800080,stroke-width:2px
    style step2 fill:#000000,stroke:#1a1a1a
    style step3 fill:#000000,stroke:#1a1a1a
    style step4 fill:#000000,stroke:#1a1a1a
    style step5 fill:#000000,stroke:#1a1a1a,stroke-width:3px
```

---

## 5. PCM-конвертация: визуализация данных

```schematex
flowchart LR
    uint8[Uint8 от отправителя<br> 255 | 200 | 128 | 50 | ... | 0 ]
    formula["Формула:<br>float = (uint8 - 128) / 128<br>Пример: (200 - 128) / 128 = 0.5625"]
    float[Float32 получателя<br> +1.0 | +0.56 | 0.0 | -0.61 | ... | -1.0 ]
    sound[Звук <br> громко | тихо | тишина | тихо | ... | тишина ]

    uint8 --> formula --> float --> sound

    style uint8 fill:#000000,stroke:#1a1a1a
    style formula fill:#000000,stroke:#1a1a1a
    style float fill:#000000,stroke:#1a1a1a
    style sound fill:#000000,stroke:#1a1a1a
```

---

## 6. AudioEngine: менеджер воспроизведения

```schematex
flowchart TB
    created[["Создан<br>new AudioEngine()<br>src: App.tsx case Talk"]]
    start[["startPlayback(48000)<br>1. new AudioContext({sampleRate: 48000})<br>2. audioWorklet.addModule(/media/audio.js)<br>3. new AudioWorkletNode(ctx, audio-processor)<br>4. connect(ctx.destination)<br>5. isPlaying = true"]]
    active[["Активен<br>enqueuePcmData(pcmData):<br>  1. Конвертация Uint8→Float32<br>  2. port.postMessage({command:'enqueue', data: floatData})"]]
    stop[["stopPlayback()<br>1. worklet.disconnect()<br>2. audioContext.close()<br>3. isPlaying = false"]]
    cleanup[["Cleanup при размонтировании<br>useEffect(() => cleanup, [])"]]
	release["при Release<br>App.tsx case Release"]
	unmount["unmount App"]
	
    created --> start --> active
    active --> stop
    stop --> cleanup
    active --> release --> stop
    created --> unmount --> cleanup

    style created fill:#000000,stroke:#1a1a1a
    style start fill:#000000,stroke:#1a1a1a
    style active fill:#000000,stroke:#1a1a1a,stroke-width:3px
    style stop fill:#000000,stroke:#1a1a1a
    style cleanup fill:#000000,stroke:#1a1a1a
    style release fill:#000000,stroke:#1a1a1a
    style unmount fill:#000000,stroke:#1a1a1a
```

---

## 7. AudioWorklet Processor: ring buffer

```schematex
flowchart TB
    sub_constructor["constructor() {<br>  this.bufferSize = 2048;<br> this.buffer = new Float32Array(this.bufferSize); ~8KB<br>  this.writeIndex = 0;   ← обновляет main thread<br>  this.readIndex = 0;     → читает процесс()<br>  this.buffer.fill(0);    начальная тишина<br>}"]
    sub_main[port.onmessage = (event) => {<br>  if (event.data.command === 'enqueue') {<br>    const data = event.data.data;<br>    for i: this.buffer[writeIndex+i] = data[[i]];<br>    this.writeIndex = (this.writeIndex + data.length) % bufferSize;<br>  }<br>}]
    sub_process[process(inputs, outputs, parameters) {<br>  const out = outputs[0][0]; ~128 сэмплов<br>  for i: out[i] = buffer[readIndex];<br>  readIndex = (readIndex + 1) % bufferSize;<br>  return true;  // не усылять процессор<br>}]
    sub_dest[ac.destination<br>Динамики / Наушники]

    sub_constructor --> sub_main
    sub_main -. "периодически" -. sub_process
    sub_process --> sub_dest

    style sub_constructor fill:#f0f0f0,stroke:#1a1a1a
    style sub_main fill:#ffe0e0,stroke:#1a1a1a
    style sub_process fill:#cce5ff,stroke:#1a1a1a
    style sub_dest fill:#d4edda,stroke:#1a1a1a,stroke-width:3px
```

---

## 8. Межпотоковая связь

```schematex
flowchart LR
    sub_main[/"=== ГЛАВНЫЙ ПОТОК (Main Thread) ==="/]
    sub_wk[/"=== WORKLET THREAD (AudioWorklet) ==="/]

    sub_main --> app[App.tsx<br>AudioEngine.ts<br>socket.ts<br>interfaces.ts]
    sub_main --> main_send[port.postMessage<br>отправляет данные]

    sub_wk --> wk_recv[port.onmessage<br>принимает данные]
    wk_recv --> wk_process[process()<br>~78 раз/сек<br>(128 сэмплов / 48000 Гц)]

    main_send -. queue["port.postMessage<br>async, message queue"] -. wk_recv

    style sub_main fill:#000000,stroke:#1a1a1a,stroke-width:2px
    style sub_wk fill:#000000,stroke:#1a1a1a,stroke-width:2px
    style app fill:#000000,stroke:#1a1a1a
    style main_send fill:#000000,stroke:#1a1a1a
    style wk_recv fill:#000000,stroke:#1a1a1a
    style wk_process fill:#000000,stroke:#1a1a1a
    style queue fill:#000000,stroke:#1a1a1a
```

---

## 9. Машина состояний вызова (State Machine)

```schematex
flowchart LR
    Idle((Idle 0))
    Alert((Alert 1))
    Ring((Ring 2))
    Answer((Answer 3))
    Talk((Talk 4))
    Release((Release 5))
    Disconnect((Disconnect 6))

    Idle --> Alert
    Alert --> Ring
    Ring --> Answer
    Answer --> Talk
    Talk --> Release
    Release --> Disconnect
    Disconnect --> Idle

    style Idle fill:#000000,stroke:#1a1a1a
    style Alert fill:#000000,stroke:#1a1a1a
    style Ring fill:#000000,stroke:#1a1a1a
    style Answer fill:#000000,stroke:#1a1a1a
    style Talk fill:#000000,stroke:#1a1a1a,stroke-width:3px
    style Release fill:#000000,stroke:#1a1a1a
    style Disconnect fill:#000000,stroke:#1a1a1a
```

---

## 10. Что происходит на каждом этапе

```schematex
flowchart TB
    idle[["Idle 0 — Начальное состояние"]]
    idle_d[call_state = 0<br>call_room_id = undefined<br>AudioContext не создан<br>Микрофон не используется<br>socket.join room-* для сообщений]

    talk[["Talk 4 — Голосовая связь"]]
    talk_d[Отправитель: <br>1. создаёт AudioContext (ОДИН раз!) <br>1. создаёт AnalyserNode <br>1. setInterval: getByteTimeDomainData() <br>1. send_pack_to_room(data, 100ms)<br>Получатель:<br>1. AudioEngine.startPlayback(48000)<br>1. AudioContext + AudioWorklet<br>1. enqueuePcmData() → port → воркер<br>1. process() → output → destination]

    release[["Release 5 — Завершение"]]
    release_d[2. Звук usr_discon.mp3<br>2. AudioEngine.stopPlayback():<br>- worklet.disconnect()<br>- audioContext.close()<br>- audioEngineRef = null<br>3. clearInterval(talkIntervalId)]

    backend[["Бэкенд — Сервер"]]
    backend_d[audioOptions (только при Talk):<br>{ mimeType: 'audio/webm;<br>codecs=opus',<br>audioBitsPerSecond: 64000,<br>sampleRate: 48000 }<br>sendCallSigForGroup:<br>socket.in(room).emit(room, null, sig, audioOptions)<br>sendCallPackForGroup:<br>socket.in(room).emit(room, null, null, pack)<br>ПРОЗРАЧНЫЙ МОСТ:<br>Принимает ArrayBuffer → переотправляет<br>Без обработки, буферизации, копирования]

    Idle --> Alert
    Alert --> Ring
    Ring --> Answer
    Answer --> Talk
    Talk --> Release
    Release --> Disconnect

    idle --> idle_d
    talk --> talk_d
    release --> release_d
    backend --> backend_d

    style idle fill:#000000,stroke:#1a1a1a
    style talk fill:#000000,stroke:#1a1a1a,stroke-width:3px
    style release fill:#000000,stroke:#1a1a1a
    style backend fill:#000000,stroke:#cc8800,stroke-width:2px
    style idle_d fill:#000000,stroke:#1a1a1a
    style talk_d fill:#000000,stroke:#1a1a1a
    style release_d fill:#000000,stroke:#1a1a1a
    style backend_d fill:#000000,stroke:#cc8800
```

---

## 11. Структура модулей

```schematex
flowchart TB
    app[App.tsx<br>src/App.tsx<br>- useEffect socket.onAny()<br>- case Talk → создает AudioEngine<br>- case Release → останавливает<br>- talk_loop → отправляет PCM<br>- audio_options: AudioOptions<br>- voice_steam.current: MediaStream]
    engine[AudioEngine.ts<br>src/audio/AudioEngine.ts<br>+startPlayback(sampleRate, bufferSize)<br>+ enqueuePcmData(pcmData: Uint8Array)<br>+stopPlayback()<br>Внутренне:<br>  AudioContext<br>  AudioWorkletNode<br>  Uint8→Float32<br>  port.postMessage]
    audio_js[audio.js<br>public/media/audio.js<br>AudioProcessor extends AudioWorkletProcessor<br>constructor → ring buffer<br>port.onmessage → обрабатывает enqueue<br>process() → читает из buffer, пишет в output<br>Внутри воркера:<br>  ringBuffer: Float32Array2048<br>  writeIndex → process()<br>  readIndex ← port.onmessage]
    socket_api[socket.ts<br>src/components/API/socket.ts<br>- send_pack_to_room()<br>- sig_to_room()<br>- createSocket() → io()]
    interfaces[interfaces.ts<br>Heders/ + FRONT-END/src/components/Headers/<br>AudioOptions<br>ECallState<br>EMsgType<br>MSG, SipMsg<br>Используются и бэкендом и фронтендом]
    backend_ctl[socket_controler.ts\nBACK-END/src/controlers/<br>sendCallPackForGroup()<br>sendCallSigForGroup()<br>ПРОЗРАЧНЫЙ МОСТ<br>ArrayBuffer in → ArrayBuffer out]
	
	port_msg[[port.postMessage]]
	use_1[использует]
	use_2[использует]

    app --> engine
    engine --> audio_js --> port_msg
    app --> socket_api
    socket_api --> ArrayBuffer --> backend_ctl
    app --> use_1 --> interfaces
    engine --> use_2 --> interfaces

    style app fill:#000000,stroke:#1a1a1a
    style engine fill:#000000,stroke:#800080
    style socket_api fill:#000000,stroke:#008080
    style interfaces fill:#000000,stroke:#1a1a1a
    style audio_js fill:#000000,stroke:#1a1a1a
    style backend_ctl fill:#000000,stroke:#cc8800
    style use_1 fill:#000000,stroke:#cc8800
    style use_2 fill:#000000,stroke:#cc8800
    style port_msg fill:#000000,stroke:#cc8800
    style ArrayBuffer fill:#000000,stroke:#cc8800
```

---

## 12. SharedArrayBuffer vs Ring Buffer — сравнение

```schematex
flowchart TB
    sub_a[["Вариант A: port.postMessage (ring buffer)\nВЫБРАНО ✓"]]
    sub_b[["Вариант B: SharedArrayBuffer (zero-copy)"]]

    sub_a -. a1["+ Работает на localhost без заголовков\n+ Работает на любом HTTP/HTTPS\n+ Не требует COOP/COEP\n+ Простая dev-настройка\n~ Копирование ~1.9 КБ на пакет\n~ Message queue +0.1мс"] -. a2["ВЫВОД: достоинство, задержка negligible:\nMQ ~0.1мс << задержка сети ~10мс << задержка аудио ~20мс"]

    sub_b -. b1["+ Zero-copy\n+ Меньше задержка\n- Требует COOP/COEP заголовков\n- Не работает на localhost по умолчанию\n- Некоторые браузеры блокируют на file://\n- Нужен серверный конфиг"] -. b2["ВЫВОД: невозможно без настройки сервера"]

    style sub_a fill:#d4edda,stroke:#1a1a1a,stroke-width:3px
    style sub_b fill:#f8d7da,stroke:#1a1a1a
    style a2 fill:#d4edda,stroke:#1a1a1a
    style b2 fill:#f8d7da,stroke:#1a1a1a
```

---

## 13. Sequence-диаграмма: полный цикл вызова

```schematex
sequenceDiagram
    participant Caller as Вызывающий (App)
    participant Backend as Бэкенд (Socket.io)
    participant Callee as Вызываемый (App)
    participant Mic as Микрофон
    participant Ac as AudioContext

    Note over Caller,Callee: === Фаза сигнализации ===

    Caller->>Caller: Нажимает "Вызов"
    Caller->>Backend: socket.emit(sip, Alert)
    Backend->>Backend: call_state = Alert
    Backend->>Callee: emit(Call-*, null, Alert)
    Callee->>Callee: Воспроизвести usr_con.mp3
    Callee->>Callee: join call-room-*
    Callee->>Backend: socket.emit(sip, Answer)
    Backend->>Backend: call_state = Answer → Talk
    Backend->>Backend: создать AudioOptions\n{ sampleRate: 48000 }
    Backend->>Caller: emit(Call-*, Talk, audioOptions)
    Backend->>Callee: emit(Call-*, Talk, audioOptions)

    Note over Caller,Callee: === Фаза Talk ===

    Caller->>Caller: AudioEngine.startPlayback(48000)
    Caller->>Ac: new AudioContext()
    Caller->>Ac: ac.createAnalyser()
    Ac->>Caller: AnalyserNode

    loop Каждые 100мс
        Caller->>Caller: setInterval: getByteTimeDomainData()
        Caller->>Backend: send_pack_to_room(uint8, 100ms)
        Backend->>Backend: ПРОЗРАЧНЫЙ МОСТ
        Backend->>Callee: emit(Call-*, null, pack)
        Callee->>Callee: new Uint8Array(pack)
        Callee->>Callee: конвертация Uint8→Float32
        Callee->>Callee: AudioEngine.enqueuePcmData()
        Callee->>Callee: port.postMessage({command:'enqueue'})
        Callee->>Callee: порт.onmessage → ring buffer
        Callee->>Callee: process() → output → destination
        Callee->>Callee: Динамики (звук!)
    end

    Note over Caller,Callee: === Фаза завершения ===

    Caller->>Backend: socket.emit(sip, Release)
    Backend->>Backend: leave call-room-*
    Backend->>Callee: emit(Call-*, Release)
    Callee->>Callee: AudioEngine.stopPlayback()
    Callee->>Callee: audioContext.close()
    Callee->>Callee: replay usr_discon.mp3
```

---

## 14. Ключевые файлы проекта

```schematex
flowchart LR
    app[App.tsx\nFRONT-END/src/App.tsx\n\nГлавный файл приложения.\nСодержит: socket.onAny(),\nсостояния вызова, talk_loop,\naudio_options]
    engine[AudioEngine.ts\nFRONT-END/src/audio/AudioEngine.ts\n\nНОВЫЙ ФАЙЛ.\nМенеджер воспроизведения.\nstartPlayback, enqueuePcmData,\nstopPlayback]
    audio_js[audio.js\nFRONT-END/public/media/audio.js\n\nAudioWorklet processor.\nRing buffer.\nprocess(), port.onmessage]
    socket_api[socket.ts\nFRONT-END/src/components/API/socket.ts\n\nsend_pack_to_room,\nsig_to_room]
    interfaces[interfaces.ts\nHeders/ + FRONT-END/src/components/Headers/\n\nAudioOptions\nECallState\nEMsgType]
    backend[socket_controler.ts\nBACK-END/src/controlers/\n\nsendCallPackForGroup\nsendCallSigForGroup\n\nДобавить sampleRate: 48000]

    app --> engine
    app --> socket_api
    app --> interfaces
    engine --> audio_js
    socket_api -.-> backend
    backend --> interfaces

    style app fill:#fff3cd,stroke:#1a1a1a,stroke-width:2px
    style engine fill:#f4e8f4,stroke:#800080,stroke-width:2px
    style audio_js fill:#e2d9f3,stroke:#1a1a1a,stroke-width:2px
    style socket_api fill:#e8f4f4,stroke:#008080
    style interfaces fill:#f0f0f0,stroke:#1a1a1a
    style backend fill:#fff8e8,stroke:#cc8800
```

---

## 15. Завершение: почему именно этот подход

```schematex
flowchart TB
    prob1[Проблема 1: AudioContext утечка\nРешение: один контекст на разговор,\nне на каждый пакет.\nstopPlayback() закрывает контекст.]
    prob2[Проблема 2: setInterval утечка\nРешение: setInterval id сохраняется,\nпредыдущий interval clearInterval перед новым.]
    prob3[Проблема 3: Uint8→Float32 конвертация\nРешение: формула (val-128)/128,\nстандартный метод из MDN.]
    prob4[Проблема 4: SharedArrayBuffer не работает\nРешение: используем port.postMessage\n+ ring buffer. Задержка negligible.]
    prob5[Проблема 5: Нет буферизации\nРешение: ring buffer 2048 сэмплов (~8KB),\nвмещает ~4 пакета (100ms × 4 = 400ms)]

    prob1 --> final[ИТОГ:\nРабочая передача звука\nс буферизацией, без утечек,\nбез серверных заголовков]
    prob2 --> final
    prob3 --> final
    prob4 --> final
    prob5 --> final

    style prob1 fill:#ffe0e0,stroke:#1a1a1a
    style prob2 fill:#ffe0e0,stroke:#1a1a1a
    style prob3 fill:#ffe0e0,stroke:#1a1a1a
    style prob4 fill:#ffe0e0,stroke:#1a1a1a
    style prob5 fill:#ffe0e0,stroke:#1a1a1a
    style final fill:#d4edda,stroke:#1a1a1a,stroke-width:3px
```
