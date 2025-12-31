let currentUser = null;
const root = document.getElementById("root");

document.addEventListener("DOMContentLoaded", () => {
  const savedUser = localStorage.getItem("currentUser");
  if (savedUser) currentUser = JSON.parse(savedUser);
  renderApp();
});

/* App routing */
function renderApp() {
  if (!currentUser) return renderLoginPage();
  if (currentUser.role === "admin") return renderAdminDashboard();
  return renderEmployeeDashboard();
}

/* Login */
function handleLogin(employeeId) {
  const employee = window.employeeData.find(emp => emp.id === employeeId.trim());
  if (!employee) {
    showToast("Por favor verifique su ID. No encontrado.", "error", "#login-toast");
    return false;
  }
  currentUser = { ...employee };
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  renderApp();
  return true;
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  renderApp();
}

function renderLoginPage() {
  root.innerHTML = `
    <div class="container">
      <div class="card" style="max-width:480px;margin:5rem auto;">
        <div style="text-align:center;margin-bottom:1rem;">
          <div style="width:64px;height:64px;background:linear-gradient(to right,#3b82f6,#4f46e5);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;">📅</div>
          <h1>Sistema de Vacaciones</h1>
          <p>Ingrese con su ID de empleado</p>
        </div>
        <label for="employeeId">ID de Empleado</label>
        <input id="employeeId" class="input" type="text" placeholder="Ej: 1001-01 o ADMIN001"/>
        <button class="button primary" style="margin-top:.75rem;" id="loginBtn">Iniciar Sesión</button>
        <div id="login-toast"></div>
        <div style="margin-top:1rem;padding:1rem;background:#eff6ff;border:1px solid #bfdbfe;border-radius:.5rem;">
          <p style="color:#1e40af;font-weight:600;">💡 IDs de ejemplo:</p>
          <ul style="color:#1e3a8a;font-size:.95rem;margin-top:.5rem;">
            <li>• ADMIN001 (Gerente General)</li>
            <li>• GE001 (Gerencia Estatal)</li>
            <li>• 1001-01 (Sucursal)</li>
          </ul>
        </div>
      </div>
    </div>
  `;
  document.getElementById("loginBtn").addEventListener("click", () => {
    const id = document.getElementById("employeeId").value;
    if (!id.trim()) return showToast("Por favor ingrese su ID de empleado", "error", "#login-toast");
    handleLogin(id);
  });
}

/* Admin dashboard */
function renderAdminDashboard() {
  const requests = getRequests();
  root.innerHTML = `
    <header class="header">
      <div class="container header-inner">
        <div style="display:flex;align-items:center;gap:.75rem;">
          <div style="width:40px;height:40px;background:linear-gradient(to right,#2563eb,#4f46e5);border-radius:.5rem;display:flex;align-items:center;justify-content:center;color:#fff;">📊</div>
          <h2>Panel de Administración</h2>
        </div>
        <button class="button outline" onclick="handleLogout()">Cerrar Sesión</button>
      </div>
    </header>

    <main class="container">
      <div class="card">
        <h3>Estadísticas</h3>
        <div id="admin-statistics"></div>
      </div>
      <div class="card">
        <h3>Solicitudes de Vacaciones</h3>
        <div id="vacation-table"></div>
      </div>
    </main>
  `;

  renderAdminStatistics(requests, window.employeeData);
  renderVacationTable(requests);
}

/* Employee dashboard */
function renderEmployeeDashboard() {
  const savedRequests = getRequests();
  const myRequest = savedRequests.find(r => r.employeeId === currentUser.id) || null;

  root.innerHTML = `
    <header class="header">
      <div class="container header-inner">
        <div style="display:flex;align-items:center;gap:.75rem;">
          <div style="width:40px;height:40px;background:linear-gradient(to right,#2563eb,#4f46e5);border-radius:.5rem;display:flex;align-items:center;justify-content:center;color:#fff;">🗓️</div>
          <h2>Mi Panel de Vacaciones</h2>
        </div>
        <button class="button outline" onclick="handleLogout()">Cerrar Sesión</button>
      </div>
    </header>

    <main class="container">
      <div class="card">
        <h3>Información del Empleado</h3>
        <div class="grid grid-2">
          <div class="card"><strong>Nombre:</strong> ${currentUser.name}</div>
          <div class="card"><strong>Puesto:</strong> ${currentUser.position}</div>
          <div class="card"><strong>Sucursal:</strong> ${currentUser.branch}</div>
          <div class="card"><strong>Departamento:</strong> ${currentUser.department}</div>
        </div>
      </div>

      <div class="calendar-container">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.75rem;">
          <div>
            <h3 style="margin:0;">Calendario de Vacaciones</h3>
            <div style="font-size:.8rem;color:#6b7280;margin-top:.25rem;">
              <span style="background:#eff6ff;padding:.2rem .4rem;border-radius:.3rem;color:#2563eb;">P1: 16 Ene 26 - 15 Jun 26</span>
              <span style="background:#f5f3ff;padding:.2rem .4rem;border-radius:.3rem;color:#7c3aed;margin-left:.5rem;">P2: 16 Jun 26 - 15 Ene 27</span>
            </div>
          </div>
        </div>
        <div id="vacation-calendar"></div>
      </div>

      <div class="card">
        <h3>Solicitud de Vacaciones</h3>
        <div id="vacation-form"></div>
      </div>
    </main>
  `;

  renderVacationCalendar(currentUser);
  renderVacationRequestForm(currentUser, requestSubmitHandler, myRequest);
}

