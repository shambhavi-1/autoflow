const sliderMessages = [
  "Describe the workflow in one sentence and AutoFlow maps it to a tested template.",
  "Upload CSV data or connect Google Sheets so the workflow can evaluate real business records.",
  "Sandbox validation and proof panels make every recurring run safe to trust.",
];

const workCards = [
  {
    label: "Layer 01",
    title: "Interface is in the air",
    body: "The visible outer shell is the user-facing tool where teams describe automations in plain English.",
  },
  {
    label: "Layer 02",
    title: "Language is in the air",
    body: "Inside the structure, natural language is translated into structured intent the system can safely understand.",
  },
  {
    label: "Layer 03",
    title: "Sandbox is in the air",
    body: "The interior chamber is our isolated environment where workflows are tested, corrected, and verified before release.",
  },
  {
    label: "Layer 04",
    title: "Reliability is in the air",
    body: "Every automation is executed by proven templates so the building stands on predictable logic, not generated code.",
  },
  {
    label: "Layer 05",
    title: "Data is in the air",
    body: "CSV files, Sheets, and encrypted credentials flow through the structure like service systems feeding each run.",
  },
  {
    label: "Layer 06",
    title: "Scheduling is in the air",
    body: "Recurring jobs move through the framework on a stable rhythm, turning one request into repeatable operations.",
  },
  {
    label: "Layer 07",
    title: "Proof is in the air",
    body: "Logs, summaries, and result panels reveal what happened inside after every execution cycle.",
  },
  {
    label: "Layer 08",
    title: "Control is in the air",
    body: "Operators can pause, modify, relaunch, and inspect workflows without rebuilding the full structure.",
  },
];

const workLifecycle = [
  {
    title: "Intent",
    body: "We begin with a business request and define the exact operational outcome the workflow should deliver.",
  },
  {
    title: "Structure",
    body: "We shape the workflow architecture around the user's plain-English instruction and available business data.",
  },
  {
    title: "Template engine",
    body: "Instead of generating raw code, AutoFlow maps each request to a tested execution template.",
  },
  {
    title: "Sandbox transfer",
    body: "The request moves into an isolated validation space where parameters are checked before anything live happens.",
  },
  {
    title: "Trial run",
    body: "We execute the flow in a safe inner environment, inspect failures, and confirm that behavior matches the request.",
  },
  {
    title: "Persistence",
    body: "Schedules, credentials, and execution history are stored so the system keeps its memory across future runs.",
  },
  {
    title: "Support",
    body: "Once active, users can rerun, pause, modify, and audit the automation from the same controlled surface.",
  },
];

const workSystems = [
  {
    title: "Outer Shell",
    teaser: "The exterior layer where users describe workflows and see what the system is building.",
    paragraphs: [
      "The outer shell of AutoFlow is the part people touch first. It is the visible layer where a small business owner writes a request, uploads a file, and understands what the platform is about to do.",
      "Like architecture, this layer has to feel clear before anything deeper becomes trustworthy. It frames the workflow, sets expectations, and turns a vague business task into something the system can shape.",
      "This shell is not the engine itself. It is the approachable envelope that lets non-technical users step into the platform without needing to understand the machinery hidden behind it."
    ],
  },
  {
    title: "Sandbox Interior",
    teaser: "An isolated inner chamber where we try, inspect, and validate the automation before it reaches the real world.",
    paragraphs: [
      "The inside of the structure represents the sandbox: an isolated environment where AutoFlow can test a workflow safely before it touches live business data or external channels.",
      "This is where we try new things, check ourselves, and confirm that the system behaves the way the user intended. If something fails, the correction happens here, not in production.",
      "The sandbox is the most important interior room in the building metaphor. It protects users from unsafe execution while giving the platform space to validate every run."
    ],
  },
  {
    title: "Execution Spine",
    teaser: "The internal framework that carries templates, schedules, and automation logic through the whole building.",
    paragraphs: [
      "Behind the shell and inside the sandbox sits the execution spine: the template engine, scheduler, and delivery logic that make the workflow real.",
      "This is the structural frame that keeps AutoFlow reliable. Instead of improvising new code every time, the system routes each approved request through stable components designed for recurring use.",
      "The result is a building that can carry repeated operations without losing balance: reminders, alerts, and reports all move through the same dependable core."
    ],
  },
  {
    title: "Operator Surface",
    teaser: "The final layer where users inspect proof, control runs, and understand what the tool has built for them.",
    paragraphs: [
      "The operator surface is how the built tool reveals itself after execution. It shows the user what happened, what was sent, what failed, and what can be adjusted next.",
      "This layer matters because trust is not created only by building the automation. It is created by showing proof, exposing logs, and giving the team control over the next step.",
      "In the building metaphor, this is the surface where the structure becomes legible. Users do not just receive automation; they can inspect and steer it."
    ],
  },
];

const cardContent = [
  {
    eyebrow: "Template 01",
    title: "Overdue payment reminders",
    body: "Send WhatsApp reminders to customers overdue by more than 7 days every Monday or on any recurring schedule.",
  },
  {
    eyebrow: "Template 02",
    title: "Low stock alerts",
    body: "Monitor inventory sheets and email the team whenever quantity drops below a safe threshold.",
  },
  {
    eyebrow: "Template 03",
    title: "Weekly PDF reports",
    body: "Generate and deliver recurring Friday sales summaries for owners and operations managers.",
  },
];

const stackCards = [
  { title: "Plain English", subtitle: "One sentence starts the workflow" },
  { title: "CSV or Sheets", subtitle: "Bring the business data you already use" },
  { title: "Sandbox first", subtitle: "Validated before a live schedule is created" },
  { title: "Proof panel", subtitle: "SSE logs and summaries for every run" },
  { title: "Secure by default", subtitle: "JWT auth and encrypted credentials" },
];

const productSliderMessages = [
  "A user describes a reminder, alert, or report in plain English.",
  "AutoFlow extracts template parameters and validates them in a 10-second sandbox before anything goes live.",
  "APScheduler persists the approved job and the proof panel records what happened on every run.",
];

const productUseCases = [
  {
    label: "WhatsApp workflow",
    title: "Overdue reminders",
    body: "Recurring reminder jobs scan customer records, detect overdue balances, and send messages automatically.",
  },
  {
    label: "Inventory workflow",
    title: "Low stock alerts",
    body: "Threshold checks monitor inventory sheets and email the team before stockouts become operational problems.",
  },
  {
    label: "Reporting workflow",
    title: "Weekly PDF reports",
    body: "Sales files are transformed into scheduled summaries that reach owners and managers every Friday.",
  },
];

