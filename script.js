// ============================================================
// UI HELPERS
// ============================================================

function updateSlider(inputId, labelId) {
  const input = document.getElementById(inputId);
  const label = document.getElementById(labelId);
  const val = parseFloat(input.value);

  if (inputId === "sleep") label.textContent = val + " hrs";
  else if (inputId === "screen") label.textContent = val + " hrs";
  else if (inputId === "exercise") label.textContent = val + " days";
  else if (inputId === "duration") {
    const durType = getSelected("durTypeGroup");
    label.textContent = val + " " + durType;
  }
}

function scrollToInput() {
  document.getElementById("inputSection").scrollIntoView({
    behavior: "smooth",
  });
}

function toggleDurLabel() {
  const durType = getSelected("durTypeGroup");
  const slider = document.getElementById("duration");
  const label = document.getElementById("durationVal");

  if (durType === "months") {
    slider.max = 12;
    slider.min = 1;
    slider.value = Math.min(parseInt(slider.value), 12);
  } else {
    slider.max = 30;
    slider.min = 1;
    slider.value = 7;
  }

  label.textContent = slider.value + " " + durType;
}

function selectChoice(groupId, btn) {
  const group = document.getElementById(groupId);

  group.querySelectorAll(".choice-btn").forEach((b) => {
    b.classList.remove("active");
  });

  btn.classList.add("active");
}

function getSelected(groupId) {
  const group = document.getElementById(groupId);
  const active = group.querySelector(".choice-btn.active");

  return active ? active.getAttribute("data-val") : null;
}

function scrollToForm() {
  document.getElementById("inputSection").scrollIntoView({
    behavior: "smooth",
  });
}

// ============================================================
// HEALTH SCORE
// ============================================================

function calculateHealthScore(data) {
  let score = 0;

  if (data.sleep >= 7 && data.sleep <= 9) score += 25;
  else if (data.sleep >= 6) score += 18;
  else if (data.sleep >= 5) score += 10;
  else score += 3;

  if (data.screen <= 2) score += 20;
  else if (data.screen <= 4) score += 15;
  else if (data.screen <= 6) score += 9;
  else if (data.screen <= 8) score += 4;

  if (data.exercise >= 5) score += 25;
  else if (data.exercise === 4) score += 20;
  else if (data.exercise === 3) score += 14;
  else if (data.exercise === 2) score += 8;
  else if (data.exercise === 1) score += 4;

  if (data.mood === "high") score += 15;
  else if (data.mood === "medium") score += 8;
  else score += 2;

  if (data.food === "healthy") score += 15;
  else score += 2;

  return Math.min(score, 100);
}

function getScoreGrade(score) {
  if (score >= 80) return { label: "Excellent", color: "var(--green)" };
  if (score >= 60) return { label: "Good", color: "var(--accent)" };
  if (score >= 40) return { label: "Fair", color: "var(--yellow)" };
  return { label: "Poor", color: "var(--red)" };
}

// ============================================================
// RISK DETECTION
// ============================================================

function detectRisk(data) {
  let riskCount = 0;

  if (data.sleep < 6) riskCount++;
  if (data.screen > 8) riskCount++;
  if (data.exercise < 2) riskCount++;
  if (data.mood === "low") riskCount++;
  if (data.food === "junk") riskCount++;

  if (riskCount <= 1) {
    return {
      level: "Low",
      note: "Your habits are mostly healthy. Maintain this lifestyle.",
      icon: "✅",
      cls: "risk-low",
    };
  }

  if (riskCount <= 3) {
    return {
      level: "Medium",
      note: "Several habits need attention. Small changes now prevent bigger issues later.",
      icon: "⚠️",
      cls: "risk-med",
    };
  }

  return {
    level: "High",
    note: "Multiple high-risk patterns detected. Lifestyle intervention is strongly advised.",
    icon: "🔴",
    cls: "risk-high",
  };
}

