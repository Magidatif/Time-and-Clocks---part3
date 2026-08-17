// Educational Clock App - Application Logic

// Hour names translation maps
const hours_ar = {
  1: "واحدة",
  2: "اتنين",
  3: "تلاتة",
  4: "أربعة",
  5: "خمسة",
  6: "ستة",
  7: "سبعة",
  8: "تمانية",
  9: "تسعة",
  10: "عشرة",
  11: "حداشر",
  12: "اتناشر"
};

const hours_en = {
  1: "One",
  2: "Two",
  3: "Three",
  4: "Four",
  5: "Five",
  6: "Six",
  7: "Seven",
  8: "Eight",
  9: "Nine",
  10: "Ten",
  11: "Eleven",
  12: "Twelve"
};

// Application State
let state = {
  currentScreen: 'start', // 'start', 'lesson', 'playground'
  lessonSlide: 0,
  time: { hour: 10, minute: 0 }, // default time 10:00
  isDragging: null, // 'hour', 'minute', or null
  activeScenario: null
};

// Audio controller
let currentAudio = null;

function playAudio(filename) {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  
  // Visual pulse on sound buttons while playing
  const soundButtons = document.querySelectorAll('.sound-btn, .speak-now-btn, .play-btn');
  soundButtons.forEach(btn => {
    // Only highlight the button that was actually clicked or relates to the active action
    if (btn.dataset.audio === filename || btn.id === 'playground-speak-btn' || btn.classList.contains('play-btn')) {
      btn.classList.add('playing');
    }
  });

  currentAudio = new Audio(`assets/audio/${filename}`);
  currentAudio.play().catch(err => {
    console.warn("Audio playback failed (interaction required?):", err);
    // Remove playing class if playback fails
    soundButtons.forEach(btn => btn.classList.remove('playing'));
  });

  currentAudio.onended = () => {
    soundButtons.forEach(btn => btn.classList.remove('playing'));
    currentAudio = null;
  };
}

// App routing and screen navigation
function showScreen(screenId) {
  state.currentScreen = screenId;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`${screenId}-screen`).classList.add('active');

  // Tab highlights
  const lessonTab = document.getElementById('tab-lesson');
  const playTab = document.getElementById('tab-playground');
  
  if (screenId === 'lesson') {
    lessonTab.classList.add('active');
    playTab.classList.remove('active');
    renderSlide();
  } else if (screenId === 'playground') {
    lessonTab.classList.remove('active');
    playTab.classList.add('active');
    // Set playground clock to current state
    updateClockHands('playground-clock', state.time.hour, state.time.minute);
    updatePlaygroundText();
  } else {
    lessonTab.classList.remove('active');
    playTab.classList.remove('active');
  }

  // Stop any playing audio
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    document.querySelectorAll('.sound-btn, .speak-now-btn').forEach(btn => btn.classList.remove('playing'));
  }
}

