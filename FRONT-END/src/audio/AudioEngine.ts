export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private workletNode: AudioWorkletNode | null = null;

  async startPlayback(audioContext: AudioContext, sampleRate: number): Promise<void> {
    if (this.audioContext) return;

    this.audioContext = audioContext;

    // Chrome autoplay policy may suspend AudioContext if created in async callbacks.
    // Resume it explicitly — safe to call even if already running.
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    await this.audioContext.audioWorklet.addModule('/media/audio.js');
    this.workletNode = new AudioWorkletNode(this.audioContext, 'audio-processor');
    this.workletNode.connect(this.audioContext.destination);
  }

  enqueuePcmData(pcmData: Float32Array): void {
    if (!this.workletNode) return;
    this.workletNode.port.postMessage({
      command: 'enqueue',
      data: pcmData,
    });
  }

  stopPlayback(): void {
    if (this.workletNode) {
      this.workletNode.port.postMessage({ command: 'stop' });
      this.workletNode.disconnect();
      this.workletNode = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
