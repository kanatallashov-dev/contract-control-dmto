const STORAGE_KEY = "dmto-contract-control-v1";

const statusMeta = {
  active: { label: "Действует", className: "status-active" },
  attention: { label: "Требует внимания", className: "status-attention" },
  overdue: { label: "Просрочен", className: "status-overdue" },
};

const dayTypeLabels = {
  holiday: "Праздник",
  transfer: "Перенос выходного",
  day_off: "Нерабочий день",
  working_day: "Рабочий день",
};

const defaultState = {
  currentRole: "admin",
  currentUserId: "u1",
  settings: {
    threshold: 60,
    dailyCheckTime: "09:00",
    inAppNotifications: true,
  },
  notificationReads: {},
  users: [
    { id: "u1", name: "Айдана Касымова", role: "admin", department: "ДМТО", active: true },
    { id: "u2", name: "Ерлан Садыков", role: "manager", department: "ДМТО", active: true },
    { id: "u3", name: "Мария Ли", role: "employee", department: "Закупки", active: true },
    { id: "u4", name: "Руслан Ахметов", role: "employee", department: "Снабжение", active: true },
    { id: "u5", name: "Нурия Омарова", role: "employee", department: "Логистика", active: true },
  ],
  contracts: [
    {
      id: "c1",
      number: "ДМТО-2026/014",
      supplier: "ТОО КазТехСнаб",
      responsibleId: "u3",
      startDate: "2026-01-15",
      endDate: "2026-10-30",
      plannedAction: "Подготовить решение о продлении",
      createdAt: "2026-01-15",
      updatedAt: "2026-08-11",
    },
    {
      id: "c2",
      number: "ДМТО-2025/091",
      supplier: "АО ЭнергоКомплект",
      responsibleId: "u4",
      startDate: "2025-07-01",
      endDate: "2026-07-31",
      plannedAction: "Закрыть обязательства и провести новый закуп",
      createdAt: "2025-07-01",
      updatedAt: "2026-08-11",
    },
    {
      id: "c3",
      number: "ДМТО-2026/032",
      supplier: "ТОО Qaz Logistics",
      responsibleId: "u5",
      startDate: "2026-05-04",
      endDate: "2027-03-31",
      plannedAction: "Контроль исполнения по графику",
      createdAt: "2026-05-04",
      updatedAt: "2026-08-11",
    },
    {
      id: "c4",
      number: "ДМТО-2026/047",
      supplier: "ТОО СервисПром",
      responsibleId: "u3",
      startDate: "2026-02-10",
      endDate: "2026-09-24",
      plannedAction: "Согласовать техническое задание на продление",
      createdAt: "2026-02-10",
      updatedAt: "2026-08-11",
    },
    {
      id: "c5",
      number: "ДМТО-2026/058",
      supplier: "АО KazBuild Materials",
      responsibleId: "u4",
      startDate: "2026-06-01",
      endDate: "2026-12-16",
      plannedAction: "Проверить потребность подразделений",
      createdAt: "2026-06-01",
      updatedAt: "2026-08-11",
    },
  ],
  calendar: [
    { id: "d1", date: "2026-01-01", name: "Новый год", type: "holiday", year: 2026 },
    { id: "d2", date: "2026-01-02", name: "Новый год", type: "holiday", year: 2026 },
    { id: "d3", date: "2026-03-09", name: "Международный женский день", type: "holiday", year: 2026 },
    { id: "d4", date: "2026-03-23", name: "Наурыз мейрамы", type: "holiday", year: 2026 },
    { id: "d5", date: "2026-05-01", name: "Праздник единства народа Казахстана", type: "holiday", year: 2026 },
    { id: "d6", date: "2026-05-07", name: "День защитника Отечества", type: "holiday", year: 2026 },
    { id: "d7", date: "2026-05-11", name: "День Победы", type: "holiday", year: 2026 },
    { id: "d8", date: "2026-07-06", name: "День столицы", type: "holiday", year: 2026 },
    { id: "d9", date: "2026-08-31", name: "День Конституции", type: "holiday", year: 2026 },
    { id: "d10", date: "2026-10-26", name: "День Республики", type: "holiday", year: 2026 },
    { id: "d11", date: "2026-12-16", name: "День Независимости", type: "holiday", year: 2026 },
  ],
};