// ============================================================
// HABIT LOOP DETECTION
// ============================================================

function detectHabitLoop(data) {
  if (data.sleep < 6 && data.screen > 6 && data.exercise < 2) {
    return {
      inLoop: true,
      loop: "📵 Screen–Sleep–Exercise Doom Loop: High screen time is cutting into sleep, leaving you too fatigued to exercise.",
    };
  }

  if (data.food === "junk" && data.mood === "low" && data.exercise < 2) {
    return {
      inLoop: true,
      loop: "🍔 Emotional Eating Loop: Low mood is driving junk food intake, while lack of exercise prevents the mood boost needed to break the cycle.",
    };
  }

  if (data.screen > 8 && data.exercise < 2 && data.sleep < 7) {
    return {
      inLoop: true,
      loop: "💤 Sedentary Digital Loop: Excessive screen use is replacing sleep and physical activity.",
    };
  }

  if (data.sleep < 5 && data.mood === "low") {
    return {
      inLoop: true,
      loop: "🔥 Burnout Loop: Severe sleep deficit combined with low mood signals early burnout.",
    };
  }

  return {
    inLoop: false,
    loop: "✨ No unhealthy habit loop detected. Your behavioral patterns appear balanced.",
  };
}

// ============================================================
// FUTURE PREDICTION
// ============================================================

function predictFuture(score) {
  if (score >= 75) {
    return "🌟 Within 3 months, you may experience improved energy, stronger focus, stable mood, and better lifestyle balance.";
  }

  if (score >= 55) {
    return "📈 With small improvements, you can realistically reach a healthier lifestyle within 2–3 months.";
  }

  if (score >= 35) {
    return "⚠️ Without improvement, current habits may increase fatigue, stress, and productivity decline within 60–90 days.";
  }

  return "🚨 Your current lifestyle may increase long-term risk of fatigue, mental imbalance, and poor fitness. Start with sleep and movement first.";
}

// ============================================================
// INSIGHT GENERATOR
// ============================================================

function generateInsight(data) {
  if (data.sleep < 5) {
    return "Sleep deprivation appears to be the biggest issue. It can affect stress, focus, hunger, mood, and physical recovery.";
  }

  if (data.screen > 10) {
    return "Extreme screen time may be disrupting your circadian rhythm, reducing focus, and replacing exercise or sleep.";
  }

  if (data.food === "junk" && data.mood === "low") {
    return "Your pattern suggests emotional eating, where low mood increases cravings and unhealthy food choices.";
  }

  if (data.exercise < 1) {
    return "Lack of physical activity may reduce natural mood boosters like endorphins and serotonin.";
  }

  return "Your habits show moderate imbalance. Small improvements across sleep, screen time, exercise, and diet can create a strong positive effect.";
}

// ============================================================
// SMART SUGGESTIONS
// ============================================================

function generateSuggestions(data) {
  const suggestions = [];

  if (data.sleep < 6) {
    suggestions.push("🌙 Sleep 30 minutes earlier tonight and avoid screens before bed.");
  } else if (data.sleep < 7) {
    suggestions.push("🌙 You are close to ideal sleep. Keep a fixed bedtime schedule.");
  }

  if (data.screen > 8) {
    suggestions.push("📱 Use app timers and take a 20-minute break after every 60 minutes of screen time.");
  } else if (data.screen > 5) {
    suggestions.push("📱 Replace 1 hour of scrolling with walking, stretching, or reading.");
  }

  if (data.exercise === 0) {
    suggestions.push("🏃 Start with 10 minutes of walking or stretching daily.");
  } else if (data.exercise < 3) {
    suggestions.push("🏃 Add one more active day this week.");
  }

  if (data.food === "junk") {
    suggestions.push("🥗 Replace one junk snack with fruit, nuts, or a home-cooked option.");
  }

  if (data.mood === "low") {
    suggestions.push("🧠 Try 5 minutes of breathing or journaling daily.");
  }

  return suggestions.slice(0, 3);
}