function requestSubmitHandler(request) {
  const requests = getRequests();
  const existingIndex = requests.findIndex(r => r.employeeId === request.employeeId);
  if (existingIndex >= 0) requests[existingIndex] = request; else requests.push(request);
  localStorage.setItem("vacationRequests", JSON.stringify(requests));
  showToast("Solicitud enviada exitosamente.", "success", "#vacation-form");
  renderEmployeeDashboard();
}

/* Utilities */
function getRequests() {
  return JSON.parse(localStorage.getItem("vacationRequests")) || [];
}
function showToast(message, type = "success", containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  container.innerHTML = `<div class="toast ${type}">${message}</div>`;
}

/* AdminStatistics (HTML+JS) */
function renderAdminStatistics(requests, employees) {
  const totalEmployees = employees.filter(emp => emp.role === "employee").length;
  const employeesWithRequests = new Set(requests.map(req => req.employeeId)).size;
  const approvedRequests = requests.filter(req => req.status === "approved").length;
  const totalDaysRequested = requests
    .filter(req => req.status === "approved")
    .reduce((sum, req) => sum + (req.dates?.length || 0), 0);

  const container = document.getElementById("admin-statistics");
  container.innerHTML = `
    <div class="grid">
      ${[
        { title:"Total de Empleados", value:totalEmployees, color:"#2563eb" },
        { title:"Empleados con Solicitudes", value:employeesWithRequests, color:"#7e22ce" },
        { title:"Solicitudes Aprobadas", value:approvedRequests, color:"#16a34a" },
        { title:"Total Días Utilizados", value:totalDaysRequested, color:"#ea580c" }
      ].map(stat => `
        <div class="card" style="text-align:center;">
          <div style="width:48px;height:48px;border-radius:.5rem;background:${stat.color};margin:0 auto .5rem;display:flex;align-items:center;justify-content:center;color:#fff;">★</div>
          <div style="font-size:.9rem;color:#6b7280;">${stat.title}</div>
          <div style="font-size:1.75rem;font-weight:800;color:${stat.color};">${stat.value}</div>
        </div>
      `).join("")}
    </div>
  `;
}