// Slide structures
const slides = [
  // Slide 0: Welcome / What is a clock
  {
    id: 0,
    titleAr: "مقدمة: ما هي الساعة؟",
    titleEn: "Introduction: What is the Clock?",
    contentAr: "أهلاً وسهلاً بيك يا بطل! الساعة هي الأداة اللي بنعرف بيها الوقت علشان ننظم يومنا ونعمل كل حاجاتنا في ميعادها.",
    contentEn: "Welcome, champion! The clock is the tool we use to know the time so we can organize our day and do everything on schedule.",
    audio: "welcome.mp3",
    clockTime: { hour: 10, minute: 0 }
  },
  // Slide 1: Why do we use it
  {
    id: 1,
    titleAr: "لماذا نستخدم الساعة؟",
    titleEn: "Why Do We Use the Clock?",
    contentAr: "نستخدم الساعة عشان نعرف الوقت وننظم يومنا. فهي بتساعدنا نعرف إمتى نصحى، ونروح المدرسة، ونذاكر، ونلعب، وننام. كمان بتخلينا نوصل مواعيدنا في الوقت المناسب، وبتعلمنا النظام والالتزام. ⏰😊",
    contentEn: "We use the clock to know the time and organize our day. It helps us know when to wake up, go to school, study, play, and sleep. It also helps us arrive at our appointments on time and teaches us organization and commitment. ⏰😊",
    audio: "why.mp3",
    clockTime: { hour: 7, minute: 0 }
  },
  // Slide 2: Clock Parts
  {
    id: 2,
    titleAr: "أجزاء الساعة اللذيذة",
    titleEn: "Parts of the Lovely Clock",
    contentAr: "وجه الساعة: الجزء الدائري اللي بنشوف عليه الأرقام.\nالأرقام: من 1 إلى 12، وبتساعدنا نقرأ الوقت.\nعقرب الساعات: قصير، وبيوضح الساعة.\nعقرب الدقائق: أطول، وبيوضح الدقائق.\nعقرب الثواني: رفيع وسريع، وبيتحرك كل ثانية.",
    contentEn: "Clock Face: The circular part where we see the numbers.\nNumbers: From 1 to 12, helping us read the time.\nHour Hand: Short, pointing to the hour.\nMinute Hand: Longer, pointing to the minutes.\nSecond Hand: Thin and fast, moving every second.",
    audio: "hands_intro.mp3",
    clockTime: { hour: 10, minute: 10 },
    interactiveParts: true
  },
  // Slide 3: Full Hours
  {
    id: 3,
    titleAr: "تعليم الساعات الكاملة",
    titleEn: "Learning Full Hours",
    contentAr: "اضغط على الأزرار في الأسفل لتتعلم نطق كل ساعة كاملة!",
    contentEn: "Click the buttons below to learn how to pronounce each full hour!",
    audio: "hour_3.mp3",
    clockTime: { hour: 3, minute: 0 },
    hourSelector: 'full'
  },
  // Slide 4: Half Hours
  {
    id: 4,
    titleAr: "تعليم أنصاف الساعات",
    titleEn: "Learning Half Hours",
    contentAr: "اضغط على الأزرار في الأسفل لتتعلم نطق أنصاف الساعات!",
    contentEn: "Click the buttons below to learn how to pronounce half hours!",
    audio: "half_intro.mp3",
    clockTime: { hour: 1, minute: 30 },
    hourSelector: 'half'
  },
  // Slide 5: Quarter Hours
  {
    id: 5,
    titleAr: "تعليم أرباع الساعات",
    titleEn: "Learning Quarter-Hours",
    contentAr: "اضغط على الأزرار في الأسفل لتتعلم نطق أرباع الساعات (والربع، إلا ربع)!",
    contentEn: "Click the buttons below to learn how to pronounce quarter hours!",
    audio: "quarter_intro.mp3",
    clockTime: { hour: 3, minute: 15 },
    quarterSelector: true
  },
  // Slide 6: Third-Hours
  {
    id: 6,
    titleAr: "تعليم أثلاث الساعات (ثلث الساعة)",
    titleEn: "Learning Third-Hours",
    contentAr: "اضغط على الأزرار في الأسفل لتتعلم نطق أثلاث الساعات (والثلث، إلا ثلث)!",
    contentEn: "Click the buttons below to learn how to pronounce third hours!",
    audio: "third_intro.mp3",
    clockTime: { hour: 3, minute: 20 },
    thirdSelector: true
  }
];