const productFeatureList = [
  {
    label: "Intent extraction",
    value: "LLM turns one sentence into validated JSON parameters",
  },
  {
    label: "Execution model",
    value: "Tested Python templates instead of AI-written code",
  },
  {
    label: "Validation layer",
    value: "10-second isolated sandbox before deployment",
  },
  {
    label: "Scheduler",
    value: "Persistent APScheduler jobs stored in SQLite",
  },
  {
    label: "Data sources",
    value: "CSV uploads and Google Sheets URLs",
  },
  {
    label: "Proof and control",
    value: "Dashboard status, manual runs, and execution summaries",
  },
];

const productExploreCards = [
  {
    label: "Get started",
    title: "Sign in and create your first automation",
    body: "Open the product flow where users add a sentence, upload data, and activate a schedule.",
    href: "/login",
  },
  {
    label: "Architecture page",
    title: "How the sandbox protects every run",
    body: "Explore the structural metaphor behind validation, templates, and operator control.",
    href: "/work",
  },
];

const infoHeroWords = [
  "Intent",
  "Templates",
  "Sandbox",
  "Schedules",
  "Proof",
  "Control",
  "Security",
  "CSV",
  "Sheets",
  "WhatsApp",
  "Reports",
  "Email",
  "Audit",
  "Access",
  "Reliability",
  "SMBs",
  "Clarity",
];

const infoSystemCards = [
  {
    eyebrow: "Language layer",
    title: "Intent extraction",
    body: "An LLM reads the user's sentence and converts it into validated JSON parameters for the right workflow template.",
  },
  {
    eyebrow: "Execution layer",
    title: "Template and sandbox validation",
    body: "Pre-built Python templates run against mock data in an isolated sandbox before a live recurring job is ever created.",
  },
];

const infoWorkflowCards = [
  {
    title: "Overdue payment reminders",
    body: "Upload a customer CSV, detect overdue balances, and send WhatsApp reminders on a weekly schedule.",
    href: "/login",
  },
  {
    title: "Low stock alerts",
    body: "Monitor inventory rows from CSV or Google Sheets and alert the team when quantities fall below a threshold.",
    href: "/login",
  },
  {
    title: "Weekly PDF reports",
    body: "Turn sales records into Friday summary reports for owners and operations managers.",
    href: "/login",
  },
];

const infoSignalCards = [
  {
    title: "Register and sign in",
    body: "Create an account, receive a protected session, and open the automation creator.",
    href: "/register",
    cta: "Open auth",
    image: "https://espaciolanube.com/uploads/NubeVIIIGiraCopaAmricaSanMiguel2024AlbertoMonteagudoBarcelona21.jpg.webp",
    alt: "AutoFlow registration overview",
  },
  {
    title: "Describe the task",
    body: "Users type one sentence such as a reminder, alert, or report request in plain English.",
    href: "/login",
    cta: "Open creator",
    image: "https://espaciolanube.com/uploads/68ba9e452e314_Cloud903MiguelngelMaurecopia.jpg.webp",
    alt: "AutoFlow task description flow",
  },
  {
    title: "Connect the data",
    body: "AutoFlow accepts CSV uploads or Google Sheets URLs for customer, inventory, and sales records.",
    href: "/login",
    cta: "See creator",
    image: "https://espaciolanube.com/uploads/NUBE_02_9.jpg.webp",
    alt: "AutoFlow data connection view",
  },
  {
    title: "Add credentials",
    body: "Twilio SID, tokens, and recipient email settings are encrypted before the automation is stored.",
    href: "/login",
    cta: "See settings",
    image: "https://espaciolanube.com/uploads/NUBE_04_8.jpg",
    alt: "AutoFlow credentials and secrets setup",
  },
  {
    title: "Run the sandbox",
    body: "Every workflow is checked in a 10-second isolated validation step before it reaches the scheduler.",
    href: "/work",
    cta: "See architecture",
    image: "https://espaciolanube.com/uploads/68556444763f4_NUBE_08_2.jpg.webp",
    alt: "AutoFlow sandbox validation stage",
  },
  {
    title: "Manage from dashboard",
    body: "Users can pause, resume, rerun, and inspect automation status from the dashboard surface.",
    href: "/login",
    cta: "Open dashboard",
    image: "https://espaciolanube.com/uploads/team1.jpg",
    alt: "AutoFlow dashboard management",
  },
  {
    title: "Inspect proof",
    body: "Live SSE logs and run summaries show what happened after each scheduled or manual execution.",
    href: "/login",
    cta: "Open proof",
    image: "https://espaciolanube.com/uploads/team.jpg",
    alt: "AutoFlow proof and execution history",
  },
];

function setText(root, selector, value) {
  const node = root.querySelector(selector);
  if (node && node.textContent !== value) node.textContent = value;
}

function setHtml(root, selector, value) {
  const node = root.querySelector(selector);
  if (node && node.innerHTML !== value) node.innerHTML = value;
}

function setAttr(root, selector, attr, value) {
  const node = root.querySelector(selector);
  if (node && node.getAttribute(attr) !== value) node.setAttribute(attr, value);
}

function clearIntroOverlays() {
  const waiter = document.querySelector(".waiter");
  if (waiter) waiter.remove();

  const loader = document.querySelector(".ldr");
  if (loader) loader.remove();

  document.documentElement.style.backgroundColor = "#f2f2f0";
  document.body.style.backgroundColor = "#f2f2f0";
}

function setNodeText(node, value) {
  if (node && node.textContent !== value) node.textContent = value;
}

function normalizeWorkAssetUrl(source) {
  if (!source) return source;
  try {
    const url = new URL(source, window.location.origin);
    if (url.pathname.startsWith("/uploads/")) {
      return url.pathname;
    }
    return source;
  } catch {
    return source;
  }
}

function enhanceWorkMedia(main) {
  main.querySelectorAll("img[data-src], img[data-lazy], img[src], video[data-src], video[data-lazy], video[src]").forEach((node) => {
    const candidate = node.getAttribute("src") || node.getAttribute("data-src") || node.getAttribute("data-lazy");
    const normalized = normalizeWorkAssetUrl(candidate);
    if (normalized && node.getAttribute("src") !== normalized) {
      node.setAttribute("src", normalized);
    }

    if (node.tagName === "VIDEO") {
      node.setAttribute("muted", "");
      node.setAttribute("autoplay", "");
      node.setAttribute("loop", "");
      node.setAttribute("playsinline", "");
      node.muted = true;
      node.autoplay = true;
      node.loop = true;
      node.playsInline = true;
      node.preload = "auto";
      node.classList.add("L");
      node.play().catch(() => {
        const holder = node.closest(".el_im");
        if (holder) holder.dataset.autoflowVideoFallback = "true";
      });
    } else {
      node.classList.add("L");
    }
  });
}

