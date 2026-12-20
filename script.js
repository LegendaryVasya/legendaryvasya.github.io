(function () {
  const typedLineElem = document.getElementById('typedLine');
  const splashScreen = document.getElementById('splashScreen');
  const mainContent = document.getElementById('mainContent');

  const SPLASH_FLAG = 'splashShown';

  const typingText = window.TYPING_LINES || [
    "vasya@Atari:~$ cat about_me.txt",
    "Reading file about_me.txt...",
    "Done."
  ];

  let lineIndex = 0;
  let charIndex = 0;
  let currentLine = "";

  const typingSpeed = 80;
  const lineDelay = 600;

  function showContent() {
    splashScreen.style.display = 'none';
    document.body.style.overflow = 'auto';
    mainContent.classList.add('visible');
  }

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
        setTimeout(showContent, 1000);
      }
    }
  }

  // Сплэш показывается только при первом заходе на сайт в рамках сессии (вкладки).
  // При переходах между страницами контент отображается сразу.
  let splashAlreadyShown = false;
  try {
    splashAlreadyShown = sessionStorage.getItem(SPLASH_FLAG) === '1';
  } catch (e) {
    // storage недоступен — ведём себя как раньше (показываем сплэш)
  }

  if (splashAlreadyShown) {
    showContent();
  } else {
    try {
      sessionStorage.setItem(SPLASH_FLAG, '1');
    } catch (e) {
      // ignore
    }
    setTimeout(typeLine, 500);
  }
})();