// Render current lesson slide
function renderSlide() {
  const slide = slides[state.lessonSlide];
  
  // Title
  document.getElementById('lesson-title-ar').textContent = slide.titleAr;
  document.getElementById('lesson-title-en').textContent = slide.titleEn;
  
  // Body text
  document.getElementById('lesson-text-ar').textContent = slide.contentAr;
  document.getElementById('lesson-text-en').textContent = slide.contentEn;
  
  // Set main audio button action
  const mainAudioBtn = document.getElementById('lesson-main-audio-btn');
  mainAudioBtn.dataset.audio = slide.audio;
  
  // Progress Dots
  const dotsContainer = document.getElementById('progress-dots');
  dotsContainer.innerHTML = '';
  slides.forEach((s, idx) => {
    const dot = document.createElement('div');
    dot.className = `progress-dot ${idx === state.lessonSlide ? 'active' : ''}`;
    dot.addEventListener('click', () => {
      state.lessonSlide = idx;
      renderSlide();
    });
    dotsContainer.appendChild(dot);
  });

  // Navigation buttons state
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  
  if (state.lessonSlide === 0) {
    prevBtn.classList.add('disabled');
  } else {
    prevBtn.classList.remove('disabled');
  }
  
  if (state.lessonSlide === slides.length - 1) {
    nextBtn.textContent = 'العب بالملعب 🎮';
    // Change English text equivalent in an attribute or layout (custom)
  } else {
    nextBtn.innerHTML = 'التالي ➜ <span class="en" style="font-size:0.8rem; font-weight:normal; display:block;">Next</span>';
  }

  // Update SVG clock for this slide
  updateClockHands('lesson-clock', slide.clockTime.hour, slide.clockTime.minute);

  // Clear highlight classes
  const clockSvg = document.getElementById('lesson-clock');
  clockSvg.querySelectorAll('.clock-face-rim, .clock-face-inner').forEach(e => e.classList.remove('clock-face-glow'));
  clockSvg.querySelectorAll('.clock-number-label').forEach(e => e.classList.remove('number-glow'));
  document.getElementById('lesson-clock-hour-hand').classList.remove('hand-hour-glow');
  document.getElementById('lesson-clock-minute-hand').classList.remove('hand-minute-glow');
  document.getElementById('lesson-clock-second-hand').classList.remove('hand-second-glow');

  // Render interactive elements in slide column 1 if applicable
  const extraControls = document.getElementById('lesson-extra-controls');
  extraControls.innerHTML = '';
  
  if (slide.interactiveParts) {
    // Show clock parts highlights
    extraControls.innerHTML = `
      <div style="margin-top: 15px; text-align: center;">
        <p style="font-weight: 700; margin-bottom: 10px;">اضغط للتعرف على الأجزاء / Click to discover parts:</p>
        <button class="highlight-btn" id="part-face">وجه الساعة <span class="en">Clock Face</span></button>
        <button class="highlight-btn" id="part-numbers">الأرقام <span class="en">Numbers</span></button>
        <button class="highlight-btn" id="part-hour">عقرب الساعات <span class="en">Hour Hand</span></button>
        <button class="highlight-btn" id="part-minute">عقرب الدقائق <span class="en">Minute Hand</span></button>
        <button class="highlight-btn" id="part-second">عقرب الثواني <span class="en">Second Hand</span></button>
      </div>
    `;
    
    document.getElementById('part-face').addEventListener('click', (e) => {
      clearHighlights();
      e.currentTarget.classList.add('active');
      clockSvg.querySelectorAll('.clock-face-rim, .clock-face-inner').forEach(el => el.classList.add('clock-face-glow'));
      playAudio('hands_intro.mp3');
    });

    document.getElementById('part-numbers').addEventListener('click', (e) => {
      clearHighlights();
      e.currentTarget.classList.add('active');
      clockSvg.querySelectorAll('.clock-number-label').forEach(el => el.classList.add('number-glow'));
      playAudio('numbers_intro.mp3');
    });
    
    document.getElementById('part-hour').addEventListener('click', (e) => {
      clearHighlights();
      e.currentTarget.classList.add('active');
      document.getElementById('lesson-clock-hour-hand').classList.add('hand-hour-glow');
      playAudio('short_hand.mp3');
    });
    
    document.getElementById('part-minute').addEventListener('click', (e) => {
      clearHighlights();
      e.currentTarget.classList.add('active');
      document.getElementById('lesson-clock-minute-hand').classList.add('hand-minute-glow');
      playAudio('long_hand.mp3');
    });

    document.getElementById('part-second').addEventListener('click', (e) => {
      clearHighlights();
      e.currentTarget.classList.add('active');
      document.getElementById('lesson-clock-second-hand').classList.add('hand-second-glow');
      playAudio('second_hand.mp3');
    });

  } else if (slide.hourSelector === 'full') {
    // Buttons for full hours 1 to 12
    let buttonsHtml = '<div class="presets-grid" style="margin-top:15px;">';
    for (let i = 1; i <= 12; i++) {
      buttonsHtml += `
        <button class="preset-btn" data-hour="${i}">
          الساعة ${hours_ar[i]}
          <span class="en">${i} o'clock</span>
        </button>
      `;
    }
    buttonsHtml += '</div>';
    extraControls.innerHTML = buttonsHtml;
    
    extraControls.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const h = parseInt(e.currentTarget.dataset.hour);
        updateClockHands('lesson-clock', h, 0);
        playAudio(`hour_${h}.mp3`);
        // Highlight active btn
        extraControls.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
      });
    });

  } else if (slide.hourSelector === 'half') {
    // Buttons for half hours 1 to 12
    let buttonsHtml = '<div class="presets-grid" style="margin-top:15px;">';
    for (let i = 1; i <= 12; i++) {
      buttonsHtml += `
        <button class="preset-btn" data-hour="${i}">
          ${hours_ar[i]} ونص
          <span class="en">Half past ${hours_en[i]}</span>
        </button>
      `;
    }
    buttonsHtml += '</div>';
    extraControls.innerHTML = buttonsHtml;

    extraControls.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const h = parseInt(e.currentTarget.dataset.hour);
        updateClockHands('lesson-clock', h, 30);
        playAudio(`half_${h}.mp3`);
        extraControls.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
      });
    });

  } else if (slide.quarterSelector) {
    // Buttons for quarters
    let buttonsHtml = `
      <div style="display:flex; flex-direction:column; gap:15px; margin-top:15px;">
        <h4 style="text-align:center; color:var(--text-dark); margin-bottom: -5px; font-weight:800;">والربع (15 دقيقة)</h4>
        <div class="presets-grid" id="quarters-past-grid">
    `;
    for (let i = 1; i <= 12; i++) {
      buttonsHtml += `
        <button class="preset-btn quarter-btn" data-hour="${i}" data-min="15" data-audio="q_past_${i}.mp3" style="background:#e0f2fe; border-color:var(--text-dark);">
          ${hours_ar[i]} وربع
          <span class="en">Quarter past ${hours_en[i]}</span>
        </button>
      `;
    }
    buttonsHtml += `
        </div>
        <h4 style="text-align:center; color:var(--text-dark); margin-top: 10px; margin-bottom: -5px; font-weight:800;">إلا ربع (45 دقيقة)</h4>
        <div class="presets-grid" id="quarters-to-grid">
    `;
    for (let i = 1; i <= 12; i++) {
      let realHourForTo = (i === 1) ? 12 : i - 1;
      buttonsHtml += `
        <button class="preset-btn quarter-btn" data-hour="${realHourForTo}" data-min="45" data-audio="q_to_${i}.mp3" style="background:#fef2f2; border-color:var(--text-dark);">
          ${hours_ar[i]} إلا ربع
          <span class="en">Quarter to ${hours_en[i]}</span>
        </button>
      `;
    }
    buttonsHtml += `
        </div>
        <p style="font-size:0.9rem; color:#64748b; text-align:center; margin-top:5px;">جرب تضغط عليهم لترى الفرق في حركة العقرب الطويل والقصير!</p>
      </div>
    `;
    
    extraControls.innerHTML = buttonsHtml;
    
    extraControls.querySelectorAll('.quarter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const h = parseInt(e.currentTarget.dataset.hour);
        const m = parseInt(e.currentTarget.dataset.min);
        const audio = e.currentTarget.dataset.audio;
        updateClockHands('lesson-clock', h, m);
        playAudio(audio);
        extraControls.querySelectorAll('.quarter-btn').forEach(b => b.style.borderColor = 'var(--text-dark)');
        e.currentTarget.style.borderColor = 'var(--primary)';
      });
    });

  } else if (slide.thirdSelector) {
    // Buttons for thirds
    let buttonsHtml = `
      <div style="display:flex; flex-direction:column; gap:15px; margin-top:15px;">
        <h4 style="text-align:center; color:var(--text-dark); margin-bottom: -5px; font-weight:800;">والثلث (20 دقيقة)</h4>
        <div class="presets-grid" id="thirds-past-grid">
    `;
    for (let i = 1; i <= 12; i++) {
      buttonsHtml += `
        <button class="preset-btn third-btn" data-hour="${i}" data-min="20" data-audio="t_past_${i}.mp3" style="background:#e0f2fe; border-color:var(--text-dark);">
          ${hours_ar[i]} والثلث
          <span class="en">Twenty past ${hours_en[i]}</span>
        </button>
      `;
    }
    buttonsHtml += `
        </div>
        <h4 style="text-align:center; color:var(--text-dark); margin-top: 10px; margin-bottom: -5px; font-weight:800;">إلا ثلث (40 دقيقة)</h4>
        <div class="presets-grid" id="thirds-to-grid">
    `;
    for (let i = 1; i <= 12; i++) {
      let realHourForTo = (i === 1) ? 12 : i - 1;
      buttonsHtml += `
        <button class="preset-btn third-btn" data-hour="${realHourForTo}" data-min="40" data-audio="t_to_${i}.mp3" style="background:#fef2f2; border-color:var(--text-dark);">
          ${hours_ar[i]} إلا ثلث
          <span class="en">Twenty to ${hours_en[i]}</span>
        </button>
      `;
    }
    buttonsHtml += `
        </div>
        <p style="font-size:0.9rem; color:#64748b; text-align:center; margin-top:5px;">جرب تضغط عليهم لترى الفرق في حركة العقرب الطويل والقصير!</p>
      </div>
    `;
    
    extraControls.innerHTML = buttonsHtml;
    
    extraControls.querySelectorAll('.third-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const h = parseInt(e.currentTarget.dataset.hour);
        const m = parseInt(e.currentTarget.dataset.min);
        const audio = e.currentTarget.dataset.audio;
        updateClockHands('lesson-clock', h, m);
        playAudio(audio);
        extraControls.querySelectorAll('.third-btn').forEach(b => b.style.borderColor = 'var(--text-dark)');
        e.currentTarget.style.borderColor = 'var(--primary)';
      });
    });
  }
}

