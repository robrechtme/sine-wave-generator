import './style.css'

let audioContext = null;
let currentOscillator = null;
let currentGainNode = null;
let activeButton = null;

function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function stopCurrentSound() {
  if (currentOscillator) {
    currentGainNode.gain.setTargetAtTime(0, audioContext.currentTime, 0.015);
    currentOscillator.stop(audioContext.currentTime + 0.015);
    currentOscillator = null;
    currentGainNode = null;
  }
  if (activeButton) {
    activeButton.classList.remove('active');
    activeButton = null;
  }
}

function playFrequency(frequency, button) {
  initAudio();

  // Stop current sound
  stopCurrentSound();

  // Create oscillator and gain node
  currentOscillator = audioContext.createOscillator();
  currentGainNode = audioContext.createGain();

  currentOscillator.type = 'sine';
  currentOscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

  // Fade in
  currentGainNode.gain.setValueAtTime(0, audioContext.currentTime);
  currentGainNode.gain.setTargetAtTime(0.3, audioContext.currentTime, 0.015);

  currentOscillator.connect(currentGainNode);
  currentGainNode.connect(audioContext.destination);

  currentOscillator.start();

  // Set active state
  activeButton = button;
  button.classList.add('active');
}

// Add click handlers to all buttons
document.querySelectorAll('.freq-btn').forEach(button => {
  button.addEventListener('click', () => {
    const frequency = parseInt(button.dataset.freq);

    if (activeButton === button) {
      // Clicking active button stops playback
      stopCurrentSound();
    } else {
      // Play new frequency
      playFrequency(frequency, button);
    }
  });
});

// Add handlers for editable frequency values
document.querySelectorAll('.freq-value').forEach(span => {
  let previousValue = span.textContent;

  // Stop propagation to prevent button click
  span.addEventListener('click', (e) => {
    e.stopPropagation();
    previousValue = span.textContent;
  });

  // Handle Enter key to save
  span.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      span.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      span.textContent = previousValue;
      span.blur();
    }
  });

  // Handle blur to save and validate
  span.addEventListener('blur', () => {
    const newValue = span.textContent.trim();
    const frequency = parseFloat(newValue);

    // Validate: must be numeric and positive
    if (isNaN(frequency) || frequency <= 0) {
      span.textContent = previousValue;
      return;
    }

    // Update button's data-freq attribute
    const button = span.closest('.freq-btn');
    button.dataset.freq = frequency;

    // If this button is currently playing, update frequency in real-time
    if (activeButton === button && currentOscillator) {
      currentOscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    }

    previousValue = frequency;
    span.textContent = frequency;
  });
});
