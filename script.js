// Global variable: tracks conversations started during this visit.
let inquiryCount = 0;

const siteMetrics = {
  pageViews: 0,
  inquiries: 0,
  recordInquiry() {
    this.inquiries += 1;
    inquiryCount += 1;
    console.log("Conversations started:", inquiryCount);
  }
};

const companies = [
  {
    slug: "del-la-rosa",
    name: "Del La Rosa Inc",
    shortName: "Del La Rosa",
    approach: "LOCAL CARE · PEOPLE FIRST",
    description: "Steady, personal support that starts by listening and pays attention to the details of everyday life.",
    focus: "A personal touch",
    symbol: "DR",
    visual: "rosa",
    link: "del-la-rosa.html"
  },
  {
    slug: "mist-flower",
    name: "Mist Flower Security Inc",
    shortName: "Mist Flower",
    approach: "QUIET CONFIDENCE · CLEAR GUIDANCE",
    description: "A considered eye and a steady voice to help make thoughtful security choices feel clear.",
    focus: "A calmer perspective",
    symbol: "✿",
    visual: "mist",
    link: "mist-flower.html"
  },
  {
    slug: "guardian",
    name: "Guardian Security Corp",
    shortName: "Guardian",
    approach: "SOLID SUPPORT · READY WHEN YOU ARE",
    description: "Dependable, practical support to help people and organizations feel prepared together.",
    focus: "A partner in your corner",
    symbol: "G",
    visual: "guardian",
    link: "guardian-security.html"
  }
];

const companyNames = companies.map(function (company) {
  return company.name;
});

const companyNameList = companyNames.join(", ");
// String variable: the welcome message is logged for a quick console check.
const welcomeMessage = "Welcome to Fieldwork Security — thoughtful support starts here.";
console.log(welcomeMessage);
console.log("Companies:", companyNameList);

const serviceOptionsPerCompany = 3;
const totalServiceOptions = companies.length * serviceOptionsPerCompany;
console.log("Companies in directory:", companies.length);
console.log("Service options represented:", totalServiceOptions);

// Global object variable: shared website metrics and its inquiry-recording method.
console.log("Site metrics:", siteMetrics);

function getCompany(companySlug) {
  return companies.find(function (company) {
    return company.slug === companySlug;
  });
}

function formatCompanyLabel(companyName) {
  return "Explore " + companyName;
}

function renderCompanies() {
  const companyGrid = document.querySelector("[data-company-grid]");
  if (!companyGrid) return;

  let companyCards = "";
  for (let index = 0; index < companies.length; index += 1) {
    // Block variable: this company name exists only inside the loop iteration.
    const companyName = companies[index].name;
    const company = getCompany(companies[index].slug);
    if (!company) continue;

    companyCards += `
      <article class="company-card">
        <div class="card-topline"><span class="card-number">0${index + 1}</span><span class="card-approach">${company.approach}</span></div>
        <div class="card-symbol card-symbol-${company.visual}" aria-hidden="true">${company.symbol}</div>
        <h3>${companyName}</h3>
        <p>${company.description}</p>
        <div class="card-footer"><span>${company.focus}</span><a href="${company.link}" aria-label="${formatCompanyLabel(companyName)}">Meet the team <span aria-hidden="true">↗</span></a></div>
      </article>`;
  }
  companyGrid.innerHTML = companyCards;
}

function updateInquiryDisplay() {
  document.querySelectorAll("[data-inquiry-count]").forEach(function (counter) {
    counter.textContent = String(inquiryCount);
  });

  const inquiryAccent = inquiryCount > 0 ? "#b75b3b" : "#a88a63";
  document.documentElement.style.setProperty("--inquiry-accent", inquiryAccent);
}

function loadFieldNotes() {
  fetch("company-notes.txt")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Could not load company notes (" + response.status + ").");
      }
      return response.text();
    })
    .then(function (text) {
      const noteLines = text.split(/\r?\n/).filter(function (line) {
        return line.trim().length > 0;
      });
      const notes = {};
      let noteIndex = 0;

      while (noteIndex < noteLines.length) {
        const separator = noteLines[noteIndex].indexOf("|");
        if (separator > 0) {
          const noteSlug = noteLines[noteIndex].slice(0, separator).trim();
          const noteText = noteLines[noteIndex].slice(separator + 1).trim();
          if (getCompany(noteSlug) && noteText) {
            notes[noteSlug] = noteText;
          }
        }
        noteIndex += 1;
      }

      document.querySelectorAll("[data-field-note]").forEach(function (noteElement) {
        const company = getCompany(document.body.dataset.company || "mist-flower");
        const note = company && notes[company.slug];
        if (note) noteElement.textContent = note;
        else noteElement.textContent = "Our teams believe good security starts with a clear, thoughtful conversation.";
      });
      console.log("Field notes loaded:", Object.keys(notes).length);
    })
    .catch(function (error) {
      console.error("Field note request failed:", error);
      document.querySelectorAll("[data-field-note]").forEach(function (noteElement) {
        noteElement.textContent = "Field notes are temporarily unavailable. Please explore a team to learn more.";
      });
    });
}

function connectContactForms() {
  document.querySelectorAll(".contact-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const formData = new FormData(form);
      const visitorName = String(formData.get("name") || "").trim();
      const message = form.querySelector(".form-message");

      siteMetrics.recordInquiry();
      updateInquiryDisplay();
      if (message) {
        message.textContent = "Thanks, " + visitorName + " — your request is noted for this demo.";
      }
      form.reset();
    });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  siteMetrics.pageViews += 1;
  console.log("Page views this visit:", siteMetrics.pageViews);
  console.log("Average service options per company:", totalServiceOptions / companies.length);

  document.querySelectorAll("[data-year]").forEach(function (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  });

  renderCompanies();
  connectContactForms();
  updateInquiryDisplay();
  loadFieldNotes();
});