let state = loadState();
let activeView = "dashboard";

const refs = {};

document.addEventListener("DOMContentLoaded", () => {
  bindRefs();
  bindEvents();
  populateStaticControls();
  render();
});

function bindRefs() {
  Object.assign(refs, {
    roleSelect: document.querySelector("#roleSelect"),
    userSelect: document.querySelector("#userSelect"),
    currentRoleLabel: document.querySelector("#currentRoleLabel"),
    viewTitle: document.querySelector("#viewTitle"),
    todayLabel: document.querySelector("#todayLabel"),
    resetDemoButton: document.querySelector("#resetDemoButton"),
    kpiGrid: document.querySelector("#kpiGrid"),
    attentionTable: document.querySelector("#attentionTable"),
    registryTable: document.querySelector("#registryTable"),
    searchInput: document.querySelector("#searchInput"),
    statusFilter: document.querySelector("#statusFilter"),
    employeeFilter: document.querySelector("#employeeFilter"),
    contractForm: document.querySelector("#contractForm"),
    contractResponsibleSelect: document.querySelector("#contractResponsibleSelect"),
    notificationsList: document.querySelector("#notificationsList"),
    markAllReadButton: document.querySelector("#markAllReadButton"),
    calendarForm: document.querySelector("#calendarForm"),
    calendarTable: document.querySelector("#calendarTable"),
    cancelCalendarEditButton: document.querySelector("#cancelCalendarEditButton"),
    settingsForm: document.querySelector("#settingsForm"),
    thresholdInput: document.querySelector("#thresholdInput"),
  });
}

function bindEvents() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  document.querySelectorAll("[data-open-view]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.openView));
  });

  refs.roleSelect.addEventListener("change", () => {
    state.currentRole = refs.roleSelect.value;
    const roleUser = state.users.find((user) => user.role === state.currentRole);
    if (roleUser) {
      state.currentUserId = roleUser.id;
    }
    saveState();
    populateStaticControls();
    ensureAllowedView();
    render();
  });

  refs.userSelect.addEventListener("change", () => {
    state.currentUserId = refs.userSelect.value;
    saveState();
    render();
  });

  [refs.searchInput, refs.statusFilter, refs.employeeFilter].forEach((control) => {
    control.addEventListener("input", render);
    control.addEventListener("change", render);
  });

  refs.contractForm.addEventListener("submit", handleContractSubmit);
  refs.calendarForm.addEventListener("submit", handleCalendarSubmit);
  refs.cancelCalendarEditButton.addEventListener("click", clearCalendarForm);
  refs.settingsForm.addEventListener("submit", handleSettingsSubmit);
  refs.markAllReadButton.addEventListener("click", markVisibleNotificationsRead);
  refs.resetDemoButton.addEventListener("click", resetDemoData);
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return cloneDefaultState();
  }

  try {
    return { ...cloneDefaultState(), ...JSON.parse(raw) };
  } catch {
    return cloneDefaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function populateStaticControls() {
  refs.roleSelect.innerHTML = `
    <option value="admin">Администратор</option>
    <option value="manager">Руководитель</option>
    <option value="employee">Сотрудник</option>
  `;
  refs.roleSelect.value = state.currentRole;

  const roleUsers = state.users.filter((user) => user.active && user.role === state.currentRole);
  refs.userSelect.innerHTML = roleUsers
    .map((user) => `<option value="${user.id}">${user.name}</option>`)
    .join("");
  if (!roleUsers.some((user) => user.id === state.currentUserId) && roleUsers[0]) {
    state.currentUserId = roleUsers[0].id;
  }
  refs.userSelect.value = state.currentUserId;

  const employeeOptions = [
    `<option value="all">Все сотрудники</option>`,
    ...getEmployees().map((user) => `<option value="${user.id}">${user.name}</option>`),
  ].join("");
  refs.employeeFilter.innerHTML = employeeOptions;
  refs.contractResponsibleSelect.innerHTML = getEmployees()
    .map((user) => `<option value="${user.id}">${user.name}</option>`)
    .join("");
}

function render() {
  const currentUser = getCurrentUser();
  const today = startOfToday();
  refs.todayLabel.textContent = `Сегодня: ${formatDate(toIsoDate(today))}`;
  refs.currentRoleLabel.textContent = `${roleLabel(state.currentRole)} · ${currentUser?.name ?? ""}`;
  refs.viewTitle.textContent = titleForView(activeView);
  refs.thresholdInput.value = state.settings.threshold;

  document.querySelectorAll(".admin-only").forEach((element) => {
    element.hidden = state.currentRole !== "admin";
  });

  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active-view"));
  document.querySelector(`#${activeView}View`).classList.add("active-view");
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === activeView);
  });

  const contracts = getVisibleContracts().map(enrichContract).sort(sortByEndDate);
  renderDashboard(contracts);
  renderRegistry(contracts);
  renderNotifications(contracts);
  renderCalendar();
}