// ============================================================
// FITNESS MODULE
// ============================================================

function calculateFitness(data) {
  let fitnessScore = 0;

  if (data.sleep >= 7) fitnessScore += 30;
  else if (data.sleep >= 6) fitnessScore += 18;
  else fitnessScore += 6;

  fitnessScore += data.exercise * 8;

  if (data.mood === "high") fitnessScore += 14;
  else if (data.mood === "medium") fitnessScore += 7;

  fitnessScore = Math.min(fitnessScore, 100);

  if (fitnessScore >= 70) {
    return {
      score: fitnessScore,
      workout: "🔥 Intense",
      desc: "Your body is ready for HIIT, strength training, or cardio for 45–60 minutes.",
    };
  }

  if (fitnessScore >= 40) {
    return {
      score: fitnessScore,
      workout: "🏃 Moderate",
      desc: "Try brisk walking, cycling, or bodyweight workouts for 30–40 minutes.",
    };
  }

  return {
    score: fitnessScore,
    workout: "🧘 Light",
    desc: "Focus on stretching, yoga, or a gentle 20-minute walk.",
  };
}

// ============================================================
// ROUTINE PLANNER
// ============================================================

function generateRoutine(data, durationDays) {
  const plan = [];

  function sleepTarget(day) {
    if (data.sleep >= 7) return data.sleep;
    const increase = Math.min(0.25 * Math.floor(day / 3), 7 - data.sleep);
    return Math.min(+(data.sleep + increase).toFixed(1), 8);
  }

  function screenTarget(day) {
    if (data.screen <= 4) return data.screen;
    const reduction = 0.5 * Math.floor(day / 4);
    return Math.max(+(data.screen - reduction).toFixed(1), 3);
  }

  function workoutForDay(day) {
    if (data.exercise === 0) {
      if (day <= 7) return { type: "🧘 Light stretch", duration: "10 min" };
      if (day <= 14) return { type: "🚶 Brisk walk", duration: "20 min" };
      return { type: "💪 Circuit training", duration: "30 min" };
    }

    if (data.exercise < 3) {
      if (day % 3 === 0) return { type: "💪 Moderate workout", duration: "30 min" };
      return { type: "🚶 Active walk", duration: "25 min" };
    }

    if (day % 3 === 0) return { type: "💪 Strength training", duration: "40 min" };
    return { type: "🚴 Moderate cardio", duration: "30 min" };
  }

  function nutritionTip(day) {
    if (data.food === "healthy") {
      return "Maintain balanced meals and stay hydrated.";
    }

    const swaps = [
      "Swap one junk snack for fruit or nuts.",
      "Replace one processed meal with homemade food.",
      "Avoid sugary drinks today.",
      "Add vegetables before your main meal.",
    ];

    return swaps[(day - 1) % swaps.length];
  }

  function dayTheme(day) {
    const themes = [
      "Foundation Day",
      "Build Momentum",
      "Consistency Focus",
      "Active Recovery",
      "Mindfulness",
      "Nutrition Focus",
      "Progress Review",
    ];

    return themes[(day - 1) % themes.length];
  }

  for (let day = 1; day <= durationDays; day++) {
    const isRestDay = day % 7 === 0;

    plan.push({
      day,
      theme: dayTheme(day),
      isRestDay,
      sleep: sleepTarget(day),
      screen: screenTarget(day),
      workout: isRestDay
        ? { type: "😴 Full Rest", duration: "–" }
        : workoutForDay(day),
      nutrition: nutritionTip(day),
      mindfulness:
        data.mood === "low" || data.mood === "medium"
          ? `${5 + Math.floor(day / 7) * 2} min breathwork / journaling`
          : null,
    });
  }

  return plan;
}

// ============================================================
// AI HEALTH COACH
// ============================================================

