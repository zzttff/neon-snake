/**
 * @deprecated 主站已迁移为 Vue SPA；权威实现见 `src/game/snakeCore.ts`。本文件仅保留供 legacy-static 等归档页参考。
 * NEON-SNAKE 共享规则（单源）：三页 game / cyber / cyber-full 须使用本模块，不得复制另一套计分或升级公式。
 * 规则：每食物 +10 分；得分 >0 且 score % 50 === 0 时升级；tick = max(50, 150 - level*10)，再乘速度滑杆系数（仅 cyber）。
 */
(function (global) {
  var STORAGE_KEY = 'neonSnakeHighScore';

  var RULES = {
    tileCount: 30,
    cellSize: 20,
    scorePerFood: 10,
    levelUpScoreStep: 50,
    baseTick: 150,
    tickPerLevel: 10,
    minTick: 50,
    speedSliderDefault: 3
  };

  function loadHighScore() {
    try {
      return parseInt(localStorage.getItem(STORAGE_KEY), 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  function saveHighScore(v) {
    try {
      localStorage.setItem(STORAGE_KEY, String(v));
    } catch (e) { /* ignore */ }
  }

  function baseTickMs(level) {
    return Math.max(RULES.minTick, RULES.baseTick - level * RULES.tickPerLevel);
  }

  /** slider 1–5，3 为基准；数值越大越快（间隔越短） */
  function effectiveTickMs(level, slider) {
    var s = slider == null ? RULES.speedSliderDefault : Math.min(5, Math.max(1, Number(slider)));
    var mult = 1 - (s - RULES.speedSliderDefault) * 0.1;
    return Math.max(35, Math.round(baseTickMs(level) * mult));
  }

  /**
   * @param {object} opts
   * @param {HTMLCanvasElement} opts.canvas
   * @param {CanvasRenderingContext2D} opts.ctx
   * @param {function(): 'die'|'wrap'} [opts.wallModeGetter]
   * @param {function(): number} [opts.speedSliderGetter] 返回 1–5，无则恒为 3
   * @param {function(api): void} opts.onDraw
   * @param {function({score:number,level:number,highScore:number}): void} opts.onHud
   * @param {function({score:number,highScore:number}): void} opts.onGameOver
   * @param {function(): void} [opts.onStarted]
   * @param {boolean} [opts.spaceToStart] 空格是否开始新局
   * @param {boolean} [opts.pauseWithSpace] 空格是否在运行中切换暂停
   */
  function createGame(opts) {
    var canvas = opts.canvas;
    var ctx = opts.ctx;
    var wallModeGetter = opts.wallModeGetter || function () { return 'die'; };
    var speedSliderGetter = opts.speedSliderGetter || function () { return RULES.speedSliderDefault; };
    var onDraw = opts.onDraw;
    var onHud = opts.onHud;
    var onGameOver = opts.onGameOver;
    var onStarted = opts.onStarted || function () {};
    var spaceToStart = !!opts.spaceToStart;
    var pauseWithSpace = !!opts.pauseWithSpace;

    var snake;
    var food;
    var dx = 0;
    var dy = 0;
    var nextDx = 0;
    var nextDy = -1;
    var score = 0;
    var level = 1;
    var highScore = loadHighScore();
    var active = false;
    var paused = false;
    var timer = null;

    function spawnFood() {
      var t = RULES.tileCount;
      var tries = 0;
      do {
        food = { x: Math.floor(Math.random() * t), y: Math.floor(Math.random() * t) };
        tries++;
      } while (tries < 500 && snake.some(function (p) { return p.x === food.x && p.y === food.y; }));
    }

    function scheduleLoop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (!active || paused) return;
      var ms = effectiveTickMs(level, speedSliderGetter());
      timer = setInterval(function () {
        step();
        onDraw(api);
      }, ms);
    }

    function die() {
      active = false;
      paused = false;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (score > highScore) {
        highScore = score;
        saveHighScore(highScore);
      }
      onHud({ score: score, level: level, highScore: highScore });
      onGameOver({ score: score, highScore: highScore });
    }

    function step() {
      dx = nextDx;
      dy = nextDy;
      var head = { x: snake[0].x + dx, y: snake[0].y + dy };
      var wm = wallModeGetter();
      if (wm === 'wrap') {
        if (head.x < 0) head.x = RULES.tileCount - 1;
        if (head.x >= RULES.tileCount) head.x = 0;
        if (head.y < 0) head.y = RULES.tileCount - 1;
        if (head.y >= RULES.tileCount) head.y = 0;
      } else {
        if (head.x < 0 || head.x >= RULES.tileCount || head.y < 0 || head.y >= RULES.tileCount) {
          die();
          return;
        }
      }
      for (var i = 0; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
          die();
          return;
        }
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += RULES.scorePerFood;
        if (score > highScore) {
          highScore = score;
          saveHighScore(highScore);
        }
        if (score > 0 && score % RULES.levelUpScoreStep === 0) {
          level++;
          if (timer) {
            clearInterval(timer);
            timer = null;
          }
          scheduleLoop();
        }
        spawnFood();
      } else {
        snake.pop();
      }
      onHud({ score: score, level: level, highScore: highScore });
    }

    snake = [{ x: 10, y: 10 }];
    food = { x: 15, y: 15 };
    active = false;
    paused = false;

    var api = {
      start: function () {
        snake = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
        score = 0;
        level = 1;
        dx = 0;
        dy = 0;
        nextDx = 0;
        nextDy = -1;
        active = true;
        paused = false;
        spawnFood();
        onHud({ score: 0, level: 1, highScore: highScore });
        onStarted();
        scheduleLoop();
        onDraw(api);
      },
      stopLoop: function () {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      },
      togglePause: function () {
        if (!active) return;
        paused = !paused;
        if (paused) {
          if (timer) {
            clearInterval(timer);
            timer = null;
          }
        } else {
          scheduleLoop();
        }
      },
      handleKey: function (e) {
        if (e.code === 'Space') {
          if (spaceToStart && !active) {
            api.start();
            e.preventDefault();
            return;
          }
          if (pauseWithSpace && active) {
            api.togglePause();
            e.preventDefault();
            return;
          }
          return;
        }
        if (!active || paused) return;
        var key = e.key.toLowerCase();
        if ((key === 'w' || e.key === 'ArrowUp') && dy === 0) {
          nextDx = 0;
          nextDy = -1;
          e.preventDefault();
        }
        if ((key === 's' || e.key === 'ArrowDown') && dy === 0) {
          nextDx = 0;
          nextDy = 1;
          e.preventDefault();
        }
        if ((key === 'a' || e.key === 'ArrowLeft') && dx === 0) {
          nextDx = -1;
          nextDy = 0;
          e.preventDefault();
        }
        if ((key === 'd' || e.key === 'ArrowRight') && dx === 0) {
          nextDx = 1;
          nextDy = 0;
          e.preventDefault();
        }
      },
      reloadHighFromStorage: function () {
        highScore = loadHighScore();
        onHud({ score: score, level: level, highScore: highScore });
      },
      getSnake: function () { return snake; },
      getFood: function () { return food; },
      getDx: function () { return dx; },
      getDy: function () { return dy; },
      isActive: function () { return active; },
      isPaused: function () { return paused; },
      getScore: function () { return score; },
      getLevel: function () { return level; },
      getHighScore: function () { return highScore; },
      getTileCount: function () { return RULES.tileCount; },
      getCellSize: function () { return RULES.cellSize; },
      getCanvas: function () { return canvas; },
      getCtx: function () { return ctx; },
      setInactive: function () {
        active = false;
        paused = false;
        api.stopLoop();
      },
      /** 运行中调整速度滑杆等时调用，使新 tick 间隔生效 */
      rescheduleIfRunning: function () {
        if (!active || paused) return;
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
        scheduleLoop();
      }
    };

    return api;
  }

  global.NeonSnakeCore = {
    RULES: RULES,
    STORAGE_KEY: STORAGE_KEY,
    loadHighScore: loadHighScore,
    saveHighScore: saveHighScore,
    baseTickMs: baseTickMs,
    effectiveTickMs: effectiveTickMs,
    createGame: createGame
  };
})(typeof window !== 'undefined' ? window : globalThis);
