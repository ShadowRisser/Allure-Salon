const services = [
  { id: "signature-cut", category: "Hair", name: "Signature haircut + blowdry", duration: 60, price: 6500, note: "Consultation, cut, finish, and style check." },
  { id: "hair-gloss", category: "Hair", name: "Nutri gloss hair treatment", duration: 90, price: 14000, note: "Smooth shine service for dull or dry hair." },
  { id: "color-refresh", category: "Hair", name: "Color refresh + style", duration: 150, price: 22000, note: "Root blend or tone refresh with finish." },
  { id: "barat", category: "Bridal", name: "Barat Signature Bridal", duration: 210, price: 85000, note: "Full makeup, hair, lashes, draping, and finishing." },
  { id: "mehndi", category: "Bridal", name: "Mehndi Glow Bridal", duration: 150, price: 45000, note: "Soft glam, hair setting, lashes, and touch-up." },
  { id: "three-day", category: "Bridal", name: "Three Day Bride Package", duration: 540, price: 175000, note: "Mehndi, Barat, Walima with consultation hold." },
  { id: "party-makeup", category: "Makeup", name: "Party makeup + hair", duration: 120, price: 18000, note: "Event-ready makeup with hair styling." },
  { id: "makeup-trial", category: "Makeup", name: "Bridal makeup trial", duration: 90, price: 15000, note: "Skin prep, look direction, and product notes." },
  { id: "gel-manicure", category: "Nails", name: "Gel manicure", duration: 55, price: 5500, note: "Shape, cuticle care, gel color, and hand finish." },
  { id: "spa-pedicure", category: "Nails", name: "Spa pedicure", duration: 65, price: 6500, note: "Soak, scrub, massage, shaping, and polish." },
  { id: "facial", category: "Spa", name: "Radiance facial", duration: 75, price: 9000, note: "Cleanse, exfoliation, mask, massage, and glow finish." },
  { id: "massage", category: "Spa", name: "Relaxing massage", duration: 60, price: 8500, note: "Restorative bodywork for a self-care reset." },
  { id: "waxing", category: "Waxing", name: "Full arms + legs waxing", duration: 75, price: 9500, note: "Hygienic prep, waxing, and calming finish." }
];

const categories = ["All", "Bridal", "Hair", "Makeup", "Nails", "Spa", "Waxing"];
const timeSlots = ["11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00"];
const storageKey = "allureDemoBookings";

let selectedCategory = "All";
let selectedServices = [];
let selectedTime = "";
let latestBooking = null;

const formatPKR = (value) => new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0
}).format(value).replace(/^PKR\s?/, "PKR ").replace(/^Rs\s?/, "PKR ");

const todayISO = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

const getBookings = () => JSON.parse(localStorage.getItem(storageKey) || "[]");
const saveBookings = (bookings) => localStorage.setItem(storageKey, JSON.stringify(bookings));

const toast = (message) => {
  const el = document.querySelector("[data-toast]");
  el.textContent = message;
  el.classList.add("is-visible");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => el.classList.remove("is-visible"), 3400);
};

function renderCategories() {
  const wrap = document.querySelector("[data-category-tabs]");
  wrap.innerHTML = categories.map((category) => `
    <button type="button" class="${category === selectedCategory ? "is-active" : ""}" data-category="${category}" role="tab" aria-selected="${category === selectedCategory}">
      ${category}
    </button>
  `).join("");
}

function renderServices() {
  const grid = document.querySelector("[data-service-grid]");
  const filtered = selectedCategory === "All" ? services : services.filter((service) => service.category === selectedCategory);

  grid.innerHTML = filtered.map((service) => {
    const isSelected = selectedServices.includes(service.id);
    return `
      <article class="service-card ${isSelected ? "is-selected" : ""}">
        <div>
          <h3>${service.name}</h3>
          <p>${service.note}</p>
          <div class="service-meta">
            <span>${service.duration} min</span>
            <span>${formatPKR(service.price)}</span>
          </div>
        </div>
        <button type="button" data-service="${service.id}" aria-pressed="${isSelected}">
          ${isSelected ? "Remove" : "Add"}
        </button>
      </article>
    `;
  }).join("");
}

