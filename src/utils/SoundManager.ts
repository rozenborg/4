class SoundManager {
    private context: AudioContext | null = null;

    private getContext() {
        if (!this.context) {
            this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        return this.context;
    }

    playPlaceSound(isBlack: boolean) {
        const ctx = this.getContext();
        if (!ctx) return;

        const t = ctx.currentTime;

        // Create a gentle stone click using filtered white noise
        // This mimics the actual sound of stone/ceramic clicking

        // Noise source for the "click" texture
        const bufferSize = ctx.sampleRate * 0.1; // 100ms buffer
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        // Generate short burst of white noise
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.01));
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        // High-pass filter to remove low rumble
        const highPass = ctx.createBiquadFilter();
        highPass.type = 'highpass';
        highPass.frequency.setValueAtTime(800, t);

        // Low-pass filter for the "stone" character
        const lowPass = ctx.createBiquadFilter();
        lowPass.type = 'lowpass';
        lowPass.frequency.setValueAtTime(isBlack ? 2500 : 3200, t);
        lowPass.Q.setValueAtTime(1, t);

        // Gentle envelope
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.001); // Very quick attack
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.06); // Quick decay

        // Connect the chain
        noise.connect(highPass);
        highPass.connect(lowPass);
        lowPass.connect(gain);
        gain.connect(ctx.destination);

        noise.start(t);
        noise.stop(t + 0.1);
    }

    playWinSound() {
        const ctx = this.getContext();
        if (!ctx) return;

        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // Gong / Chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, t); // A4
        osc.frequency.exponentialRampToValueAtTime(440, t + 2);

        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.5, t + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 3);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 3);
    }
}

export const soundManager = new SoundManager();
