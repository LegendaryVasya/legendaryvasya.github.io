(function () {
  const typedLineElem = document.getElementById('typedLine');
  const splashScreen = document.getElementById('splashScreen');
  const mainContent = document.getElementById('mainContent');
  const cmdText = document.querySelector('.cmd .cmd-text');

  const SPLASH_FLAG = 'splashShown';

  const typingText = window.TYPING_LINES || [
    "vasya@Atari:~$ cat about_me.txt",
    "Reading file about_me.txt...",
    "Done."
  ];

  function showContent() {
    splashScreen.style.display = 'none';
    document.body.style.overflow = 'auto';
    mainContent.classList.add('visible');
  }

  /* Подготовка дерева: прячем строки заранее, до показа контента,
     чтобы не было «мигания» уже выведенного дерева */
  function setupTree() {
    const tree = document.querySelector('.tree');
    if (!tree) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    tree.classList.add('tree-anim');
    const lines = tree.querySelectorAll('.tree-line');
    for (let i = 0; i < lines.length; i++) {
      lines[i].style.overflow = 'hidden';
      lines[i].style.maxWidth = '0ch';
    }
  }

  /* Построчный «вывод» дерева: каждая строка печатается кусками символов,
     отрывисто, как в терминале — без плавного появления */
  const treeChunk = 8;  /* символов за тик */
  const treeTick = 10;  /* мс между тиками */
  function revealTree() {
    const tree = document.querySelector('.tree');
    if (!tree || !tree.classList.contains('tree-anim')) return;
    const lines = Array.prototype.slice.call(tree.querySelectorAll('.tree-line'));
    let li = 0;

    function nextLine() {
      if (li >= lines.length) return;
      const line = lines[li];
      const total = line.textContent.length;
      let shown = 0;

      function typeChunks() {
        if (shown < total) {
          shown = Math.min(shown + treeChunk, total);
          line.style.maxWidth = shown + 'ch';
          setTimeout(typeChunks, treeTick);
        } else {
          line.style.maxWidth = '';
          line.style.overflow = '';
          li++;
          nextLine();
        }
      }
      typeChunks();
    }

    nextLine();
  }

  setupTree();

  /* Постепенная печать текста в элемент */
  function typeText(el, text, speed, done) {
    let i = 0;
    (function step() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i++;
        setTimeout(step, speed);
      } else if (done) {
        done();
      }
    })();
  }

  /* Сессия: команды страницы выполняются по очереди,
     вывод каждой появляется после завершения её команды */
  function runSession(instantFirst) {
    const execs = Array.prototype.slice.call(document.querySelectorAll('.exec'));
    if (!execs.length) return false;

    /* прячем выводы заранее (класс вешается только при работающем JS) */
    execs.forEach(function (ex) {
      const out = ex.querySelector('.exec-out');
      if (out) out.classList.add('exec-live');
    });

    let i = 0;
    function next() {
      if (i >= execs.length) return;
      const ex = execs[i];
      const cmdEl = ex.querySelector('.cmd-text');
      const out = ex.querySelector('.exec-out');
      const cmd = cmdEl ? (cmdEl.dataset.text || "") : "";
      const instant = instantFirst && i === 0;

      function showOut() {
        const cur = ex.querySelector('.cmd .cursor');
        if (cur) cur.remove();
        if (out) {
          out.classList.remove('exec-live');
          out.classList.add('exec-done');
        }
        /* если в выводе дерево — печатаем его построчно */
        if (out && out.querySelector('.tree')) {
          setTimeout(revealTree, 120);
        }
        i++;
        setTimeout(next, 160);
      }

      if (cmdEl && cmd && !instant) {
        typeText(cmdEl, cmd, 18, showOut);
      } else {
        if (cmdEl) cmdEl.textContent = cmd;
        showOut();
      }
    }
    next();
    return true;
  }

  /* Сплэш: печать строк */
  const typingSpeed = 80;
  const lineDelay = 600;
  let lineIndex = 0;
  let charIndex = 0;
  let currentLine = "";

  function typeLine() {
    const line = typingText[lineIndex];
    if (charIndex < line.length) {
      currentLine += line[charIndex];
      typedLineElem.textContent = currentLine;
      charIndex++;
      setTimeout(typeLine, typingSpeed);
    } else {
      lineIndex++;
      if (lineIndex < typingText.length) {
        currentLine += "\n";
        typedLineElem.textContent = currentLine;
        charIndex = 0;
        setTimeout(typeLine, lineDelay);
      } else {
        setTimeout(finishSplash, 1000);
      }
    }
  }

  function finishSplash() {
    showContent();
    if (!runSession(true)) {
      /* Страница без сессии: команда уже «выполнялась» в сплэше */
      if (cmdText) {
        cmdText.textContent = cmdText.dataset.text || "";
      }
      setTimeout(revealTree, 200);
    }
  }

  /* Старт */
  let splashAlreadyShown = false;
  try {
    splashAlreadyShown = sessionStorage.getItem(SPLASH_FLAG) === '1';
  } catch (e) {
  }

  if (splashAlreadyShown) {
    /* Сплэш уже был: показываем контент и выполняем команды страницы */
    showContent();
    if (!runSession(false)) {
      const cmd = cmdText ? (cmdText.dataset.text || "") : "";
      if (cmd) {
        typeText(cmdText, cmd, 18);
      }
      setTimeout(revealTree, 200);
    }
  } else {
    try {
      sessionStorage.setItem(SPLASH_FLAG, '1');
    } catch (e) {
      // ignore
    }
    setTimeout(typeLine, 500);
  }
})();
