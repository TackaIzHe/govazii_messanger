# Шаг 6 (Опционально): Улучшить качество отправки через getFloat32TimeDomainData

## Что сделать

В `App.tsx` заменить `getByteTimeDomainData()` на `getFloat32TimeDomainData()` и отправлять Float32Array напрямую, минуя конвертацию на приёмнике.

**Текущий код (в `startTalking`):**
```typescript
const dataArray = new Uint8Array(bufferLength);
// ...
analyser.getByteTimeDomainData(dataArray);
send_pack_to_room(socket, roomId, dataArray.buffer);
```

**Новый код:**
```typescript
const dataArray = new Float32Array(bufferLength);
// ...
analyser.getFloat32TimeDomainData(dataArray);
send_pack_to_room(socket, roomId, dataArray.buffer);
```

**В `AudioEngine.enqueuePcmData`:**
```typescript
enqueuePcmData(pcmData: Uint8Array): void {
  // ... (убираем конвертацию Uint8 → Float32)
  // Просто отправляем как Float32
  const floatData = new Float32Array(pcmData.buffer);
  this.workletNode!.port.postMessage({
    command: 'enqueue',
    data: floatData
  });
}
```

## Обоснование: зачем это нужно?

### Качество звука

**getByteTimeDomainData() (текущий подход):**
- 8-bit PCM, 256 уровней (0-255)
- Квантование: шаг = 2/256 ≈ 0.0078 амплитуды
- Динамический диапазон: ~48 дБ (8 бит × 6 дБ/бит)
- Шум квантования заметен на тихих участках

**getFloat32TimeDomainData():**
- 32-bit float, ~4 миллиарда уровней
- Квантование: машина floating-point (IEEE 754)
- Динамический диапазон: ~144 дБ (ограничён только шумом аудио-устройства)
- Шум квантования недостижим для человеческого уха

### Размер пакета

**Byte domain (текущий):** 1024 байта × 10 пакетов/сек = 10 КБ/сек
**Float domain (новый):** 4096 байта × 10 пакетов/сек = 40 КБ/сек

**Влияние на сетевой трафик:**
- Увеличение в 4 раза — но для голосовой связи это нормально
- Примечание: для VoIP нормальная ширина полосы — 64-128 КБ/с
- Socket.io и браузер оптимизируют передачу ArrayBuffer (бинарный transport)
- Сервер выступает только как прокси — не буферизует, не обрабатывает

### Почему делать это опциональным?

1. **Совместимость:** текущий формат Uint8 работает, но хуже по качеству
2. **Необходимость:** если качество звука удовлетворительно, нет причины усложнять
3. **Риск:** Float32 подход требует обновления и отправителя, и приёмника

## Зависимости
Шаги 1-5

## Порядок выполнения
1. Обновить `startTalking` — использовать `getFloat32TimeDomainData` и `Float32Array`
2. Обновить `AudioEngine.enqueuePcmData` — интерпретировать буфер как Float32
3. Обновить тип `enqueuePcmData` — принять `ArrayBuffer` вместо `Uint8Array` (или пере��рузить)
