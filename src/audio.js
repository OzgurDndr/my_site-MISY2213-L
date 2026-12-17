// Retro 8-bit sound & 5-track long (2-3 min) Zelda-inspired chiptune playlist using Howler.js
(function () {
  function makeWavDataUri(freqStart, freqEnd, durationSec, type = 'square', volume = 0.25) {
    const sampleRate = 22050;
    const numSamples = Math.floor(sampleRate * durationSec);
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    function writeStr(offset, str) {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    let phase = 0;
    for (let i = 0; i < numSamples; i++) {
      const t = i / numSamples;
      const freq = freqStart + (freqEnd - freqStart) * t;
      phase += (2 * Math.PI * freq) / sampleRate;
      let sample = 0;
      if (type === 'square') {
        sample = Math.sin(phase) >= 0 ? 1 : -1;
      } else if (type === 'saw') {
        sample = 2 * ((phase / (2 * Math.PI)) % 1) - 1;
      } else {
        sample = Math.sin(phase);
      }
      const env = 1 - t;
      const val = Math.max(-1, Math.min(1, sample * env * volume));
      view.setInt16(44 + i * 2, val * 32767, true);
    }

    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return 'data:audio/wav;base64,' + btoa(binary);
  }

  // Generate 2-3 minute (125-150s) 8-bit chiptune track as 11025Hz 8-bit mono WAV
  function makeLongMusicWavUri(motif, targetDurationSec, stepSec, waveType = 'square', volume = 0.16) {
    const sampleRate = 11025;
    const stepSamples = Math.floor(sampleRate * stepSec);
    const totalSteps = Math.floor(targetDurationSec / stepSec);
    const totalSamples = totalSteps * stepSamples;
    const buffer = new ArrayBuffer(44 + totalSamples);
    const view = new DataView(buffer);

    function writeStr(offset, str) {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + totalSamples, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    writeStr(36, 'data');
    view.setUint32(40, totalSamples, true);

    let phase = 0;
    for (let i = 0; i < totalSamples; i++) {
      const stepIdx = Math.floor(i / stepSamples);
      // Non-repetitive gothic progression using harmonic minor / diminished intervals
      const seed = (stepIdx * 7 + Math.floor(stepIdx / 5) * 3 + Math.floor(stepIdx / 13) * 5) % motif.length;
      const octaveShift = (Math.floor(stepIdx / 19) % 3 === 1) ? 0.5 : (Math.floor(stepIdx / 29) % 4 === 2) ? 1.5 : 1.0;
      const freq = motif[seed] * octaveShift;
      const localT = (i % stepSamples) / stepSamples;

      let sample = 0;
      if (freq > 0) {
        phase += (2 * Math.PI * freq) / sampleRate;
        if (waveType === 'square') {
          sample = Math.sin(phase) >= 0 ? 1 : -1;
        } else if (waveType === 'saw') {
          sample = 2 * ((phase / (2 * Math.PI)) % 1) - 1;
        } else {
          sample = Math.sin(phase);
        }
      }
      const env = 1 - localT * 0.55;
      const val = sample * env * volume;
      const u8 = Math.max(0, Math.min(255, Math.floor((val + 1) * 127.5)));
      view.setUint8(44 + i, u8);
    }

    let binary = '';
    const bytes = new Uint8Array(buffer);
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return 'data:audio/wav;base64,' + btoa(binary);
  }

  function createSound(freqStart, freqEnd, durationSec, type, volume) {
    if (typeof Howl === 'undefined') {
      return { play: () => {} };
    }
    return new Howl({
      src: [makeWavDataUri(freqStart, freqEnd, durationSec, type, volume)],
      volume: 0.6,
    });
  }

  const sounds = {
    hit: createSound(220, 70, 0.18, 'saw', 0.35),
    pickup: createSound(440, 880, 0.14, 'square', 0.25),
    buff: createSound(520, 1040, 0.24, 'square', 0.28),
    skin: createSound(660, 1320, 0.32, 'square', 0.3),
    unlock: createSound(330, 990, 0.4, 'square', 0.3),
    click: createSound(500, 620, 0.06, 'square', 0.2),
    boss: createSound(110, 55, 0.55, 'saw', 0.4),
    star: createSound(880, 260, 0.65, 'sine', 0.32),
    roach: createSound(140, 190, 0.28, 'saw', 0.25),
  };
  const vacuumSound = typeof Howl !== 'undefined'
    ? new Howl({
        src: [makeWavDataUri(72, 96, 0.8, 'saw', 0.22)],
        loop: true,
        volume: 0.45,
      })
    : null;

  // 5 non-looping 1-2 minute gothic chiptune tracks (harmonic minor & diminished scales)
  const TRACK_DEFS = [
    { id: 'track_1', name: 'CRIMSON CATHEDRAL', motif: [146.8, 164.8, 174.6, 207.7, 220.0, 233.1, 277.2, 293.7], dur: 75, step: 0.25, wave: 'saw' },
    { id: 'track_2', name: 'OBSIDIAN REQUIEM', motif: [130.8, 146.8, 155.6, 185.0, 196.0, 207.7, 246.9, 261.6], dur: 85, step: 0.23, wave: 'square' },
    { id: 'track_3', name: 'NOCTURNE CRYPT', motif: [110.0, 123.5, 130.8, 155.6, 164.8, 174.6, 207.7, 220.0], dur: 95, step: 0.27, wave: 'saw' },
    { id: 'track_4', name: 'SHADOW ORGAN', motif: [164.8, 174.6, 207.7, 220.0, 246.9, 261.6, 311.1, 329.6], dur: 100, step: 0.21, wave: 'saw' },
    { id: 'track_5', name: 'ABYSSAL BELLS', motif: [123.5, 138.6, 146.8, 174.6, 185.0, 196.0, 233.1, 246.9], dur: 110, step: 0.24, wave: 'square' },
  ];

  const tracks = {};
  const unlockedPlaylist = ['track_1', 'track_2']; // 2 tracks unlocked at start
  let currentTrackId = null;

  function ensureTrack(id) {
    if (tracks[id]) return tracks[id];
    const def = TRACK_DEFS.find((t) => t.id === id);
    if (!def || typeof Howl === 'undefined') return null;
    const uri = makeLongMusicWavUri(def.motif, def.dur, def.step, def.wave, 0.16);
    tracks[id] = new Howl({
      src: [uri],
      loop: false,
      volume: 0.35,
      onend: () => {
        // Sequential playback to next unlocked track
        const idx = unlockedPlaylist.indexOf(id);
        const nextId = unlockedPlaylist[(idx + 1) % unlockedPlaylist.length];
        window.GameAudio.playMusic(nextId);
      },
    });
    return tracks[id];
  }

  let musicMuted = false;
  let sfxMuted = false;

  function startVacuumSound() {
    if (!vacuumSound || sfxMuted) return;
    if (!vacuumSound.playing()) vacuumSound.play();
  }

  function stopVacuumSound() {
    if (vacuumSound) vacuumSound.stop();
  }

  window.GameAudio = {
    setMusicMuted(muted) {
      musicMuted = muted;
      Object.values(tracks).forEach((t) => t.mute(muted));
    },
    setSfxMuted(muted) {
      sfxMuted = muted;
      if (muted) stopVacuumSound();
    },
    play(name) {
      if (!sfxMuted && sounds[name]) sounds[name].play();
    },
    startVacuum() {
      startVacuumSound();
    },
    stopVacuum() {
      stopVacuumSound();
    },
    playMusic(trackId = 'track_1') {
      if (currentTrackId && tracks[currentTrackId]) {
        tracks[currentTrackId].stop();
      }
      currentTrackId = trackId;
      const howl = ensureTrack(trackId);
      if (howl) {
        howl.mute(musicMuted);
        howl.play();
      }
    },
    unlockAndQueueTrack(trackId) {
      if (!unlockedPlaylist.includes(trackId)) {
        unlockedPlaylist.push(trackId);
      }
    },
    getLockedTracks() {
      return TRACK_DEFS.map((t) => t.id).filter((id) => !unlockedPlaylist.includes(id));
    },
    getTrackName(trackId) {
      return TRACK_DEFS.find((t) => t.id === trackId)?.name || trackId;
    },
  };
})();