function generateAICoach(data) {
  let message = "";

  if (data.sleep < 6) {
    message = "🧠 Your sleep pattern suggests digital fatigue and recovery imbalance. Improving sleep consistency can dramatically increase focus, mood, and energy.";
  } else if (data.screen > 8) {
    message = "📱 Excessive screen exposure may be affecting mental clarity and circadian rhythm. A structured digital detox is recommended.";
  } else if (data.exercise < 2) {
    message = "🏃 Your activity level indicates low physical stimulation. Even 20 minutes of daily movement can improve mental wellness.";
  } else {
    message = "✨ Your lifestyle indicators show balanced behavioral patterns. Maintain consistency for long-term wellness optimization.";
  }

  document.getElementById("aiCoachMessage").innerHTML = message;
}

// ============================================================
// HEALTH METERS + PRODUCTIVITY
// ============================================================

function updateHealthMeters(data) {
  const mental = data.mood === "high" ? 90 : data.mood === "medium" ? 65 : 35;
  const fitness = Math.min(data.exercise * 14, 100);
  const sleep = Math.min((data.sleep / 8) * 100, 100);
  const productivity = Math.max(0, 100 - (data.screen / 16) * 100);

  document.getElementById("mentalBar").style.width = mental + "%";
  document.getElementById("fitnessBar").style.width = fitness + "%";
  document.getElementById("sleepBar").style.width = sleep + "%";
  document.getElementById("productivityBar").style.width = productivity + "%";
}

function updateProductivityStats(data) {
  let focus = 100 - (data.screen / 16) * 100;
  let energy = (data.sleep / 8) * 100;

  let motivation =
    data.mood === "high" ? 92 : data.mood === "medium" ? 68 : 40;

  let burnout =
    data.sleep < 5 && data.screen > 8 ? 82 : data.sleep < 6 ? 60 : 28;

  focus = Math.max(10, Math.round(focus));
  energy = Math.max(10, Math.round(energy));

  document.getElementById("focusScore").innerText = focus + "%";
  document.getElementById("energyScore").innerText = energy + "%";
  document.getElementById("motivationScore").innerText = motivation + "%";
  document.getElementById("burnoutScore").innerText = burnout + "%";
}

// ============================================================
// ANALYZE
// ============================================================

function analyze() {
  const data = {
    sleep: parseFloat(document.getElementById("sleep").value),
    screen: parseFloat(document.getElementById("screen").value),
    exercise: parseInt(document.getElementById("exercise").value),
    mood: getSelected("moodGroup"),
    food: getSelected("foodGroup"),
  };

  const durationRaw = parseInt(document.getElementById("duration").value);
  const durationType = getSelected("durTypeGroup");
  const durationDays =
    durationType === "months" ? Math.min(durationRaw * 30, 30) : durationRaw;

  const score = calculateHealthScore(data);
  const grade = getScoreGrade(score);
  const risk = detectRisk(data);
  const loopResult = detectHabitLoop(data);
  const prediction = predictFuture(score);
  const insight = generateInsight(data);
  const suggestions = generateSuggestions(data);
  const fitness = calculateFitness(data);
  const routine = generateRoutine(data, durationDays);

  renderScore(score, grade);
  renderRisk(risk);
  renderHabitLoop(loopResult);
  renderPrediction(prediction);
  renderInsight(insight);
  renderSuggestions(suggestions);
  renderFitness(fitness);
  renderRoutine(routine, durationRaw, durationType);

  generateAICoach(data);
  updateHealthMeters(data);
  updateProductivityStats(data);
  updateEmotionUI(data);

  document.getElementById("dashboard").classList.remove("hidden");

  setTimeout(() => {
    document.getElementById("dashboard").scrollIntoView({
      behavior: "smooth",
    });
  }, 100);
}

// ============================================================
// RENDER FUNCTIONS
// ============================================================