function setupWorkBrowse(main) {
  const browse = main.querySelector(".work_intro .browse");
  const button = main.querySelector(".work_intro .browseDesp");
  const cards = Array.from(main.querySelectorAll(".work_intro .browse_hold .Acard"));
  if (!browse || !button || cards.length === 0) return;
  if (browse.dataset.autoflowBrowseReady === "true") return;

  browse.dataset.autoflowBrowseReady = "true";

  const applyBrowseState = (expanded) => {
    browse.classList.toggle("A", expanded);
    cards.forEach((card, index) => {
      card.classList.toggle("hide", !expanded && index >= 4);
    });
  };

  applyBrowseState(false);

  button.addEventListener("click", (event) => {
    event.preventDefault();
    const expanded = !browse.classList.contains("A");
    applyBrowseState(expanded);
  });
}

function setupWorkSlider(main) {
  const slider = main.querySelector(".work_slider");
  if (!slider || slider.dataset.autoflowSliderReady === "true") return;

  const slides = Array.from(slider.querySelectorAll(".slider_h .el"));
  const dots = Array.from(slider.querySelectorAll(".slider_pag_op"));
  const prev = slider.querySelector(".slider_pag_prev.TL");
  const next = slider.querySelector(".slider_pag_prev.TR");
  if (slides.length === 0) return;

  slider.dataset.autoflowSliderReady = "true";

  const activateSlide = (index) => {
    const nextIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("A", slideIndex === nextIndex);
    });
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("A", dotIndex === nextIndex);
    });

    const activeVideo = slides[nextIndex].querySelector("video");
    if (activeVideo) activeVideo.play().catch(() => {});
    slider.dataset.autoflowSlideIndex = String(nextIndex);
  };

  const getIndex = () => Number(slider.dataset.autoflowSlideIndex || "0");
  const initialIndex = slides.findIndex((slide) => slide.classList.contains("A"));
  activateSlide(initialIndex >= 0 ? initialIndex : 0);

  dots.forEach((dot, index) => {
    dot.addEventListener("click", (event) => {
      event.preventDefault();
      activateSlide(index);
    });
  });

  prev?.addEventListener("click", (event) => {
    event.preventDefault();
    activateSlide(getIndex() - 1);
  });

  next?.addEventListener("click", (event) => {
    event.preventDefault();
    activateSlide(getIndex() + 1);
  });

  if (slider.__autoflowInterval) {
    window.clearInterval(slider.__autoflowInterval);
  }

  slider.__autoflowInterval = window.setInterval(() => {
    activateSlide(getIndex() + 1);
  }, 4200);
}

function setupInfoHeroMotion(main) {
  const section = main.querySelector(".about_intro");
  const holder = main.querySelector(".about_intro .l_h");
  const words = Array.from(holder?.querySelectorAll(".h1") ?? []);
  if (!section || !holder || words.length === 0) return;
  if (holder.dataset.autoflowHeroReady === "true") return;

  holder.dataset.autoflowHeroReady = "true";
  holder.style.willChange = "transform";
  holder.style.transform = "translateY(0px)";
  holder.style.transition = "transform 0.58s cubic-bezier(.55,0,.1,1)";

  let scrollCarry = 0;
  let lastScrollY = window.scrollY;
  let animating = false;

  const stepHeight = () => {
    const firstWord = holder.querySelector(".h1");
    return Math.max(firstWord?.getBoundingClientRect().height || 0, 28);
  };

  const sectionIsActive = () => {
    const rect = section.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.2;
  };

  const finishShift = (direction) => {
    if (direction > 0) {
      const first = holder.querySelector(".h1");
      if (first) holder.appendChild(first);
    } else {
      const last = holder.querySelector(".h1:last-child");
      if (last) holder.insertBefore(last, holder.firstChild);
    }

    holder.style.transition = "none";
    holder.style.transform = "translateY(0px)";

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        holder.style.transition = "transform 0.58s cubic-bezier(.55,0,.1,1)";
        animating = false;
      });
    });
  };

  const shiftWords = (direction) => {
    if (animating) return;
    animating = true;

    const distance = stepHeight();
    holder.style.transform = `translateY(${direction > 0 ? -distance : distance}px)`;

    window.setTimeout(() => finishShift(direction), 620);
  };

  const onScroll = () => {
    const currentScrollY = window.scrollY;
    const delta = currentScrollY - lastScrollY;
    lastScrollY = currentScrollY;

    if (!sectionIsActive() || delta === 0) return;

    scrollCarry += delta;
    const threshold = stepHeight() * 0.85;

    if (scrollCarry >= threshold) {
      scrollCarry = 0;
      shiftWords(1);
    } else if (scrollCarry <= -threshold) {
      scrollCarry = 0;
      shiftWords(-1);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    holder.style.transform = "translateY(0px)";
    scrollCarry = 0;
  }, { passive: true });
}

function setupInfoSlider(main) {
  const slider = main.querySelector(".home_slider");
  if (!slider || slider.dataset.autoflowInfoSliderReady === "true") return;

  slider.dataset.autoflowInfoSliderReady = "true";
  slider.style.setProperty("--blur", "0px");
  slider.style.setProperty("--scale", "1");
  slider.style.setProperty("--br", "0rem");

  const slide = slider.querySelector(".home_slider_w .el");
  if (slide) {
    slide.classList.add("A");
    slide.style.transform = "translate(0vw)";
    const image = slide.querySelector("img");
    if (image) {
      const source = normalizeWorkAssetUrl(
        image.getAttribute("src") || image.getAttribute("data-src") || image.getAttribute("data-lazy")
      );
      if (source) image.setAttribute("src", source);
      image.classList.add("L");
    }
  }

  slider.querySelector(".home_slider_pag button")?.classList.add("A");
}

