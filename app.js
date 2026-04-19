/**
 * ========== 設定（お好みで編集） ==========
 */
var CONFIG = {
  /** ラブレター末尾の署名に使う名前（「◯◯より」） */
  yourName: "やす",

  /** ラブレターに表示する日付 */
  letterDate: "2026年5月3日",
  /**
   * BGM ファイルのパス（index.html からの相対パス）
   * 例: BGM フォルダ内の mp3 → "BGM/BGM.mp3" または "BGM/bgm.mp3"
   */
  bgmUrl: "BGM/BGM.mp3",
  /** 音量 0〜1（未設定なら 0.55） */
  bgmVolume: 0.55,
  /**
   * ラブレター画面を開いたときに自動で BGM 再生を試みる。
   * ブラウザ仕様で拒否される場合は、従来どおりボタンで再生。
   */
  bgmAutoplay: true,
  /** ラブレター本文 */
  letterMessage:
    "あやちゃんへ\n\n" +
    "2年目の記念日だね。この2年間、ずっと一緒にいてくれて本当にありがとう。\n\n" +
    "さっきの思い出クイズ、あやちゃんにはちょっと難しかったかな？笑\n" +
    "でも僕にとっては、どれもついこの間の出来事みたいに感じていて、どんなに小さなことも一つひとつ鮮明に覚えています。それくらい、あやちゃんとの毎日は楽しい思い出でいっぱいです。\n\n" +
    "たまには喧嘩することもあったけど、それ以上に一緒にいる時間が心地よくて。\n" +
    "大変なときも、あやちゃんのことを思うと頑張ることができたし、土日に会える約束があるだけで、その日のために毎日を乗り切ることができていました。\n\n" +
    "あやちゃんと一緒にいると、初めての経験がたっくさんありました。恋人との旅行もその一つ。おかげで僕のスマホのフォルダは、あやちゃんの可愛い写真で容量いっぱいです笑\n" +
    "あやちゃんからもらったプレゼントも、全部僕の宝物で大切に使わせてもらってます。\n\n" +
    "いつも優しくて、そばにいてくれるあやちゃんのことが本当に大好きです。\n\n" +
    "でも、今日は記念日だから一つだけわがままを言わせてください。\n" +
    "いつも僕からハグしたりしてるけど、たまにはあやちゃんからもしてほしいな…なんて思っています。\n" +
    "今日は特別な日だから、せめて「大好き」の言葉だけでも聞かせてくれたら、最高に嬉しいです。（本当は久しぶりにイチャイチャしたいけど！笑）\n\n" +
    "残りのグランピングの時間も、思いっきり楽しもう！\n" +
    "これからも、こんな僕ですがよろしくお願いします。",
};

/**
 * ========== 正解判定：入力の正規化 ==========
 * - 前後空白除去
 * - Unicode NFKC（全角半角・互換文字のゆれを吸収）
 * - カタカナ → ひらがな（表記ゆれ吸収）
 * - 英字は小文字化（キーワード側も同様に正規化して比較）
 */
function katakanaToHiragana(str) {
  return str.replace(/[\u30A1-\u30F6]/g, function (ch) {
    return String.fromCharCode(ch.charCodeAt(0) - 0x60);
  });
}

function normalizeForMatch(raw) {
  if (raw == null) return "";
  var s = String(raw).normalize("NFKC").trim();
  s = katakanaToHiragana(s);
  s = s.replace(/\s+/g, "");
  s = s.toLowerCase();
  return s;
}

function normalizeKeyword(k) {
  return normalizeForMatch(k);
}

/** すべてのキーワードが含まれていれば true（AND） */
function matchAllKeywords(userInput, keywords) {
  var n = normalizeForMatch(userInput);
  for (var i = 0; i < keywords.length; i++) {
    if (n.indexOf(normalizeKeyword(keywords[i])) === -1) return false;
  }
  return true;
}

