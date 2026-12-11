(() => {
    "use strict";

    const root = document.getElementById("beepboxEditorContainer");
    if (!root) return;

    let rowHeight = 28;
    let cellWidth = 40;
    const rows = 24;
    const stepsPerBar = 512;
    const ticksPerSixteenth = stepsPerBar / 16;
    let bars = 4;
    let tempo = 112;
    let nextNoteId = 1;
    let selectedChannel = 0;
    const channelColors = ["#83b84f", "#e98268", "#5b9ec9", "#ba82c5", "#d2a340", "#43a993", "#dc6c9b", "#8c8ed1", "#bd7950"];
    const drumNames = ["Kick", "Snare", "Closed hat", "Open hat", "Low tom", "Mid tom", "High tom", "Clap", "Rim", "Shaker", "Crash", "Cowbell"];
    const drumShortNames = ["Kick", "Snare", "Hat", "Open", "Low", "Mid", "High", "Clap", "Rim", "Shake", "Crash", "Bell"];
    const starterNotes = [
        { row: 11, col: 0, length: 4 },
        { row: 8, col: 4, length: 4 },
        { row: 6, col: 8, length: 4 },
        { row: 8, col: 12, length: 4 },
        { row: 11, col: 16, length: 2 },
        { row: 8, col: 18, length: 2 },
        { row: 6, col: 20, length: 4 },
        { row: 3, col: 24, length: 4 },
        { row: 6, col: 28, length: 4 },
        { row: 8, col: 32, length: 4 },
        { row: 11, col: 36, length: 4 },
        { row: 8, col: 40, length: 4 },
        { row: 3, col: 44, length: 4 },
        { row: 6, col: 48, length: 4 },
        { row: 8, col: 52, length: 4 },
        { row: 11, col: 56, length: 4 },
        { row: 6, col: 60, length: 4 },
    ].map((note) => ({ ...note, col: note.col * ticksPerSixteenth, length: note.length * ticksPerSixteenth, id: nextNoteId++ }));
    const channels = Array.from({ length: 9 }, (_, index) => ({
        name: `Channel ${String(index + 1).padStart(2, "0")}`,
        color: channelColors[index],
        muted: false,
        mode: "synth",
        waveform: ["triangle", "sine", "square", "sawtooth"][index % 4],
        transpose: 0,
        volume: 70,
        brightness: 85,
        thickness: 0,
        attack: 8,
        notes: index === 0 ? starterNotes : [],
    }));

    const style = document.createElement("style");
    style.textContent = `
        :root { color-scheme: light; }
        * { box-sizing: border-box; }
        body { margin: 0; background: #e9eeeb; color: #172923; font-family: "Avenir Next", "Helvetica Neue", sans-serif; }
        button, input { font: inherit; }
        button { cursor: pointer; }
        .tone-app { min-height: 100vh; padding: 26px clamp(16px, 4vw, 56px) 36px; }
        .tone-shell { max-width: 1540px; margin: 0 auto; }
        .tone-topbar { display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: 64px; padding: 0 0 22px; border-bottom: 1px solid #cbd6d0; }
        .tone-brand { display: flex; align-items: center; gap: 14px; min-width: 0; }
        .tone-mark { display: flex; align-items: center; gap: 3px; width: 34px; height: 34px; padding: 8px; background: #173c32; border-radius: 10px; }
        .tone-mark i { display: block; width: 3px; border-radius: 4px; background: #d7f27a; }
        .tone-mark i:nth-child(1), .tone-mark i:nth-child(5) { height: 8px; }
        .tone-mark i:nth-child(2), .tone-mark i:nth-child(4) { height: 15px; }
        .tone-mark i:nth-child(3) { height: 11px; }
        .tone-brand-name { color: #19382f; font-size: 13px; font-weight: 800; letter-spacing: 1.4px; white-space: nowrap; }
        .tone-divider { width: 1px; height: 26px; background: #cbd6d0; }
        .tone-project { min-width: 0; }
        .tone-project input { width: min(250px, 35vw); border: 0; outline: 0; background: transparent; color: #1b2e28; font-size: 15px; font-weight: 650; }
        .tone-project small { display: block; margin-top: 3px; color: #77877f; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; }
        .tone-transport { display: flex; align-items: center; gap: 9px; }
        .tone-bpm { display: flex; align-items: center; gap: 7px; padding: 0 10px; height: 40px; border: 1px solid #cbd6d0; border-radius: 8px; background: #f7f9f7; }
        .tone-bpm input[type="number"] { width: 50px; border: 0; outline: 0; background: transparent; color: #19382f; text-align: center; font-size: 13px; font-weight: 700; }
        .tone-bpm input[type="range"] { width: 112px; margin: 0; accent-color: #80a344; cursor: pointer; }
        .tone-bpm span { color: #718078; font-size: 10px; font-weight: 700; letter-spacing: .8px; }
        .tone-button { height: 40px; padding: 0 14px; border: 1px solid #cbd6d0; border-radius: 8px; background: #f7f9f7; color: #28443a; font-size: 12px; font-weight: 700; transition: background .16s ease, transform .16s ease; }
        .tone-button:hover { background: white; transform: translateY(-1px); }
        .tone-button.tone-clear-confirm { border-color: #df9b82; background: #fbede8; color: #904c3a; }
        .tone-play { min-width: 92px; border-color: #173c32; background: #173c32; color: #f5f8ee; }
        .tone-play:hover { background: #285748; }
        .tone-main { padding-top: 28px; }
        .tone-heading { display: flex; align-items: end; justify-content: space-between; gap: 20px; margin-bottom: 18px; }
        .tone-heading h1 { margin: 0; color: #19382f; font-size: 23px; font-weight: 650; letter-spacing: 0; }
        .tone-heading p { margin: 7px 0 0; color: #74837c; font-size: 12px; }
        .tone-tools { display: flex; align-items: center; gap: 8px; }
        .tone-select { height: 36px; border: 1px solid #cbd6d0; border-radius: 7px; padding: 0 10px; background: #f7f9f7; color: #38564a; font-size: 11px; font-weight: 700; }
        .tone-length-control { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 10px; border: 1px solid #cbd6d0; border-radius: 7px; background: #f7f9f7; color: #61756a; font-size: 10px; font-weight: 750; }
        .tone-length-control input { width: 112px; margin: 0; accent-color: #80a344; cursor: pointer; }
        .tone-length-control output { min-width: 48px; color: #28443a; text-align: right; font-size: 10px; font-variant-numeric: tabular-nums; }
        .tone-channel-panel { margin: 0 0 10px; }
        .tone-channel-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 7px; color: #77877f; font-size: 10px; font-weight: 750; }
        .tone-channel-current, .tone-channel-tools { display: flex; align-items: center; gap: 8px; }
        .tone-channel-current { color: #365447; }
        .tone-channel-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--channel-color); }
        .tone-channel-list { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 5px; }
        .tone-channel-button { position: relative; min-width: 0; height: 31px; border: 1px solid #d1dbd4; border-radius: 5px; background: #f7f9f7; color: #65756c; font-size: 9px; font-weight: 750; }
        .tone-channel-button::before { position: absolute; top: 5px; left: 5px; width: 5px; height: 5px; border-radius: 50%; background: var(--channel-color); content: ""; }
        .tone-channel-button.selected { border-color: var(--channel-color); background: color-mix(in srgb, var(--channel-color) 14%, white); color: #253b31; box-shadow: inset 0 0 0 1px var(--channel-color); }
        .tone-channel-button.muted { opacity: .48; }
        .tone-channel-count { position: absolute; right: 4px; bottom: 3px; color: #839087; font-size: 8px; font-weight: 600; }
        .tone-mute { height: 28px; padding: 0 9px; border: 1px solid #cbd6d0; border-radius: 6px; background: #f7f9f7; color: #52665c; font-size: 10px; font-weight: 700; }
        .tone-mute[aria-pressed="true"] { border-color: #df9b82; background: #fbede8; color: #904c3a; }
        .tone-sound-panel { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 10px; align-items: end; margin: 0 0 12px; padding: 10px 0 11px; border-bottom: 1px solid #d5ded8; }
        .tone-sound-title { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; color: #77877f; font-size: 10px; font-weight: 750; }
        .tone-sound-current { color: #365447; font-weight: 650; }
        .tone-sound-control { display: grid; gap: 5px; min-width: 0; color: #718078; font-size: 9px; font-weight: 700; }
        .tone-sound-control select { width: 100%; height: 30px; border: 1px solid #cbd6d0; border-radius: 6px; padding: 0 7px; background: #f7f9f7; color: #38564a; font-size: 10px; }
        .tone-sound-range { display: flex; align-items: center; gap: 6px; height: 30px; }
        .tone-sound-range input { width: 100%; min-width: 0; margin: 0; accent-color: #80a344; }
        .tone-sound-range output { min-width: 34px; color: #38564a; text-align: right; font-size: 9px; font-variant-numeric: tabular-nums; }
        .tone-sound-control.disabled { opacity: .4; }
        .tone-roll { overflow: hidden; border: 1px solid #cbd6d0; border-radius: 10px; background: #f6f8f6; box-shadow: 0 8px 26px rgba(29, 59, 47, .06); }
        .tone-ruler-row, .tone-grid-row { display: grid; grid-template-columns: 58px minmax(0, 1fr); }
        .tone-ruler-corner { position: sticky; left: 0; z-index: 4; display: flex; align-items: center; justify-content: center; height: 35px; border-right: 1px solid #ccd7d1; border-bottom: 1px solid #ccd7d1; background: #edf2ee; color: #8a9991; font-size: 9px; font-weight: 800; letter-spacing: 1px; }
        .tone-ruler-scroll { overflow: hidden; }
        .tone-ruler { position: relative; height: 35px; border-bottom: 1px solid #ccd7d1; background: #edf2ee; }
        .tone-bar-label { position: absolute; top: 10px; color: #61756a; font-size: 10px; font-weight: 750; }
        .tone-body-row { display: grid; grid-template-columns: 58px minmax(0, 1fr); }
        .tone-keys { position: relative; z-index: 2; background: #e9efeb; border-right: 1px solid #ccd7d1; }
        .tone-key { position: absolute; left: 0; width: 100%; height: var(--row-height); border: 0; border-bottom: 1px solid #d5ded8; padding: 0 9px 0 0; background: transparent; color: #52665c; text-align: right; font-size: 9px; font-weight: 650; }
        .tone-key.black { background: #dce5df; color: #52645b; }
        .tone-key.c-note { color: #19382f; font-weight: 800; }
        .tone-key:hover { background: #d4e5d6; }
        .tone-grid-scroll { overflow: hidden; }
        .tone-grid { position: relative; background-color: #fbfcfb; background-image: linear-gradient(to right, transparent calc(100% - 1px), #e4eae6 1px), linear-gradient(to bottom, transparent calc(100% - 1px), #e4eae6 1px); background-size: var(--sixteenth-width) var(--row-height); }
        .tone-grid::before { position: absolute; inset: 0; z-index: 0; content: ""; pointer-events: none; background: repeating-linear-gradient(to right, transparent 0, transparent calc(var(--sixteenth-width) * 4 - 1px), #c8d4cd calc(var(--sixteenth-width) * 4 - 1px), #c8d4cd calc(var(--sixteenth-width) * 4)); }
        .tone-grid::after { position: absolute; inset: 0; z-index: 0; content: ""; pointer-events: none; background: repeating-linear-gradient(to right, transparent 0, transparent calc(var(--bar-width) - 1px), #aebfb4 calc(var(--bar-width) - 1px), #aebfb4 var(--bar-width)); }
        .tone-note { position: absolute; z-index: 2; min-width: 0; height: max(2px, calc(var(--row-height) - 6px)); border: 0; border-radius: 5px; background: var(--channel-color); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--channel-color) 75%, #29473a); color: #172923; font-size: 10px; font-weight: 750; text-align: left; padding: 0; overflow: hidden; white-space: nowrap; }
        .tone-note { cursor: grab; touch-action: none; user-select: none; }
        .tone-note:active { cursor: grabbing; }
        .tone-note-resize { position: absolute; top: 0; right: 0; width: 9px; height: 100%; border-left: 1px solid rgba(23, 41, 35, .22); background: rgba(255, 255, 255, .22); cursor: ew-resize; }
        .tone-note:hover { filter: brightness(1.04); }
        .tone-playhead { position: absolute; top: 0; z-index: 3; width: 2px; height: 100%; background: #ef6f56; box-shadow: 0 0 0 1px rgba(239, 111, 86, .14); pointer-events: none; }
        .tone-playhead::before { position: absolute; top: -1px; left: -4px; width: 10px; height: 7px; border-radius: 2px 2px 4px 4px; background: #ef6f56; content: ""; }
        .tone-bottom { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-top: 14px; color: #7a8981; font-size: 11px; }
        .tone-status { display: flex; align-items: center; gap: 8px; }
        .tone-status-dot { width: 7px; height: 7px; border-radius: 50%; background: #a2b3a8; }
        .tone-status.playing .tone-status-dot { background: #ef6f56; box-shadow: 0 0 0 4px rgba(239, 111, 86, .14); }
        .tone-hint { text-align: right; }
        @media (max-width: 680px) {
            .tone-app { padding: 14px 12px 24px; }
            .tone-topbar { align-items: flex-start; flex-wrap: wrap; gap: 12px; padding-bottom: 16px; }
            .tone-brand { flex: 1 1 100%; }
            .tone-transport { justify-content: flex-start; width: 100%; flex-wrap: wrap; }
            .tone-bpm input[type="range"] { width: clamp(72px, 24vw, 104px); }
            .tone-heading { align-items: flex-start; flex-direction: column; gap: 12px; margin-bottom: 14px; }
            .tone-heading h1 { font-size: 20px; }
            .tone-tools { width: 100%; flex-wrap: wrap; }
            .tone-length-control { flex: 1 1 180px; }
            .tone-length-control input { width: auto; min-width: 40px; flex: 1; }
            .tone-channel-list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
            .tone-sound-panel { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; }
            .tone-ruler-row, .tone-body-row { grid-template-columns: 46px minmax(0, 1fr); }
            .tone-key { padding-right: 6px; font-size: 8px; }
            .tone-bottom { align-items: flex-start; flex-direction: column; }
            .tone-hint { text-align: left; }
        }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: .01ms !important; } }
    `;
    document.head.appendChild(style);

    root.innerHTML = `
        <div class="tone-app">
            <div class="tone-shell">
                <header class="tone-topbar">
                    <div class="tone-brand">
                        <span class="tone-mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
                        <span class="tone-brand-name">TONE / 01</span>
                        <span class="tone-divider"></span>
                        <label class="tone-project"><input aria-label="Song title" value="Sunday in Green" /><small>Personal sketch</small></label>
                    </div>
                    <div class="tone-transport">
                        <label class="tone-bpm"><input id="toneTempo" type="number" min="50" max="200" step="1" value="112" aria-label="Tempo in beats per minute" /><span>BPM</span><input id="toneTempoSlider" type="range" min="50" max="200" step="1" value="112" aria-label="Playback speed" /></label>
                        <button class="tone-button" id="toneStop" type="button" title="Stop playback">Stop</button>
                        <button class="tone-button tone-play" id="tonePlay" type="button">▶ &nbsp; Play</button>
                    </div>
                </header>
                <main class="tone-main">
                    <div class="tone-heading">
                        <div><h1>Piano roll</h1><p id="toneSongMeta">Melody · 4 bars · C major</p></div>
                        <div class="tone-tools">
                            <select class="tone-select" aria-label="Grid snap"><option value="256">1/2</option><option value="128">1/4</option><option value="64">1/8</option><option value="32" selected>1/16</option><option value="16">1/32</option><option value="8">1/64</option><option value="4">1/128</option><option value="2">1/256</option><option value="1">1/512</option></select>
                            <label class="tone-length-control"><span>Bars</span><input id="toneBarSlider" type="range" min="4" max="32" step="1" value="4" aria-label="Timeline length in bars"><output id="toneBarCount" for="toneBarSlider">04 / 32</output></label>
                            <button class="tone-button" id="toneRandomFill" type="button">Random fill</button>
                            <button class="tone-button" id="toneClear" type="button">Clear notes</button>
                        </div>
                    </div>
                    <section class="tone-channel-panel" aria-label="Channels">
                        <div class="tone-channel-heading">
                            <span>CHANNELS</span>
                            <div class="tone-channel-tools"><span class="tone-channel-current"><i class="tone-channel-dot"></i><span id="toneChannelName">Channel 01</span></span><button class="tone-mute" id="toneMute" type="button" aria-pressed="false">Mute</button></div>
                        </div>
                        <div class="tone-channel-list" id="toneChannelList"></div>
                    </section>
                    <section class="tone-sound-panel" id="toneSoundPanel" aria-label="Selected channel sound settings">
                        <div class="tone-sound-title"><span>SOUND</span><span class="tone-sound-current" id="toneSoundChannel">Channel 01</span></div>
                        <label class="tone-sound-control">Mode<select data-sound-setting="mode"><option value="synth">Synth</option><option value="drums">Drum kit</option></select></label>
                        <label class="tone-sound-control" data-synth-only>Wave<select data-sound-setting="waveform"><option value="sine">Sine</option><option value="triangle">Triangle</option><option value="square">Square</option><option value="sawtooth">Sawtooth</option></select></label>
                        <label class="tone-sound-control" data-synth-only>Transpose<div class="tone-sound-range"><input type="range" min="-24" max="24" step="1" value="0" data-sound-setting="transpose"><output data-sound-output="transpose">0 st</output></div></label>
                        <label class="tone-sound-control">Volume<div class="tone-sound-range"><input type="range" min="0" max="100" step="1" value="70" data-sound-setting="volume"><output data-sound-output="volume">70%</output></div></label>
                        <label class="tone-sound-control">Brightness<div class="tone-sound-range"><input type="range" min="0" max="100" step="1" value="85" data-sound-setting="brightness"><output data-sound-output="brightness">85%</output></div></label>
                        <label class="tone-sound-control" data-synth-only>Thickness<div class="tone-sound-range"><input type="range" min="0" max="30" step="1" value="0" data-sound-setting="thickness"><output data-sound-output="thickness">0 ct</output></div></label>
                        <label class="tone-sound-control" data-synth-only>Attack<div class="tone-sound-range"><input type="range" min="1" max="100" step="1" value="8" data-sound-setting="attack"><output data-sound-output="attack">8 ms</output></div></label>
                    </section>
                    <section class="tone-roll" aria-label="Piano roll editor">
                        <div class="tone-ruler-row"><div class="tone-ruler-corner">BAR</div><div class="tone-ruler-scroll" id="toneRulerScroll"><div class="tone-ruler" id="toneRuler"></div></div></div>
                        <div class="tone-body-row">
                            <div class="tone-keys" id="toneKeys" aria-label="Piano keyboard"></div>
                            <div class="tone-grid-scroll" id="toneGridScroll"><div class="tone-grid" id="toneGrid" role="grid" aria-label="Note grid"></div></div>
                        </div>
                    </section>
                    <footer class="tone-bottom">
                        <div class="tone-status" id="toneStatus"><span class="tone-status-dot"></span><span id="toneStatusText">Ready · 17 notes</span></div>
                        <div class="tone-hint">Click empty grid to add · click note to remove · drag note to change pitch · drag right edge to resize</div>
                    </footer>
                </main>
            </div>
        </div>`;

    const grid = root.querySelector("#toneGrid");
    const gridScroll = root.querySelector("#toneGridScroll");
    const ruler = root.querySelector("#toneRuler");
    const keys = root.querySelector("#toneKeys");
    const status = root.querySelector("#toneStatus");
    const statusText = root.querySelector("#toneStatusText");
    const playButton = root.querySelector("#tonePlay");
    const tempoInput = root.querySelector("#toneTempo");
    const tempoSlider = root.querySelector("#toneTempoSlider");
    const snapSelect = root.querySelector(".tone-select");
    const barSlider = root.querySelector("#toneBarSlider");
    const barCount = root.querySelector("#toneBarCount");
    const songMeta = root.querySelector("#toneSongMeta");
    const channelList = root.querySelector("#toneChannelList");
    const channelName = root.querySelector("#toneChannelName");
    const channelDot = root.querySelector(".tone-channel-dot");
    const soundPanel = root.querySelector("#toneSoundPanel");
    const soundChannelName = root.querySelector("#toneSoundChannel");
    const editorHint = root.querySelector(".tone-hint");
    const muteButton = root.querySelector("#toneMute");
    const clearButton = root.querySelector("#toneClear");
    let audioContext = null;
    let noiseBuffer = null;
    let timer = null;
    let currentStep = 0;
    let suppressGridClick = false;
    let clearAllArmed = false;
    const gridResizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(render) : null;

    function getMidi(row) {
        return 71 - row;
    }

    function noteName(midi) {
        const names = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
        return `${names[midi % 12]}${Math.floor(midi / 12) - 1}`;
    }

    function render() {
        const totalSteps = bars * stepsPerBar;
        const activeChannel = channels[selectedChannel];
        const notes = activeChannel.notes;
        currentStep %= totalSteps;
        const width = gridScroll.clientWidth;
        const availableHeight = window.innerHeight - gridScroll.getBoundingClientRect().top - 90;
        rowHeight = Math.max(1, Math.min(28, availableHeight / rows));
        cellWidth = width / totalSteps;
        root.style.setProperty("--row-height", `${rowHeight}px`);
        grid.style.setProperty("--sixteenth-width", `${cellWidth * ticksPerSixteenth}px`);
        grid.style.setProperty("--bar-width", `${width / bars}px`);
        grid.style.width = `${width}px`;
        grid.style.height = `${rows * rowHeight}px`;
        keys.style.height = `${rows * rowHeight}px`;
        ruler.style.width = `${width}px`;
        ruler.innerHTML = Array.from({ length: bars }, (_, bar) => `<span class="tone-bar-label" style="left:${bar * stepsPerBar * cellWidth + Math.min(8, cellWidth / 2)}px;font-size:${Math.max(7, Math.min(10, cellWidth * 0.7))}px">${String(bar + 1).padStart(2, "0")}</span>`).join("");
        keys.innerHTML = Array.from({ length: rows }, (_, row) => {
            const midi = getMidi(row);
            const pitch = midi % 12;
            const black = [1, 3, 6, 8, 10].includes(pitch);
            const cNote = pitch === 0;
            const drumIndex = Math.floor(row / 2);
            const keyName = activeChannel.mode === "drums" ? drumNames[drumIndex] : noteName(midi);
            const keyText = activeChannel.mode === "drums" ? (row % 2 === 0 ? drumShortNames[drumIndex] : "") : (cNote ? noteName(midi) : "");
            return `<button type="button" class="tone-key${black ? " black" : ""}${cNote ? " c-note" : ""}" style="top:${row * rowHeight}px" data-midi="${midi}" aria-label="Play ${keyName}">${keyText}</button>`;
        }).join("");
        grid.querySelectorAll(".tone-note, .tone-playhead").forEach((item) => item.remove());
        notes.forEach((note) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "tone-note";
            button.style.setProperty("--channel-color", activeChannel.color);
            button.style.left = `${note.col * cellWidth}px`;
            button.style.top = `${note.row * rowHeight + 3}px`;
            button.style.width = `${note.length * cellWidth}px`;
            button.textContent = note.length * cellWidth >= 28 ? (activeChannel.mode === "drums" ? drumShortNames[Math.floor(note.row / 2)] : noteName(getMidi(note.row))) : "";
            button.setAttribute("aria-label", activeChannel.mode === "drums" ? `Remove ${drumNames[Math.floor(note.row / 2)]} hit` : `Remove ${noteName(getMidi(note.row))} note`);
            if (activeChannel.mode !== "drums" && note.length * cellWidth >= 16) {
                const resizeHandle = document.createElement("span");
                resizeHandle.className = "tone-note-resize";
                resizeHandle.setAttribute("aria-hidden", "true");
                button.appendChild(resizeHandle);
            }
            button.addEventListener("pointerdown", (event) => {
                if (event.button !== 0) return;
                event.preventDefault();
                event.stopPropagation();
                suppressGridClick = true;
                const resizing = event.target.closest(".tone-note-resize") !== null;
                const startX = event.clientX;
                const startY = event.clientY;
                const startRow = note.row;
                const startLength = note.length;
                let nextRow = startRow;
                let nextLength = startLength;
                let hasMoved = false;
                const onPointerMove = (moveEvent) => {
                    if (moveEvent.pointerId !== event.pointerId) return;
                    if (Math.abs(moveEvent.clientX - startX) >= 3 || Math.abs(moveEvent.clientY - startY) >= 3) hasMoved = true;
                    if (resizing) {
                        const snapTicks = Number(snapSelect.value);
                        const lengthChange = Math.round((moveEvent.clientX - startX) / (cellWidth * snapTicks)) * snapTicks;
                        nextLength = Math.max(snapTicks, Math.min(bars * stepsPerBar - note.col, startLength + lengthChange));
                        button.style.width = `${nextLength * cellWidth}px`;
                    }
                    else {
                        const rowChange = Math.round((moveEvent.clientY - startY) / rowHeight);
                        nextRow = Math.max(0, Math.min(rows - 1, startRow + rowChange));
                        button.style.top = `${nextRow * rowHeight + 3}px`;
                    }
                };
                const onPointerUp = (upEvent) => {
                    if (upEvent.pointerId !== event.pointerId) return;
                    document.removeEventListener("pointermove", onPointerMove);
                    document.removeEventListener("pointerup", onPointerUp);
                    document.removeEventListener("pointercancel", onPointerUp);
                    if (upEvent.type === "pointerup") {
                        if (!hasMoved) activeChannel.notes = activeChannel.notes.filter((item) => item.id !== note.id);
                        else if (resizing) note.length = nextLength;
                        else note.row = nextRow;
                    }
                    render();
                    window.setTimeout(() => { suppressGridClick = false; }, 0);
                };
                document.addEventListener("pointermove", onPointerMove);
                document.addEventListener("pointerup", onPointerUp);
                document.addEventListener("pointercancel", onPointerUp);
            });
            grid.appendChild(button);
        });
        const playhead = document.createElement("div");
        playhead.className = "tone-playhead";
        playhead.style.left = `${currentStep * cellWidth}px`;
        playhead.hidden = timer === null;
        grid.appendChild(playhead);
        statusText.textContent = `${timer === null ? "Ready" : "Playing"} · ${notes.length} notes`;
        status.classList.toggle("playing", timer !== null);
        barSlider.value = String(bars);
        barCount.textContent = `${String(bars).padStart(2, "0")} / 32`;
        songMeta.textContent = activeChannel.mode === "drums" ? `Drum kit · ${bars} bars · 12 voices` : `Melody · ${bars} bars · C major`;
        editorHint.textContent = activeChannel.mode === "drums" ? "Click empty grid to add a hit · click hit to remove · drag vertically to change drum" : "Click empty grid to add · click note to remove · drag note to change pitch · drag right edge to resize";
        channelName.textContent = activeChannel.name;
        channelDot.style.setProperty("--channel-color", activeChannel.color);
        soundChannelName.textContent = activeChannel.name;
        soundPanel.querySelectorAll("[data-sound-setting]").forEach((control) => {
            const setting = control.dataset.soundSetting;
            control.value = String(activeChannel[setting]);
            control.disabled = activeChannel.mode === "drums" && ["waveform", "transpose", "thickness", "attack"].includes(setting);
        });
        soundPanel.querySelectorAll("[data-sound-output]").forEach((output) => {
            const setting = output.dataset.soundOutput;
            const value = activeChannel[setting];
            output.textContent = setting === "transpose" ? `${value} st` : setting === "volume" || setting === "brightness" ? `${value}%` : setting === "thickness" ? `${value} ct` : `${value} ms`;
        });
        soundPanel.querySelectorAll("[data-synth-only]").forEach((control) => control.classList.toggle("disabled", activeChannel.mode === "drums"));
        muteButton.textContent = activeChannel.muted ? "Unmute" : "Mute";
        muteButton.setAttribute("aria-pressed", String(activeChannel.muted));
        clearButton.textContent = clearAllArmed ? "Clear all channels?" : "Clear notes";
        clearButton.setAttribute("aria-label", clearAllArmed ? "Clear all channels" : "Clear notes in current channel");
        clearButton.classList.toggle("tone-clear-confirm", clearAllArmed);
        channelList.innerHTML = channels.map((channel, index) => `<button type="button" class="tone-channel-button${index === selectedChannel ? " selected" : ""}${channel.muted ? " muted" : ""}" style="--channel-color:${channel.color}" data-channel="${index}" aria-label="${channel.name}${channel.muted ? ", muted" : ""}" aria-pressed="${index === selectedChannel}">CH${String(index + 1).padStart(2, "0")}<span class="tone-channel-count">${channel.notes.length}</span></button>`).join("");
    }

    function ensureAudio() {
        if (!audioContext) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) audioContext = new AudioContextClass();
        }
        if (audioContext?.state === "suspended") audioContext.resume();
        return audioContext;
    }

    function getNoiseBuffer(context) {
        if (!noiseBuffer || noiseBuffer.sampleRate !== context.sampleRate) {
            noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
            const samples = noiseBuffer.getChannelData(0);
            for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
        }
        return noiseBuffer;
    }

    function playDrum(drumIndex, channel) {
        const context = ensureAudio();
        if (!context) return;
        const index = Math.max(0, Math.min(drumNames.length - 1, drumIndex));
        const now = context.currentTime;
        const durations = [0.28, 0.19, 0.055, 0.32, 0.24, 0.2, 0.16, 0.2, 0.09, 0.17, 0.48, 0.14];
        const duration = durations[index];
        const volume = channel.volume / 100;
        const cutoff = 300 * Math.pow(40, channel.brightness / 100);
        const filter = context.createBiquadFilter();
        if ([2, 3, 8, 9, 10].includes(index)) {
            filter.type = "highpass";
            filter.frequency.value = Math.max(1000, Math.min(10000, cutoff));
        }
        else if ([1, 7].includes(index)) {
            filter.type = "bandpass";
            filter.frequency.value = 900 + channel.brightness * 38;
            filter.Q.value = 0.8;
        }
        else {
            filter.type = "lowpass";
            filter.frequency.value = cutoff;
        }
        const envelope = context.createGain();
        envelope.gain.setValueAtTime(0.0001, now);
        envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume * 0.32), now + 0.002);
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        filter.connect(envelope);
        envelope.connect(context.destination);

        if ([0, 4, 5, 6, 11].includes(index)) {
            const starts = { 0: 150, 4: 190, 5: 250, 6: 330, 11: 560 };
            const ends = { 0: 42, 4: 85, 5: 115, 6: 155, 11: 560 };
            const oscillator = context.createOscillator();
            oscillator.type = index === 11 ? "square" : "sine";
            oscillator.frequency.setValueAtTime(starts[index], now);
            oscillator.frequency.exponentialRampToValueAtTime(ends[index], now + duration * 0.7);
            oscillator.connect(filter);
            oscillator.start(now);
            oscillator.stop(now + duration + 0.01);
            if (index === 11) {
                const overtone = context.createOscillator();
                const overtoneGain = context.createGain();
                overtone.type = "square";
                overtone.frequency.value = 845;
                overtoneGain.gain.value = 0.35;
                overtone.connect(overtoneGain);
                overtoneGain.connect(filter);
                overtone.start(now);
                overtone.stop(now + duration + 0.01);
            }
        }
        else {
            const noise = context.createBufferSource();
            noise.buffer = getNoiseBuffer(context);
            noise.connect(filter);
            noise.start(now);
            noise.stop(now + duration);
        }
    }

    function playTone(midi, duration = 0.18, channelIndex = selectedChannel) {
        const context = ensureAudio();
        if (!context) return;
        const channel = channels[channelIndex];
        if (channel.mode === "drums") {
            playDrum(Math.floor((71 - midi) / 2), channel);
            return;
        }
        const now = context.currentTime;
        const oscillator = context.createOscillator();
        const filter = context.createBiquadFilter();
        const gain = context.createGain();
        const frequency = 440 * Math.pow(2, (midi + channel.transpose - 69) / 12);
        const cutoff = 300 * Math.pow(40, channel.brightness / 100);
        const peak = Math.max(0.0001, channel.volume / 100 * 0.2);
        const attack = Math.min(channel.attack / 1000, duration * 0.7);
        const release = 0.025;
        oscillator.type = channel.waveform;
        oscillator.frequency.value = frequency;
        filter.type = "lowpass";
        filter.frequency.value = cutoff;
        filter.Q.value = 0.7;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peak, now + attack);
        if (duration > attack) gain.gain.setValueAtTime(peak, now + duration);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + release);
        oscillator.connect(filter);
        if (channel.thickness > 0) {
            const overtone = context.createOscillator();
            const overtoneGain = context.createGain();
            overtone.type = channel.waveform;
            overtone.frequency.value = frequency;
            overtone.detune.value = channel.thickness;
            overtoneGain.gain.value = 0.28;
            overtone.connect(overtoneGain);
            overtoneGain.connect(filter);
            overtone.start(now);
            overtone.stop(now + duration + release + 0.01);
        }
        filter.connect(gain);
        gain.connect(context.destination);
        oscillator.start(now);
        oscillator.stop(now + duration + release + 0.01);
    }

    function tick() {
        const totalSteps = bars * stepsPerBar;
        currentStep = (currentStep + 1) % totalSteps;
        channels.forEach((channel, channelIndex) => {
            if (channel.muted) return;
            channel.notes.filter((note) => note.col === currentStep).forEach((note) => playTone(getMidi(note.row), Math.max(0.004, note.length * 60000 / tempo / 128 * 0.85), channelIndex));
        });
        const playhead = grid.querySelector(".tone-playhead");
        if (playhead) playhead.style.left = `${currentStep * cellWidth}px`;
    }

    function startPlayback() {
        ensureAudio();
        if (timer !== null) return;
        if (currentStep === 0) {
            channels.forEach((channel, channelIndex) => {
                if (channel.muted) return;
                channel.notes.filter((note) => note.col === 0).forEach((note) => playTone(getMidi(note.row), 0.18, channelIndex));
            });
        }
        const interval = 60000 / tempo / 128;
        timer = window.setInterval(tick, interval);
        playButton.textContent = "Ⅱ  Pause";
        render();
    }

    function setTempo(value) {
        tempo = Math.max(50, Math.min(200, Math.round(Number(value)) || 112));
        tempoInput.value = String(tempo);
        tempoSlider.value = String(tempo);
        if (timer !== null) {
            window.clearInterval(timer);
            timer = window.setInterval(tick, 60000 / tempo / 128);
        }
    }

    function stopPlayback(reset = true) {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
        if (reset) currentStep = 0;
        playButton.textContent = "▶  Play";
        render();
    }

    grid.addEventListener("click", (event) => {
        if (suppressGridClick) {
            suppressGridClick = false;
            return;
        }
        const bounds = grid.getBoundingClientRect();
        const rawCol = Math.floor((event.clientX - bounds.left) / cellWidth);
        const row = Math.floor((event.clientY - bounds.top) / rowHeight);
        if (rawCol < 0 || rawCol >= bars * stepsPerBar || row < 0 || row >= rows) return;
        const snapTicks = Number(snapSelect.value);
        const col = Math.floor(rawCol / snapTicks) * snapTicks;
        const notes = channels[selectedChannel].notes;
        if (notes.some((note) => note.row === row && col >= note.col && col < note.col + note.length)) return;
        notes.push({ id: nextNoteId++, row, col, length: Math.min(snapTicks, bars * stepsPerBar - col) });
        playTone(getMidi(row), Math.max(0.02, snapTicks * 60000 / tempo / 128 * 0.85));
        render();
    });

    keys.addEventListener("click", (event) => {
        const key = event.target.closest(".tone-key");
        if (key) playTone(Number(key.dataset.midi), 0.35);
    });

    if (gridResizeObserver) gridResizeObserver.observe(gridScroll);
    window.addEventListener("resize", render);
    channelList.addEventListener("click", (event) => {
        const button = event.target.closest("[data-channel]");
        if (!button) return;
        selectedChannel = Number(button.dataset.channel);
        render();
    });
    soundPanel.addEventListener("input", (event) => {
        const control = event.target.closest("[data-sound-setting]");
        if (!control || control.type !== "range") return;
        const setting = control.dataset.soundSetting;
        const channel = channels[selectedChannel];
        channel[setting] = Number(control.value);
        const output = soundPanel.querySelector(`[data-sound-output="${setting}"]`);
        if (output) output.textContent = setting === "transpose" ? `${channel[setting]} st` : setting === "volume" || setting === "brightness" ? `${channel[setting]}%` : setting === "thickness" ? `${channel[setting]} ct` : `${channel[setting]} ms`;
    });
    soundPanel.addEventListener("change", (event) => {
        const control = event.target.closest("[data-sound-setting]");
        if (!control || control.type === "range") return;
        channels[selectedChannel][control.dataset.soundSetting] = control.value;
        render();
    });
    muteButton.addEventListener("click", () => {
        channels[selectedChannel].muted = !channels[selectedChannel].muted;
        render();
    });
    playButton.addEventListener("click", () => timer === null ? startPlayback() : stopPlayback(false));
    root.querySelector("#toneStop").addEventListener("click", () => stopPlayback(true));
    root.querySelector("#toneRandomFill").addEventListener("click", () => {
        const track = channels[selectedChannel];
        const snapTicks = Number(snapSelect.value);
        track.notes = [];
        for (let col = 0; col < bars * stepsPerBar; col += snapTicks) {
            track.notes.push({ id: nextNoteId++, row: Math.floor(Math.random() * rows), col, length: Math.min(snapTicks, bars * stepsPerBar - col) });
        }
        render();
    });
    clearButton.addEventListener("click", () => {
        if (clearAllArmed) {
            channels.forEach((channel) => { channel.notes = []; });
            clearAllArmed = false;
        }
        else {
            channels[selectedChannel].notes = [];
            clearAllArmed = true;
        }
        render();
    });
    barSlider.addEventListener("input", () => {
        bars = Number(barSlider.value);
        render();
    });
    tempoInput.addEventListener("change", () => setTempo(tempoInput.value));
    tempoSlider.addEventListener("input", () => setTempo(tempoSlider.value));

    render();
})();
