(() => {
  const STORAGE_KEY = "mama_apology_state_v1";

  const DEFAULT_CONFIG = {
    momName: "مامي",
    senderName: "",
    gender: "son", // "son" | "daughter" | "neutral"
    heroSubtitle:
      "عملتلك الصفحة دي مخصوص عشان أقولك إن زعلك غالي أوي عليا، وإن الدنيا كلها متسواش لحظة ضيق في عيونك.",
    letterParagraphs: [
      "أنا آسف جداً على أي حاجة ضايقتك أو زعلتك مني، حتى لو مكنش قصدي.",
      "إنتي أكتر إنسانة بتتعب عشاني وبتشيل همي في كل وقت، وأقل حقك عليا إني أفرحك وأطيب خاطرك دايماً مش أزعلك.",
      "ضحكتك هي بركة البيت وراحة قلبي، ومن غير رضاكي مفيش أي حاجة ليها طعم. حقك عليا يا ست الكل."
    ]
  };

  const APPRECIATION_CARDS = [
    {
      icon: "🤲",
      title: "دعواتك ليا",
      back: "كل خطوة حلوة في حياتي وراها دعوة صادقة من قلبك في وقت محدش شايفك فيه."
    },
    {
      icon: "☀️",
      title: "ضحكتك الحلوة",
      back: "لما بتضحكي البيت كله بينور وبتتشال من على قلبي هموم الدنيا كلها."
    },
    {
      icon: "🍲",
      title: "حنيتك وتعبك",
      back: "في كل تفصيلة بتعمليها عشان نبقى مرتاحين، حتى لما بتكوني تعبانة ومبتقوليش."
    },
    {
      icon: "🫂",
      title: "حضنك وأمانك",
      back: "مهما كبرت، مفيش مكان في الدنيا بيطمني ويريحني زي قعدتي جنبك."
    }
  ];

  const PROMISES = [
    "أسمع كلامك باهتمام وهدوء ومن غير أي عصبية",
    "لو غلطت أعتذر فوراً ومكابرش أبداً",
    "أخصصلك وقت نقعد فيه مع بعض نحكي ونضحك",
    "أجيبلك الحاجة الحلوة اللي بتحبيها من غير مناسبة",
    "أخلي بالي من كلامي وتصرفاتي عشان مزعلكيش تاني"
  ];

  const COUPONS = [
    {
      id: "tea",
      emoji: "☕",
      title: "كوبون كوباية على مزاجك",
      desc: "شاي، قهوة، أو عصير فريش يتعملك مخصوص لحد عندك."
    },
    {
      id: "rest",
      emoji: "🛋️",
      title: "كوبون يوم راحة ملكي",
      desc: "يوم كامل من غير أي شغل بيت.. أنا هتكفل بكل حاجة."
    },
    {
      id: "treat",
      emoji: "🍰",
      title: "كوبون خروجة أو أكلة حلوة",
      desc: "تختاري المكان أو الأكلة اللي نفسك فيها وعليا أنا."
    },
    {
      id: "hug",
      emoji: "💋",
      title: "كوبون بوسة على راسك",
      desc: "وحضن كبير متاح في أي لحظة ومن غير تاريخ انتهاء!"
    }
  ];

  const PLEAD_STEPS = [
    {
      avatar: "🥹",
      title: "طب عشان خاطري يا {mom}؟",
      message: "قلبك أطيب من إنك تفضلي زعلانة مني.. ده أنا مليش غيرك!",
      noText: "برضه لسه زعلانة 😤",
      yesText: "خلاص سامحتك ❤️"
    },
    {
      avatar: "💐",
      title: "طب ولو جبتلك ورد وشوكولاتة؟",
      message: "وكوباية القهوة أو الشاي اللي بتحبيها بإيدي حالاً!",
      noText: "فكر شوية كمان 🤔",
      yesText: "ماشي سامحتك ❤️"
    },
    {
      avatar: "🙏",
      title: "بوسة على راسك يا ست الكل",
      message: "مش همشي من هنا غير لما أشوف ابتسامتك الحلوة ترجع تاني 🤍",
      noText: "صعبان عليا شوية 😅",
      yesText: "أيوة كده سامحتك ❤️"
    }
  ];

  // State
  let config = { ...DEFAULT_CONFIG };
  let checkedPromises = [];
  let redeemedCoupons = [];
  let forgiven = false;
  let pleadCount = 0;

  // Helpers for UTF-8 safe base64 share links
  function encodeShareData(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeShareData(str) {
    try {
      let padded = str.replace(/-/g, "+").replace(/_/g, "/");
      while (padded.length % 4) padded += "=";
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return null;
    }
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.config) config = { ...DEFAULT_CONFIG, ...parsed.config };
        if (Array.isArray(parsed.checkedPromises)) checkedPromises = parsed.checkedPromises;
        if (Array.isArray(parsed.redeemedCoupons)) redeemedCoupons = parsed.redeemedCoupons;
        if (typeof parsed.forgiven === "boolean") forgiven = parsed.forgiven;
      }
    } catch {
      // Ignore storage errors under strict file:// policies
    }

    if (window.location.hash.startsWith("#data=")) {
      const shared = decodeShareData(window.location.hash.slice(6));
      if (shared && typeof shared === "object") {
        config = { ...DEFAULT_CONFIG, ...shared };
      }
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ config, checkedPromises, redeemedCoupons, forgiven })
      );
    } catch {
      // Ignore storage errors
    }
  }

  function getSignatureLine() {
    const name = config.senderName.trim();
    if (config.gender === "daughter") {
      return name ? `بنتك ${name} اللي عمرها ما يهون عليها زعلك` : "بنتك اللي عمرها ما يهون عليها زعلك";
    }
    if (config.gender === "neutral") {
      return name ? `${name} — بحبك يا أغلى الناس` : "اللي عمره ما يهون عليه زعلك";
    }
    return name ? `ابنك ${name} اللي عمره ما يهون عليه زعلك` : "ابنك اللي عمره ما يهون عليه زعلك";
  }

  function adaptGenderText(text) {
    if (config.gender !== "daughter") return text;
    return text
      .replace("أنا آسف جداً", "أنا آسفة جداً")
      .replace("ومليش غيرك", "ومليش غيرك")
      .replace("اللي عمره", "اللي عمرها");
  }

  // Gentle Web Audio Music Box
  const music = (() => {
    let ctx = null;
    let timer = null;
    let playing = false;
    let step = 0;
    // Soft warm pentatonic melody (Hz)
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392.0];

    function playNote(freq) {
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 1.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    }

    function start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume();
      if (playing) return;
      playing = true;
      playNote(notes[step % notes.length]);
      step += 1;
      timer = setInterval(() => {
        playNote(notes[step % notes.length]);
        step += 1;
      }, 720);
      updateButton();
    }

    function stop() {
      playing = false;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      updateButton();
    }

    function toggle() {
      if (playing) stop();
      else start();
    }

    function updateButton() {
      const btn = document.getElementById("musicToggle");
      const label = document.getElementById("musicLabel");
      if (!btn || !label) return;
      btn.setAttribute("aria-pressed", String(playing));
      label.textContent = playing ? "شغّال 🎶" : "لحن هادئ";
    }

    return { start, toggle, isPlaying: () => playing };
  })();

  // Confetti / Rose Petals Canvas
  function launchCelebration() {
    const canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#d45b6a", "#f29ca6", "#c99245", "#5c7d63", "#ffe0b5", "#e8687a"];
    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.5 - 20,
      w: 8 + Math.random() * 8,
      h: 6 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 3.2,
      vy: 2.2 + Math.random() * 3.4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame += 1;
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (frame > 130) p.alpha = Math.max(0, p.alpha - 0.015);
        if (p.y < canvas.height + 30 && p.alpha > 0.02) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      if (alive) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  // Rendering functions
  function renderBindings() {
    document.title = `إلى أغلى إنسانة.. ${config.momName} ❤️`;
    document.querySelectorAll('[data-bind="momName"]').forEach((el) => {
      el.textContent = config.momName;
    });
    const heroSub = document.querySelector('[data-bind="heroSubtitle"]');
    if (heroSub) heroSub.textContent = config.heroSubtitle;

    const sig = document.querySelector('[data-bind="signatureLine"]');
    if (sig) sig.textContent = getSignatureLine();

    const letterBody = document.getElementById("letterBody");
    if (letterBody) {
      letterBody.innerHTML = "";
      config.letterParagraphs.forEach((para) => {
        const p = document.createElement("p");
        p.textContent = adaptGenderText(para);
        letterBody.appendChild(p);
      });
    }
  }

  function renderReasons() {
    const grid = document.getElementById("reasonsGrid");
    if (!grid) return;
    grid.innerHTML = "";
    APPRECIATION_CARDS.forEach((card) => {
      const el = document.createElement("div");
      el.className = "flip-card";
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-pressed", "false");
      el.innerHTML = `
        <div class="flip-card-inner">
          <div class="flip-face flip-front">
            <div class="flip-icon" aria-hidden="true">${card.icon}</div>
            <h3>${card.title}</h3>
            <span class="flip-tap">اضغطي هنا 👆</span>
          </div>
          <div class="flip-face flip-back">
            <p>${card.back}</p>
          </div>
        </div>
      `;
      const toggle = () => {
        const flipped = el.classList.toggle("is-flipped");
        el.setAttribute("aria-pressed", String(flipped));
      };
      el.addEventListener("click", toggle);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
      grid.appendChild(el);
    });
  }

  function renderPromises() {
    const list = document.getElementById("promisesList");
    const status = document.getElementById("promisesStatus");
    if (!list || !status) return;
    list.innerHTML = "";

    PROMISES.forEach((text, idx) => {
      const checked = checkedPromises.includes(idx);
      const li = document.createElement("li");
      li.className = `promise-item${checked ? " is-checked" : ""}`;
      li.setAttribute("role", "checkbox");
      li.setAttribute("aria-checked", String(checked));
      li.setAttribute("tabindex", "0");
      li.innerHTML = `
        <span class="promise-check" aria-hidden="true">✓</span>
        <span class="promise-text">${text}</span>
      `;
      const toggle = () => {
        if (checkedPromises.includes(idx)) {
          checkedPromises = checkedPromises.filter((i) => i !== idx);
        } else {
          checkedPromises.push(idx);
        }
        saveState();
        renderPromises();
      };
      li.addEventListener("click", toggle);
      li.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
      list.appendChild(li);
    });

    if (checkedPromises.length === 0) {
      status.textContent = "اختاري اللي يطمن قلبك 🤍";
    } else if (checkedPromises.length === PROMISES.length) {
      status.textContent = "كل الوعود اتثبتت وهتشوفيها فعل مش كلام 🌟";
    } else {
      status.textContent = `تم اختيار ${checkedPromises.length} من ${PROMISES.length} وعود ✨`;
    }
  }

  function renderCoupons() {
    const grid = document.getElementById("couponsGrid");
    if (!grid) return;
    grid.innerHTML = "";

    COUPONS.forEach((c) => {
      const used = redeemedCoupons.includes(c.id);
      const card = document.createElement("div");
      card.className = `coupon-card${used ? " is-redeemed" : ""}`;
      card.innerHTML = `
        <div class="coupon-top">
          <div class="coupon-emoji" aria-hidden="true">${c.emoji}</div>
          <div>
            <h3>${c.title}</h3>
            <p>${c.desc}</p>
          </div>
        </div>
        <button type="button" class="coupon-btn">
          ${used ? "تم طلب الكوبون ✓ جاري التنفيذ فوراً!" : "استخدمي الكوبون ✨"}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        if (redeemedCoupons.includes(c.id)) {
          redeemedCoupons = redeemedCoupons.filter((id) => id !== c.id);
        } else {
          redeemedCoupons.push(c.id);
        }
        saveState();
        renderCoupons();
      });
      grid.appendChild(card);
    });
  }

  function showForgivenState(animate = false) {
    const forgiveCard = document.getElementById("forgiveCard");
    const celebrationPanel = document.getElementById("celebrationPanel");
    if (forgiveCard) forgiveCard.classList.add("hidden");
    if (celebrationPanel) celebrationPanel.classList.remove("hidden");
    renderCoupons();
    if (animate) {
      launchCelebration();
      if (!music.isPlaying()) music.start();
    }
  }

  function setupInteractions() {
    // Hero CTA
    document.getElementById("startJourneyBtn")?.addEventListener("click", () => {
      document.getElementById("letterSection")?.scrollIntoView({ behavior: "smooth" });
      if (!music.isPlaying()) music.start();
    });

    // Music toggle
    document.getElementById("musicToggle")?.addEventListener("click", () => {
      music.toggle();
    });

    // Envelope interactions
    const envelope = document.getElementById("envelope");
    const envelopeWrapper = document.getElementById("envelopeWrapper");
    const letterPaper = document.getElementById("letterPaper");
    const closeLetterBtn = document.getElementById("closeLetterBtn");

    function openEnvelope() {
      if (!envelope || !envelopeWrapper || !letterPaper) return;
      envelope.classList.add("is-open");
      envelope.setAttribute("aria-expanded", "true");
      setTimeout(() => {
        envelopeWrapper.classList.add("hidden");
        letterPaper.classList.remove("hidden");
      }, 480);
    }

    function closeEnvelope() {
      if (!envelope || !envelopeWrapper || !letterPaper) return;
      letterPaper.classList.add("hidden");
      envelopeWrapper.classList.remove("hidden");
      envelope.classList.remove("is-open");
      envelope.setAttribute("aria-expanded", "false");
    }

    envelope?.addEventListener("click", openEnvelope);
    envelope?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });
    closeLetterBtn?.addEventListener("click", closeEnvelope);

    // Forgiveness buttons
    const yesBtn = document.getElementById("yesBtn");
    const noBtn = document.getElementById("noBtn");
    const moodAvatar = document.getElementById("moodAvatar");
    const forgiveTitle = document.getElementById("forgiveTitle");
    const forgiveMessage = document.getElementById("forgiveMessage");
    const pleadCounter = document.getElementById("pleadCounter");

    yesBtn?.addEventListener("click", () => {
      forgiven = true;
      saveState();
      showForgivenState(true);
    });

    noBtn?.addEventListener("click", () => {
      const step = PLEAD_STEPS[pleadCount % PLEAD_STEPS.length];
      pleadCount += 1;

      if (moodAvatar) {
        moodAvatar.textContent = step.avatar;
        moodAvatar.style.transform = "scale(1.16)";
        setTimeout(() => {
          moodAvatar.style.transform = "scale(1)";
        }, 220);
      }
      if (forgiveTitle) {
        forgiveTitle.textContent = step.title.replace("{mom}", config.momName);
      }
      if (forgiveMessage) forgiveMessage.textContent = step.message;
      if (noBtn) noBtn.textContent = step.noText;
      if (yesBtn) {
        yesBtn.textContent = step.yesText;
        const scale = Math.min(1 + pleadCount * 0.08, 1.32);
        yesBtn.style.transform = `scale(${scale})`;
      }
      if (pleadCounter) {
        pleadCounter.classList.remove("hidden");
        pleadCounter.textContent = `محاولة مصالحة رقم ${pleadCount} — مش هستسلم غير لما تبتسمي 🌹`;
      }
    });

    document.getElementById("replayCelebrationBtn")?.addEventListener("click", () => {
      launchCelebration();
    });

    // Customization modal
    const modal = document.getElementById("customizeModal");
    const openCustomizeBtn = document.getElementById("openCustomizeBtn");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const form = document.getElementById("customizeForm");
    const copyShareBtn = document.getElementById("copyShareBtn");
    const resetDefaultBtn = document.getElementById("resetDefaultBtn");
    const shareFeedback = document.getElementById("shareFeedback");

    const inputMomName = document.getElementById("inputMomName");
    const inputSenderName = document.getElementById("inputSenderName");
    const inputGender = document.getElementById("inputGender");
    const inputHeroSubtitle = document.getElementById("inputHeroSubtitle");
    const inputLetterText = document.getElementById("inputLetterText");

    function populateForm() {
      inputMomName.value = config.momName;
      inputSenderName.value = config.senderName;
      inputGender.value = config.gender;
      inputHeroSubtitle.value = config.heroSubtitle;
      inputLetterText.value = config.letterParagraphs.join("\n");
      shareFeedback.classList.add("hidden");
    }

    function openModal() {
      populateForm();
      modal?.classList.remove("hidden");
    }

    function closeModal() {
      modal?.classList.add("hidden");
    }

    function readFormIntoConfig() {
      const mom = inputMomName.value.trim() || DEFAULT_CONFIG.momName;
      const lines = inputLetterText.value
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      config = {
        momName: mom,
        senderName: inputSenderName.value.trim(),
        gender: inputGender.value,
        heroSubtitle: inputHeroSubtitle.value.trim() || DEFAULT_CONFIG.heroSubtitle,
        letterParagraphs: lines.length ? lines : DEFAULT_CONFIG.letterParagraphs
      };
    }

    openCustomizeBtn?.addEventListener("click", openModal);
    closeModalBtn?.addEventListener("click", closeModal);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      readFormIntoConfig();
      saveState();
      renderBindings();
      closeModal();
    });

    copyShareBtn?.addEventListener("click", async () => {
      readFormIntoConfig();
      saveState();
      renderBindings();
      const encoded = encodeShareData(config);
      const baseUrl = window.location.href.split("#")[0];
      const url = `${baseUrl}#data=${encoded}`;
      try {
        await navigator.clipboard.writeText(url);
        shareFeedback.textContent = "تم نسخ الرابط المخصص! ابعته لمامي دلوقتي 💌";
      } catch {
        window.location.hash = `data=${encoded}`;
        shareFeedback.textContent = "تم تحديث رابط الصفحة في شريط العنوان — تقدر تنسخه من فوق 🔗";
      }
      shareFeedback.classList.remove("hidden");
    });

    resetDefaultBtn?.addEventListener("click", () => {
      config = { ...DEFAULT_CONFIG };
      forgiven = false;
      checkedPromises = [];
      redeemedCoupons = [];
      pleadCount = 0;
      if (window.location.hash) {
        history.replaceState(null, "", window.location.href.split("#")[0]);
      }
      saveState();
      renderBindings();
      renderPromises();
      const forgiveCard = document.getElementById("forgiveCard");
      const celebrationPanel = document.getElementById("celebrationPanel");
      if (forgiveCard) forgiveCard.classList.remove("hidden");
      if (celebrationPanel) celebrationPanel.classList.add("hidden");
      if (moodAvatar) moodAvatar.textContent = "🥺";
      if (forgiveTitle) {
        forgiveTitle.innerHTML = 'ها يا <span data-bind="momName"></span>.. قلبك الأبيض سامحني؟';
        renderBindings();
      }
      if (forgiveMessage) {
        forgiveMessage.textContent = "مستني ضحكتك الحلوة ترجع تنور البيت من تاني..";
      }
      if (noBtn) noBtn.textContent = "لسه زعلانة شوية 🥺";
      if (pleadCounter) {
        pleadCounter.textContent = "";
        pleadCounter.classList.add("hidden");
      }
      if (yesBtn) {
        yesBtn.style.transform = "scale(1)";
        yesBtn.textContent = "أيوة سامحتك يا قلبي ❤️";
      }
      populateForm();
      shareFeedback.textContent = "تم استرجاع الإعدادات الافتراضية ✨";
      shareFeedback.classList.remove("hidden");
    });
  }

  // Initialize
  loadState();
  renderBindings();
  renderReasons();
  renderPromises();
  setupInteractions();
  if (forgiven) {
    showForgivenState(false);
  }
})();
