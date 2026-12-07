/*
  Dream Job Prompter

  Visitors pick a crayon or write their own job and place, then choose
  male or female. The prompt fills in to match, and the robot coloring
  page for that choice appears.

  - To change the prompt wording, edit PROMPT_TEMPLATE.
  - To change or add a job, edit JOBS and upload its pictures.
*/

(function () {
  "use strict";

  // ---------------------------------------------------------------
  // The prompt. The "Job:", "Place:" and "Gender:" lines above it are
  // what the visitor fills in.
  //   {job}     the job, or "Job" while it is empty
  //   {place}   the place, or "Place" while it is empty
  //   {gender}  Male or Female, or "Gender" until one is chosen
  //   {a}       "a" or "an", to match the job
  // ---------------------------------------------------------------
  const PROMPT_TEMPLATE =
    "A black and white vector line art illustration for a coloring book page, in a vertical A4 proportion with a clean white background, featuring a cute [ {gender} ] mechanical robot floating and waving with one hand. The robot has large expressive chibi eyes, an antenna, and is wearing an outfit appropriate for its role as {a} [ {job} ]. The background is filled with scattered, only seven floating items related to the [ {job} ], all set inside [ {place} ]. The entire image has bold outlines suitable for coloring, with no shading.";

  const GENDERS = {
    male: "Male",
    female: "Female",
  };

  // Pictures go in the "images" folder, which is checked first. They also work
  // next to index.html or in a folder spelled differently (GitHub treats
  // capital letters as different, so each spelling is listed).
  const PICTURE_FOLDERS = ["images/", "", "Image/", "image/", "Images/"];

  // ---------------------------------------------------------------
  // The jobs, in the order the crayons appear.
  //   id        short lowercase name, also used in links (#teacher-female)
  //   name      the job as it appears on the crayon and in the prompt
  //   place     the place filled in when this job is picked
  //   also      other words visitors might type for this job
  //   icon      one of the ICONS below
  //   crayon    the crayon color
  //   ink       a darker shade, used for the visitor's words
  //   pictures  the picture file names to look for, for male and for
  //             female. The first one found is shown.
  //   scene     a few words about the picture, for screen readers
  // ---------------------------------------------------------------
  const JOBS = [
    {
      id: "teacher",
      name: "Teacher",
      place: "Classroom",
      also: ["cikgu", "guru"],
      icon: "chalkboard",
      crayon: "#3BA55C",
      ink: "#2B7A3A",
      pictures: {
        male: ["teacher-male.jpg", "teacher.jpg"],
        female: ["teacher-female.jpg"],
      },
      scene: "in a classroom, with school things floating around",
    },
    {
      id: "doctor",
      name: "Doctor",
      place: "Hospital",
      also: ["doktor"],
      icon: "stethoscope",
      crayon: "#12A3B4",
      ink: "#08707B",
      pictures: {
        male: ["doctor-male.jpg", "doctor.jpg"],
        female: ["doctor-female.jpg"],
      },
      scene: "in a hospital, with medical tools floating around",
    },
    {
      id: "engineer",
      name: "Engineer",
      place: "Construction site",
      also: ["jurutera"],
      icon: "gear",
      crayon: "#F7801E",
      ink: "#B45309",
      pictures: {
        male: ["engineer-male.jpg", "engineer.jpg"],
        female: ["engineer-female.jpg"],
      },
      scene: "at a construction site, with tools floating around",
    },
    {
      id: "police",
      name: "Police",
      place: "Police station",
      also: ["police officer", "policeman", "policewoman", "polis", "pegawai polis"],
      icon: "badge",
      crayon: "#2C6FD1",
      ink: "#1F5BB8",
      pictures: {
        male: ["police-male.jpg", "police.jpg"],
        female: ["police-female.jpg"],
      },
      scene: "in a police station, with police gear floating around",
    },
    {
      id: "bomba",
      name: "Bomba",
      place: "Fire station",
      also: ["firefighter", "fire fighter", "fireman", "firewoman", "ahli bomba", "pegawai bomba"],
      icon: "flame",
      crayon: "#E4352B",
      ink: "#C42A22",
      pictures: {
        male: ["bomba-male.jpg", "bomba.jpg", "firefighter.jpg"],
        female: ["bomba-female.jpg"],
      },
      scene: "at a fire station, with firefighting gear floating around",
    },
  ];

  // ---------------------------------------------------------------
  // Icons (24 x 24 line drawings)
  // ---------------------------------------------------------------
  const ICONS = {
    robot:
      '<rect x="4.5" y="7.5" width="15" height="12" rx="3"/><path d="M12 7.5V4.5M4.5 13H2.8M19.5 13h1.7M10 16.2c1.2.9 2.8.9 4 0"/><circle cx="12" cy="3.3" r="1.2"/><circle cx="9.3" cy="12.6" r="1.3" fill="currentColor"/><circle cx="14.7" cy="12.6" r="1.3" fill="currentColor"/>',
    chalkboard:
      '<rect x="3" y="3.5" width="18" height="12" rx="1.5"/><path d="M8.5 20.5 10 15.5M15.5 20.5 14 15.5M6.5 9.5c.9-1.5 1.8-1.5 2.7 0s1.8 1.5 2.7 0M15 12h3"/>',
    flame:
      '<path d="M12 21.5c-3.9 0-7-2.7-7-6.5 0-2.6 1.4-4.5 3-6 .3 1.5 1 2.6 2.1 3.2C9.9 8.6 11.3 5.3 14.3 3c-.2 2.5.8 4.3 2.2 5.9 1.5 1.7 2.5 3.4 2.5 5.9 0 3.9-3.1 6.7-7 6.7Z"/><path d="M12 21.5c-1.7 0-3-1.1-3-2.7 0-1.4.9-2.4 2-3.4.3.9.8 1.5 1.5 1.8.2-1.1.7-2 1.6-2.7.1 1 .5 1.8 1.1 2.6.4.6.8 1.1.8 1.8 0 1.6-1.6 2.6-4 2.6Z"/>',
    badge:
      '<path d="M12 2.5 19.5 5.3v5.5c0 4.6-3.1 8.4-7.5 10.2-4.4-1.8-7.5-5.6-7.5-10.2V5.3Z"/><path d="m12 7.6 1.3 2.6 2.8.4-2 2 .5 2.8-2.6-1.4-2.6 1.4.5-2.8-2-2 2.8-.4Z"/>',
    stethoscope:
      '<path d="M5 3.5v5a4.5 4.5 0 0 0 9 0v-5M9.5 13v1.5a5 5 0 0 0 10 0V12M3.8 3.5h2.4M12.8 3.5h2.4"/><circle cx="19.5" cy="9.5" r="2.5"/>',
    gear:
      '<path d="M10.11 4.95 10.66 2.49 13.34 2.49 13.89 4.95 15.65 5.68 17.78 4.33 19.67 6.22 18.32 8.35 19.05 10.11 21.51 10.66 21.51 13.34 19.05 13.89 18.32 15.65 19.67 17.78 17.78 19.67 15.65 18.32 13.89 19.05 13.34 21.51 10.66 21.51 10.11 19.05 8.35 18.32 6.22 19.67 4.33 17.78 5.68 15.65 4.95 13.89 2.49 13.34 2.49 10.66 4.95 10.11 5.68 8.35 4.33 6.22 6.22 4.33 8.35 5.68Z"/><circle cx="12" cy="12" r="3"/>',
  };

  // ---------------------------------------------------------------

  const SITE_TITLE = document.title;
  const TOKEN = /\{(job|place|gender|a)\}/g;

  const TIP =
    '<svg class="crayon__tip" viewBox="0 0 26 56" aria-hidden="true" focusable="false">' +
    '<path d="M1.5 8 20.5 24.6Q24.6 28 20.5 31.4L1.5 48Z" vector-effect="non-scaling-stroke"/></svg>';

  const byId = (id) => document.getElementById(id);
  const els = {
    crayons: byId("crayons"),
    reset: byId("reset-btn"),
    promptCard: byId("prompt-card"),
    jobInput: byId("job-input"),
    placeInput: byId("place-input"),
    gender: byId("gender"),
    jobList: byId("job-list"),
    placeList: byId("place-list"),
    promptText: byId("prompt-text"),
    copy: byId("copy-btn"),
    copyLabel: byId("copy-label"),
    stage: byId("stage"),
    sheet: byId("sheet"),
    img: byId("sheet-img"),
    icon: byId("sheet-icon"),
    title: byId("sheet-title"),
    hint: byId("sheet-hint"),
    status: byId("status"),
  };
  const genderInputs = Array.from(els.gender.querySelectorAll('input[name="gender"]'));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const singleColumn = window.matchMedia("(max-width: 719px)");

  const state = {
    job: "",
    place: "",
    gender: null, // "male", "female" or null
    placeAuto: true, // the place follows the job until the visitor writes their own
    match: null, // the ready-made job that matches what was written, if any
  };

  const found = {}; // where each picture was found, by "job-gender"
  const missing = new Set(); // "job-gender" pictures that are not uploaded yet
  const warmed = new Set(); // pictures we started loading early
  let shownKey = null;
  let loadToken = 0;
  let pageTimer = 0;
  let copyTimer = 0;
  let pickedWithPointer = false;

  // ---------- Small helpers ----------

  function icon(name, className) {
    return (
      '<svg class="' + (className || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICONS[name] || ICONS.robot) +
      "</svg>"
    );
  }

  function findJob(id) {
    return JOBS.find((job) => job.id === id) || null;
  }

  function normalize(text) {
    return text
      .toLowerCase()
      .replace(/[.!?,]+$/, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^(a|an|seorang)\s+/, "");
  }

  // Which ready-made job (if any) matches what the visitor wrote
  function matchJob(text) {
    const key = normalize(text);
    if (!key) return null;
    return (
      JOBS.find(
        (job) =>
          job.id === key ||
          normalize(job.name) === key ||
          (job.also || []).some((word) => normalize(word) === key)
      ) || null
    );
  }

  function article(word) {
    const w = word.trim().toLowerCase();
    if (/^(uni|use|usu|eu|one\b|once)/.test(w)) return "a";
    if (/^(hour|honest|honou?r|heir)/.test(w)) return "an";
    return /^[aeiou]/.test(w) ? "an" : "a";
  }

  function pictureKey(job, gender) {
    return job.id + "-" + gender;
  }

  function announce(message) {
    els.status.textContent = "";
    window.setTimeout(() => {
      els.status.textContent = message;
    }, 60);
  }

  // ---------- Build the crayon box and suggestion lists ----------

  function buildCrayons() {
    const fragment = document.createDocumentFragment();

    JOBS.forEach((job) => {
      const label = document.createElement("label");
      label.className = "crayon";
      label.dataset.job = job.id;
      label.style.setProperty("--crayon", job.crayon);
      label.innerHTML =
        '<input type="radio" name="job">' +
        '<span class="crayon__body"><span class="crayon__label">' +
        icon(job.icon, "crayon__icon") +
        '<span class="crayon__name"></span>' +
        '<span class="crayon__soon"><span class="sr-only">, coming </span>soon</span>' +
        "</span></span>" +
        TIP;

      label.querySelector("input").value = job.id;
      label.querySelector(".crayon__name").textContent = job.name;
      fragment.appendChild(label);
    });

    els.crayons.appendChild(fragment);
  }

  function buildLists() {
    JOBS.forEach((job) => {
      const jobOption = document.createElement("option");
      jobOption.value = job.name;
      els.jobList.appendChild(jobOption);

      const placeOption = document.createElement("option");
      placeOption.value = job.place;
      els.placeList.appendChild(placeOption);
    });
  }

  // ---------- The prompt ----------

  function promptValues() {
    const job = state.job.trim();
    const place = state.place.trim();
    const gender = GENDERS[state.gender] || "";
    return {
      job: { text: job || "Job", empty: !job },
      place: { text: place || "Place", empty: !place },
      gender: { text: gender || "Gender", empty: !gender },
      a: { text: article(job), plain: true },
    };
  }

  // Keep "[ " and " ]" on the same line as the words inside them
  function keepBracketsTogether(text) {
    return text
      .replace(/ \[ $/, "\u00a0[\u00a0")
      .replace(/\[ $/, "[\u00a0")
      .replace(/^ \]/, "\u00a0]");
  }

  // Show the prompt with the visitor's choices highlighted
  function renderPrompt() {
    const values = promptValues();
    const target = els.promptText;
    target.textContent = "";

    let last = 0;
    PROMPT_TEMPLATE.replace(TOKEN, (match, key, offset) => {
      if (offset > last) {
        target.appendChild(document.createTextNode(keepBracketsTogether(PROMPT_TEMPLATE.slice(last, offset))));
      }
      const value = values[key];
      if (value.plain) {
        target.appendChild(document.createTextNode(value.text));
      } else {
        const span = document.createElement("span");
        span.className = value.empty ? "slot slot--empty" : "slot";
        span.textContent = value.text; // visitor's words are always added as text
        target.appendChild(span);
      }
      last = offset + match.length;
      return match;
    });

    if (last < PROMPT_TEMPLATE.length) {
      target.appendChild(document.createTextNode(keepBracketsTogether(PROMPT_TEMPLATE.slice(last))));
    }
  }

  // The prompt as plain text, ready to paste into an image generator
  function promptPlainText() {
    const values = promptValues();
    const body = PROMPT_TEMPLATE.replace(TOKEN, (match, key) => values[key].text);
    return (
      "Job: " + state.job.trim() +
      "\nPlace: " + state.place.trim() +
      "\nGender: " + (GENDERS[state.gender] || "") +
      "\n\n" + body
    );
  }

  // ---------- Choosing a job ----------

  // how: "crayon", "typing" or "link"
  function setJob(text, how) {
    state.job = text;
    if (how !== "typing") els.jobInput.value = text;

    const match = matchJob(text);
    state.match = match;

    // Picking a crayon uses that job's place; writing a place yourself keeps it
    if (how !== "typing") state.placeAuto = true;
    if (state.placeAuto) {
      state.place = match ? match.place : "";
      els.placeInput.value = state.place;
    }

    syncCrayons(match);
    applyColors(match);
    renderPrompt();
    updateTitleAndLink();
    updateResetButton();

    window.clearTimeout(pageTimer);
    if (how === "typing" && !match) {
      // wait until the visitor stops typing before changing the picture
      pageTimer = window.setTimeout(updatePage, 450);
    } else {
      updatePage();
    }
  }

  function setPlace(text) {
    state.place = text;
    state.placeAuto = !text.trim();
    renderPrompt();
    updateResetButton();
  }

  function setGender(gender) {
    state.gender = GENDERS[gender] ? gender : null;
    syncGender();
    renderPrompt();
    updateBadges();
    updateTitleAndLink();
    updateResetButton();
    window.clearTimeout(pageTimer);
    updatePage();
  }

  function syncCrayons(match) {
    els.crayons.querySelectorAll(".crayon").forEach((label) => {
      const isThis = Boolean(match) && label.dataset.job === match.id;
      label.classList.toggle("is-selected", isThis);
      label.querySelector("input").checked = isThis;
    });
  }

  function syncGender() {
    genderInputs.forEach((input) => {
      input.checked = input.value === state.gender;
    });
  }

  function applyColors(match) {
    const root = document.documentElement.style;
    if (match) {
      root.setProperty("--answer", match.ink);
      root.setProperty("--slot-color", match.ink);
      root.setProperty("--slot-crayon", match.crayon);
      root.setProperty("--slot-tint", "12%");
    } else {
      ["--answer", "--slot-color", "--slot-crayon", "--slot-tint"].forEach((name) => root.removeProperty(name));
    }
  }

  function updateTitleAndLink() {
    const job = state.job.trim();
    const gender = GENDERS[state.gender];
    document.title = job ? (gender ? gender + " " : "") + job + " – " + SITE_TITLE : SITE_TITLE;

    const wanted = state.match ? "#" + state.match.id + (state.gender ? "-" + state.gender : "") : "";
    if (location.hash !== wanted) {
      try {
        history.replaceState(null, "", wanted || location.pathname + location.search);
      } catch (error) {
        /* some browsers block this for local files; the page still works */
      }
    }
  }

  function updateResetButton() {
    els.reset.hidden = !(state.job.trim() || state.place.trim() || state.gender);
  }

  function startOver(event) {
    state.job = "";
    state.place = "";
    state.gender = null;
    state.placeAuto = true;
    state.match = null;
    els.jobInput.value = "";
    els.placeInput.value = "";

    syncCrayons(null);
    syncGender();
    applyColors(null);
    renderPrompt();
    updateBadges();
    updateTitleAndLink();
    updateResetButton();
    window.clearTimeout(pageTimer);
    updatePage();

    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    // From the keyboard, continue in the Job box; on touch screens, don't pop up the keyboard
    if (event && event.detail === 0) els.jobInput.focus({ preventScroll: true });
  }

  // On phones the prompt and picture sit below the crayons, so bring them into view
  function scrollToOnPhone(element) {
    if (!singleColumn.matches) return;
    element.scrollIntoView({
      behavior: reduceMotion.matches ? "auto" : "smooth",
      block: "start",
    });
  }

  // ---------- The coloring page ----------

  function setSheet(stateName, iconName, title, hint) {
    els.sheet.dataset.state = stateName;
    if (iconName) els.icon.innerHTML = icon(iconName);
    els.title.textContent = title || "";
    els.hint.textContent = hint || "";
    els.img.hidden = !(stateName === "ready" || (stateName === "loading" && els.img.getAttribute("src")));
    if (stateName !== "ready") shownKey = null;
  }

  function updatePage() {
    const job = state.job.trim();

    if (!job) {
      loadToken++;
      setSheet("empty", "robot", "Your coloring page shows up here.", "Pick a crayon or write a job.");
      return;
    }

    if (!state.match) {
      loadToken++;
      setSheet("none", "robot", "No ready picture for “" + job + "” yet.", "Use the prompt to make one.");
      announce("No ready picture for " + job + " yet.");
      return;
    }

    if (!state.gender) {
      loadToken++;
      setSheet("choose", state.match.icon, "Choose male or female to see the picture.");
      announce("Choose male or female to see the picture.");
      return;
    }

    showPage(state.match, state.gender);
  }

  function showPage(job, gender) {
    const key = pictureKey(job, gender);
    if (shownKey === key && els.sheet.dataset.state === "ready") return;
    const token = ++loadToken;

    if (missing.has(key)) {
      showComingSoon(job, gender);
      return;
    }

    setSheet("loading", job.icon, "Loading the coloring page…");

    loadPicture(job, gender)
      .then((picture) => {
        if (token !== loadToken) return; // a newer choice came in

        const ratio = picture.naturalWidth / picture.naturalHeight;
        if (ratio > 0) {
          document.documentElement.style.setProperty("--ratio", ratio.toFixed(4));
        }

        const words = GENDERS[gender].toLowerCase() + " " + job.name.toLowerCase();
        els.img.src = found[key];
        els.img.alt = "Coloring page of a " + words + " robot waving " + job.scene + ".";
        setSheet("ready");
        shownKey = key;
        announce("Showing the " + words + " coloring page.");
      })
      .catch(() => {
        if (token !== loadToken) return;
        markMissing(job, gender);
        showComingSoon(job, gender);
      });
  }

  function showComingSoon(job, gender) {
    const words = GENDERS[gender].toLowerCase() + " " + job.name.toLowerCase();
    setSheet("soon", job.icon, "The " + words + " page is coming soon.", "Try another crayon, or switch male and female.");
    announce("The " + words + " page is coming soon.");
  }

  function markMissing(job, gender) {
    missing.add(pictureKey(job, gender));
    updateBadges();
  }

  // A crayon says "soon" when its picture for the chosen gender is missing
  // (or, before a gender is chosen, when both are missing)
  function updateBadges() {
    els.crayons.querySelectorAll(".crayon").forEach((label) => {
      const job = findJob(label.dataset.job);
      const soon = state.gender
        ? missing.has(pictureKey(job, state.gender))
        : Object.keys(GENDERS).every((gender) => missing.has(pictureKey(job, gender)));
      label.classList.toggle("is-soon", soon);
    });
  }

  function pictureAddresses(job, gender) {
    const key = pictureKey(job, gender);
    if (found[key]) return [found[key]];
    const names = (job.pictures && job.pictures[gender]) || [];
    const addresses = [];
    names.forEach((name) => {
      PICTURE_FOLDERS.forEach((folder) => addresses.push(folder + name));
    });
    return addresses;
  }

  // Look for the picture under each name and folder in turn, and remember where it was
  function loadPicture(job, gender) {
    const key = pictureKey(job, gender);
    return pictureAddresses(job, gender).reduce(
      (attempt, address) =>
        attempt.catch(() =>
          loadImage(address).then((picture) => {
            found[key] = address;
            return picture;
          })
        ),
      Promise.reject(new Error("not loaded yet"))
    );
  }

  function loadImage(address) {
    return new Promise((resolve, reject) => {
      const picture = new Image();
      picture.onload = () => {
        // decode before showing, so the swap is smooth
        if (typeof picture.decode === "function") {
          picture.decode().then(() => resolve(picture), () => resolve(picture));
        } else {
          resolve(picture);
        }
      };
      picture.onerror = reject;
      picture.src = address;
    });
  }

  // Start loading a picture as soon as someone points at its crayon
  function warm(job) {
    if (!job || !state.gender) return;
    const key = pictureKey(job, state.gender);
    if (warmed.has(key) || missing.has(key)) return;
    warmed.add(key);
    const gender = state.gender;
    loadPicture(job, gender).catch(() => markMissing(job, gender));
  }

  // Online, check which pictures exist so missing ones show "soon"
  function checkPictures() {
    if (!/^https?:$/.test(location.protocol) || typeof fetch !== "function") return;
    JOBS.forEach((job) => {
      Object.keys(GENDERS).forEach((gender) => {
        const key = pictureKey(job, gender);
        pictureAddresses(job, gender)
          .reduce(
            (attempt, address) =>
              attempt.then((settled) => {
                if (settled) return true;
                return fetch(address, { method: "HEAD", cache: "no-store" }).then((response) => {
                  if (response.ok) {
                    found[key] = found[key] || address;
                    return true;
                  }
                  // anything other than "not found": let the image loader decide
                  return response.status !== 404;
                });
              }),
            Promise.resolve(false)
          )
          .then((settled) => {
            if (!settled) markMissing(job, gender);
          })
          .catch(() => {
            /* offline or blocked: leave it to the image loader */
          });
      });
    });
  }

  // ---------- Copy the prompt ----------

  async function copyPrompt() {
    const text = promptPlainText();
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (error) {
      copied = copyWithSelection(text);
    }

    window.clearTimeout(copyTimer);
    if (copied) {
      els.copyLabel.textContent = "Copied!";
      els.copy.classList.add("is-done");
      announce("Prompt copied.");
    } else {
      selectPrompt();
      els.copyLabel.textContent = "Selected";
      announce("The prompt is selected. Use your device's copy command.");
    }
    copyTimer = window.setTimeout(() => {
      els.copyLabel.textContent = "Copy prompt";
      els.copy.classList.remove("is-done");
    }, 2000);
  }

  // Older browsers and pages opened from a file
  function copyWithSelection(text) {
    const box = document.createElement("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.top = "-1000px";
    document.body.appendChild(box);
    box.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    box.remove();
    return copied;
  }

  function selectPrompt() {
    const range = document.createRange();
    range.selectNodeContents(els.promptText);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  // ---------- Links like #teacher or #teacher-female ----------

  function readLink() {
    const raw = decodeURIComponent(location.hash.replace(/^#/, "")).trim().toLowerCase();
    if (!raw) return null;
    const parts = raw.match(/^(.+?)(?:-(male|female))?$/);
    if (!parts) return null;
    const job = findJob(parts[1]) || matchJob(parts[1]);
    return job ? { job: job, gender: parts[2] || null } : null;
  }

  function followLink(link) {
    state.gender = link.gender;
    syncGender();
    updateBadges();
    setJob(link.job.name, "link");
  }

  // ---------- Events ----------

  function bindEvents() {
    els.crayons.addEventListener("change", (event) => {
      const job = findJob(event.target.value);
      if (!job) return;
      setJob(job.name, "crayon");
      if (pickedWithPointer) {
        pickedWithPointer = false;
        scrollToOnPhone(state.gender ? els.stage : els.promptCard);
      }
    });

    els.gender.addEventListener("change", (event) => {
      setGender(event.target.value);
      if (pickedWithPointer && state.match) scrollToOnPhone(els.stage);
      pickedWithPointer = false;
    });

    [els.crayons, els.gender].forEach((group) => {
      group.addEventListener("pointerdown", () => {
        pickedWithPointer = true;
      });
      group.addEventListener("keydown", () => {
        pickedWithPointer = false;
      });
    });

    const warmFromEvent = (event) => {
      const label = event.target.closest && event.target.closest(".crayon");
      if (label) warm(findJob(label.dataset.job));
    };
    els.crayons.addEventListener("pointerover", warmFromEvent);
    els.crayons.addEventListener("focusin", warmFromEvent);

    els.jobInput.addEventListener("input", () => setJob(els.jobInput.value, "typing"));
    els.placeInput.addEventListener("input", () => setPlace(els.placeInput.value));

    // Enter moves from Job to Place, then closes the keyboard
    els.jobInput.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      els.placeInput.focus();
    });
    els.placeInput.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      els.placeInput.blur();
    });

    els.copy.addEventListener("click", copyPrompt);
    els.reset.addEventListener("click", startOver);

    window.addEventListener("hashchange", () => {
      const link = readLink();
      if (link && (link.job !== state.match || link.gender !== state.gender)) followLink(link);
    });
  }

  // ---------- Start ----------

  buildCrayons();
  buildLists();
  bindEvents();
  renderPrompt();

  const linked = readLink();
  if (linked) {
    followLink(linked);
  } else {
    updatePage();
  }

  checkPictures();
})();
