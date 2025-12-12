function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const sampleEvents = [
  { id: 1, title: "Weekend Concert", date: offsetDate(2), time: "18:00", location: "Town Hall", category: "music", desc: "Open-air music event." },
  { id: 2, title: "Hackathon", date: offsetDate(5), time: "09:00", location: "Tech Hub", category: "tech", desc: "24-hour coding event." },
  { id: 3, title: "Charity Run", date: offsetDate(8), time: "06:30", location: "Riverside Park", category: "sports", desc: "5K charity run." },
];

const STORAGE_EVENTS = "eventify_events";
const STORAGE_REGS = "eventify_regs";

// Load or initialize events
function loadEvents() {
  const raw = localStorage.getItem(STORAGE_EVENTS);
  if (!raw) {
    localStorage.setItem(STORAGE_EVENTS, JSON.stringify(sampleEvents));
    return sampleEvents;
  }
  return JSON.parse(raw);
}

function saveEvents(events) {
  localStorage.setItem(STORAGE_EVENTS, JSON.stringify(events));
}

let events = loadEvents();
let current = new Date();

const eventList = document.getElementById("eventList");
const calendar = document.getElementById("calendar");
const monthLabel = document.getElementById("monthLabel");
const searchInput = document.getElementById("search");
const catSelect = document.getElementById("category");

// Render event list
function renderEventList(filter = "", cat = "all") {
  eventList.innerHTML = "";

  const filtered = events.filter(ev => {
    const matchText =
      (ev.title + ev.desc + ev.location)
        .toLowerCase()
        .includes(filter.toLowerCase());

    const matchCat = cat === "all" || ev.category === cat;

    return matchText && matchCat;
  });

  filtered.forEach(ev => {
    const div = document.createElement("div");
    div.className = "event";
    div.innerHTML = `
      <div>
        <h4>${ev.title}</h4>
        <div class="meta">${ev.date} • ${ev.time}</div>
        <span class="tag">${ev.category}</span>
      </div>
      <button class="btn register" data-id="${ev.id}">Register</button>
    `;
    eventList.appendChild(div);
  });

  document.querySelectorAll(".register").forEach(btn => {
    btn.onclick = e => openRegister(e.target.dataset.id);
  });
}

function renderCalendar() {
  calendar.innerHTML = "";

  const year = current.getFullYear();
  const month = current.getMonth();

  monthLabel.textContent = current.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement("div");
    calendar.appendChild(blank);
  }

  for (let d = 1; d <= totalDays; d++) {
    const cell = document.createElement("div");
    cell.className = "day";
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

    cell.innerHTML = `<div class="date">${d}</div>`;

    const todaysEvents = events.filter(ev => ev.date === iso);

    todaysEvents.forEach(ev => {
      const b = document.createElement("div");
      b.className = "ev";
      b.textContent = ev.title;
      cell.appendChild(b);
    });

    calendar.appendChild(cell);
  }
}

// Modal logic
const modal = document.getElementById("modal");
const cancel = document.getElementById("cancel");

function openModal() {
  modal.style.display = "flex";
}

function closeModal() {
  modal.style.display = "none";
}

cancel.onclick = closeModal;

// Add / Register logic
document.getElementById("openAdd").onclick = () => openModal();

document.getElementById("eventForm").onsubmit = function (e) {
  e.preventDefault();

  const newEvent = {
    id: Date.now(),
    title: title.value,
    date: date.value,
    time: time.value,
    location: location.value,
    category: cat.value,
    desc: desc.value,
  };

  events.push(newEvent);
  saveEvents(events);

  renderEventList();
  renderCalendar();
  closeModal();
};

// Search and filter
searchInput.oninput = () => renderEventList(searchInput.value, catSelect.value);
catSelect.onchange = () => renderEventList(searchInput.value, catSelect.value);

// Initialize
renderEventList();
renderCalendar();
