# Шаг 1: Добавить sampleRate в AudioOptions

## Что сделать

Добавить поле `sampleRate: number` в интерфейс `AudioOptions` в обоих файлах:
- `/home/tackaizhe/ssd_dir/govazii_messanger/Heders/interfaces.ts` (строка 58)
- `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/src/components/Headers/interfaces.ts` (строка 58)

```typescript
export interface AudioOptions {
    mimeType: string,
    audioBitsPerSecond: number,
    sampleRate: number
}
```

## Обоснование: почему sampleRate?

**Проблема:** на текущий момент приемник не знает частоту дискретизации источника. Интерфейс `AudioContext.sampleRate` существует на стороне говорящего, но эта информация не передаётся через Socket.io.

**Поч��му 48000 Гц:**
- Web Audio API по умолчанию работает с 48000 Гц на большинстве платформ
- Google Chrome использует 48000 Гц для `getUserMedia` аудио-треков (спецификация Web Audio API рекомендует 48000 как нативную частоту)
- Opus кодек в аудио/webm обычно использует 48000 Гц
- Если будем использовать `getByteTimeDomainData()` — результатAnalyserNode всегда имеет sampleRate, равный `audioContext.sampleRate`

**Почему не вычислять динамически:** можно было бы отправить `audioContext.sampleRate` программно, но это добавляет зависимости. Жёстко зашитые 48000 — это стандарт де-факто для веб-аудио, и они совпадут в 99% случаев.

**Почему два файла:** `Heders/interfaces.ts` в корне проекта импортируется бэкендом (`BACK-END/src/controlers/socket_controler.ts:13`). `FRONT-END/src/components/Headers/interfaces.ts` используется фронтендом. Файлы дублируются — обновлять оба необходимо.

## Зависимости
Нет. Это изменение типов, не влияет на runtime.

## Порядок выполнения
1. Обновить `/home/tackaizhe/ssd_dir/govazii_messanger/Heders/interfaces.ts`
2. Обновить `/home/tackaizhe/ssd_dir/govazii_messanger/FRONT-END/src/components/Headers/interfaces.ts`