function clearHighlights() {
  const extraControls = document.getElementById('lesson-extra-controls');
  extraControls.querySelectorAll('.highlight-btn').forEach(b => b.classList.remove('active'));
  const clockSvg = document.getElementById('lesson-clock');
  clockSvg.querySelectorAll('.clock-face-rim, .clock-face-inner').forEach(el => el.classList.remove('clock-face-glow'));
  clockSvg.querySelectorAll('.clock-number-label').forEach(el => el.classList.remove('number-glow'));
  document.getElementById('lesson-clock-hour-hand').classList.remove('hand-hour-glow');
  document.getElementById('lesson-clock-minute-hand').classList.remove('hand-minute-glow');
  document.getElementById('lesson-clock-second-hand').classList.remove('hand-second-glow');
}

// Nav actions
function nextSlide() {
  if (state.lessonSlide < slides.length - 1) {
    state.lessonSlide++;
    renderSlide();
  } else {
    // Go to playground
    showScreen('playground');
  }
}

function prevSlide() {
  if (state.lessonSlide > 0) {
    state.lessonSlide--;
    renderSlide();
  }
}

// Update SVG Clock Hands Rotation
function updateClockHands(clockId, hour, minute) {
  // Normalize hour for 12h format
  const h12 = hour % 12 || 12;
  
  // Minute hand angle: 6 degrees per minute
  const minuteAngle = minute * 6;
  // Hour hand angle: 30 degrees per hour + 0.5 degrees per minute (smooth drift)
  const hourAngle = (h12 * 30) + (minute * 0.5);

  const hourHand = document.getElementById(`${clockId}-hour-hand`);
  const minuteHand = document.getElementById(`${clockId}-minute-hand`);

  if (hourHand && minuteHand) {
    // Rotate hands about their center (200, 200)
    hourHand.setAttribute('transform', `rotate(${hourAngle} 200 200)`);
    minuteHand.setAttribute('transform', `rotate(${minuteAngle} 200 200)`);
  }
}

