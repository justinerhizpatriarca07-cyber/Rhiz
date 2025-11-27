const enrollmentForm = document.getElementById("enrollment-form");
const previewButton = document.getElementById("preview-button");
const previewCard = document.getElementById("preview-card");
const timeline = document.getElementById("timeline");
const stepIndicator = document.getElementById("step-indicator");
const successOverlay = document.getElementById("success-overlay");
const closeSuccessButton = document.getElementById("close-success");
const contactForm = document.getElementById("contact-form");
const progressFill = document.getElementById("progress-fill");
const progressLabel = document.getElementById("progress-label");
const strandCards = document.querySelectorAll(".strand-card");
const programSelect = document.getElementById("program");
const requirementInputs = document.querySelectorAll(".requirement-input");
const adminList = document.getElementById("admin-list");
const adminEmpty = document.getElementById("admin-empty");

const CONTACT_EMAIL = "justinerhiz35@gmail.com";
const QUEUE_KEY = "sjnhsAdminQueue";
const steps = ["Profile", "Strand", "Goals"];
const requiredFieldSelectors = [
  "#fullName",
  "#email",
  "#phone",
  "#gradeLevel",
  "#program",
  "#experience",
  "#startDate",
  "#reportCard",
  "#birthCertificate",
  "#goal",
];

const updateStepIndicator = () => {
  const requiredCount = requiredFieldSelectors.length;
  const filled = requiredFieldSelectors.filter((selector) => {
    const field = document.querySelector(selector);
    return field && field.value.trim();
  }).length;
  const progressRatio = filled / requiredCount;
  const stepIndex = Math.min(steps.length, Math.max(1, Math.ceil(progressRatio * steps.length)));
  stepIndicator.textContent = `Step ${stepIndex} of ${steps.length}`;
  const percent = Math.round(progressRatio * 100);
  if (progressFill) progressFill.style.width = `${percent}%`;
  if (progressLabel) progressLabel.textContent = `${percent}% complete`;
};

const formatPreview = () => {
  const formData = new FormData(enrollmentForm);
  const data = {};
  formData.forEach((value, key) => {
    data[key] = value;
  });
  if (!data.fullName) {
    previewCard.classList.remove("ready");
    previewCard.innerHTML = "<p>Fill out the form to see your personalized summary.</p>";
    return;
  }

  const programCopy = {
    stem: "STEM (Science, Tech, Engineering, Math)",
    humss: "HUMSS (Humanities & Social Sciences)",
    abm: "ABM (Accountancy, Business & Management)",
    tvl: "TVL (Tech-Voc Livelihood)",
    arts: "Arts & Design",
  };

  setActiveStrand(data.program);

  const reportCardName = enrollmentForm.reportCard?.files?.[0]?.name || "Not uploaded";
  const birthCertName = enrollmentForm.birthCertificate?.files?.[0]?.name || "Not uploaded";

  previewCard.classList.add("ready");
  previewCard.innerHTML = `
    <h3>${data.fullName}</h3>
    <p>${data.email || ""}</p>
    <div class="preview-grid">
      <div>
        <p class="eyebrow">Grade level</p>
        <p>${data.gradeLevel || "—"}</p>
      </div>
      <div>
        <p class="eyebrow">Program</p>
        <p>${programCopy[data.program] || "TBD"}</p>
      </div>
      <div>
        <p class="eyebrow">Experience</p>
        <p>${data.experience || "—"} yrs</p>
      </div>
      <div>
        <p class="eyebrow">Start</p>
        <p>${data.startDate || "—"}</p>
      </div>
    </div>
    <div class="preview-grid attachments-grid">
      <div>
        <p class="eyebrow">Report card</p>
        <p>${reportCardName}</p>
      </div>
      <div>
        <p class="eyebrow">Birth certificate</p>
        <p>${birthCertName}</p>
      </div>
    </div>
    <p class="preview-goal">${data.goal || ""}</p>
  `;
};

const addTimelineEvent = (title, description) => {
  const item = document.createElement("div");
  item.className = "timeline__item";
  item.innerHTML = `
    <div class="timeline__icon">★</div>
    <div class="timeline__copy">
      <h4>${title}</h4>
      <p>${description}</p>
    </div>
  `;
  timeline.prepend(item);
};

const setActiveStrand = (strand) => {
  strandCards.forEach((card) => {
    card.classList.toggle("active", card.dataset.strand === strand);
  });
};

enrollmentForm.addEventListener("input", () => {
  updateStepIndicator();
  formatPreview();
});

previewButton.addEventListener("click", () => {
  formatPreview();
  addTimelineEvent(
    "Preview updated",
    "We refreshed your enrollment digest with the latest details."
  );
});

enrollmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formIsValid = enrollmentForm.reportValidity();
  if (!formIsValid) return;
  queueSubmission();
  successOverlay.hidden = false;
  addTimelineEvent(
    "Enrollment confirmed",
    "A confirmation email and next steps have been sent to your inbox."
  );
});

closeSuccessButton.addEventListener("click", () => {
  successOverlay.hidden = true;
});