/** いずれかのキーワードが含まれていれば true（OR） */
function matchAnyKeyword(userInput, keywords) {
  var n = normalizeForMatch(userInput);
  for (var i = 0; i < keywords.length; i++) {
    if (n.indexOf(normalizeKeyword(keywords[i])) !== -1) return true;
  }
  return false;
}

/**
 * Q1: 海の中道「または」マリンワールドのどちらかが含まれれば正解
 * Q2: 2024 と 6（月）の両方
 * Q3〜Q6: 指定キーワードを OR または AND でチェック
 * Q7: キーワード「宮地嶽神社」（「宮地岳神社」表記も可）
 * Q8: 5択（正解は FINAL_FIVE_CHOICE.correctId）
 */
function checkAnswerText(questionIndex, userInput) {
  switch (questionIndex) {
    case 0:
      return matchAnyKeyword(userInput, ["海の中道", "マリンワールド"]);
    case 1:
      return matchAllKeywords(userInput, ["2024", "6"]);
    case 2:
      return matchAnyKeyword(userInput, ["大分"]);
    case 3:
      return matchAnyKeyword(userInput, ["祐徳稲荷"]);
    case 4:
      return matchAnyKeyword(userInput, ["鹿", "しか"]);
    case 5:
      return matchAnyKeyword(userInput, ["かぼちゃ", "カボチャ", "パンプキン"]);
    case 6:
      return matchAnyKeyword(userInput, ["宮地嶽神社", "宮地岳神社"]);
    default:
      return false;
  }
}

/** 第8問（5択）の正解（A〜E） */
var FINAL_FIVE_CHOICE = {
  correctId: "C",
};

/**
 * 各問の思い出写真: `images/` フォルダに配置（下のファイル名と一致させる）
 * photo を空文字 "" にするとプレースホルダのみ表示
 */
var QUIZ_TEXT_QUESTIONS = [
  {
    q: "初めてデートした場所は？",
    photo: "images/images_01.jpg",
    photoCaption: "海の中道マリンワールドの思い出",
  },
  {
    q: "初めてのお泊りデートは何年何月？",
    photo: "images/images_02.jpg",
    photoCaption: "はじめてのお泊りデート",
  },
  {
    q: "初めて旅行した都道府県は？",
    photo: "images/images_03.jpg",
    photoCaption: "大分での旅行",
  },
  {
    q: "狐のお面をかぶったのは何神社？",
    photo: "images/images_04.jpg",
    photoCaption: "祐徳稲荷神社",
  },
  {
    q: "阿蘇でぶつかりそうになった野生の動物は？",
    photo: "images/images_05.jpg",
    photoCaption: "阿蘇のドライブ",
  },
  {
    q: "USJの最後に写真を撮ったスヌーピーは何の格好をしてた？",
    photo: "images/images_06.jpg",
    photoCaption: "USJのスヌーピー",
  },
  {
    q: "2026年の初詣で訪れた神社はどこ？",
    photo: "images/images_07.jpg",
    photoCaption: "宮地嶽神社での初詣",
  },
  {
    q: "私はあやちゃんのどこが一番好きでしょう？",
    photo: "images/images_08.jpg",
    photoCaption: "ずっと好きなあやちゃんのままでいてね",
  },
];

var ENCOURAGE_MESSAGES = [
  "もうちょっと！思い出してみてね。",
  "大丈夫、ゆっくりでいいよ。",
  "ヒントは…二人のあの日だよ。",
  "惜しいかも？もう一度だけ試してみて。",
];

var HINT_TEXT_QUIZ =
  "思い出のキーワードが入っていればOK。\n表記のゆれや空白は気にしないよ。";
var HINT_FINAL_CHOICE = "一番好きなところを選んで、「答える」を押してね。";

var state = {
  currentIndex: 0,
  selectedChoice: null,
};

var elTitle = document.getElementById("screen-title");
var elQuiz = document.getElementById("screen-quiz");
var elUnlock = document.getElementById("screen-unlock");
var elLetter = document.getElementById("screen-letter");