function renderDashboard(contracts) {
  const attention = contracts.filter((contract) => contract.status === "attention");
  const overdue = contracts.filter((contract) => contract.status === "overdue");
  const nearest = contracts.find((contract) => contract.status !== "overdue");

  refs.kpiGrid.innerHTML = [
    kpiCard("Всего договоров", contracts.length),
    kpiCard("На контроле", attention.length),
    kpiCard("Просрочено", overdue.length),
    kpiCard("Ближайшее окончание", nearest ? formatDate(nearest.endDate) : "Нет"),
  ].join("");

  const attentionRows = contracts.filter((contract) => contract.status !== "active");
  refs.attentionTable.innerHTML = attentionRows.length
    ? attentionRows.map(contractRow).join("")
    : emptyRow("Нет договоров, требующих действий", 7);
}

function renderRegistry(contracts) {
  const search = refs.searchInput.value.trim().toLowerCase();
  const status = refs.statusFilter.value;
  const employee = refs.employeeFilter.value;
  refs.employeeFilter.disabled = state.currentRole === "employee";

  const filtered = contracts.filter((contract) => {
    const matchesSearch =
      !search ||
      contract.number.toLowerCase().includes(search) ||
      contract.supplier.toLowerCase().includes(search);
    const matchesStatus = status === "all" || contract.status === status;
    const matchesEmployee =
      state.currentRole === "employee" || employee === "all" || contract.responsibleId === employee;
    return matchesSearch && matchesStatus && matchesEmployee;
  });

  refs.registryTable.innerHTML = filtered.length
    ? filtered.map(registryRow).join("")
    : emptyRow("По выбранным условиям договоры не найдены", 8);

  if (state.currentRole === "employee") {
    refs.contractResponsibleSelect.value = state.currentUserId;
    refs.contractResponsibleSelect.disabled = true;
  } else {
    refs.contractResponsibleSelect.disabled = false;
  }
}

function renderNotifications(contracts) {
  const notifications = getNotifications(contracts);
  refs.notificationsList.innerHTML = notifications.length
    ? notifications.map(notificationCard).join("")
    : `<div class="empty-state">Активных оповещений нет</div>`;
}

function renderCalendar() {
  const isAdmin = state.currentRole === "admin";
  refs.calendarForm.hidden = !isAdmin;

  const rows = [...state.calendar]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((item) => {
      const actions = isAdmin
        ? `<div class="row-actions">
            <button class="icon-button" type="button" title="Редактировать" onclick="editCalendarDay('${item.id}')">✎</button>
            <button class="icon-button" type="button" title="Удалить" onclick="deleteCalendarDay('${item.id}')">×</button>
          </div>`
        : "";
      return `
        <tr>
          <td>${formatDate(item.date)}</td>
          <td>${item.year}</td>
          <td>${escapeHtml(item.name)}</td>
          <td>${dayTypeLabels[item.type]}</td>
          <td>${actions}</td>
        </tr>
      `;
    });

  refs.calendarTable.innerHTML = rows.length ? rows.join("") : emptyRow("Календарь пока пуст", 5);
}