// Update digital display and description texts in Playground
function updatePlaygroundText() {
  const h = state.time.hour;
  const m = state.time.minute;

  // Format digital readout e.g. 02:30
  const padH = String(h).padStart(2, '0');
  const padM = String(m).padStart(2, '0');
  document.getElementById('playground-digital').textContent = `${padH}:${padM}`;

  let spokenAr = "";
  let spokenEn = "";
  let audioFile = "";

  if (m === 0) {
    spokenAr = `الساعة ${hours_ar[h]}`;
    spokenEn = `${hours_en[h]} o'clock`;
    audioFile = `hour_${h}.mp3`;
  } else if (m === 15) {
    spokenAr = `الساعة ${hours_ar[h]} وربع`;
    spokenEn = `Quarter past ${hours_en[h]}`;
    audioFile = `q_past_${h}.mp3`;
  } else if (m === 20) {
    spokenAr = `الساعة ${hours_ar[h]} والثلث`;
    spokenEn = `Twenty past ${hours_en[h]}`;
    audioFile = `t_past_${h}.mp3`;
  } else if (m === 30) {
    spokenAr = `الساعة ${hours_ar[h]} ونص`;
    spokenEn = `Half past ${hours_en[h]}`;
    audioFile = `half_${h}.mp3`;
  } else if (m === 40) {
    const nextH = h === 12 ? 1 : h + 1;
    spokenAr = `الساعة ${hours_ar[nextH]} إلا ثلث`;
    spokenEn = `Twenty to ${hours_en[nextH]}`;
    audioFile = `t_to_${nextH}.mp3`;
  } else if (m === 45) {
    const nextH = h === 12 ? 1 : h + 1;
    spokenAr = `الساعة ${hours_ar[nextH]} إلا ربع`;
    spokenEn = `Quarter to ${hours_en[nextH]}`;
    audioFile = `q_to_${nextH}.mp3`;
  }

  document.getElementById('playground-sp-ar').textContent = spokenAr;
  document.getElementById('playground-sp-en').textContent = spokenEn;
  
  // Save active audio filename to the speak button
  document.getElementById('playground-speak-btn').dataset.audio = audioFile;
}