function setupHomeSlider(main) {
  const slider = main.querySelector(".home_slider");
  if (!slider || slider.dataset.autoflowHomeSliderReady === "true") return;

  const slides = Array.from(slider.querySelectorAll(".home_slider_w .el"));
  const dots = Array.from(slider.querySelectorAll(".home_slider_pag button"));
  if (slides.length === 0) return;

  slider.dataset.autoflowHomeSliderReady = "true";

  // Ensure default styles are enabled so slides can transition properly
  slider.style.setProperty("--blur", "0px");
  slider.style.setProperty("--scale", "1");
  slider.style.setProperty("--br", "0rem");

  const activateSlide = (index) => {
    const nextIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("A", slideIndex === nextIndex);
      // Move slides horizontally based on active index
      slide.style.transform = `translate(${(slideIndex - nextIndex) * 100}vw)`;
    });
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("A", dotIndex === nextIndex);
    });
    slider.dataset.autoflowSlideIndex = String(nextIndex);
  };

  const getIndex = () => Number(slider.dataset.autoflowSlideIndex || "0");
  
  // Set initial state
  activateSlide(0);

  // Add click events to pagination dots
  dots.forEach((dot, index) => {
    dot.addEventListener("click", (event) => {
      event.preventDefault();
      activateSlide(index);
    });
  });

  // Start automatic slide interval
  if (slider.__autoflowInterval) {
    window.clearInterval(slider.__autoflowInterval);
  }

  slider.__autoflowInterval = window.setInterval(() => {
    activateSlide(getIndex() + 1);
  }, 4200);
}

function setupInfoWorkflowCards(main) {
  const slider = main.querySelector(".about_cards_sld");
  if (!slider || slider.dataset.autoflowInfoCardsReady === "true") return;

  const cards = Array.from(slider.querySelectorAll(".sld_el")).slice(0, 3);
  if (cards.length === 0) return;

  slider.dataset.autoflowInfoCardsReady = "true";
  slider.classList.add("SV");

  Array.from(slider.querySelectorAll(".sld_el"))
    .slice(cards.length)
    .forEach((card) => {
      card.style.display = "none";
    });

  const render = (activeIndex) => {
    cards.forEach((card, index) => {
      const offset = (index - activeIndex + cards.length) % cards.length;
      card.classList.toggle("A", offset === 0);
      card.style.zIndex = String(cards.length - offset);
      card.style.opacity = "1";

      if (offset === 0) {
        card.style.transform = "translateY(0%) scale(1)";
      } else if (offset === 1) {
        card.style.transform = "translateY(-14%) scale(0.85)";
      } else {
        card.style.transform = "translateY(-35%) scale(0.68)";
      }
    });

    slider.dataset.autoflowInfoCardIndex = String(activeIndex);
  };

  const getIndex = () => Number(slider.dataset.autoflowInfoCardIndex || "0");

  slider.querySelector(".sld_pag .TL")?.addEventListener("click", (event) => {
    event.preventDefault();
    render((getIndex() - 1 + cards.length) % cards.length);
  });

  slider.querySelector(".sld_pag .TR")?.addEventListener("click", (event) => {
    event.preventDefault();
    render((getIndex() + 1) % cards.length);
  });

  render(0);

  if (slider.__autoflowInfoCardsInterval) {
    window.clearInterval(slider.__autoflowInfoCardsInterval);
  }

  slider.__autoflowInfoCardsInterval = window.setInterval(() => {
    render((getIndex() + 1) % cards.length);
  }, 4200);
}

function setupInfoBrowse(main) {
  const browse = main.querySelector(".about_team-news .browse");
  const cards = Array.from(main.querySelectorAll(".about_team-news .browse_hold .Acard"));
  const button = main.querySelector(".about_team-news .browseDesp");
  if (!browse || !button || cards.length === 0) return;
  if (browse.dataset.autoflowInfoBrowseReady === "true") return;

  browse.dataset.autoflowInfoBrowseReady = "true";

  const filterButton = main.querySelector(".about_team-news .Abtn-filters");
  const categoryButtons = Array.from(main.querySelectorAll(".about_team-news .browse_cats_op"));
  const categoryRail = main.querySelector(".about_team-news .browse_cats_h");
  const categoryPrev = main.querySelector(".about_team-news .browse_cats_prev.TL");
  const categoryNext = main.querySelector(".about_team-news .browse_cats_prev.TR");

  let expanded = false;
  let filtersOpen = false;
  let activeCategory = null;

  const getVisibleCards = () => cards.filter((card) => !activeCategory || card.dataset.cat === activeCategory);

  const applyState = () => {
    const visibleCards = getVisibleCards();

    browse.classList.toggle("A", expanded);
    browse.classList.toggle("Afilts", filtersOpen);

    cards.forEach((card) => {
      const visibleIndex = visibleCards.indexOf(card);
      const matchesCategory = visibleIndex >= 0;
      const shouldHide = !matchesCategory || (!expanded && visibleIndex >= 4);
      card.classList.toggle("hide", shouldHide);
    });

    categoryButtons.forEach((categoryButton) => {
      categoryButton.classList.toggle("A", categoryButton.dataset.cat === activeCategory);
    });

    const hasOverflow = visibleCards.length > 4;
    button.classList.toggle("dis", !hasOverflow);
    if (!hasOverflow) {
      browse.classList.remove("A");
    }
  };

  button.addEventListener("click", (event) => {
    event.preventDefault();
    if (button.classList.contains("dis")) return;
    expanded = !expanded;
    applyState();
  });

  filterButton?.addEventListener("click", (event) => {
    event.preventDefault();
    filtersOpen = !filtersOpen;
    applyState();
  });

  categoryButtons.forEach((categoryButton) => {
    categoryButton.addEventListener("click", (event) => {
      event.preventDefault();
      activeCategory = activeCategory === categoryButton.dataset.cat ? null : categoryButton.dataset.cat;
      expanded = false;
      filtersOpen = false;
      applyState();
    });
  });

  categoryPrev?.addEventListener("click", (event) => {
    event.preventDefault();
    categoryRail?.scrollBy({ left: -180, behavior: "smooth" });
  });

  categoryNext?.addEventListener("click", (event) => {
    event.preventDefault();
    categoryRail?.scrollBy({ left: 180, behavior: "smooth" });
  });

  applyState();
}

function applyWorkFallbackStyles() {
  if (document.getElementById("autoflow-work-fallback-style")) return;

  const style = document.createElement("style");
  style.id = "autoflow-work-fallback-style";
  style.textContent = `
    .work_slider .slider_h .el .el_im[data-autoflow-video-fallback="true"] {
      background:
        radial-gradient(circle at 50% 18%, rgba(255,255,255,0.88), rgba(235,232,228,0.72) 38%, rgba(186,181,176,0.9) 74%, rgba(138,133,128,0.96) 100%);
    }
    .work_slider .slider_h .el .el_im[data-autoflow-video-fallback="true"] video {
      opacity: 0 !important;
    }
    .work_slider .slider_pag_op.A {
      opacity: 0.65;
    }
  `;
  document.head.appendChild(style);
}