function handleContractSubmit(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(refs.contractForm));
  if (data.endDate < data.startDate) {
    refs.contractForm.elements.endDate.setCustomValidity("Дата окончания не может быть раньше даты начала");
    refs.contractForm.elements.endDate.reportValidity();
    return;
  }
  refs.contractForm.elements.endDate.setCustomValidity("");

  const responsibleId = state.currentRole === "employee" ? state.currentUserId : data.responsibleId;
  const todayIso = toIsoDate(startOfToday());

  state.contracts.push({
    id: createId(),
    number: data.number.trim(),
    supplier: data.supplier.trim(),
    responsibleId,
    startDate: data.startDate,
    endDate: data.endDate,
    plannedAction: data.plannedAction.trim(),
    createdAt: todayIso,
    updatedAt: todayIso,
  });

  refs.contractForm.reset();
  saveState();
  render();
}

function handleCalendarSubmit(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(refs.calendarForm));
  const entry = {
    id: data.id || createId(),
    date: data.date,
    name: data.name.trim(),
    type: data.type,
    year: Number(data.date.slice(0, 4)),
  };

  const existingIndex = state.calendar.findIndex((item) => item.id === entry.id);
  if (existingIndex >= 0) {
    state.calendar[existingIndex] = entry;
  } else {
    state.calendar.push(entry);
  }

  clearCalendarForm();
  saveState();
  render();
}

function handleSettingsSubmit(event) {
  event.preventDefault();
  const threshold = Number(refs.thresholdInput.value);
  if (threshold < 1 || threshold > 365) {
    refs.thresholdInput.reportValidity();
    return;
  }

  state.settings.threshold = threshold;
  saveState();
  render();
}

function clearCalendarForm() {
  refs.calendarForm.reset();
  refs.calendarForm.elements.id.value = "";
}

function editCalendarDay(id) {
  const item = state.calendar.find((day) => day.id === id);
  if (!item) return;
  refs.calendarForm.elements.id.value = item.id;
  refs.calendarForm.elements.date.value = item.date;
  refs.calendarForm.elements.name.value = item.name;
  refs.calendarForm.elements.type.value = item.type;
}

function deleteCalendarDay(id) {
  state.calendar = state.calendar.filter((day) => day.id !== id);
  saveState();
  render();
}

function markVisibleNotificationsRead() {
  getNotifications(getVisibleContracts().map(enrichContract)).forEach((notification) => {
    state.notificationReads[notification.id] = true;
  });
  saveState();
  render();
}

function resetDemoData() {
  state = cloneDefaultState();
  localStorage.removeItem(STORAGE_KEY);
  populateStaticControls();
  ensureAllowedView();
  render();
}

function switchView(view) {
  activeView = view;
  ensureAllowedView();
  render();
}

function ensureAllowedView() {
  if (state.currentRole !== "admin" && ["calendar", "settings"].includes(activeView)) {
    activeView = "dashboard";
  }
}

function getVisibleContracts() {
  if (state.currentRole !== "employee") {
    return state.contracts;
  }
  return state.contracts.filter((contract) => contract.responsibleId === state.currentUserId);
}

function enrichContract(contract) {
  const remainingDays = workingDaysBetween(startOfToday(), parseLocalDate(contract.endDate));
  let status = "active";
  if (parseLocalDate(contract.endDate) < startOfToday()) {
    status = "overdue";
  } else if (remainingDays <= state.settings.threshold) {
    status = "attention";
  }

  return {
    ...contract,
    remainingDays,
    status,
    responsibleName: getUserName(contract.responsibleId),
  };
}