function renderTimes() {
  const dateValue = document.querySelector("#date").value;
  const bookedTimes = getBookings()
    .filter((booking) => booking.date === dateValue && booking.status !== "Cancelled")
    .map((booking) => booking.time);

  const wrap = document.querySelector("[data-time-grid]");
  wrap.innerHTML = timeSlots.map((slot) => {
    const disabled = bookedTimes.includes(slot);
    const selected = slot === selectedTime;
    return `
      <button type="button" data-time="${slot}" class="${selected ? "is-selected" : ""}" ${disabled ? "disabled" : ""} aria-pressed="${selected}">
        ${to12Hour(slot)}
      </button>
    `;
  }).join("");
}

function to12Hour(slot) {
  const [hour, minute] = slot.split(":").map(Number);
  const suffix = hour >= 12 ? "PM" : "AM";
  const normalized = hour % 12 || 12;
  return `${normalized}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function selectedServiceObjects() {
  return selectedServices.map((id) => services.find((service) => service.id === id)).filter(Boolean);
}

function renderSummary() {
  const selected = selectedServiceObjects();
  const list = document.querySelector("[data-summary-list]");
  const empty = document.querySelector("[data-summary-empty]");
  const duration = selected.reduce((sum, service) => sum + service.duration, 0);
  const price = selected.reduce((sum, service) => sum + service.price, 0);

  empty.hidden = selected.length > 0;
  list.innerHTML = selected.map((service) => `
    <li>
      <span>
        <strong>${service.name}</strong>
        <small>${service.duration} min - ${formatPKR(service.price)}</small>
      </span>
      <button type="button" data-remove-service="${service.id}" aria-label="Remove ${service.name}">
        <i data-lucide="x" aria-hidden="true"></i>
      </button>
    </li>
  `).join("");

  document.querySelector("[data-summary-duration]").textContent = duration ? `${duration} min` : "0 min";
  document.querySelector("[data-summary-price]").textContent = formatPKR(price);
  createIcons();
}

function renderBookings() {
  const bookings = getBookings();
  const body = document.querySelector("[data-bookings-table]");
  const metrics = document.querySelector("[data-metrics]");

  if (!bookings.length) {
    body.innerHTML = `
      <tr>
        <td colspan="6">No local demo bookings yet.</td>
      </tr>
    `;
  } else {
    body.innerHTML = bookings.map((booking) => `
      <tr>
        <td><strong>${booking.id}</strong><br><small>${booking.occasion}</small></td>
        <td><strong>${booking.clientName}</strong><br><small>${booking.phone}</small></td>
        <td>${booking.date}<br><small>${to12Hour(booking.time)}</small></td>
        <td>${booking.services.map((service) => service.name).join(", ")}<br><small>${formatPKR(booking.total)}</small></td>
        <td><span class="status-pill status-${booking.status.toLowerCase()}">${booking.status}</span></td>
        <td>
          <div class="row-actions">
            <button type="button" data-status="${booking.id}" data-next-status="Confirmed">Confirm</button>
            <button type="button" data-status="${booking.id}" data-next-status="Cancelled">Cancel</button>
            <button type="button" data-delete-booking="${booking.id}">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  const pending = bookings.filter((booking) => booking.status === "Pending").length;
  const confirmed = bookings.filter((booking) => booking.status === "Confirmed").length;
  const revenue = bookings
    .filter((booking) => booking.status !== "Cancelled")
    .reduce((sum, booking) => sum + booking.total, 0);
  const bridal = bookings.filter((booking) => booking.services.some((service) => service.category === "Bridal")).length;

  metrics.innerHTML = [
    ["Requests", bookings.length],
    ["Pending", pending],
    ["Confirmed", confirmed],
    ["Bridal leads", bridal],
    ["Pipeline value", formatPKR(revenue)]
  ].map(([label, value]) => `
    <div class="metric-card">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join("");
}

function clearErrors() {
  document.querySelectorAll(".field-error").forEach((el) => {
    el.textContent = "";
  });
}

function validateBooking(form) {
  clearErrors();
  let valid = true;

  if (!selectedServices.length) {
    document.querySelector("#service-error").textContent = "Select at least one service.";
    valid = false;
  }

  const date = form.date.value;
  if (!date) {
    document.querySelector('[data-error-for="date"]').textContent = "Choose a date.";
    valid = false;
  }

  if (!selectedTime) {
    document.querySelector("#time-error").textContent = "Pick an available time.";
    valid = false;
  }

  if (!form.clientName.value.trim()) {
    document.querySelector('[data-error-for="client-name"]').textContent = "Enter the client name.";
    valid = false;
  }

  if (!form.phone.value.trim()) {
    document.querySelector('[data-error-for="phone"]').textContent = "Enter a phone number.";
    valid = false;
  }

  const firstError = document.querySelector(".field-error:not(:empty)");
  if (!valid && firstError) {
    firstError.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return valid;
}

function createBooking(form) {
  const selected = selectedServiceObjects();
  const total = selected.reduce((sum, service) => sum + service.price, 0);
  const duration = selected.reduce((sum, service) => sum + service.duration, 0);
  const idDate = form.date.value.replaceAll("-", "");

  return {
    id: `AL-${idDate}-${String(Date.now()).slice(-4)}`,
    createdAt: new Date().toISOString(),
    clientName: form.clientName.value.trim(),
    phone: form.phone.value.trim(),
    email: form.email.value.trim(),
    occasion: form.occasion.value,
    notes: form.notes.value.trim(),
    stylist: form.stylist.value,
    date: form.date.value,
    time: selectedTime,
    privateRoom: form.privateRoom.checked,
    consultation: form.consultation.checked,
    services: selected,
    duration,
    total,
    status: "Pending"
  };
}

function showConfirmation(booking) {
  latestBooking = booking;
  const dialog = document.querySelector("[data-dialog]");
  const body = document.querySelector("[data-dialog-body]");

  body.innerHTML = `
    <dl>
      <div><dt>Booking ID</dt><dd>${booking.id}</dd></div>
      <div><dt>Client</dt><dd>${booking.clientName} - ${booking.phone}</dd></div>
      <div><dt>Appointment</dt><dd>${booking.date} at ${to12Hour(booking.time)}</dd></div>
      <div><dt>Services</dt><dd>${booking.services.map((service) => service.name).join(", ")}</dd></div>
      <div><dt>Total</dt><dd>${formatPKR(booking.total)}</dd></div>
      <div><dt>Status</dt><dd>${booking.status}</dd></div>
    </dl>
  `;

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    alert(whatsappMessage(booking));
  }
}

function whatsappMessage(booking) {
  const serviceText = booking.services.map((service) => `${service.name} (${formatPKR(service.price)})`).join(", ");
  return [
    `Allure Salon booking request: ${booking.id}`,
    `Client: ${booking.clientName}`,
    `Phone: ${booking.phone}`,
    `Date/time: ${booking.date} ${to12Hour(booking.time)}`,
    `Stylist: ${booking.stylist}`,
    `Services: ${serviceText}`,
    `Estimated total: ${formatPKR(booking.total)}`,
    `Occasion: ${booking.occasion}`,
    booking.privateRoom ? "Private room requested: Yes" : "Private room requested: No",
    booking.consultation ? "Consultation call: Yes" : "Consultation call: No",
    booking.notes ? `Notes: ${booking.notes}` : ""
  ].filter(Boolean).join("\n");
}

function downloadCalendar(booking) {
  const start = new Date(`${booking.date}T${booking.time}:00`);
  const end = new Date(start.getTime() + booking.duration * 60000);
  const stamp = (date) => date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Allure Salon Demo//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@allure-demo.local`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:Allure Salon Appointment - ${booking.clientName}`,
    "LOCATION:Allure Salon & Spa, Tariq Market, F-10/2, Islamabad",
    `DESCRIPTION:${whatsappMessage(booking).replace(/\n/g, "\\n")}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${booking.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function exportCSV() {
  const bookings = getBookings();
  if (!bookings.length) {
    toast("No bookings to export yet.");
    return;
  }

  const headers = ["id", "status", "clientName", "phone", "email", "date", "time", "stylist", "occasion", "services", "total", "notes"];
  const rows = bookings.map((booking) => headers.map((key) => {
    const value = key === "services" ? booking.services.map((service) => service.name).join("; ") : booking[key] ?? "";
    return `"${String(value).replaceAll('"', '""')}"`;
  }).join(","));

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "allure-demo-bookings.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function resetSelection() {
  selectedServices = [];
  selectedTime = "";
  document.querySelector("#booking-form").reset();
  document.querySelector("#date").value = todayISO();
  renderAll();
}

function createIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function renderAll() {
  renderCategories();
  renderServices();
  renderTimes();
  renderSummary();
  renderBookings();
  createIcons();
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelector("#date").min = todayISO();
  document.querySelector("#date").value = todayISO();
  renderAll();

  const header = document.querySelector("[data-header]");
  const syncHeader = () => header.classList.toggle("is-solid", window.scrollY > 40);
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  document.querySelector("[data-nav-toggle]").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const nav = document.querySelector("[data-nav]");
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  });

  document.querySelector("[data-category-tabs]").addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    selectedCategory = button.dataset.category;
    renderCategories();
    renderServices();
  });

  document.querySelector("[data-service-grid]").addEventListener("click", (event) => {
    const button = event.target.closest("[data-service]");
    if (!button) return;
    const id = button.dataset.service;
    selectedServices = selectedServices.includes(id)
      ? selectedServices.filter((serviceId) => serviceId !== id)
      : [...selectedServices, id];
    renderServices();
    renderSummary();
  });

  document.querySelector(".booking-summary").addEventListener("click", (event) => {
    const remove = event.target.closest("[data-remove-service]");
    if (!remove) return;
    selectedServices = selectedServices.filter((id) => id !== remove.dataset.removeService);
    renderServices();
    renderSummary();
  });

  document.querySelector("[data-time-grid]").addEventListener("click", (event) => {
    const button = event.target.closest("[data-time]");
    if (!button || button.disabled) return;
    selectedTime = button.dataset.time;
    renderTimes();
    document.querySelector("#time-error").textContent = "";
  });

  document.querySelector("#date").addEventListener("change", () => {
    selectedTime = "";
    renderTimes();
  });

  document.querySelector("[data-clear-selection]").addEventListener("click", resetSelection);

  document.querySelectorAll("[data-package-service]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.packageService;
      if (!selectedServices.includes(id)) {
        selectedServices = [...selectedServices, id];
      }
      selectedCategory = "Bridal";
      renderAll();
      document.querySelector("#booking").scrollIntoView({ behavior: "smooth" });
      toast("Bridal package added to booking.");
    });
  });

  document.querySelector("#booking-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!validateBooking(form)) return;

    const booking = createBooking(form);
    const bookings = [booking, ...getBookings()];
    saveBookings(bookings);
    renderBookings();
    renderTimes();
    showConfirmation(booking);
    toast("Booking request saved locally.");
  });

  document.querySelector("[data-print-quote]").addEventListener("click", () => window.print());

  document.querySelector("[data-bookings-table]").addEventListener("click", (event) => {
    const statusButton = event.target.closest("[data-status]");
    const deleteButton = event.target.closest("[data-delete-booking]");
    const bookings = getBookings();

    if (statusButton) {
      const next = bookings.map((booking) => booking.id === statusButton.dataset.status
        ? { ...booking, status: statusButton.dataset.nextStatus }
        : booking);
      saveBookings(next);
      renderAll();
      toast(`Booking marked ${statusButton.dataset.nextStatus.toLowerCase()}.`);
    }

    if (deleteButton) {
      saveBookings(bookings.filter((booking) => booking.id !== deleteButton.dataset.deleteBooking));
      renderAll();
      toast("Booking deleted.");
    }
  });

  document.querySelector("[data-export-csv]").addEventListener("click", exportCSV);

  document.querySelector("[data-clear-bookings]").addEventListener("click", () => {
    if (!confirm("Clear all local demo bookings?")) return;
    saveBookings([]);
    renderAll();
    toast("Demo bookings cleared.");
  });

  document.querySelector("[data-close-dialog]").addEventListener("click", () => {
    document.querySelector("[data-dialog]").close();
  });

  document.querySelector("[data-copy-whatsapp]").addEventListener("click", async () => {
    if (!latestBooking) return;
    await navigator.clipboard.writeText(whatsappMessage(latestBooking));
    toast("WhatsApp message copied.");
  });

  document.querySelector("[data-calendar-download]").addEventListener("click", () => {
    if (!latestBooking) return;
    downloadCalendar(latestBooking);
  });
});
