// A quiet, eight-bar loop played with a soft fundamental and a fading overtone.
(() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const button = document.querySelector('#sound');
  const state = document.querySelector('#sound-state');
  if (!Audio) return;

  const bars = [
    [38, 57, 61, 66, 69, 64], [38, 57, 64, 66, 73, 69],
    [42, 57, 61, 64, 68, 61], [42, 57, 64, 69, 68, 64],
    [35, 54, 59, 62, 66, 69], [35, 54, 62, 64, 69, 66],
    [31, 55, 59, 62, 66, 62], [33, 57, 64, 71, 69, 64]
  ];
  const beats = [0, 0.5, 1, 1.75, 2.5, 3.25];
  const beat = 60 / 71;
  let session;

  function note(player, key, start, duration, level) {
    const { audio, volume } = player;
    const frequency = 440 * 2 ** ((key - 69) / 12);
    for (const harmonic of [1, 2]) {
      const tone = audio.createOscillator();
      const envelope = audio.createGain();
      const end = start + duration / harmonic;
      tone.frequency.value = frequency * harmonic;
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(level / harmonic ** 3, start + 0.055);
      envelope.gain.exponentialRampToValueAtTime(0.0001, end);
      tone.connect(envelope).connect(volume);
      tone.start(start);
      tone.stop(end + 0.02);
      tone.onended = () => { tone.disconnect(); envelope.disconnect(); };
    }
  }

  function schedule(player) {
    if (player !== session) return;
    const now = player.audio.currentTime;
    if (player.start < now - 0.5) player.start = now + 0.03;
    while (player.start < now + 1) {
      bars[player.index].forEach((key, i) => {
        const bass = i === 0;
        note(player, key, player.start + beats[i] * beat, bass ? 4.8 : 2.8, bass ? .115 : .077);
      });
      player.start += beat * 4;
      player.index = (player.index + 1) % bars.length;
    }
    player.timer = setTimeout(() => schedule(player), 500);
  }

  function changeButton(playing) {
    const label = playing ? 'Stop rooftop music' : 'Play rooftop music';
    state.textContent = playing ? 'Sound on' : 'Sound off';
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function stop() {
    if (!session) return;
    const { audio, volume, timer } = session;
    session = undefined;
    clearTimeout(timer);
    volume.gain.setTargetAtTime(0, audio.currentTime, .04);
    setTimeout(() => audio.close(), 250);
    changeButton(false);
  }

  button.hidden = false;
  button.addEventListener('click', async () => {
    if (session) return stop();
    let player;
    try {
      const audio = new Audio();
      const volume = audio.createGain();
      volume.connect(audio.destination);
      player = { audio, volume, index: 0 };
      session = player;
      await audio.resume();
      if (player !== session) return;
      player.start = audio.currentTime + .04;
      schedule(player);
      changeButton(true);
    } catch {
      if (player === session) {
        stop();
        button.hidden = true;
      }
    }
  });
  window.addEventListener('pagehide', stop);
})();