var elProgress = document.getElementById("quiz-progress");
var elQuestion = document.getElementById("quiz-question");
var elInput = document.getElementById("quiz-input");
var elChoiceWrap = document.getElementById("quiz-final-choices");
var elBtnSubmit = document.getElementById("btn-submit");
var elQuizHint = document.getElementById("quiz-hint");
var elQuizAnswerForm = document.getElementById("quiz-answer-form");
var elMsgWrong = document.getElementById("msg-wrong");
var elMsgWrongDetail = document.getElementById("msg-wrong-detail");
var elQuizActiveWrap = document.getElementById("quiz-active-wrap");
var elQuizResultWrap = document.getElementById("quiz-result-wrap");
var elResultPhoto = document.getElementById("result-photo");
var elResultCaption = document.getElementById("result-caption");
var elResultPlaceholder = document.getElementById("result-photo-placeholder");
var elBtnNext = document.getElementById("btn-next");

function showScreen(which) {
  [elTitle, elQuiz, elUnlock, elLetter].forEach(function (el) {
    el.classList.remove("is-active");
  });
  which.classList.add("is-active");
  void which.offsetWidth;
}

function randomEncourage() {
  return ENCOURAGE_MESSAGES[Math.floor(Math.random() * ENCOURAGE_MESSAGES.length)];
}

function isFinalQuestion() {
  return state.currentIndex === 7;
}

/**
 * 第8問の5択の表示切り替え。
 * [hidden] だけだと .choices の display:flex より負け、1〜7問目でも5択が出ることがあるため、
 * display を必ず上書きする。
 */
function setQuizFinalChoicesVisible(visible) {
  var el = document.getElementById("quiz-final-choices");
  if (!el) return;
  if (visible) {
    el.removeAttribute("hidden");
    el.removeAttribute("aria-hidden");
    el.style.removeProperty("display");
  } else {
    el.setAttribute("hidden", "");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("display", "none", "important");
  }
}

/**
 * 記述欄の表示切り替え（第8問では非表示）。
 * [hidden] だけだと .input-row の display:flex より負け、入力欄が残ることがあるため、
 * display を必ず上書きする。
 */
function setQuizTextWrapVisible(visible) {
  var el = document.getElementById("quiz-text-wrap");
  if (!el) return;
  if (visible) {
    el.removeAttribute("hidden");
    el.removeAttribute("aria-hidden");
    el.style.removeProperty("display");
  } else {
    el.setAttribute("hidden", "");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("display", "none", "important");
  }
}

/** index.html に固定された5択ボタンにクリックを1回だけ紐づける */
function wireFinalChoices() {
  var wrap = document.getElementById("quiz-final-choices");
  if (!wrap || wrap.dataset.wired) return;
  wrap.dataset.wired = "1";
  wrap.querySelectorAll("[data-choice-id]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      wrap.querySelectorAll("[data-choice-id]").forEach(function (x) {
        x.classList.remove("is-selected");
      });
      btn.classList.add("is-selected");
      state.selectedChoice = btn.getAttribute("data-choice-id");
    });
  });
}

function getNextButtonLabel() {
  if (state.currentIndex < 6) return "次の問題へ";
  if (state.currentIndex === 6) return "最終問題へ";
  return "ラブレターへ進む";
}

function bindResultPhotoOnce() {
  if (elResultPhoto.dataset.bound) return;
  elResultPhoto.dataset.bound = "1";
  elResultPhoto.addEventListener("error", function () {
    elResultPhoto.classList.add("is-hidden");
    elResultPlaceholder.hidden = false;
  });
}