async function ensureWorkSkinMounted() {
  if (!window.location.pathname.startsWith("/work")) return;
  if (document.querySelector("main.work")) return;
  if (window.__autoflowWorkMountPending) return;

  const app = document.querySelector("#app");
  if (!app) return;

  window.__autoflowWorkMountPending = true;

  try {
    const body = new URLSearchParams({
      functionToCall: "getSkin",
      views: JSON.stringify("/work"),
      ops: JSON.stringify({ base: window.location.origin })
    });

    const response = await fetch("/main", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
      },
      body: body.toString()
    });

    if (!response.ok) return;

    const payload = await response.json();
    if (!payload?.skin) return;

    app.innerHTML = payload.skin;
    clearIntroOverlays();
    applyWorkOverrides();
  } catch (error) {
    console.warn("AutoFlow work fallback mount failed.", error);
  } finally {
    window.__autoflowWorkMountPending = false;
  }
}

function applyWorkOverrides() {
  document.title = "AutoFlow | Spatial Metaphor for Workflow Architecture";
  applyWorkFallbackStyles();

  const description = document.querySelector('meta[name="description"]');
  if (description) {
    description.setAttribute(
      "content",
      "AutoFlow explained through the architecture metaphor of outer shells, sandbox interiors, execution frames, and operator-facing control surfaces."
    );
  }

  setText(document, "nav .nav_logo svg title", "AutoFlow | Spatial Metaphor for Workflow Architecture");
  setText(document, ".nav_menu a[href='/work']", "Architecture");
  setText(document, ".nav_menu a[href='/info']", "Systems");
  setText(document, ".nav button", "Project");
  setHtml(document, ".nav_contact_h p:nth-of-type(1)", 'Email <a href="mailto:hello@autoflow.app">hello@autoflow.app</a>');
  setHtml(document, ".nav_contact_h p:nth-of-type(2)", 'Focus <a href="/work">Sandbox-first workflow design</a>');

  const main = document.querySelector("main");
  if (!main) return false;
  enhanceWorkMedia(main);
  setupWorkBrowse(main);
  setupWorkSlider(main);

  const h1 = main.querySelector("h1");
  setNodeText(h1, "A building metaphor for how AutoFlow creates, tests, and reveals reliable automation");

  const h2s = main.querySelectorAll("h2");
  setNodeText(h2s[0], "Explore the AutoFlow structure");
  setNodeText(h2s[1], "How we build AutoFlow");
  setNodeText(h2s[2], "The building systems");

  const introParagraphs = main.querySelectorAll("h2 + p");
  setNodeText(
    introParagraphs[0],
    "We use the original architecture as inspiration: the outer structure represents the user-facing tool, the inside rooms represent the sandbox, and each layer explains how AutoFlow is safely built."
  );
  setNodeText(
    introParagraphs[1],
    "A seven-step build process that turns a plain-English request into a tested, isolated, and operator-visible workflow."
  );
  setNodeText(
    introParagraphs[2],
    "Each structural system represents one part of AutoFlow's architecture."
  );

  const cardLabels = main.querySelectorAll("h4");
  const cardTitles = main.querySelectorAll("h4 + h3");
  const cardBodies = main.querySelectorAll("h4 + h3 + p");
  workCards.forEach((card, index) => {
    setNodeText(cardLabels[index], card.label);
    setNodeText(cardTitles[index], card.title);
    setNodeText(cardBodies[index], card.body);
  });
  const workCardLinks = [
    "/login",
    "/product/nube02",
    "/product/nube02",
    "/product/nube02",
    "/login",
    "/dashboard",
    "/dashboard",
    "/dashboard",
  ];
  main.querySelectorAll(".work_intro .Acard .Abtn").forEach((link, index) => {
    const href = workCardLinks[index] || "/work";
    link.setAttribute("href", href);
    link.setAttribute("aria-label", `${workCards[index]?.title || "AutoFlow layer"} details`);
  });

  const lifecycleTitles = Array.from(main.querySelectorAll("h3")).filter((node) =>
    ["Concept", "Design", "Production", "Transport", "Setup & Removal", "Storage", "Support"].includes(node.textContent.trim())
  );
  lifecycleTitles.forEach((node, index) => {
    const content = workLifecycle[index];
    if (!content) return;
    setNodeText(node, content.title);
    const body = node.nextElementSibling;
    setNodeText(body, content.body);
  });

  const systemTitles = Array.from(main.querySelectorAll("h3")).filter((node) =>
    ["Orbital System", "Ozone System", "Cyclon System", "Optimal Operation System (O2)"].includes(node.textContent.trim())
  );
  systemTitles.forEach((node, index) => {
    const content = workSystems[index];
    if (!content) return;
    setNodeText(node, content.title);
    const teaser = node.nextElementSibling;
    setNodeText(teaser, content.teaser);
  });

  const allParagraphs = Array.from(main.querySelectorAll("p"));
  const modalStarts = [
    "At Espacio La Nube, the Orbital System",
    "The Ozone System is our comprehensive safety and durability protocol",
    "Agility, lightness, and control define the Cyclon System",
    "Each Nube is born from a conscious vision of the environment."
  ];
  modalStarts.forEach((startsWithText, index) => {
    const firstParaIndex = allParagraphs.findIndex((node) => node.textContent.trim().startsWith(startsWithText));
    if (firstParaIndex === -1) return;
    const replacement = workSystems[index].paragraphs;
    replacement.forEach((text, offset) => {
      setNodeText(allParagraphs[firstParaIndex + offset], text);
    });
  });

  const endTagline = Array.from(main.querySelectorAll("p")).find((node) => node.textContent.trim() === "Discover what is in the air");
  setNodeText(endTagline, "Discover how the structure thinks");

  const downloadLink = Array.from(main.querySelectorAll("a")).find((node) => node.textContent.trim() === "Download full portoflio");
  if (downloadLink) {
    downloadLink.textContent = "Read the AutoFlow architecture story";
    downloadLink.setAttribute("href", "#");
  }

  main.dataset.autoflowWorkApplied = "true";

  return true;
}