// Drag & Drop Trigonometry Helpers for clock hands
function setupDraggableClock() {
  const clockSvg = document.getElementById('interactive-clock');
  const hourHandle = document.getElementById('playground-hour-grab');
  const minuteHandle = document.getElementById('playground-minute-grab');

  // Center of our SVG coordinates (viewBox is 0 0 400 400)
  let rect = null;

  function handleStart(handType, e) {
    state.isDragging = handType;
    rect = clockSvg.getBoundingClientRect();
    
    // Add visual class to hand
    document.getElementById(`playground-clock-${handType}-hand`).classList.add('dragging');
    e.preventDefault();
  }

  hourHandle.addEventListener('mousedown', (e) => handleStart('hour', e));
  hourHandle.addEventListener('touchstart', (e) => handleStart('hour', e), { passive: false });

  if (minuteHandle) {
    minuteHandle.addEventListener('mousedown', (e) => handleStart('minute', e));
    minuteHandle.addEventListener('touchstart', (e) => handleStart('minute', e), { passive: false });
  }

  window.addEventListener('mousemove', handleMove);
  window.addEventListener('touchmove', handleMove, { passive: false });

  window.addEventListener('mouseup', handleEnd);
  window.addEventListener('touchend', handleEnd);

  function handleMove(e) {
    if (!state.isDragging) return;

    // Get cursor position inside viewport
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      e.preventDefault(); // Stop page scrolling while dragging hands
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    // Calculate mouse position relative to SVG center
    const svgCenterX = rect.left + rect.width / 2;
    const svgCenterY = rect.top + rect.height / 2;
    
    const dx = clientX - svgCenterX;
    const dy = clientY - svgCenterY;

    // Calculate angle in degrees from top (12 o'clock = 0 deg)
    // Math.atan2 returns angle in radians from positive x-axis (right) going clockwise
    let angleRad = Math.atan2(dy, dx);
    let angleDeg = angleRad * (180 / Math.PI) + 90; // Rotate by 90 so 0 is UP
    if (angleDeg < 0) angleDeg += 360;

    if (state.isDragging === 'minute') {
      // Calculate minutes: 360 deg = 60 mins -> 6 deg = 1 min
      let rawMin = Math.round(angleDeg / 6) % 60;
      
      // Let's snap to closest quarter or half for educational purposes (0, 15, 30, 45)
      // Snapping thresholds:
      // 0: [53, 7]
      // 15: [8, 22]
      // 30: [23, 37]
      // 45: [38, 52]
      let snappedMin = 0;
      if (rawMin >= 8 && rawMin <= 17) snappedMin = 15;
      else if (rawMin >= 18 && rawMin <= 24) snappedMin = 20;
      else if (rawMin >= 25 && rawMin <= 34) snappedMin = 30;
      else if (rawMin >= 35 && rawMin <= 42) snappedMin = 40;
      else if (rawMin >= 43 && rawMin <= 52) snappedMin = 45;
      else snappedMin = 0;

      if (state.time.minute !== snappedMin) {
        state.time.minute = snappedMin;
        updateClockHands('playground-clock', state.time.hour, state.time.minute);
        updatePlaygroundText();
      }
    } else if (state.isDragging === 'hour') {
      // Calculate hour: 360 deg = 12 hours -> 30 deg = 1 hour
      // Adjust because hour hand also drifts with minutes: angleDeg = (h * 30) + (m * 0.5)
      // We can isolate the target hour:
      let rawHour = Math.round((angleDeg - state.time.minute * 0.5) / 30);
      if (rawHour <= 0) rawHour += 12;
      if (rawHour > 12) rawHour -= 12;

      if (state.time.hour !== rawHour) {
        state.time.hour = rawHour;
        updateClockHands('playground-clock', state.time.hour, state.time.minute);
        updatePlaygroundText();
      }
    }
  }

  function handleEnd() {
    if (!state.isDragging) return;
    
    // Remove dragging visual effect
    document.getElementById(`playground-clock-${state.isDragging}-hand`).classList.remove('dragging');
    state.isDragging = null;
    
    // Play the audio of the newly selected time to give immediate vocal reinforcement!
    const activeAudio = document.getElementById('playground-speak-btn').dataset.audio;
    if (activeAudio) {
      playAudio(activeAudio);
    }
  }
}

