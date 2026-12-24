(function () {
  const HENS = ["LT", "RT", "LM", "RM", "LB", "RB"];
  const ROWS = ["T", "M", "B"];
  const EGG_POS = {
    LT: [
      [76, 108],
      [92, 112],
      [108, 117],
      [114, 120],
    ],
    LM: [
      [76, 152],
      [92, 153],
      [108, 155],
      [114, 156],
    ],
    LB: [
      [76, 196],
      [92, 193],
      [108, 189],
      [114, 187],
    ],
    RT: [
      [344, 108],
      [328, 112],
      [312, 117],
      [306, 120],
    ],
    RM: [
      [344, 152],
      [328, 153],
      [312, 155],
      [306, 156],
    ],
    RB: [
      [344, 196],
      [328, 193],
      [312, 189],
      [306, 187],
    ],
  };

  const DIGIT_MAP = {
    0: "abcdef",
    1: "bc",
    2: "abged",
    3: "abgcd",
    4: "fgbc",
    5: "afgcd",
    6: "afgecd",
    7: "abc",
    8: "abcdefg",
    9: "abcfgd",
  };

  const audio = window.NuPogodiAudio;
  const statusEl = document.getElementById("status");
  const muteBtn = document.getElementById("mute-btn");
  const alarmBtn = document.getElementById("alarm-btn");
  const eggsGroup = document.getElementById("eggs");
  const digitsGroup = document.getElementById("digits");

  const storage = {
    get(key, fallback) {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : Number(raw);
    },
    set(key, value) {
      localStorage.setItem(key, String(value));
    },
  };

  const state = {
    mode: "ready",
    setting: null,
    basket: "RB",
    hens: emptyHens(),
    currentHen: "RT",
    eggInDanger: null,
    arrivals: [],
    lastHen: null,
    crushed: null,
    chickRun: false,
    hareAtMiss: false,
    score: 0,
    misses: 0,
    halfMiss: false,
    spawned: 0,
    maxEggs: 1,
    waitLoopMax: 28,
    hare: false,
    hareUntil: 0,
    nextTick: 0,
    crushUntil: 0,
    gameOverUntil: 0,
    hi: storage.get("nu-pogodi-hi", 0),
    clock: { h: 12, m: 0, s: 0 },
    alarm: { h: 12, m: 0, on: false },
    alarmRinging: false,
    lastSecond: -1,
    blink: true,
    demoMissSoon: false,
  };

  function emptyHens() {
    return {
      LT: [0, 0, 0, 0],
      LM: [0, 0, 0, 0],
      LB: [0, 0, 0, 0],
      RT: [0, 0, 0, 0],
      RM: [0, 0, 0, 0],
      RB: [0, 0, 0, 0],
    };
  }

  function $(id) {
    return document.getElementById(id);
  }

  function setOn(id, on, blink) {
    const el = $(id);
    if (!el) return;
    el.classList.toggle("on", Boolean(on));
    el.classList.toggle("blink", Boolean(blink));
  }

  function makeEggs() {
    HENS.forEach((hen) => {
      EGG_POS[hen].forEach((pos, i) => {
        const egg = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
        egg.setAttribute("id", `egg-${hen}-${i}`);
        egg.setAttribute("class", "seg");
        egg.setAttribute("cx", pos[0]);
        egg.setAttribute("cy", pos[1]);
        egg.setAttribute("rx", "6.8");
        egg.setAttribute("ry", "4.8");
        eggsGroup.appendChild(egg);
      });
    });
  }

  function digitGroup(x, y, prefix) {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    const segs = {
      a: [x + 3, y, 14, 3],
      b: [x + 16, y + 3, 3, 12],
      c: [x + 16, y + 17, 3, 12],
      d: [x + 3, y + 28, 14, 3],
      e: [x, y + 17, 3, 12],
      f: [x, y + 3, 3, 12],
      g: [x + 3, y + 14, 14, 3],
    };
    Object.keys(segs).forEach((name) => {
      const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      const [sx, sy, w, h] = segs[name];
      r.setAttribute("id", `${prefix}-${name}`);
      r.setAttribute("class", "seg");
      r.setAttribute("x", sx);
      r.setAttribute("y", sy);
      r.setAttribute("width", w);
      r.setAttribute("height", h);
      r.setAttribute("rx", "1");
      g.appendChild(r);
    });
    digitsGroup.appendChild(g);
  }

  function makeDigits() {
    digitGroup(268, 40, "d0");
    digitGroup(292, 40, "d1");
    digitGroup(326, 40, "d2");
    digitGroup(350, 40, "d3");
  }

  function showDigit(prefix, value, visible) {
    const pattern = visible ? DIGIT_MAP[value] || "" : "";
    "abcdefg".split("").forEach((seg) => {
      setOn(`${prefix}-${seg}`, pattern.includes(seg));
    });
  }

  function tickMs() {
    return Math.max(140, ((state.waitLoopMax + 1) / 32) * 700);
  }

  function computeMaxEggs() {
    if (state.score >= 40) state.maxEggs = 4;
    else if (state.score >= 12) state.maxEggs = 3;
    else state.maxEggs = 2;
  }

  function henHasEggs(hen) {
    return state.hens[hen].some(Boolean);
  }

  function clearEggs() {
    state.hens = emptyHens();
    state.eggInDanger = null;
    state.arrivals = [];
    state.spawned = 0;
  }

  function layEgg(hen) {
    if (state.hens[hen][0] || henHasEggs(hen)) return;
    state.hens[hen][0] = 1;
    state.spawned += 1;
    state.lastHen = hen;
  }

  function eggPositions() {
    const positions = [];
    HENS.forEach((hen) => {
      state.hens[hen].forEach((egg, idx) => {
        if (egg) positions.push(idx);
      });
    });
    return positions;
  }

  function trySpawn() {
    if (state.spawned >= state.maxEggs) return;
    const positions = eggPositions();
    if (positions.some((pos) => pos >= 3)) return;
    if (positions.length && Math.min.apply(null, positions) < 2) return;

    const empty = HENS.filter((hen) => !henHasEggs(hen));
    if (!empty.length) return;

    let choices = empty;
    if (state.lastHen && empty.length > 1) {
      const withoutLast = empty.filter((hen) => hen !== state.lastHen);
      if (withoutLast.length) choices = withoutLast;
    }
    layEgg(choices[Math.floor(Math.random() * choices.length)]);
  }

  function isPlaying() {
    return state.mode === "play";
  }

  function catchIfPossible() {
    if (!state.arrivals.length) return;
    const caught = state.arrivals.filter((hen) => hen === state.basket);
    if (!caught.length) {
      state.eggInDanger = state.arrivals[0];
      return;
    }
    state.arrivals = state.arrivals.filter((hen) => hen !== state.basket);
    state.spawned = Math.max(0, state.spawned - caught.length);
    state.eggInDanger = state.arrivals[0] || null;
    if (!isPlaying()) return;
    caught.forEach(() => addScore());
    audio.catchEgg();
  }

  function addScore() {
    const prev = state.score;
    state.score += 1;
    if (state.score > 999) state.score = 0;

    const prevH = Math.floor(prev / 100);
    const nextH = Math.floor(state.score / 100);
    const prevT = Math.floor((prev % 100) / 10);
    const nextT = Math.floor((state.score % 100) / 10);

    if (prevH !== nextH) {
      if (nextH !== 9) state.waitLoopMax += 7;
    } else if (prevT !== nextT) {
      state.waitLoopMax = Math.max(6, state.waitLoopMax - 1);
    }

    computeMaxEggs();

    if (state.score === 200 || state.score === 500) {
      state.misses = 0;
      state.halfMiss = false;
      audio.bonus();
    }

    if (state.score > state.hi) {
      state.hi = state.score === 0 ? 999 : state.score;
      storage.set("nu-pogodi-hi", state.hi);
    }
  }

  function shiftAll() {
    const arrived = [];
    let movedEggs = 0;
    HENS.forEach((hen) => {
      const eggs = state.hens[hen];
      eggs.forEach((egg) => {
        if (egg) movedEggs += 1;
      });
      if (eggs[3]) arrived.push(hen);
      for (let i = 3; i > 0; i -= 1) eggs[i] = eggs[i - 1];
      eggs[0] = 0;
    });
    if (movedEggs && isPlaying()) {
      for (let i = 0; i < movedEggs; i += 1) {
        window.setTimeout(() => audio.egg(), i * 40);
      }
    }
    state.arrivals = arrived;
    state.eggInDanger = arrived[0] || null;
    if (!isPlaying()) demoThink();
    catchIfPossible();
  }

  function crushEgg(hen) {
    state.crushed = hen.startsWith("L") ? "L" : "R";
    state.chickRun = state.hare;
    state.hareAtMiss = state.hare;
    clearEggs();
    state.crushUntil = performance.now() + 780;
    if (isPlaying()) {
      if (state.hare) audio.halfMiss();
      else audio.miss();
    }
  }

  function applyMiss() {
    if (state.hareAtMiss) {
      if (state.halfMiss) {
        state.halfMiss = false;
        state.misses += 1;
      } else {
        state.halfMiss = true;
      }
    } else if (state.misses >= 3 && state.halfMiss) {
      state.halfMiss = false;
    } else {
      state.misses += 1;
    }
    if (state.misses >= 3 && !state.halfMiss) {
      audio.gameOver();
      state.gameOverUntil = performance.now() + 1400;
      state.mode = "over";
      statusEl.textContent = `Mäng läbi. Skoor ${state.score}. Vajuta noolt, et uuesti alustada.`;
    }
  }

  function processPlayTick(now) {
    if (state.crushed) {
      if (now >= state.crushUntil) {
        state.crushed = null;
        state.chickRun = false;
        if (isPlaying()) applyMiss();
        state.hareAtMiss = false;
      }
      return;
    }

    if (state.arrivals.length) {
      crushEgg(state.arrivals[0]);
      return;
    }

    shiftAll();
    trySpawn();
  }

  function mostUrgentHen() {
    let best = null;
    let bestScore = -1;
    HENS.forEach((hen) => {
      state.hens[hen].forEach((egg, idx) => {
        if (egg && idx > bestScore) {
          bestScore = idx;
          best = hen;
        }
      });
    });
    if (state.arrivals.length) return state.arrivals[0];
    return best;
  }

  function demoThink() {
    const target = mostUrgentHen();
    if (!target) return;
    if (state.demoMissSoon && state.eggInDanger) {
      state.basket = HENS.find((hen) => hen !== target) || "LT";
      state.demoMissSoon = false;
      return;
    }
    state.basket = target;
  }

  function startGame() {
    audio.unlock();
    audio.click();
    state.mode = "play";
    state.setting = null;
    state.alarmRinging = false;
    state.score = 0;
    state.misses = 0;
    state.halfMiss = false;
    state.basket = "RB";
    state.lastHen = null;
    state.crushed = null;
    state.chickRun = false;
    state.waitLoopMax = 30;
    clearEggs();
    computeMaxEggs();
    state.nextTick = performance.now() + 400;
    state.hare = false;
    state.hareUntil = performance.now() + 4200;
    statusEl.textContent = "Püüa mune. Nooled liigutavad hunti.";
  }

  function enterClock() {
    state.mode = "clock";
    state.setting = null;
    state.crushed = null;
    state.chickRun = false;
    state.misses = 0;
    state.halfMiss = false;
    state.score = 0;
    state.maxEggs = 2;
    state.waitLoopMax = 30;
    clearEggs();
    state.nextTick = performance.now() + 300;
    statusEl.textContent = "Kell käib. Vajuta nooleklahvi, et mängu alustada.";
  }

  function sideOf(pos) {
    return pos.startsWith("L") ? "L" : "R";
  }

  function rowOf(pos) {
    return pos.slice(1);
  }

  function moveByArrow(dir) {
    audio.unlock();
    if (state.setting === "time" || state.setting === "alarm") {
      adjustSetting(dir);
      return;
    }
    if (state.mode !== "play") startGame();

    let side = sideOf(state.basket);
    let row = rowOf(state.basket);
    const rowIndex = ROWS.indexOf(row);

    if (dir === "left") side = "L";
    if (dir === "right") side = "R";
    if (dir === "up") row = ROWS[Math.max(0, rowIndex - 1)];
    if (dir === "down") row = ROWS[Math.min(ROWS.length - 1, rowIndex + 1)];

    const next = side + row;
    if (state.basket !== next) audio.click();
    state.basket = next;
    catchIfPossible();
    render();
  }

  function moveBasket(pos) {
    audio.unlock();
    if (state.setting === "time" || state.setting === "alarm") {
      adjustSetting(pos.startsWith("L") ? "left" : "right");
      return;
    }
    if (state.mode !== "play") startGame();
    if (state.basket !== pos) audio.click();
    state.basket = pos;
    catchIfPossible();
    render();
  }

  function adjustSetting(dir) {
    const target = state.setting === "alarm" ? state.alarm : state.clock;
    if (dir === "left" || dir === "up") target.h = (target.h % 12) + 1;
    if (dir === "right" || dir === "down") target.m = (target.m + 1) % 60;
    audio.click();
    render();
  }

  function toggleSetting(kind) {
    audio.unlock();
    audio.click();
    if (state.mode === "play") enterClock();
    state.setting = state.setting === kind ? null : kind;
    statusEl.textContent =
      state.setting === "time"
        ? "Kella seadmine: üles/alla või vasak muudab tunde, parem minuteid."
        : state.setting === "alarm"
          ? "Äratuse seadmine: üles/alla või vasak muudab tunde, parem minuteid."
          : "Kell käib. Vajuta nooleklahvi, et mängu alustada.";
  }

  function updateClock(nowDate) {
    if (state.setting === "time") return;
    const h24 = nowDate.getHours();
    state.clock.h = h24 % 12 || 12;
    state.clock.m = nowDate.getMinutes();
    state.clock.s = nowDate.getSeconds();
    if (state.clock.s !== state.lastSecond) {
      state.lastSecond = state.clock.s;
      state.blink = !state.blink;
      if (
        state.alarm.on &&
        !state.alarmRinging &&
        state.mode === "clock" &&
        h24 % 12 === state.alarm.h % 12 &&
        state.clock.m === state.alarm.m &&
        state.clock.s === 0 &&
        (h24 < 12) === (state.alarm.h < 12 || state.alarm.h === 12)
      ) {
        state.alarmRinging = true;
      }
    }
  }

  function updateHare(now) {
    if (state.alarmRinging) {
      state.hare = true;
      return;
    }
    if (now >= state.hareUntil) {
      state.hare = !state.hare;
      state.hareUntil = now + (state.hare ? 4800 : 5200);
    }
    if (state.alarmRinging && Math.floor(now / 500) !== Math.floor((now - 16) / 500)) audio.alarm();
  }

  function renderDigits() {
    const clockMode = state.mode === "clock" || state.mode === "ready" || state.mode === "over" || state.setting;

    if (clockMode) {
      const src = state.setting === "alarm" ? state.alarm : state.clock;
      const blinkOff = state.setting && !state.blink;
      showDigit("d0", Math.floor(src.h / 10), src.h >= 10 && !blinkOff);
      showDigit("d1", src.h % 10, !blinkOff);
      showDigit("d2", Math.floor(src.m / 10), !blinkOff);
      showDigit("d3", src.m % 10, !blinkOff);
      setOn("colon", state.blink || Boolean(state.setting));
      setOn("ampm", true);
      $("ampm").querySelector("text").textContent = new Date().getHours() < 12 ? "AM" : "PM";
    } else {
      showDigit("d0", 0, false);
      showDigit("d1", Math.floor(state.score / 100), state.score >= 100);
      showDigit("d2", Math.floor((state.score % 100) / 10), state.score >= 10);
      showDigit("d3", state.score % 10, true);
      setOn("colon", false);
      setOn("ampm", false);
    }
  }

  function render() {
    HENS.forEach((hen) => {
      setOn(`wolf-${hen}`, state.basket === hen);
      state.hens[hen].forEach((egg, i) => setOn(`egg-${hen}-${i}`, Boolean(egg)));
    });
    setOn("hare", state.hare);
    setOn("break-L", state.crushed === "L");
    setOn("break-R", state.crushed === "R");
    setOn("chick-run", state.chickRun);
    setOn("alarm-icon", state.alarm.on || state.alarmRinging);
    setOn("miss-0", state.misses >= 1, false);
    setOn("miss-1", state.misses >= 2, false);
    setOn("miss-2", state.misses >= 3 || (state.misses === 2 && state.halfMiss), state.halfMiss && state.misses < 3);
    if (state.halfMiss && state.misses < 3) setOn(`miss-${state.misses}`, true, true);
    renderDigits();
  }

  function frame(now) {
    updateClock(new Date());
    updateHare(now);

    if (state.mode === "over" && now >= state.gameOverUntil) enterClock();

    const playing = state.mode === "play" || state.mode === "clock" || state.mode === "ready";
    if (playing && !state.setting && now >= state.nextTick) {
      if (state.mode !== "play" && Math.random() < 0.04) state.demoMissSoon = true;
      processPlayTick(now);
      state.nextTick = now + tickMs();
    }

    if (state.alarmRinging && state.mode !== "clock") state.alarmRinging = false;

    render();
    requestAnimationFrame(frame);
  }

  function bind() {
    document.querySelectorAll("[data-pos]").forEach((button) => {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.classList.add("is-down");
        moveBasket(button.dataset.pos);
      });
      button.addEventListener("pointerup", () => button.classList.remove("is-down"));
      button.addEventListener("pointerleave", () => button.classList.remove("is-down"));
    });

    document.querySelector('[data-action="time"]').addEventListener("click", () => {
      audio.unlock();
      audio.click();
      if (state.alarmRinging) {
        state.alarmRinging = false;
        statusEl.textContent = "Äratus peatatud.";
        return;
      }
      enterClock();
    });
    document.querySelector('[data-action="set-time"]').addEventListener("click", () => toggleSetting("time"));
    document.querySelector('[data-action="set-alarm"]').addEventListener("click", () => toggleSetting("alarm"));

    muteBtn.addEventListener("click", () => {
      audio.unlock();
      const muted = audio.toggle();
      muteBtn.setAttribute("aria-pressed", String(muted));
      muteBtn.textContent = muted ? "Heli väljas" : "Heli sees";
    });

    alarmBtn.addEventListener("click", () => {
      audio.unlock();
      state.alarm.on = !state.alarm.on;
      alarmBtn.setAttribute("aria-pressed", String(state.alarm.on));
      alarmBtn.textContent = state.alarm.on ? "Äratus sees" : "Äratus väljas";
      audio.click();
    });

    const arrowMap = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down",
    };

    window.addEventListener("keydown", (event) => {
      if (arrowMap[event.key]) {
        event.preventDefault();
        moveByArrow(arrowMap[event.key]);
        return;
      }
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (key === "t") {
        if (state.alarmRinging) state.alarmRinging = false;
        else enterClock();
      } else if (key === "m") muteBtn.click();
      else if (key === "z") toggleSetting("time");
      else if (key === "x") toggleSetting("alarm");
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) state.nextTick = performance.now() + 200;
    });
  }

  makeEggs();
  makeDigits();
  bind();
  enterClock();
  state.mode = "ready";
  statusEl.textContent = "Vajuta nooleklahvi, et mängu alustada.";
  render();
  requestAnimationFrame(frame);
})();