if (programSelect) {
  programSelect.addEventListener("change", (event) => {
    setActiveStrand(event.target.value);
  });

  strandCards.forEach((card) => {
    card.addEventListener("click", () => {
      const strand = card.dataset.strand;
      if (!strand) return;
      programSelect.value = strand;
      programSelect.dispatchEvent(new Event("change"));
      addTimelineEvent(
        "Strand spotlight pinned",
        `${card.querySelector("h3").textContent} is now your active preference.`
      );
      formatPreview();
    });
  });
}

requirementInputs.forEach((input) => {
  input.addEventListener("change", () => {
    updateStepIndicator();
    formatPreview();
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formIsValid = contactForm.reportValidity();
  if (!formIsValid) return;
  const data = Object.fromEntries(new FormData(contactForm).entries());
  const subject = encodeURIComponent(`SHS Inquiry from ${data.contactName}`);
  const body = encodeURIComponent(
    `Hello Registrar,%0D%0A%0D%0AThis is ${data.contactName} from ${data.contactEmail}.%0D%0A%0D%0A${data.contactMessage}%0D%0A%0D%0AThank you!`
  );
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  addTimelineEvent(
    "Message composed",
    `We drafted your email to ${CONTACT_EMAIL}. Please check your mail app to send it.`
  );
  contactForm.reset();
});

// constellation background animation
const canvas = document.getElementById("constellation");
const ctx = canvas.getContext("2d");

const resizeCanvas = () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
};

const particles = Array.from({ length: 60 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  vx: (Math.random() - 0.5) * 0.6,
  vy: (Math.random() - 0.5) * 0.6,
}));

const draw = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255,255,255,0.8)";

  particles.forEach((p, idx) => {
    p.x += p.vx;
    p.y += p.vy;

    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    ctx.fill();

    for (let j = idx + 1; j < particles.length; j++) {
      const q = particles[j];
      const dist = Math.hypot(p.x - q.x, p.y - q.y);
      if (dist < 140) {
        ctx.strokeStyle = `rgba(124,91,255,${1 - dist / 140})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(draw);
};

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
draw();

const getQueue = () => {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
  } catch (error) {
    console.error(error);
    return [];
  }
};

const saveQueue = (queue) => {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
};

const queueSubmission = () => {
  const data = new FormData(enrollmentForm);
  const entry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    fullName: data.get("fullName"),
    email: data.get("email"),
    phone: data.get("phone"),
    gradeLevel: data.get("gradeLevel"),
    program: data.get("program"),
    startDate: data.get("startDate"),
    goal: data.get("goal"),
    reportCard: enrollmentForm.reportCard?.files?.[0]?.name || "Uploaded file",
    birthCertificate: enrollmentForm.birthCertificate?.files?.[0]?.name || "Uploaded file",
    status: "pending",
  };
  const queue = getQueue();
  queue.unshift(entry);
  saveQueue(queue);
  renderAdminQueue();
  addTimelineEvent(
    "Sent to registrar",
    "Your enrollment and documents are now waiting for admin review."
  );
};

const renderAdminQueue = () => {
  const queue = getQueue();
  if (!adminList || !adminEmpty) return;
  adminList.innerHTML = "";
  if (!queue.length) {
    adminEmpty.hidden = false;
    return;
  }
  adminEmpty.hidden = true;

  queue.forEach((entry) => {
    const card = document.createElement("article");
    card.className = `admin-card status-${entry.status}`;
    card.innerHTML = `
      <div class="admin-card__header">
        <div>
          <p class="eyebrow">${entry.gradeLevel} · ${entry.program?.toUpperCase() || "N/A"}</p>
          <h3>${entry.fullName}</h3>
        </div>
        <span class="status-chip status-${entry.status}">${entry.status}</span>
      </div>
      <div class="admin-card__meta">
        <span>Submitted: ${new Date(entry.timestamp).toLocaleString()}</span>
        <span>Start date: ${entry.startDate}</span>
        <span>Contact: ${entry.email} · ${entry.phone}</span>
      </div>
      <p class="text-muted">${entry.goal}</p>
      <div class="admin-card__files">
        <span>📄 ${entry.reportCard}</span>
        <span>📑 ${entry.birthCertificate}</span>
      </div>
      <div class="admin-actions" data-id="${entry.id}">
        <button class="admin-btn admin-btn--accept" data-action="approved">Accept</button>
        <button class="admin-btn admin-btn--decline" data-action="declined">Decline</button>
      </div>
    `;

    const actions = card.querySelector(".admin-actions");
    actions.addEventListener("click", (event) => {
      const action = event.target.dataset.action;
      if (!action) return;
      updateSubmissionStatus(entry.id, action);
    });

    adminList.appendChild(card);
  });
};

const updateSubmissionStatus = (id, status) => {
  const queue = getQueue();
  const entry = queue.find((item) => item.id === id);
  if (!entry) return;
  entry.status = status;
  saveQueue(queue);
  renderAdminQueue();
  addTimelineEvent(
    status === "approved" ? "Application approved" : "Application declined",
    `Registrar marked your submission as ${status}.`
  );
};

renderAdminQueue();

