
* {
    box- sizing: border - box;
}

:root {
    --bg: #10131c;
    --panel: #1b2231;
    --panel - light: #283449;
    --gold: #f5c451;
    --text: #f2f3f7;
    --muted: #aab4c5;
    --red: #e75b63;
    --green: #55c98a;
}

body {
    margin: 0;
    min - height: 100vh;
    color: var(--text);
    background:
    radial - gradient(circle at top, #27334b 0, transparent 45 %),
    var(--bg);
    font - family: "Trebuchet MS", "Meiryo", sans - serif;
}

button, input, select {
    font: inherit;
}

button {
    color: var(--text);
    cursor: pointer;
    border: 1px solid #46546b;
    border - radius: 9px;
    background: var(--panel - light);
    padding: 10px 15px;
    transition: 0.15s;
}

button:hover {
    filter: brightness(1.2);
    transform: translateY(-1px);
}

button:active {
    transform: scale(0.98);
}

.app {
    width: min(1050px, 96 %);
    margin: auto;
    padding: 16px 0 28px;
}

.topbar {
    display: flex;
    justify - content: space - between;
    align - items: center;
    gap: 12px;
    padding: 12px 0 20px;
    border - bottom: 1px solid #39445a;
}

.logo {
    font - weight: 900;
    color: var(--gold);
    letter - spacing: 1px;
}

.top - actions {
    display: flex;
    gap: 8px;
}

.top - actions button {
    font - size: 13px;
}

.screen {
    padding: 24px 0;
    animation: appear 0.25s ease;
}

.hidden {
    display: none!important;
}

@keyframes appear {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

.hero {
    text - align: center;
    padding: 24px 10px;
}

.hero - icon {
    font - size: 55px;
}

.hero h1 {
    color: var(--gold);
    font - size: clamp(34px, 7vw, 62px);
    line - height: 0.98;
    letter - spacing: 3px;
    text - shadow: 0 5px 0 #76521e;
    margin: 10px 0;
}

.hero p, small {
    color: var(--muted);
}

.screen h2 {
    font - size: 17px;
    letter - spacing: 1px;
    color: var(--gold);
    margin: 25px 0 12px;
}

.mode - grid {
    display: grid;
    grid - template - columns: repeat(3, 1fr);
    gap: 12px;
}

.mode - card {
    display: flex;
    flex - direction: column;
    align - items: flex - start;
    gap: 9px;
    text - align: left;
    min - height: 145px;
    padding: 17px;
    background: linear - gradient(145deg, #27344a, #192130);
}

.mode - card strong {
    line - height: 1.4;
}

.mode - card small {
    line - height: 1.5;
}

.mode - icon {
    font - size: 28px;
}

.mode - card.selected,
.character - card.selected {
    border: 2px solid var(--gold);
    box - shadow: 0 0 14px #e7b94b44;
}

.character - grid {
    display: grid;
    grid - template - columns: repeat(3, 1fr);
    gap: 12px;
}

.character - card {
    display: flex;
    flex - direction: column;
    align - items: center;
    gap: 6px;
    min - height: 105px;
}

.character - card span {
    font - size: 30px;
}

.character - card small {
    font - size: 12px;
}

.primary - button {
    display: block;
    width: 100 %;
    margin - top: 20px;
    padding: 15px;
    border: none;
    background: linear - gradient(135deg, #e6b94d, #b8792b);
    color: #20180c;
    font - weight: 900;
    font - size: 17px;
}

.secondary - button {
    display: block;
    width: 100 %;
    margin - top: 10px;
}

.game - info {
    display: grid;
    grid - template - columns: 1.5fr 1.2fr repeat(3, 0.8fr);
    gap: 9px;
    margin - bottom: 10px;
}

.stat {
    min - width: 0;
    background: var(--panel);
    border: 1px solid #35445b;
    border - radius: 8px;
    padding: 9px;
    display: flex;
    flex - direction: column;
    gap: 5px;
}

.stat span {
    font - size: 11px;
    color: var(--muted);
}

.stat strong {
    font - size: 14px;
}

.bar {
    height: 8px;
    background: #090d15;
    border - radius: 10px;
    overflow: hidden;
}

.bar - fill {
    height: 100 %;
    width: 100 %;
    transition: width 0.15s;
}

.hp - fill { background: var(--red); }
.xp - fill { background: #52b9f0; }
.boss - bar.bar - fill { background: #d94d59; }

.canvas - wrap {
    position: relative;
    overflow: hidden;
    border: 3px solid #58647a;
    border - radius: 10px;
    background: #171e20;
    box - shadow: 0 8px 25px #0008;
}

#gameCanvas {
    display: block;
    width: 100 %;
    height: auto;
    image - rendering: pixelated;
    touch - action: none;
}

.boss - panel {
    position: absolute;
    top: 10px;
    left: 18 %;
    width: 64 %;
    text - align: center;
    padding: 7px;
    background: #160e18dc;
    border: 1px solid #a93e51;
    border - radius: 8px;
    font - size: 12px;
}

.boss - panel.bar {
    margin - top: 5px;
    height: 10px;
}

.overlay {
    position: absolute;
    inset: 0;
    z - index: 5;
    background: #080c15d9;
    display: grid;
    place - items: center;
    padding: 14px;
}

.dialog {
    width: min(420px, 100 %);
    max - height: 95 %;
    overflow - y: auto;
    background: #202b3e;
    border: 2px solid var(--gold);
    border - radius: 12px;
    padding: 22px;
    text - align: center;
    box - shadow: 0 12px 40px #0009;
}

.dialog h2 {
    margin: 0 0 12px;
    font - size: 27px;
    color: var(--gold);
}

.dialog p {
    color: var(--muted);
    font - size: 14px;
}

.upgrade - list {
    display: grid;
    gap: 9px;
    margin - top: 15px;
}

.upgrade - choice {
    text - align: left;
    padding: 13px;
    background: #33435b;
}

.upgrade - choice strong,
.upgrade - choice small {
    display: block;
    margin - bottom: 5px;
}

.game - controls {
    display: flex;
    justify - content: space - between;
    align - items: center;
    gap: 10px;
    padding: 10px 2px;
    color: var(--muted);
    font - size: 12px;
}

.game - controls span: first - child {
    color: var(--gold);
    font - weight: bold;
}

.game - controls button {
    font - size: 12px;
}

.mobile - controls {
    display: none;
    justify - content: space - between;
    align - items: center;
    padding: 10px 8px;
    touch - action: none;
    user - select: none;
}

.joystick {
    width: 120px;
    height: 120px;
    border - radius: 50 %;
    background: #52617b66;
    border: 2px solid #a9b8d477;
    position: relative;
    touch - action: none;
}

.stick {
    position: absolute;
    width: 48px;
    height: 48px;
    border - radius: 50 %;
    background: #d3dce9cc;
    border: 2px solid white;
    left: 34px;
    top: 34px;
    pointer - events: none;
}

.attack - button {
    width: 100px;
    height: 100px;
    border - radius: 50 %;
    background: #a33b45;
    border: 3px solid #f5a3a3;
    font - weight: bold;
    font - size: 17px;
    touch - action: none;
}

.settings - box {
    display: grid;
    gap: 18px;
    max - width: 540px;
    margin: auto;
    padding: 20px;
    background: var(--panel);
    border: 1px solid #46546b;
    border - radius: 12px;
}

.settings - box label {
    display: grid;
    gap: 8px;
    color: var(--muted);
}

.settings - box input[type = "range"] {
    width: 100 %;
    accent - color: var(--gold);
}

.settings - box select {
    padding: 10px;
    background: #111a29;
    color: white;
    border: 1px solid #46546b;
    border - radius: 7px;
}

.settings - box input[type = "checkbox"] {
    width: 22px;
    height: 22px;
    accent - color: var(--gold);
}

.ranking - list {
    display: grid;
    gap: 8px;
    margin: 15px 0;
}

.rank - row {
    display: flex;
    justify - content: space - between;
    padding: 13px;
    background: var(--panel);
    border - radius: 8px;
}

.rank - row: first - child {
    border: 1px solid var(--gold);
}

footer {
    text - align: center;
    color: #718096;
    font - size: 11px;
    padding - top: 20px;
}

@media(max - width: 700px) {
  .app {
        width: 94 %;
        padding - top: 8px;
    }

  .topbar {
        align - items: flex - start;
    }

  .logo {
        font - size: 12px;
        padding - top: 9px;
    }

  .top - actions button {
        padding: 8px;
        font - size: 11px;
    }

  .mode - grid {
        grid - template - columns: 1fr;
    }

  .mode - card {
        min - height: auto;
    }

  .game - info {
        grid - template - columns: repeat(3, 1fr);
    }

  .stat {
        padding: 7px;
    }

  .game - controls {
        flex - wrap: wrap;
    }

  .game - controls span: nth - child(2) {
        display: none;
    }

  .mobile - controls {
        display: flex;
    }

  .hero {
        padding: 15px 5px;
    }

  .hero h1 {
        font - size: 42px;
    }

  .character - card {
        padding: 9px 3px;
    }

  .character - card small {
        font - size: 10px;
    }
}

@media(pointer: coarse) {
  .mobile - controls {
        display: flex;
    }
}
