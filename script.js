// AI Plant Guardian - 기본 데이터와 localStorage 키
const STORAGE_KEYS = {
  points: "apg_points",
  health: "apg_health",
  activities: "apg_activities",
  growth: "apg_growth_records",
  posts: "apg_posts",
  chats: "apg_chats"
};

const defaultActivities = [
  "AI 진단 준비 완료",
  "공용 화단 물 주기 알림 등록",
  "새 성장 기록을 기다리는 중"
];

const defaultGrowthRecords = [
  "새로운 잎이 하나 나왔다",
  "물을 주고 나니 잎이 싱그러워 보인다",
  "오늘 식물 잎이 더 커졌다"
];

const defaultPosts = [
  "관리자: 이번 주 공용 화단에 물 주기 참여자를 모집합니다.",
  "시민A: 몬스테라 잎 끝이 갈색인데 왜 그런가요?",
  "시민B: 다육식물은 물을 얼마나 자주 줘야 하나요?"
];

const defaultChats = [
  { text: "관리자: 식물 관련 질문을 자유롭게 남겨주세요.", mine: false },
  { text: "시민A: 몬스테라 잎이 노랗게 변했어요.", mine: false },
  { text: "시민B: 물을 너무 자주 준 것 아닐까요?", mine: false }
];

const waterRules = {
  "몬스테라": 5,
  "바질": 2,
  "스투키": 14,
  "다육식물": 10,
  "고무나무": 7,
  "공용 화단": 4
};

let points = Number(localStorage.getItem(STORAGE_KEYS.points)) || 120;
let healthScore = Number(localStorage.getItem(STORAGE_KEYS.health)) || 90;

// localStorage에 기본 배열을 준비하는 함수
function loadArray(key, fallback) {
  const saved = localStorage.getItem(key);
  if (saved) {
    return JSON.parse(saved);
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}

let activities = loadArray(STORAGE_KEYS.activities, defaultActivities);
let growthRecords = loadArray(STORAGE_KEYS.growth, defaultGrowthRecords);
let posts = loadArray(STORAGE_KEYS.posts, defaultPosts);
let chats = loadArray(STORAGE_KEYS.chats, defaultChats);

// 화면 전환 함수: display none/block 대신 active 클래스로 제어
function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.remove("active");
  });
  document.getElementById(screenId).classList.add("active");

  if (screenId === "homeScreen") {
    updateHome();
  }
  if (screenId === "growthScreen") {
    renderGrowthRecords();
  }
  if (screenId === "communityScreen") {
    renderPosts();
  }
  if (screenId === "chatScreen") {
    renderChats();
  }
}

// 포인트 추가와 최근 활동 기록
function addPoints(amount, message) {
  points += amount;
  localStorage.setItem(STORAGE_KEYS.points, String(points));
  addActivity(`${message} (+${amount}P)`);
  updateHome();
}

function addActivity(message) {
  const time = new Date().toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit"
  });
  activities.unshift(`${time} · ${message}`);
  activities = activities.slice(0, 5);
  localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
}

// 건강 점수와 홈 화면 상태 업데이트
function updateHealthScore(score) {
  healthScore = Math.max(55, Math.min(100, score));
  localStorage.setItem(STORAGE_KEYS.health, String(healthScore));
}

function updateHome() {
  const healthCircle = document.getElementById("healthCircle");
  document.getElementById("pointText").textContent = `${points}P`;
  document.getElementById("healthScoreText").textContent = healthScore;
  healthCircle.style.setProperty("--score", healthScore);

  const message = healthScore >= 85 ? "건강해요!" : healthScore >= 70 ? "관심이 필요해요." : "돌봄이 필요해요!";
  document.getElementById("healthMessage").textContent = message;

  const activityList = document.getElementById("activityList");
  activityList.innerHTML = "";
  activities.forEach((activity) => {
    const li = document.createElement("li");
    li.textContent = activity;
    activityList.appendChild(li);
  });
}

// 사진 업로드 미리보기 기능
document.getElementById("plantPhoto").addEventListener("change", function () {
  const file = this.files[0];
  const preview = document.getElementById("photoPreview");

  if (!file) {
    preview.innerHTML = `<div class="mock-plant">🪴</div><p>사진을 등록하면 미리보기가 표시돼요.</p>`;
    return;
  }

  const imageUrl = URL.createObjectURL(file);
  preview.innerHTML = `<img src="${imageUrl}" alt="등록한 식물 사진 미리보기">`;
});