function applyProductNube02Overrides() {
  document.title = "AutoFlow | Product Architecture Overview";

  const description = document.querySelector('meta[name="description"]');
  if (description) {
    description.setAttribute(
      "content",
      "A product view of AutoFlow showing how plain-English input becomes structured intent, sandbox-tested execution, and persistent scheduled workflows."
    );
  }

  setText(document, "nav .nav_logo svg title", "AutoFlow | Product Architecture Overview");
  setText(document, ".nav_menu a[href='/work']", "Architecture");
  setText(document, ".nav_menu a[href='/info']", "Systems");
  setText(document, ".nav button", "Project");
  setHtml(document, ".nav_contact_h p:nth-of-type(1)", 'Email <a href="mailto:hello@autoflow.app">hello@autoflow.app</a>');
  setHtml(document, ".nav_contact_h p:nth-of-type(2)", 'Focus <a href="/work">Sandbox-first workflow design</a>');

  const app = document.querySelector("#app");
  const main = app?.querySelector("main.product");
  if (!main) return false;

  enhanceWorkMedia(main);
  main.dataset.autoflowProductApplied = "true";

  setText(main, ".sr-only", "AutoFlow product architecture showing how user intent, sandbox validation, and scheduled execution fit together.");
  setText(main, ".product_intro_info .p1", "AutoFlow Core");
  setText(main, ".product_intro_info .h1", "From one sentence to a recurring workflow");
  setText(main, ".product_intro_info .Abtn_t", "See architecture");
  setAttr(main, ".product_intro_info .Abtn", "href", "/work");
  setAttr(main, ".product_intro_info .Abtn", "aria-label", "See AutoFlow architecture");

  setText(
    main,
    ".home_txt .txrev",
    "The product flow is straightforward: write the task in plain English, upload a CSV or Sheets source, add delivery credentials, pass the sandbox test, and let AutoFlow keep the schedule running."
  );

  main.querySelectorAll(".home_slider .el_info .h1").forEach((node, index) => {
    node.textContent = productSliderMessages[index] ?? productSliderMessages[productSliderMessages.length - 1];
  });

  setText(main, ".product_features .top .h1", "Inspect the platform details");
  setText(main, ".product_features .top .p1", "Understand the layers that make AutoFlow reliable.");
  setText(main, ".product_features .MDLbtn .Abtn_t", "Platform features");
  setText(main, ".product_features a[target='_blank'] .Abtn_t", "See architecture page");
  setAttr(main, ".product_features a[target='_blank']", "href", "/work");
  main.querySelector(".product_features a[target='_blank']")?.removeAttribute("target");

  setText(main, ".MDL .h2", "Platform features");
  main.querySelectorAll(".MDL .info .info_el").forEach((item, index) => {
    const content = productFeatureList[index];
    if (!content) return;
    setText(item, ".t", content.label);
    setText(item, ".s", content.value);
  });

  setText(main, ".home_cards .top .h1", "Validated workflows");
  setText(
    main,
    ".home_cards .top .p1",
    "Three production-focused templates for the recurring business tasks AutoFlow solves first."
  );

  main.querySelectorAll(".home_cards_sld .sld_el").forEach((card, index) => {
    const content = productUseCases[index % productUseCases.length];
    setText(card, ".info h4", content.label);
    setText(card, ".info h3", content.title);
    setText(card, ".info p", content.body);
  });

  setText(main, ".Ccta .h1", "Create your own workflow");
  setText(main, ".Ccta .Abtn_t", "Open creator");
  setAttr(main, ".Ccta .Abtn", "href", "/login");
  setAttr(main, ".Ccta .Abtn", "aria-label", "Open the AutoFlow creator");

  setText(main, ".about_team-news .top .h1", "Explore more of AutoFlow");
  main.querySelectorAll(".about_team-news .Acard").forEach((card, index) => {
    const content = productExploreCards[index];
    if (!content) return;
    setText(card, ".info h4", content.label);
    setText(card, ".info h3", content.title);
    setText(card, ".info p", content.body);
    setText(card, ".info .Abtn_t", "Open page");
    setAttr(card, ".info .Abtn", "href", content.href);
    setAttr(card, ".info .Abtn", "aria-label", content.title);
  });

  setText(main, ".Cnewsltr_l h3", "Get AutoFlow project updates");
  setAttr(main, ".Cnewsltr .Afield_npt", "placeholder", "Enter your email");
  setText(main, ".Cnewsltr_scc p", "Thanks for following AutoFlow");

  const infoLinks = main.querySelectorAll(".foot_bp_col-info a");
  if (infoLinks[0]) {
    infoLinks[0].textContent = "hello@autoflow.app";
    infoLinks[0].setAttribute("href", "mailto:hello@autoflow.app");
  }
  if (infoLinks[1]) {
    infoLinks[1].textContent = "Natural language workflows";
    infoLinks[1].setAttribute("href", "/");
  }
  if (infoLinks[2]) {
    infoLinks[2].textContent = "Sandbox architecture";
    infoLinks[2].setAttribute("href", "/work");
  }

  const langLinks = main.querySelectorAll(".langs .LNG");
  if (langLinks[0]) {
    langLinks[0].textContent = "v1";
    langLinks[0].setAttribute("href", "/");
  }
  if (langLinks[1]) {
    langLinks[1].textContent = "prd";
    langLinks[1].setAttribute("href", "/work");
  }

  const footerLinks = main.querySelectorAll(".foot_bp_col-links a");
  const footerLinkContent = [
    { text: "Home", href: "/" },
    { text: "Work", href: "/work" },
    { text: "This page", href: "/product/nube02" },
  ];
  footerLinks.forEach((link, index) => {
    const content = footerLinkContent[index];
    if (!content) return;
    link.textContent = content.text;
    link.setAttribute("href", content.href);
  });

  const socialLinks = main.querySelectorAll(".foot_bp_col-social a");
  const socialContent = [
    { text: "WhatsApp", href: "/" },
    { text: "Email", href: "/work" },
    { text: "Google Sheets", href: "/product/nube02" },
  ];
  socialLinks.forEach((link, index) => {
    const content = socialContent[index];
    if (!content) return;
    link.textContent = content.text;
    link.setAttribute("href", content.href);
  });

  setText(main, ".foot_bp_col-copy span", "Final Year Engineering Project | 2025-2026");

  const txLink = main.querySelector(".foot_bp_col-tx a");
  if (txLink) {
    txLink.textContent = "Template-based automation for recurring small-business operations";
    txLink.setAttribute("href", "/");
  }

  const legalLink = main.querySelector(".foot_bp_col-legal a");
  if (legalLink) {
    legalLink.textContent = "Architecture overview";
    legalLink.setAttribute("href", "/work");
  }

  return true;
}

