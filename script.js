// 変換モードごとの設定
const MODES = {
  "600to500": {
    fromWatt: 600,
    toWatt: 500,
  },
  "500to600": {
    fromWatt: 500,
    toWatt: 600,
  },
};

// 現在選択されているモード（初期値：600W → 500W）
let currentMode = "600to500";
// すでに結果を表示しているかどうかの状態
let hasResult = false;

// 画面の要素を取得
const modeButtons = document.querySelectorAll(".mode-btn");
const fromWattLabel = document.getElementById("from-watt-label");
const minutesSelect = document.getElementById("minutes-select");
const secondsSelect = document.getElementById("seconds-select");
const converterForm = document.getElementById("converter-form");
const errorMessage = document.getElementById("error-message");
const resultBox = document.getElementById("result-box");
const resultPlaceholder = document.getElementById("result-placeholder");
const resultContent = document.getElementById("result-content");
const resultSummary = document.getElementById("result-summary");
const resultWatt = document.getElementById("result-watt");
const resultTime = document.getElementById("result-time");
const resultNote = document.getElementById("result-note");

/**
 * 秒数を「○分○秒」のわかりやすい日本語表記に変換する関数
 * 例: 110 -> "1分50秒", 60 -> "1分", 40 -> "40秒"
 */
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes > 0 && seconds > 0) {
    return `${minutes}分${seconds}秒`;
  }
  if (minutes > 0) {
    return `${minutes}分`;
  }
  return `${seconds}秒`;
}

/**
 * モード（600W→500W / 500W→600W）を切り替える関数
 */
function setMode(mode) {
  currentMode = mode;
  const config = MODES[mode];

  // ボタンの見た目とアクセシビリティ属性を更新
  modeButtons.forEach((btn) => {
    const isActive = btn.dataset.mode === mode;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  // テーマカラーを切り替える
  document.body.classList.toggle("mode-500to600", mode === "500to600");

  // 入力欄の見出しを更新
  fromWattLabel.textContent = `${config.fromWatt}W`;

  // すでに結果が表示されている場合は、新しいモードで自動的に再計算する
  if (hasResult) {
    convertTime();
  }
}

/**
 * エラーメッセージを表示・非表示にする関数
 */
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

/**
 * 加熱時間を計算して結果を表示する関数
 */
function convertTime() {
  clearError();

  const minutes = Number(minutesSelect.value);
  const seconds = Number(secondsSelect.value);
  const inputTotalSeconds = minutes * 60 + seconds;

  // 0分0秒が選ばれている場合は案内を表示
  if (inputTotalSeconds <= 0) {
    showError("10秒以上の時間を選んでください。");
    return;
  }

  const { fromWatt, toWatt } = MODES[currentMode];

  // 同じ加熱エネルギーになる秒数を計算（元の秒数 × 元のワット数 ÷ 変換先のワット数）
  const exactSeconds = (inputTotalSeconds * fromWatt) / toWatt;

  // 10秒単位で四捨五入（0秒になってしまった場合は最低10秒にする）
  const roundedSeconds = Math.max(10, Math.round(exactSeconds / 10) * 10);

  // 計算上の正確な秒数（1秒単位で四捨五入した参考値）
  const exactRoundedSeconds = Math.round(exactSeconds);

  // 結果エリアに表示
  resultSummary.textContent = `${fromWatt}W で ${formatTime(inputTotalSeconds)} の場合`;
  resultWatt.textContent = `${toWatt}W`;
  resultTime.textContent = formatTime(roundedSeconds);

  if (roundedSeconds === exactRoundedSeconds) {
    resultNote.textContent = "※10秒単位でぴったりの時間です";
  } else {
    resultNote.textContent = `※計算上の正確な時間：${formatTime(exactRoundedSeconds)}（10秒単位で四捨五入）`;
  }

  // 結果を表示状態にする
  resultBox.classList.remove("is-empty");
  resultPlaceholder.hidden = true;
  resultContent.hidden = false;
  hasResult = true;
}

// モード切り替えボタンのクリックイベントを登録
modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setMode(btn.dataset.mode);
  });
});

// 変換ボタン（フォーム送信）のイベントを登録
converterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  convertTime();
});

// プルダウンを変更したらエラーメッセージを消す
[minutesSelect, secondsSelect].forEach((select) => {
  select.addEventListener("change", clearError);
});