// AI 식물 진단 랜덤 결과 기능
function analyzePlant() {
  const plant = document.getElementById("diagnosisPlant").value;
  const resultBox = document.getElementById("diagnosisResult");
  const results = [
    {
      status: "건강함",
      score: randomScore(88, 100),
      detail: "잎의 색과 형태가 안정적으로 보입니다.",
      care: "현재 관리 방식을 유지하고 흙이 마르면 물을 주세요."
    },
    {
      status: "물 부족 위험",
      score: randomScore(68, 82),
      detail: "잎 끝이 살짝 처진 상태로 보이며 수분이 부족할 수 있습니다.",
      care: "흙 표면을 확인한 뒤 충분히 물을 주는 것이 좋아요."
    },
    {
      status: "햇빛 부족 의심",
      score: randomScore(62, 78),
      detail: "잎 색이 옅고 성장 속도가 느려질 가능성이 있습니다.",
      care: "밝은 간접광이 드는 곳으로 옮겨 관찰해보세요."
    },
    {
      status: "병충해 의심",
      score: randomScore(55, 72),
      detail: "잎 표면의 반점이나 변색을 더 자세히 확인할 필요가 있습니다.",
      care: "잎 뒷면을 닦고 다른 식물과 잠시 분리해 주세요."
    }
  ];

  const result = results[Math.floor(Math.random() * results.length)];
  updateHealthScore(Math.round((healthScore + result.score) / 2));

  resultBox.classList.remove("hidden");
  resultBox.innerHTML = `
    <h3>🌿 AI 분석 결과</h3>
    <div class="result-row"><strong>식물 이름</strong><span>${plant}</span></div>
    <div class="result-row"><strong>상태</strong><span>${result.status}</span></div>
    <div class="result-row"><strong>건강 점수</strong><span>${result.score}/100</span></div>
    <div class="result-row"><strong>분석 내용</strong><span>${result.detail}</span></div>
    <div class="result-row"><strong>관리 방법</strong><span>${result.care}</span></div>
  `;

  addPoints(5, `${plant} AI 진단 완료`);
}