function showResultPanel(photoUrl, photoCaption) {
  bindResultPhotoOnce();
  elQuizActiveWrap.hidden = true;
  elQuizResultWrap.hidden = false;
  elBtnNext.disabled = false;
  elBtnNext.textContent = getNextButtonLabel();

  /* キャプションは本文としては出さず、alt のみ（レイアウト上の見え方のため） */
  if (elResultCaption) {
    elResultCaption.textContent = "";
    elResultCaption.style.display = "none";
  }

  if (photoUrl) {
    elResultPhoto.alt = photoCaption || "思い出の写真";
    elResultPhoto.classList.remove("is-hidden");
    elResultPlaceholder.hidden = true;
    elResultPhoto.src = photoUrl;
  } else {
    elResultPhoto.removeAttribute("src");
    elResultPhoto.classList.add("is-hidden");
    elResultPlaceholder.hidden = false;
  }
  elBtnNext.focus();
}

function hideResultPanel() {
  elQuizResultWrap.hidden = true;
  elQuizActiveWrap.hidden = false;
  elBtnNext.disabled = true;
  elBtnNext.blur();
  /* 写真キャプションが残ると余計な行に見えるため非表示 */
  elResultCaption.textContent = "";
  elResultCaption.style.display = "none";
  if (elResultPhoto) {
    elResultPhoto.removeAttribute("src");
    elResultPhoto.classList.add("is-hidden");
  }
  if (elResultPlaceholder) {
    elResultPlaceholder.hidden = true;
  }
}

function handleNextAfterCorrect() {
  hideResultPanel();
  state.currentIndex++;
  if (state.currentIndex >= 8) {
    goUnlock();
    return;
  }
  renderQuiz();
}

function renderQuiz() {
  hideResultPanel();
  elMsgWrong.classList.remove("is-visible");
  elMsgWrongDetail.textContent = "";

  var meta = QUIZ_TEXT_QUESTIONS[state.currentIndex];
  elProgress.textContent =
    state.currentIndex === 7
      ? "Question 8 / 8（最終）"
      : "Question " + (state.currentIndex + 1) + " / 8";
  elQuestion.textContent = meta.q;

  if (elQuizHint) {
    elQuizHint.textContent = isFinalQuestion() ? HINT_FINAL_CHOICE : HINT_TEXT_QUIZ;
  }

  if (!isFinalQuestion()) {
    setQuizTextWrapVisible(true);
    elInput.disabled = false;
    elBtnSubmit.hidden = false;
    setQuizFinalChoicesVisible(false);
    elInput.value = "";
    window.requestAnimationFrame(function () {
      elInput.focus({ preventScroll: true });
    });
  } else {
    setQuizTextWrapVisible(false);
    elInput.disabled = true;
    elInput.value = "";
    elBtnSubmit.hidden = false;
    setQuizFinalChoicesVisible(true);
    state.selectedChoice = null;
    if (elChoiceWrap) {
      elChoiceWrap.querySelectorAll("[data-choice-id]").forEach(function (btn) {
        btn.classList.remove("is-selected");
      });
    }
    window.requestAnimationFrame(function () {
      elBtnSubmit.focus({ preventScroll: true });
    });
  }
}

function goUnlock() {
  showScreen(elUnlock);
  if (typeof confetti === "function") {
    var count = 200;
    var defaults = { origin: { y: 0.65 }, zIndex: 9999 };
    function fire(particleRatio, opts) {
      confetti(
        Object.assign({}, defaults, opts, {
          particleCount: Math.floor(count * particleRatio),
        })
      );
    }
    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
  }
  window.setTimeout(function () {
    showLetterScreen();
  }, 2400);
}

function showLetterScreen() {
  showScreen(elLetter);
  document.getElementById("letter-date").textContent = CONFIG.letterDate || "";
  var body = CONFIG.letterMessage + "\n\n" + CONFIG.yourName + "より";
  if (CONFIG.letterClosingEn && String(CONFIG.letterClosingEn).trim()) {
    body += "\n\n" + String(CONFIG.letterClosingEn).trim();
  }
  document.getElementById("letter-body").textContent = body;

  var audio = document.getElementById("bgm-audio");
  applyBgmSource(audio);
  if (CONFIG.bgmUrl && CONFIG.bgmAutoplay !== false && audio) {
    var p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(function () {
        bgmPlaying = true;
        syncBgmButton(true);
      }).catch(function () {
        bgmPlaying = false;
        syncBgmButton(false);
      });
    }
  }
}