function applyInfoOverrides() {
  document.title = "AutoFlow | About and System Overview";

  const description = document.querySelector('meta[name="description"]');
  if (description) {
    description.setAttribute(
      "content",
      "A system overview of AutoFlow covering natural-language input, validated templates, sandbox testing, scheduler control, and proof panels."
    );
  }

  setText(document, "nav .nav_logo svg title", "AutoFlow | About and System Overview");
  setText(document, ".nav_menu a[href='/work']", "Architecture");
  setText(document, ".nav_menu a[href='/info']", "Overview");
  setText(document, ".nav button", "Project");
  setHtml(document, ".nav_contact_h p:nth-of-type(1)", 'Email <a href="mailto:hello@autoflow.app">hello@autoflow.app</a>');
  setHtml(document, ".nav_contact_h p:nth-of-type(2)", 'Focus <a href="/login">Recurring automation for small business teams</a>');

  const app = document.querySelector("#app");
  // Support both .about (expected) and .home (fallback) main sections for the info page.
  const main = app?.querySelector("main.about, main.home");
  if (!main) return false;
  // Ensure the main element has the expected .about class for consistency.
  if (!main.classList.contains("about")) {
    main.classList.add("about");
  }

  enhanceWorkMedia(main);
  setupInfoHeroMotion(main);
  setupInfoSlider(main);
  setupInfoWorkflowCards(main);
  setupInfoBrowse(main);
  main.dataset.autoflowInfoApplied = "true";

  main.querySelectorAll(".about_intro .l_h .h1").forEach((node, index) => {
    setNodeText(node, infoHeroWords[index] ?? infoHeroWords[infoHeroWords.length - 1]);
  });
  setText(main, ".about_intro .r .h1", "in the workflow");

  setText(
    main,
    ".home_txt .txrev",
    "AutoFlow is a natural language automation platform for small businesses in India and emerging markets. It turns one plain-English request into a validated recurring workflow for reminders, alerts, and reports."
  );

  setText(
    main,
    ".home_slider .el_info .h1",
    "The system is built around a simple promise: describe the task, connect the data, validate the logic, and keep the schedule running with proof."
  );

  setText(main, ".about_team .top .h1", "How the system works");
  setText(
    main,
    ".about_team .top .p1",
    "AutoFlow combines language understanding, tested templates, sandbox validation, and scheduler control so non-technical teams can automate recurring operations safely."
  );

  main.querySelectorAll(".about_team .team_grid .Acard").forEach((card, index) => {
    const content = infoSystemCards[index % infoSystemCards.length];
    setText(card, ".info h4", content.eyebrow);
    setText(card, ".info h3", content.title);
    setText(card, ".info p", content.body);
  });

  setText(main, ".about_cards .top .h1", "Validated workflows");
  setText(
    main,
    ".about_cards .top .p1",
    "AutoFlow v1 focuses on three recurring operations that small businesses run every week."
  );

  main.querySelectorAll(".about_cards_sld .sld_el").forEach((card, index) => {
    const content = infoWorkflowCards[index % infoWorkflowCards.length];
    setText(card, ".info h3", content.title);
    setText(card, ".info p", content.body);
    setText(card, ".info .Abtn_t", "Start template");
    setAttr(card, ".info .Abtn", "href", content.href);
    setAttr(card, ".info .Abtn", "aria-label", content.title);
  });

  setText(main, ".about_team-news .top .h1", "System overview");
  main.querySelectorAll(".about_team-news .browse_hold .Acard").forEach((card, index) => {
    const content = infoSignalCards[index % infoSignalCards.length];
    setText(card, ".info h3", content.title);
    setText(card, ".info p", content.body);
    setText(card, ".info .Abtn_t", content.cta);
    setAttr(card, ".info .Abtn", "href", content.href);
    setAttr(card, ".info .Abtn", "aria-label", content.title);
    const image = card.querySelector(".im img");
    const source = normalizeWorkAssetUrl(content.image);
    if (image && source) {
      image.setAttribute("src", source);
      image.setAttribute("data-lazy", source);
      image.setAttribute("alt", content.alt || content.title);
      image.classList.add("L");
    }
  });

  setText(main, ".Cnewsltr_l h3", "Get AutoFlow project updates");
  setAttr(main, ".Cnewsltr .Afield_npt", "placeholder", "Enter your email");
  setText(main, ".Cnewsltr_scc p", "Thanks for following AutoFlow");

  const infoLinks = main.querySelectorAll(".foot_bp_col-info a");
  if (infoLinks[0]) {
    infoLinks[0].textContent = "hello@autoflow.app";
    infoLinks[0].setAttribute("href", "mailto:hello@autoflow.app");
  }
  if (infoLinks[1]) {
    infoLinks[1].textContent = "Small businesses in India";
    infoLinks[1].setAttribute("href", "/");
  }
  if (infoLinks[2]) {
    infoLinks[2].textContent = "System overview";
    infoLinks[2].setAttribute("href", "/info");
  }

  const langLinks = main.querySelectorAll(".langs .LNG");
  if (langLinks[0]) {
    langLinks[0].textContent = "about";
    langLinks[0].setAttribute("href", "/info");
  }
  if (langLinks[1]) {
    langLinks[1].textContent = "arch";
    langLinks[1].setAttribute("href", "/work");
  }

  const footerLinks = main.querySelectorAll(".foot_bp_col-links a");
  const footerLinkContent = [
    { text: "Home", href: "/" },
    { text: "Architecture", href: "/work" },
    { text: "Product", href: "/product/nube02" },
  ];
  footerLinks.forEach((link, index) => {
    const content = footerLinkContent[index];
    if (!content) return;
    link.textContent = content.text;
    link.setAttribute("href", content.href);
  });

  const socialLinks = main.querySelectorAll(".foot_bp_col-social a");
  const socialContent = [
    { text: "Login", href: "/login" },
    { text: "WhatsApp", href: "/product/nube02" },
    { text: "Google Sheets", href: "/work" },
  ];
  socialLinks.forEach((link, index) => {
    const content = socialContent[index];
    if (!content) return;
    link.textContent = content.text;
    link.setAttribute("href", content.href);
  });

  setText(main, ".foot_bp_col-copy span", "Final Year Engineering Project | 2025-2026");

  const txLink = main.querySelector(".foot_bp_col-tx a");
  if (txLink) {
    txLink.textContent = "Natural language automation for recurring business tasks";
    txLink.setAttribute("href", "/");
  }

  const legalLink = main.querySelector(".foot_bp_col-legal a");
  if (legalLink) {
    legalLink.textContent = "Architecture overview";
    legalLink.setAttribute("href", "/work");
  }

  return true;
}