function randomScore(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 식물별 물 주기 계산 기능
function checkWatering() {
  const plant = document.getElementById("wateringPlant").value;
  const days = Number(document.getElementById("waterDays").value);
  const resultBox = document.getElementById("wateringResult");
  const rule = waterRules[plant];

  if (Number.isNaN(days) || days < 0 || document.getElementById("waterDays").value === "") {
    resultBox.classList.remove("hidden");
    resultBox.innerHTML = `<h3>💧 입력 확인</h3><p>마지막으로 물 준 날짜를 숫자로 입력해 주세요.</p>`;
    return;
  }

  const message = days >= rule ? "오늘 물을 주는 것이 좋아요!" : "아직 물을 주지 않아도 괜찮아요.";
  resultBox.classList.remove("hidden");
  resultBox.innerHTML = `
    <h3>💧 물 주기 확인</h3>
    <div class="result-row"><strong>식물</strong><span>${plant}</span></div>
    <div class="result-row"><strong>권장 기준</strong><span>${rule}일마다</span></div>
    <div class="result-row"><strong>현재 상태</strong><span>${message}</span></div>
    <button class="primary-button" onclick="completeWatering('${plant}')">물 줬어요</button>
  `;
}

function completeWatering(plant) {
  updateHealthScore(healthScore + 2);
  addPoints(10, `${plant} 물 주기 기록 완료`);
  document.getElementById("wateringResult").innerHTML = `
    <h3>✅ 기록 완료</h3>
    <p>${plant} 물 주기 기록이 완료됐어요. 식물이 더 싱그러워질 거예요.</p>
  `;
}

// 한 줄 성장 기록 저장과 불러오기
function renderGrowthRecords() {
  const list = document.getElementById("growthList");
  list.innerHTML = "";
  growthRecords.forEach((record) => {
    const li = document.createElement("li");
    li.textContent = record;
    list.appendChild(li);
  });
}

function saveGrowthRecord() {
  const input = document.getElementById("growthInput");
  const text = input.value.trim();

  if (!text) {
    alert("성장 기록을 입력해 주세요.");
    return;
  }

  growthRecords.unshift(text);
  localStorage.setItem(STORAGE_KEYS.growth, JSON.stringify(growthRecords));
  input.value = "";
  renderGrowthRecords();
  addPoints(5, "한 줄 성장 기록 저장");
}

// 사용자 조건에 따른 식물 추천 기능
function recommendPlant() {
  const level = document.getElementById("levelSelect").value;
  const sun = document.getElementById("sunSelect").value;
  const space = document.getElementById("spaceSelect").value;
  let plant = "몬스테라";
  let icon = "🌿";
  let reason = "균형 잡힌 성장과 실내 적응력이 좋아 추천해요.";
  let difficulty = "보통";

  if (level === "초보자" && sun === "적음") {
    plant = "스투키";
    icon = "🌵";
    reason = "햇빛이 적어도 잘 버티고 물을 자주 주지 않아도 됩니다.";
    difficulty = "쉬움";
  } else if (level === "초보자" && sun === "많음") {
    plant = "다육식물";
    icon = "🪴";
    reason = "밝은 햇빛을 좋아하고 관리 부담이 적습니다.";
    difficulty = "쉬움";
  } else if (level === "보통" && space === "중간 공간") {
    plant = "몬스테라";
    icon = "🌿";
    reason = "중간 크기 공간에서 존재감 있게 자라기 좋습니다.";
    difficulty = "보통";
  } else if (level === "잘 키움" && sun === "많음") {
    plant = "바질";
    icon = "🌱";
    reason = "햇빛을 충분히 받으면 향과 잎이 풍성하게 자랍니다.";
    difficulty = "보통 이상";
  } else if (space === "넓은 공간") {
    plant = "고무나무";
    icon = "🌳";
    reason = "넓은 공간에서 잎과 키가 안정적으로 자라기 좋습니다.";
    difficulty = "보통";
  }

  document.getElementById("recommendResult").classList.remove("hidden");
  document.getElementById("recommendResult").innerHTML = `
    <div class="recommend-icon">${icon}</div>
    <h3>${plant} 추천</h3>
    <div class="result-row"><strong>추천 이유</strong><span>${reason}</span></div>
    <div class="result-row"><strong>관리 난이도</strong><span>${difficulty}</span></div>
  `;

  addPoints(3, `${plant} 추천 받기`);
}

// 커뮤니티 게시글 저장과 불러오기
function renderPosts() {
  const list = document.getElementById("postList");
  list.innerHTML = "";
  posts.forEach((post) => {
    const li = document.createElement("li");
    li.textContent = post;
    list.appendChild(li);
  });
}

function savePost() {
  const input = document.getElementById("postInput");
  const text = input.value.trim();

  if (!text) {
    alert("게시글 내용을 입력해 주세요.");
    return;
  }

  posts.unshift(`나: ${text}`);
  localStorage.setItem(STORAGE_KEYS.posts, JSON.stringify(posts));
  input.value = "";
  renderPosts();
  addPoints(5, "커뮤니티 게시글 작성");
}

// 채팅 메시지 저장과 불러오기
function renderChats() {
  const list = document.getElementById("chatList");
  list.innerHTML = "";

  chats.forEach((chat) => {
    const message = document.createElement("div");
    message.className = chat.mine ? "chat-message mine" : "chat-message";
    message.textContent = chat.text;
    list.appendChild(message);
  });

  list.scrollTop = list.scrollHeight;
}

// 제출 전 저장된 값을 기본 상태로 되돌리는 초기화 기능
function resetAppData() {
  const confirmed = confirm("저장된 포인트, 기록, 게시글, 채팅을 모두 초기화할까요?");

  if (!confirmed) {
    return;
  }

  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));

  points = 120;
  healthScore = 90;
  activities = [...defaultActivities];
  growthRecords = [...defaultGrowthRecords];
  posts = [...defaultPosts];
  chats = defaultChats.map((chat) => ({ ...chat }));

  localStorage.setItem(STORAGE_KEYS.points, String(points));
  localStorage.setItem(STORAGE_KEYS.health, String(healthScore));
  localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
  localStorage.setItem(STORAGE_KEYS.growth, JSON.stringify(growthRecords));
  localStorage.setItem(STORAGE_KEYS.posts, JSON.stringify(posts));
  localStorage.setItem(STORAGE_KEYS.chats, JSON.stringify(chats));

  document.getElementById("diagnosisResult").classList.add("hidden");
  document.getElementById("wateringResult").classList.add("hidden");
  document.getElementById("recommendResult").classList.add("hidden");
  document.getElementById("growthInput").value = "";
  document.getElementById("postInput").value = "";
  document.getElementById("chatInput").value = "";
  document.getElementById("waterDays").value = "";
  document.getElementById("plantPhoto").value = "";
  document.getElementById("photoPreview").innerHTML = `<div class="mock-plant">🪴</div><p>사진을 등록하면 미리보기가 표시돼요.</p>`;

  updateHome();
  renderGrowthRecords();
  renderPosts();
  renderChats();
  alert("제출용 기본 상태로 초기화됐어요.");
}

function sendChat() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();

  if (!text) {
    alert("채팅 메시지를 입력해 주세요.");
    return;
  }

  chats.push({ text: `나: ${text}`, mine: true });
  localStorage.setItem(STORAGE_KEYS.chats, JSON.stringify(chats));
  input.value = "";
  renderChats();
  addPoints(2, "채팅방 참여");
}

// Enter 키로 채팅 전송
document.getElementById("chatInput").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    sendChat();
  }
});

// 앱 최초 렌더링
updateHome();
renderGrowthRecords();
renderPosts();
renderChats();