/** BGM の src・音量を設定（ラブレター以外でも先読みするため共通化） */
function applyBgmSource(audio) {
  if (!audio || !CONFIG.bgmUrl) return;
  audio.src = CONFIG.bgmUrl;
  if (typeof CONFIG.bgmVolume === "number" && !isNaN(CONFIG.bgmVolume)) {
    audio.volume = Math.min(1, Math.max(0, CONFIG.bgmVolume));
  } else {
    audio.volume = 0.55;
  }
}

function syncBgmButton(playing) {
  var btn = document.getElementById("btn-bgm");
  if (!btn) return;
  btn.textContent = playing ? "♪ BGMを停止" : "♪ BGMを再生";
  btn.setAttribute("aria-pressed", playing ? "true" : "false");
}

function handleSubmit() {
  if (!isFinalQuestion()) {
    var ok = checkAnswerText(state.currentIndex, elInput.value);
    if (ok) {
      var metaText = QUIZ_TEXT_QUESTIONS[state.currentIndex];
      showResultPanel(metaText.photo, metaText.photoCaption);
    } else {
      elMsgWrongDetail.textContent = randomEncourage();
      elMsgWrong.classList.add("is-visible");
    }
    return;
  }
  if (!state.selectedChoice) {
    elMsgWrongDetail.textContent = "選択肢から選んでね。";
    elMsgWrong.classList.add("is-visible");
    return;
  }
  if (state.selectedChoice === FINAL_FIVE_CHOICE.correctId) {
    var metaFinal = QUIZ_TEXT_QUESTIONS[7];
    showResultPanel(metaFinal.photo, metaFinal.photoCaption);
  } else {
    elMsgWrongDetail.textContent = randomEncourage();
    elMsgWrong.classList.add("is-visible");
  }
}

document.getElementById("btn-start").addEventListener("click", function () {
  state.currentIndex = 0;
  showScreen(elQuiz);
  renderQuiz();
});

/**
 * Enter（テキスト欄）と「答える」クリックはどちらも form の submit で同一処理。
 */
elQuizAnswerForm.addEventListener("submit", function (e) {
  e.preventDefault();
  handleSubmit();
});

elBtnNext.addEventListener("click", handleNextAfterCorrect);

wireFinalChoices();

var bgmPlaying = false;
(function initBgmOnLoad() {
  var audio = document.getElementById("bgm-audio");
  applyBgmSource(audio);
  if (audio && CONFIG.bgmUrl) {
    audio.load();
  }
})();

document.getElementById("btn-bgm").addEventListener("click", function () {
  var btn = document.getElementById("btn-bgm");
  var audio = document.getElementById("bgm-audio");
  if (!CONFIG.bgmUrl) {
    alert("CONFIG.bgmUrl に音楽ファイルのパスを設定すると再生できます。");
    return;
  }
  applyBgmSource(audio);
  if (bgmPlaying) {
    audio.pause();
    bgmPlaying = false;
    syncBgmButton(false);
  } else {
    audio.play().then(function () {
      bgmPlaying = true;
      syncBgmButton(true);
    }).catch(function () {
      bgmPlaying = false;
      syncBgmButton(false);
      alert(
        "再生できませんでした。\n\n設定中のパス: " +
          CONFIG.bgmUrl +
          "\n\nBGM フォルダ内の実際のファイル名（拡張子まで）に合わせて、app.js の CONFIG.bgmUrl を直してください。\n（例: BGM/bgm.m4a）\n\nローカルで file:// 直開きの場合は、簡易サーバー（Live Server 等）で開くと再生できることがあります。"
      );
    });
  }
});