function renderScore(score, grade) {
  document.getElementById("scoreNum").textContent = score;

  const gradeEl = document.getElementById("scoreGrade");
  gradeEl.textContent = grade.label;
  gradeEl.style.color = grade.color;

  const ring = document.getElementById("ringFill");
  const circumference = 314;
  const offset = circumference - (score / 100) * circumference;

  ring.style.stroke = grade.color;
  ring.style.strokeDashoffset = offset;
}

function renderRisk(risk) {
  document.getElementById("riskIcon").textContent = risk.icon;

  const badge = document.getElementById("riskBadge");
  badge.textContent = risk.level;
  badge.className = "risk-badge " + risk.cls;

  document.getElementById("riskNote").textContent = risk.note;
}

function renderHabitLoop(loopResult) {
  document.getElementById("loopIcon").textContent = loopResult.inLoop ? "🔄" : "✅";
  document.getElementById("loopText").textContent = loopResult.loop;
}

function renderPrediction(text) {
  document.getElementById("predText").textContent = text;
}

function renderInsight(text) {
  document.getElementById("insightText").textContent = text;
}

function renderSuggestions(suggestions) {
  const list = document.getElementById("suggestionList");

  list.innerHTML = suggestions
    .map(
      (s, i) => `
      <li>
        <span class="sug-num">0${i + 1}</span>
        <span>${s}</span>
      </li>
    `
    )
    .join("");
}

function renderFitness(fitness) {
  document.getElementById("fitnessScore").textContent = fitness.score;
  document.getElementById("workoutBadge").textContent = fitness.workout;
  document.getElementById("fitnessDesc").textContent = fitness.desc;
}

function renderRoutine(routine, durationRaw, durationType) {
  const title = document.getElementById("routineTitle");
  title.textContent = `Smart ${durationRaw}-${
    durationType === "months" ? "Month" : "Day"
  } Routine Plan`;

  const grid = document.getElementById("routineGrid");

  grid.innerHTML = routine
    .map(
      (day) => `
      <div class="routine-day-card ${day.isRestDay ? "rest-day" : ""}">
        <div class="routine-day-num">Day ${day.day}</div>
        <div class="routine-day-theme">${day.theme}</div>
        <div class="routine-task">🌙 Sleep: ${day.sleep} hrs</div>
        <div class="routine-task">📱 Screen: ≤${day.screen} hrs</div>
        <div class="routine-task">${day.workout.type} — ${day.workout.duration}</div>
        <div class="routine-task">🥗 ${day.nutrition}</div>
        ${
          day.mindfulness
            ? `<div class="routine-task">🧠 ${day.mindfulness}</div>`
            : ""
        }
      </div>
    `
    )
    .join("");
}

// ============================================================
// EMOTION RESPONSIVE UI
// ============================================================

function updateEmotionUI(data) {
  if (data.mood === "low") {
    document.body.style.background =
      "linear-gradient(135deg,#071019,#0a0a0f)";
  } else if (data.mood === "high") {
    document.body.style.background =
      "linear-gradient(135deg,#001a12,#0a0a0f)";
  } else {
    document.body.style.background = "#0a0a0f";
  }
}

// ============================================================
// PARTICLES
// ============================================================

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2;
    this.speedX = Math.random() * 0.4 - 0.2;
    this.speedY = Math.random() * 0.4 - 0.2;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;

    if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
    if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
  }

  draw() {
    ctx.fillStyle = "rgba(99,219,180,0.5)";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function initParticles() {
  particles = [];

  for (let i = 0; i < 80; i++) {
    particles.push(new Particle());
  }
}

initParticles();

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p) => {
    p.update();
    p.draw();
  });

  requestAnimationFrame(animateParticles);
}

animateParticles();

// ============================================================
// SCROLL ANIMATIONS
// ============================================================

const reveals = document.querySelectorAll(".card, .sdg-card");

function revealOnScroll() {
  const trigger = window.innerHeight * 0.85;

  reveals.forEach((el) => {
    const top = el.getBoundingClientRect().top;

    if (top < trigger) {
      el.classList.add("active");
      el.classList.add("reveal");
    }
  });
}

