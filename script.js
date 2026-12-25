// All the resume information is kept in this one object
let data = {
  template: "classic",
  color: "#4f46e5",
  font: "Arial, sans-serif",
  fullName: "",
  email: "",
  phone: "",
  address: "",
  objective: "",
  skills: "",
  education: [],
  projects: [],
  experience: []
};

// The boxes needed for one entry in each list: [property name, label]
const entryFields = {
  education: [["degree", "Degree"], ["college", "College name"], ["year", "Graduation year"]],
  projects: [["title", "Project title"], ["description", "Project description"]],
  experience: [["company", "Company name"], ["jobTitle", "Job title"], ["duration", "Duration"]]
};

// Names of the single (not repeated) inputs. Each one is also an id in the HTML
const simpleFields = ["template", "color", "font", "fullName", "email", "phone", "address", "objective", "skills"];

const form = document.getElementById("resumeForm");
const resume = document.getElementById("resume");

// ---------- Saving and loading ----------

function saveData() {
  // localStorage can only store text, so turn the object into a string
  localStorage.setItem("resumeData", JSON.stringify(data));
}

function loadData() {
  const savedText = localStorage.getItem("resumeData");
  if (savedText !== null) {
    data = JSON.parse(savedText);
  }
}

// ---------- Helper ----------

// Stops typed text such as <b> from being treated as HTML
function escapeText(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// ---------- Form lists (education, projects, experience) ----------

function drawEntries(section) {
  let html = "";

  for (let i = 0; i < data[section].length; i++) {
    html += '<div class="entry">';

    for (const field of entryFields[section]) {
      const name = field[0];
      const label = field[1];
      const value = escapeText(data[section][i][name]);
      // data- attributes remember which entry this box belongs to
      const info = `data-section="${section}" data-index="${i}" data-field="${name}"`;

      if (name === "description") {
        html += `<label>${label}<textarea rows="3" ${info}>${value}</textarea></label>`;
      } else {
        html += `<label>${label}<input type="text" value="${value}" ${info}></label>`;
      }
    }

    html += `<button type="button" class="remove-button" data-section="${section}" data-index="${i}">Remove</button>`;
    html += "</div>";
  }

  document.getElementById(section + "List").innerHTML = html;
}

function addEntry(section) {
  const entry = {};
  for (const field of entryFields[section]) {
    entry[field[0]] = "";
  }

  data[section].push(entry);
  drawEntries(section);
  updateAll();
}

function removeEntry(section, index) {
  data[section].splice(index, 1); // delete 1 item at this position
  drawEntries(section);
  updateAll();
}

// ---------- Resume preview ----------

// Builds one resume section. Returns nothing visible if there is no content
function makeSection(heading, content) {
  if (content === "") {
    return "";
  }
  return `<h3>${heading}</h3>${content}`;
}

// Builds the entries of one list. The first field is shown in bold
function makeEntries(section) {
  let html = "";

  for (const entry of data[section]) {
    let lines = "";

    for (let i = 0; i < entryFields[section].length; i++) {
      const value = escapeText(entry[entryFields[section][i][0]]);

      if (value !== "") {
        if (i === 0) {
          lines += `<strong>${value}</strong><br>`;
        } else {
          lines += `${value}<br>`;
        }
      }
    }

    if (lines !== "") {
      html += `<p class="resume-item">${lines}</p>`;
    }
  }

  return html;
}

function makeSkills() {
  let items = "";

  // split turns "HTML, CSS" into an array: ["HTML", " CSS"]
  for (const skill of data.skills.split(",")) {
    if (skill.trim() !== "") {
      items += `<li>${escapeText(skill.trim())}</li>`;
    }
  }

  if (items === "") {
    return "";
  }
  return `<ul class="skill-list">${items}</ul>`;
}

function showPreview() {
  // Contact details: keep only the ones that are filled in
  let contact = "";
  for (const value of [data.email, data.phone, data.address]) {
    if (value !== "") {
      contact += `<div>${escapeText(value)}</div>`;
    }
  }

  let objective = "";
  if (data.objective !== "") {
    objective = `<p>${escapeText(data.objective)}</p>`;
  }

  resume.innerHTML = `
    <div class="resume-header">
      <h2>${escapeText(data.fullName || "Your Name")}</h2>
      ${contact}
    </div>
    ${makeSection("Career Objective", objective)}
    ${makeSection("Education", makeEntries("education"))}
    ${makeSection("Skills", makeSkills())}
    ${makeSection("Projects", makeEntries("projects"))}
    ${makeSection("Work Experience", makeEntries("experience"))}
  `;

  // Apply the chosen template, font and colour
  resume.className = data.template;
  resume.style.fontFamily = data.font;
  document.documentElement.style.setProperty("--accent", data.color);
}

// Refresh the preview and save, after any change
function updateAll() {
  showPreview();
  saveData();
}

// ---------- Events ----------

// One listener on the form catches typing in every box, including new ones
form.addEventListener("input", function (event) {
  const box = event.target;

  if (box.dataset.section) {
    // a box inside education, projects or experience
    data[box.dataset.section][box.dataset.index][box.dataset.field] = box.value;
  } else {
    // a single box: its id matches the property name
    data[box.id] = box.value;
  }

  updateAll();
});

// One listener handles all the Add and Remove buttons
form.addEventListener("click", function (event) {
  const button = event.target;

  if (button.classList.contains("add-button")) {
    addEntry(button.dataset.section);
  }

  if (button.classList.contains("remove-button")) {
    removeEntry(button.dataset.section, Number(button.dataset.index));
  }
});

// Pressing Enter should not reload the page
form.addEventListener("submit", function (event) {
  event.preventDefault();
});

document.getElementById("printButton").addEventListener("click", function () {
  window.print();
});

// ---------- Start the app ----------

loadData();

// Put the saved values back into the form
for (const name of simpleFields) {
  document.getElementById(name).value = data[name];
}

for (const section in entryFields) {
  drawEntries(section);
}

showPreview();