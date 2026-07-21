class SimpleLipSync {
  constructor() {
    this.audioContext = null;
    this.analyser = null;
    this.dataArray = null;
    this.isAnimating = false;

    // Track which <audio> element already has a source node attached —
    // createMediaElementSource() throws if called twice on the same element.
    this.sourceMap = new WeakMap();

    // Current smoothed mouth value (persists across frames)
    this.currentMouthValue = 0;

    // ---- Tunable parameters ----
    // Attack = how fast the mouth opens when sound starts (near 1 = almost instant).
    // Release = how fast it closes after sound stops (lower = holds open longer).
    this.attack = 0.6;
    this.release = 0.55;

    // Rolling window of recent raw energy readings (0-255 scale), used to
    // normalize each frame against RECENT loudness instead of a fixed
    // scale. This is what makes syllable-to-syllable variation inside a
    // single loud word show up as mouth movement, instead of the whole
    // word just reading as "loud" and pinning the mouth open.
    this.energyHistory = [];
    this.historyWindow = 80; // ~0.65s of frames at 60fps
    // Floor for (rollingMax - rollingMin) so a totally flat/silent window
    // doesn't get divided into huge, noisy amplification.
    this.minDynamicRange = 22;
    // Raw (0-255) energy below this is treated as true silence, regardless
    // of how the rolling window normalizes it.
    this.absoluteSilenceFloor = 6;
  }

  // Initialize the audio analyzer when a new audio stream plays
  setupAudio(audioElement, live2DModel) {
    if (!this.audioContext) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioContext();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256; // more bins = finer resolution than 64
      // 0 = no internal temporal smoothing. We do our own attack/release
      // envelope below instead, which stacked on top of this would double
      // the lag and make the mouth trail behind the audio.
      this.analyser.smoothingTimeConstant = 0;
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    }

    // Autoplay policies can leave the context suspended until a user gesture
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    // Only create ONE MediaElementSource per <audio> element, ever.
    if (!this.sourceMap.has(audioElement)) {
      const source = this.audioContext.createMediaElementSource(audioElement);
      source.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);
      this.sourceMap.set(audioElement, source);
    }

    if (!this.isAnimating) {
      this.startLoop(live2DModel, audioElement);
    }
  }

  startLoop(live2DModel, audioElement) {
    this.isAnimating = true;

    const update = () => {
      if (!this.isAnimating) return;

      if (audioElement.ended || audioElement.paused) {
        this.applyMouthValue(live2DModel, 0);
        this.currentMouthValue = 0;
        this.isAnimating = false;
        return;
      }

      this.analyser.getByteFrequencyData(this.dataArray);

      // Speech energy lives mostly in the lower bins. Averaging only the
      // first ~40% of bins (instead of all of them) avoids diluting the
      // reading with near-silent high-frequency bins.
      const speechBinCount = Math.max(1, Math.floor(this.dataArray.length * 0.4));
      let sum = 0;
      for (let i = 0; i < speechBinCount; i++) {
        sum += this.dataArray[i];
      }
      const average = sum / speechBinCount; // 0-255

      // Normalize against the RECENT min/max (adaptive), not a fixed scale.
      // A held vowel in a loud word won't just sit at "loud" forever — it
      // gets compared to what's actually happened in the last ~0.65s, so
      // small dips between syllables/consonants still register as visible
      // closes instead of getting swallowed by a flat high reading.
      this.energyHistory.push(average);
      if (this.energyHistory.length > this.historyWindow) {
        this.energyHistory.shift();
      }
      const rollingMax = Math.max(...this.energyHistory);
      const rollingMin = Math.min(...this.energyHistory);
      const range = Math.max(rollingMax - rollingMin, this.minDynamicRange);

      let rawVolume = (average - rollingMin) / range;
      rawVolume = Math.min(Math.max(rawVolume, 0), 1);
      let targetValue = Math.pow(rawVolume, 0.8);

      if (average < this.absoluteSilenceFloor) {
        targetValue = 0; // genuine silence, skip normalization entirely
      }

      // Fast attack when the mouth should open (tracks the audio closely),
      // slightly slower release when closing so it doesn't look twitchy
      // between syllables. Both are still fast enough to feel in-sync.
      const factor = targetValue > this.currentMouthValue
        ? this.attack
        : this.release;
      this.currentMouthValue += (targetValue - this.currentMouthValue) * factor;

      this.applyMouthValue(live2DModel, this.currentMouthValue);

      requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  }

  applyMouthValue(live2DModel, value) {
    if (live2DModel && live2DModel.internalModel) {
      live2DModel.internalModel.coreModel.setParameterValueById('ParamMouthOpenY', value);
    }
  }
}

export const lipSyncManager = new SimpleLipSync();