function applyOverrides() {
  if (window.location.pathname.startsWith("/info")) {
    return applyInfoOverrides();
  }

  if (window.location.pathname.startsWith("/work")) {
    return applyWorkOverrides();
  }

  if (window.location.pathname.startsWith("/product/nube02")) {
    return applyProductNube02Overrides();
  }

  const app = document.querySelector("#app");
  const main = app?.querySelector("main.home");
  if (!main) return false;

  main.dataset.autoflowContentApplied = "true";
  document.title = "AutoFlow | Natural Language Automation Platform";

  setText(document, "nav .nav_logo svg title", "AutoFlow | Natural Language Automation Platform");
  setText(document, "main.home > .sr-only", "AutoFlow helps small businesses create reliable scheduled automations from plain English.");

  const navMenu = document.querySelector(".nav_menu_h");
  const navButton = navMenu?.querySelector("button");

  if (navButton) {
    navButton.textContent = "Login";
    navButton.setAttribute("aria-label", "Open the login page");
    navButton.onclick = (event) => {
      event.preventDefault();
      window.location.href = "/login";
    };
  }

  setHtml(document, ".nav_contact_h p:nth-of-type(1)", 'Access <a href="/login">Login</a> | <a href="/register">Register</a>');
  setHtml(document, ".nav_contact_h p:nth-of-type(2)", 'AutoFlow — Natural language workflow automation');

  const intro = main.querySelector(".home_intro");
  if (intro) intro.id = "autoflow-home";
  setHtml(main, ".home_intro_info .h1", "Natural Language<br>Automation Platform");
  setText(main, ".home_intro_info .Abtn_t", "Start building");
  setAttr(main, ".home_intro_info .Abtn", "href", "/login");

  const homeText = main.querySelector(".home_txt");
  if (homeText) homeText.id = "autoflow-platform";
  setText(
    main,
    ".home_txt .txrev",
    "AutoFlow turns one plain-English instruction into a tested, scheduled workflow for WhatsApp reminders, stock alerts, and weekly reports without asking small business teams to write code."
  );

  const slider = main.querySelector(".home_slider");
  if (slider) {
    slider.id = "autoflow-architecture";
    main.querySelectorAll(".home_slider .el_info .h1").forEach((node, index) => {
      node.textContent = sliderMessages[index] ?? sliderMessages[sliderMessages.length - 1];
    });
    setupHomeSlider(main);
  }

  const cards = main.querySelector(".home_cards");
  if (cards) cards.id = "autoflow-use-cases";
  setText(main, ".home_cards_tt .h1", "Three validated workflows for AutoFlow v1");

  main.querySelectorAll(".home_cards_sld .sld_el").forEach((card, index) => {
    const content = cardContent[index % cardContent.length];
    setText(card, ".info .p2", content.eyebrow);
    setText(card, ".info .h2", content.title);
    const paragraphs = card.querySelectorAll(".info .p2");
    if (paragraphs[1]) paragraphs[1].textContent = content.body;
    setText(card, ".info .Abtn_t", "Start from this template");
    setAttr(card, ".info .Abtn", "href", "/login");
  });

  const stack = main.querySelector(".home_stck");
  if (stack) stack.id = "autoflow-proof";
  const stackHeadings = stack?.querySelectorAll(".txt_el .h1") ?? [];
  if (stackHeadings[0]) stackHeadings[0].textContent = "Reliable automation";
  if (stackHeadings[1]) stackHeadings[1].textContent = "From sentence to proof panel";
  setText(main, ".home_stck .txt_el .Abtn_t", "Open creator");
  setAttr(main, ".home_stck .txt_el .Abtn", "href", "/login");

  main.querySelectorAll(".home_stck_ims .el").forEach((card, index) => {
    const content = stackCards[index % stackCards.length];
    setText(card, ".tt", content.title);
    setText(card, ".sub", content.subtitle);
    const link = card.querySelector(".el_h");
    if (link) link.setAttribute("href", "#autoflow-platform");
  });

  setText(main, ".Cnewsltr_l h3", "Get AutoFlow project updates");
  setAttr(main, ".Cnewsltr .Afield_npt", "placeholder", "Enter your email");
  setText(main, ".Cnewsltr_scc p", "Thanks for following AutoFlow");
  const infoLinks = main.querySelectorAll(".foot_bp_col-info a");
  if (infoLinks[0]) {
    infoLinks[0].textContent = "hello@autoflow.app";
    infoLinks[0].setAttribute("href", "mailto:hello@autoflow.app");
  }
  if (infoLinks[1]) {
    infoLinks[1].textContent = "Small businesses in India";
    infoLinks[1].setAttribute("href", "#autoflow-home");
  }
  if (infoLinks[2]) {
    infoLinks[2].textContent = "Template-based execution";
    infoLinks[2].setAttribute("href", "#autoflow-architecture");
  }

  const langLinks = main.querySelectorAll(".langs .LNG");
  if (langLinks[0]) {
    langLinks[0].textContent = "v1";
    langLinks[0].setAttribute("href", "#autoflow-platform");
  }
  if (langLinks[1]) {
    langLinks[1].textContent = "demo";
    langLinks[1].setAttribute("href", "#autoflow-proof");
  }

  const footerLinks = main.querySelectorAll(".foot_bp_col-links a");
  const footerLinkContent = [
    { text: "Home", href: "#autoflow-home" },
    { text: "Use Cases", href: "#autoflow-use-cases" },
    { text: "Architecture", href: "#autoflow-architecture" },
  ];
  footerLinks.forEach((link, index) => {
    const content = footerLinkContent[index];
    if (!content) return;
    link.textContent = content.text;
    link.setAttribute("href", content.href);
  });

  const socialLinks = main.querySelectorAll(".foot_bp_col-social a");
  const socialContent = [
    { text: "WhatsApp", href: "#autoflow-use-cases" },
    { text: "Email", href: "#autoflow-proof" },
    { text: "Google Sheets", href: "#autoflow-architecture" },
  ];
  socialLinks.forEach((link, index) => {
    const content = socialContent[index];
    if (!content) return;
    link.textContent = content.text;
    link.setAttribute("href", content.href);
  });

  setText(main, ".foot_bp_col-copy span", "Final Year Engineering Project | 2025-2026");

  const txLink = main.querySelector(".foot_bp_col-tx a");
  if (txLink) {
    txLink.textContent = "Natural language automation for recurring business tasks";
    txLink.setAttribute("href", "#autoflow-platform");
  }

  const legalLink = main.querySelector(".foot_bp_col-legal a");
  if (legalLink) {
    legalLink.textContent = "Product requirements overview";
    legalLink.setAttribute("href", "#autoflow-architecture");
  }

  return true;
}

function scheduleReapply() {
  [250, 1000, 2500, 5000].forEach((delay) => {
    window.setTimeout(() => {
      applyOverrides();
    }, delay);
  });

  [2000, 4000, 7000].forEach((delay) => {
    window.setTimeout(() => {
      clearIntroOverlays();
    }, delay);
  });
}


const observer = new MutationObserver(() => {
  if (applyOverrides()) {
    observer.disconnect();
    scheduleReapply();
  }
});

if (applyOverrides()) {
  scheduleReapply();
} else {
  observer.observe(document.documentElement, { childList: true, subtree: true });
}



window.setTimeout(() => {
  clearIntroOverlays();
}, 7000);