// Initial Setup
document.addEventListener('DOMContentLoaded', () => {
  // Screen events
  document.getElementById('start-btn').addEventListener('click', () => {
    showScreen('lesson');
    playAudio('welcome.mp3');
  });

  document.getElementById('tab-lesson').addEventListener('click', () => showScreen('lesson'));
  document.getElementById('tab-playground').addEventListener('click', () => showScreen('playground'));
  document.getElementById('home-btn').addEventListener('click', () => showScreen('start'));

  // Lesson Nav
  document.getElementById('prev-btn').addEventListener('click', prevSlide);
  document.getElementById('next-btn').addEventListener('click', nextSlide);

  // Lesson Main Sound Button
  document.getElementById('lesson-main-audio-btn').addEventListener('click', (e) => {
    const audio = e.currentTarget.dataset.audio;
    if (audio) playAudio(audio);
  });

  // Playground Audio Button
  document.getElementById('playground-speak-btn').addEventListener('click', (e) => {
    const audio = e.currentTarget.dataset.audio;
    if (audio) playAudio(audio);
  });

  // Setup draggable handlers on SVG clock
  setupDraggableClock();
  
  // Show Start Screen initially
  showScreen('start');
});

// Tick the second hands in real-time
setInterval(() => {
  const now = new Date();
  const seconds = now.getSeconds();
  const secondAngle = seconds * 6; // 6 degrees per second
  
  const lessonSec = document.getElementById('lesson-clock-second-hand');
  const playSec = document.getElementById('playground-clock-second-hand');
  
  if (lessonSec) {
    lessonSec.setAttribute('transform', `rotate(${secondAngle} 200 200)`);
  }
  if (playSec) {
    playSec.setAttribute('transform', `rotate(${secondAngle} 200 200)`);
  }
}, 1000);