window.addEventListener("scroll", revealOnScroll);
revealOnScroll();

// ============================================================
// NAVBAR LINKS
// ============================================================

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", function (e) {
    e.preventDefault();

    const target = document.querySelector(this.getAttribute("href"));

    target?.scrollIntoView({
      behavior: "smooth",
    });
  });
});

// ============================================================
// MOUSE GLOW
// ============================================================

const glow = document.querySelector(".mouse-glow");

document.addEventListener("mousemove", (e) => {
  if (!glow) return;

  glow.style.left = e.clientX + "px";
  glow.style.top = e.clientY + "px";
});

// ============================================================
// AUTH
// ============================================================

function logout() {
  localStorage.removeItem("mindfit_user");
  window.location.href = "./index.html";
}

function updateAuthLinks() {
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const loggedIn = !!localStorage.getItem("mindfit_user");

  if (loginBtn) {
    loginBtn.style.display = loggedIn ? "none" : "inline-flex";
  }

  if (logoutBtn) {
    logoutBtn.style.display = loggedIn ? "inline-flex" : "none";

    if (loggedIn) {
      logoutBtn.addEventListener("click", function (e) {
        e.preventDefault();
        logout();
      });
    }
  }
}

// ============================================================
// AI CHATBOT
// ============================================================

function toggleChatbot() {
  const panel = document.getElementById("chatbotPanel");
  panel.classList.toggle("active");
}

function handleChatKey(event) {
  if (event.key === "Enter") {
    sendChatMessage();
  }
}

function quickAsk(text) {
  const input = document.getElementById("chatbotInput");
  input.value = text;
  sendChatMessage();
}

function clearChat() {
  const messages = document.getElementById("chatbotMessages");

  messages.innerHTML = `
    <div class="bot-msg">
      👋 Chat cleared. Ask me about health score, sleep, fitness, productivity, SDGs, or routine planning.
    </div>

    <div class="quick-replies">
      <button onclick="quickAsk('Analyze my current inputs')">Analyze Me</button>
      <button onclick="quickAsk('How can I improve my health score?')">Improve Score</button>
      <button onclick="quickAsk('Create a simple routine')">Routine</button>
      <button onclick="quickAsk('Explain SDG impact')">SDG</button>
    </div>
  `;
}

function sendChatMessage() {
  const input = document.getElementById("chatbotInput");
  const messages = document.getElementById("chatbotMessages");
  const typing = document.getElementById("typingIndicator");

  const text = input.value.trim();
  if (!text) return;

  messages.innerHTML += `<div class="user-msg">${text}</div>`;
  input.value = "";

  typing.classList.add("active");

  setTimeout(() => {
    const reply = getMindFitReply(text);

    typing.classList.remove("active");

    messages.innerHTML += `<div class="bot-msg">${reply}</div>`;
    messages.scrollTop = messages.scrollHeight;
  }, 700);

  messages.scrollTop = messages.scrollHeight;
}

function getCurrentHabitData() {
  return {
    sleep: parseFloat(document.getElementById("sleep")?.value || 0),
    screen: parseFloat(document.getElementById("screen")?.value || 0),
    exercise: parseInt(document.getElementById("exercise")?.value || 0),
    mood: getSelected("moodGroup"),
    food: getSelected("foodGroup"),
  };
}

