class SimpleLipSync {
  constructor() {
    this.audioContext = null;
    this.analyser = null;
    this.dataArray = null;
    this.isAnimating = false;
  }

  // Initialize the audio analyzer when a new audio stream plays
  setupAudio(audioElement, live2DModel) {
    if (!this.audioContext) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioContext();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 64;

      const source = this.audioContext.createMediaElementSource(audioElement);
      source.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);

      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    }

    if (!this.isAnimating) {
      this.startLoop(live2DModel, audioElement);
    }
  }

  startLoop(live2DModel, audioElement) {
    this.isAnimating = true;

    const update = () => {
      if (!this.isAnimating) return;

      // Stop loop if audio has ended or paused
      if (audioElement.ended || audioElement.paused) {
        if (live2DModel && live2DModel.internalModel) {
          // Close the mouth fully when speech stops
          live2DModel.internalModel.coreModel.setParameterValueById('ParamMouthOpenY', 0);
        }
        this.isAnimating = false;
        return;
      }

      // Analyze sound frequencies
      this.analyser.getByteFrequencyData(this.dataArray);
      let sum = 0;
      for (let i = 0; i < this.dataArray.length; i++) {
        sum += this.dataArray[i];
      }
      
      // Calculate normalized value between 0 and 1
      let volume = (sum / this.dataArray.length) / 50;
      let mouthValue = Math.min(Math.max(volume, 0), 1);

      // Apply directly to the Live2D model parameter
      if (live2DModel && live2DModel.internalModel) {
        live2DModel.internalModel.coreModel.setParameterValueById('ParamMouthOpenY', mouthValue);
      }

      requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  }
}

export const lipSyncManager = new SimpleLipSync();