/* AdminVacationTable (HTML+JS) */
function renderVacationTable(requests) {
  const container = document.getElementById("vacation-table");
  if (!requests || requests.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:2rem;">
        <div style="font-size:3rem;color:#d1d5db;">📅</div>
        <p style="color:#6b7280;font-size:1.1rem;">No hay solicitudes para mostrar</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <table class="table">
      <thead>
        <tr>
          <th>Empleado</th>
          <th>Puesto</th>
          <th>Sucursal</th>
          <th>Departamento</th>
          <th>Fechas</th>
          <th>Días</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        ${requests.map(req => `
          <tr>
            <td>${req.employeeName}</td>
            <td>${req.position}</td>
            <td>${req.branch}</td>
            <td>${req.department}</td>
            <td>${req.startDate} hasta ${req.endDate}</td>
            <td><span class="badge" style="background:#dbeafe;color:#1e40af;border-color:#93c5fd;">${(req.dates||[]).length} días</span></td>
            <td><span class="badge ${req.status}">${req.status === "pending" ? "Pendiente" : req.status === "approved" ? "Aprobada" : "Rechazada"}</span></td>
            <td>
              ${req.status === "pending" ? `
                <button class="button success" onclick="approveRequest('${req.id}')">Aprobar</button>
                <button class="button danger" onclick="rejectRequest('${req.id}')">Rechazar</button>
              ` : ""}
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function approveRequest(id) {
  let requests = getRequests();
  requests = requests.map(r => r.id === id ? { ...r, status: "approved" } : r);
  localStorage.setItem("vacationRequests", JSON.stringify(requests));
  renderAdminDashboard();
}

function rejectRequest(id) {
  let requests = getRequests();
  requests = requests.map(r => r.id === id ? { ...r, status: "rejected" } : r);
  localStorage.setItem("vacationRequests", JSON.stringify(requests));
  renderAdminDashboard();
}

/* VacationCalendar (HTML+JS) */
function renderVacationCalendar(user) {
  const container = document.getElementById("vacation-calendar");

  const monthsData = [
    { name:"Enero", year:2026, days:31 },
    { name:"Febrero", year:2026, days:28 },
    { name:"Marzo", year:2026, days:31 },
    { name:"Abril", year:2026, days:30 },
    { name:"Mayo", year:2026, days:31 },
    { name:"Junio", year:2026, days:30 },
    { name:"Julio", year:2026, days:31 },
    { name:"Agosto", year:2026, days:31 },
    { name:"Septiembre", year:2026, days:30 },
    { name:"Octubre", year:2026, days:31 },
    { name:"Noviembre", year:2026, days:30 },
    { name:"Diciembre", year:2026, days:31 },
    { name:"Enero", year:2027, days:15 }
  ];

  let currentMonthIndex = 0;
  const allRequests = getRequests();
  const myRequest = allRequests.find(r => r.employeeId === user.id) || null;
  const selectedDates = myRequest?.dates || [];

  function isDateUnavailable(date) {
    return allRequests.some(req =>
      req.branch === user.branch &&
      req.employeeId !== user.id &&
      req.status === "approved" &&
      (req.dates || []).includes(date)
    );
  }

  function getDaysInMonth(monthIndex) {
    const days = [];
    const month = monthsData[monthIndex];
    const realMonth = monthIndex % 12 + 1;

    for (let i = 1; i <= month.days; i++) {
      let isValidDay = true;
      if (monthIndex === 0 && i < 16) isValidDay = false;   // antes de 16 Ene 2026
      if (monthIndex === 12 && i > 15) isValidDay = false;  // después de 15 Ene 2027
      const dateStr = `${month.year}-${String(realMonth).padStart(2,"0")}-${String(i).padStart(2,"0")}`;
      days.push({
        day: i,
        date: dateStr,
        isSelected: selectedDates.includes(dateStr),
        isUnavailable: isDateUnavailable(dateStr),
        isValid: isValidDay
      });
    }
    return days;
  }

  function renderMonth() {
    const month = monthsData[currentMonthIndex];
    const days = getDaysInMonth(currentMonthIndex);

    container.innerHTML = `
      <div class="calendar-header">
        <button class="button outline" id="prevMonth" ${currentMonthIndex===0?"disabled":""}>◀</button>
        <h3 style="margin:0;">${month.name} <span style="color:#2563eb">${month.year}</span></h3>
        <button class="button outline" id="nextMonth" ${currentMonthIndex===monthsData.length-1?"disabled":""}>▶</button>
      </div>
      <div class="calendar-grid">
        ${["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"].map(d=>`<div class="calendar-weekday">${d}</div>`).join("")}
        ${days.map(d => `
          <div class="day-cell ${!d.isValid ? "invalid" : d.isSelected ? "selected" : d.isUnavailable ? "unavailable" : ""}">
            ${d.day}
          </div>
        `).join("")}
      </div>
      <div class="legend">
        <div class="legend-item"><div class="legend-box" style="background:#22c55e"></div><span>Mis fechas</span></div>
        <div class="legend-item"><div class="legend-box" style="background:#fee2e2;border:1px solid #fecaca;"></div><span>Ocupado (Mi Sucursal)</span></div>
        <div class="legend-item"><div class="legend-box" style="background:#fff;border:1px solid #e5e7eb"></div><span>Disponible</span></div>
        <div class="legend-item"><div class="legend-box" style="background:#f3f4f6"></div><span>Fuera de período</span></div>
      </div>
    `;

    document.getElementById("prevMonth")?.addEventListener("click", () => {
      if (currentMonthIndex > 0) { currentMonthIndex--; renderMonth(); }
    });
    document.getElementById("nextMonth")?.addEventListener("click", () => {
      if (currentMonthIndex < monthsData.length - 1) { currentMonthIndex++; renderMonth(); }
    });
  }

  renderMonth();
}

/* VacationRequestForm (HTML+JS) */
function renderVacationRequestForm(user, onSubmit, existingRequest) {
  const root = document.getElementById("vacation-form");

  let startDate = existingRequest?.dates?.[0] || "";
  let endDate = existingRequest?.dates?.slice(-1)[0] || "";

  root.innerHTML = `
    <form id="vrForm">
      ${existingRequest?.status === "approved" ? `
        <div class="toast" style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;">
          <strong>Advertencia:</strong> Vacaciones aprobadas no pueden modificarse sin gerencia.
        </div>` : ""}
      ${existingRequest?.status === "pending" ? `
        <div class="toast" style="background:#dbeafe;color:#1e40af;border:1px solid #93c5fd;">
          <strong>Solicitud Pendiente:</strong> En espera de aprobación.
        </div>` : ""}

      <div style="display:grid;gap:1rem;grid-template-columns:repeat(2,1fr);">
        <div>
          <label>Fecha de Inicio</label>
          <input class="input" id="startDate" type="date" min="2026-01-16" max="2027-01-15" value="${startDate}" ${existingRequest?.status==="approved"?"disabled":""}/>
        </div>
        <div>
          <label>Fecha de Fin</label>
          <input class="input" id="endDate" type="date" min="2026-01-16" max="2027-01-15" value="${endDate}" ${existingRequest?.status==="approved"?"disabled":""}/>
        </div>
      </div>

      <div id="errorList" style="margin-top:.75rem;"></div>

      <div class="card" style="background:#eff6ff;border:1px solid #bfdbfe;">
        <strong>Reglas actualizadas:</strong>
        <ul style="margin:.5rem 0 .25rem .75rem;">
          <li>Máximo 5 días consecutivos.</li>
          <li>Restricciones solo dentro de la misma sucursal.</li>
          <li>No coincidir con alguien del mismo departamento en la sucursal.</li>
          <li>En sucursales multipersonales, siempre debe quedar personal operativo.</li>
          <li>Periodo válido: 16 Ene 2026 – 15 Ene 2027.</li>
        </ul>
      </div>

      <button class="button primary" type="submit" ${existingRequest?.status==="approved"?"disabled":""} style="margin-top:.75rem;">
        ${existingRequest?.status==="approved"?"Vacaciones Aprobadas":"Enviar Solicitud"}
      </button>
    </form>
  `;

  document.getElementById("vrForm").addEventListener("submit", e => {
    e.preventDefault();
    startDate = document.getElementById("startDate").value;
    endDate = document.getElementById("endDate").value;

    if (!startDate || !endDate) return setErrors(["Por favor seleccione las fechas de inicio y fin"]);
    if (new Date(startDate) > new Date(endDate)) return setErrors(["La fecha de inicio debe ser anterior a la fecha de fin"]);

    const dates = getDatesBetween(startDate, endDate);
    const validationErrors = validateRequest(user, dates);

    if (validationErrors.length > 0) return setErrors(validationErrors);

    clearErrors();

    const request = {
      id: existingRequest?.id || `req-${Date.now()}`,
      employeeId: user.id,
      employeeName: user.name,
      position: user.position,
      branch: user.branch,
      department: user.department,
      branchType: user.branchType,
      dates,
      startDate,
      endDate,
      status: "pending",
      submittedAt: new Date().toISOString()
    };
    onSubmit(request);
  });

  function setErrors(errors) {
    document.getElementById("errorList").innerHTML = `
      <div class="toast error">
        <strong>Errores de validación:</strong>
        <ul style="margin:.5rem 0 .25rem .75rem;">${errors.map(e=>`<li>${e}</li>`).join("")}</ul>
      </div>
    `;
  }
  function clearErrors() {
    document.getElementById("errorList").innerHTML = "";
  }
}

function getDatesBetween(start, end) {
  const dates = [];
  const startD = new Date(start);
  const endD = new Date(end);
  for (let d = new Date(startD); d <= endD; d.setDate(d.getDate() + 1)) {
    dates.push(new Date(d).toISOString().split('T')[0]);
  }
  return dates;
}

function validateRequest(user, dates) {
  const validationErrors = [];
  const allRequests = getRequests();

  if (dates.length > 5) validationErrors.push("No puede solicitar más de 5 días consecutivos");

  const validStart = new Date("2026-01-16");
  const validEnd = new Date("2027-01-15");
  const isRangeValid = dates.every(date => {
    const d = new Date(date);
    return d >= validStart && d <= validEnd;
  });
  if (!isRangeValid) validationErrors.push("Las fechas deben estar dentro del periodo: 16 Ene 2026 - 15 Ene 2027");

  const sameBranchApproved = allRequests.filter(req =>
    req.branch === user.branch &&
    req.employeeId !== user.id &&
    req.status === "approved"
  );

  const sameDeptOverlap = sameBranchApproved.filter(req => req.department === user.department)
    .some(req => (req.dates || []).some(date => dates.includes(date)));
  if (sameDeptOverlap) validationErrors.push("Un compañero de su departamento (en su misma sucursal) ya tiene vacaciones en estas fechas");

  if (user.branchType === "multipersonal") {
    const branchEmployees = window.employeeData.filter(emp => emp.branch === user.branch);
    const wouldBeAllAbsent = dates.some(date => {
      const absentCount = sameBranchApproved.filter(req => (req.dates || []).includes(date)).length;
      return (absentCount + 1) >= branchEmployees.length;
    });
    if (wouldBeAllAbsent) validationErrors.push("No todo el personal de la sucursal puede estar ausente simultáneamente");
  }

  return validationErrors;
}