function getMindFitReply(message) {
  const msg = message.toLowerCase();
  const data = getCurrentHabitData();

  if (
    msg.includes("analyze me") ||
    msg.includes("analyze my current inputs") ||
    msg.includes("current inputs")
  ) {
    const score = calculateHealthScore(data);
    const risk = detectRisk(data);
    const fitness = calculateFitness(data);

    return `
      🧠 Based on your current inputs:
      <br><br>
      📊 Health Score: <b>${score}/100</b>
      <br>
      ⚠️ Risk Level: <b>${risk.level}</b>
      <br>
      💪 Fitness Readiness: <b>${fitness.score}/100</b>
      <br><br>
      My suggestion: ${risk.note}
    `;
  }

  if (msg.includes("health score") || msg.includes("score") || msg.includes("improve")) {
    return `
      Your Health Score improves when you:
      <br><br>
      🌙 Sleep 7–8 hours
      <br>
      📱 Keep screen time lower
      <br>
      🏃 Exercise at least 3–5 days/week
      <br>
      😊 Maintain stable mood
      <br>
      🥗 Choose healthy food
    `;
  }

  if (msg.includes("risk")) {
    const risk = detectRisk(data);

    return `
      Your current risk level is <b>${risk.level}</b>.
      <br><br>
      ${risk.note}
      <br><br>
      Risk is based on sleep, screen time, exercise, mood, and food choices.
    `;
  }

  if (msg.includes("sleep")) {
    return `
      🌙 Sleep improvement plan:
      <br><br>
      • Sleep 30 minutes earlier
      <br>
      • Avoid phone 45 minutes before bed
      <br>
      • Keep room dark and cool
      <br>
      • Wake up at the same time daily
    `;
  }

  if (msg.includes("screen")) {
    return `
      📱 Digital wellness tip:
      <br><br>
      Use the 60–20 rule:
      <br>
      60 minutes screen use → 20 minutes break.
      <br><br>
      Also try grayscale mode after 9 PM.
    `;
  }

  if (
    msg.includes("fitness") ||
    msg.includes("exercise") ||
    msg.includes("workout")
  ) {
    const fitness = calculateFitness(data);

    return `
      💪 Your current fitness readiness is <b>${fitness.score}/100</b>.
      <br><br>
      Recommended workout: <b>${fitness.workout}</b>
      <br>
      ${fitness.desc}
    `;
  }

  if (msg.includes("routine") || msg.includes("plan")) {
    return `
      📅 Simple routine:
      <br><br>
      Morning: hydrate + 10 min walk
      <br>
      Afternoon: focused study/work block
      <br>
      Evening: 20–30 min exercise
      <br>
      Night: reduce screen time + sleep early
    `;
  }

  if (msg.includes("productivity") || msg.includes("focus")) {
    const focus = Math.max(10, Math.round(100 - (data.screen / 16) * 100));

    return `
      ⚡ Your estimated focus score is <b>${focus}%</b>.
      <br><br>
      To improve focus:
      <br>
      • Reduce passive scrolling
      <br>
      • Use Pomodoro sessions
      <br>
      • Sleep better
      <br>
      • Exercise regularly
    `;
  }

  if (msg.includes("mood") || msg.includes("stress")) {
    return `
      🧠 Mood support:
      <br><br>
      • 5 min breathing
      <br>
      • Short walk
      <br>
      • Reduce screen overload
      <br>
      • Talk to someone you trust
      <br>
      • Maintain regular sleep
    `;
  }

  if (msg.includes("sdg")) {
    return `
      🌍 MindFit Loop supports:
      <br><br>
      <b>SDG 3</b> — Good Health & Well-being
      <br>
      <b>SDG 4</b> — Quality Education
      <br>
      <b>SDG 12</b> — Responsible Consumption
    `;
  }

  return `
    🤖 I can help with:
    <br><br>
    • Health score
    <br>
    • Sleep improvement
    <br>
    • Fitness suggestions
    <br>
    • Productivity
    <br>
    • Routine planning
    <br>
    • SDG explanation
    <br><br>
    Try: <b>Analyze my current inputs</b>
  `;
}
// ============================================================
// INIT
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  updateSlider("sleep", "sleepVal");
  updateSlider("screen", "screenVal");
  updateSlider("exercise", "exerciseVal");
  updateSlider("duration", "durationVal");

  updateAuthLinks();
});