function getNotifications(contracts) {
  return contracts
    .filter((contract) => contract.status === "attention" || contract.status === "overdue")
    .map((contract) => {
      const id = `n-${contract.id}-${contract.status}`;
      const daysText =
        contract.status === "overdue"
          ? "Срок действия договора истёк."
          : `До окончания осталось ${contract.remainingDays} рабочих дней.`;
      return {
        id,
        contract,
        read: Boolean(state.notificationReads[id]),
        text: `Договор № ${contract.number} заканчивается. Поставщик: ${contract.supplier}. Дата окончания: ${formatDate(contract.endDate)}. ${daysText} Необходимо принять решение по дальнейшим действиям.`,
      };
    });
}

function workingDaysBetween(startDate, endDate) {
  if (endDate < startDate) {
    return -workingDaysBetween(endDate, startDate);
  }

  let count = 0;
  const cursor = addDays(startDate, 1);
  while (cursor <= endDate) {
    if (isWorkingDay(cursor)) {
      count += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

function isWorkingDay(date) {
  const iso = toIsoDate(date);
  const override = state.calendar.find((item) => item.date === iso);
  if (override?.type === "working_day") {
    return true;
  }
  if (override && ["holiday", "transfer", "day_off"].includes(override.type)) {
    return false;
  }
  const day = date.getDay();
  return day !== 0 && day !== 6;
}

function kpiCard(label, value) {
  return `<article class="kpi-card"><span>${label}</span><strong>${value}</strong></article>`;
}

function registryRow(contract) {
  return `
    <tr>
      <td>${escapeHtml(contract.number)}</td>
      <td>${escapeHtml(contract.supplier)}</td>
      <td>${escapeHtml(contract.responsibleName)}</td>
      <td>${formatDate(contract.startDate)}</td>
      <td>${formatDate(contract.endDate)}</td>
      <td>${contract.remainingDays}</td>
      <td>${statusPill(contract.status)}</td>
      <td>${escapeHtml(contract.plannedAction)}</td>
    </tr>
  `;
}

function contractRow(contract) {
  return `
    <tr>
      <td>${escapeHtml(contract.number)}</td>
      <td>${escapeHtml(contract.supplier)}</td>
      <td>${escapeHtml(contract.responsibleName)}</td>
      <td>${formatDate(contract.endDate)}</td>
      <td>${contract.remainingDays}</td>
      <td>${statusPill(contract.status)}</td>
      <td>${escapeHtml(contract.plannedAction)}</td>
    </tr>
  `;
}

function notificationCard(notification) {
  const status = notification.contract.status;
  return `
    <article class="notification-card ${status === "overdue" ? "overdue" : ""}">
      <div class="notification-meta">
        ${statusPill(status)}
        <span class="read-pill">${notification.read ? "Прочитано" : "Новое"}</span>
        <span>${escapeHtml(notification.contract.responsibleName)}</span>
      </div>
      <p>${escapeHtml(notification.text)}</p>
    </article>
  `;
}

function statusPill(status) {
  const meta = statusMeta[status];
  return `<span class="status-pill ${meta.className}">${meta.label}</span>`;
}

function emptyRow(text, colspan) {
  return `<tr><td class="empty-state" colspan="${colspan}">${text}</td></tr>`;
}

function getCurrentUser() {
  return state.users.find((user) => user.id === state.currentUserId);
}

function getEmployees() {
  return state.users.filter((user) => user.role === "employee" && user.active);
}

function getUserName(id) {
  return state.users.find((user) => user.id === id)?.name ?? "Не назначен";
}

function roleLabel(role) {
  return {
    admin: "Администратор",
    manager: "Руководитель",
    employee: "Сотрудник",
  }[role];
}

function titleForView(view) {
  return {
    dashboard: "Главный экран",
    registry: "Реестр договоров",
    notifications: "Оповещения",
    calendar: "Производственный календарь",
    settings: "Настройки системы",
  }[view];
}

function sortByEndDate(a, b) {
  return a.endDate.localeCompare(b.endDate);
}

function parseLocalDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  if (!value || value === "Нет") return value;
  const date = typeof value === "string" ? parseLocalDate(value) : value;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function cloneDefaultState() {
  if (globalThis.structuredClone) {
    return structuredClone(defaultState);
  }
  return JSON.parse(JSON.stringify(defaultState));
}
