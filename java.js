/* INVENTARIO ARROCERO GUAYAS */
const DEMO_USER = "T-001";
const DEMO_PASSWORD = "arroz2009";
const MAX_ATTEMPTS = 3;
const LOCKOUT_TIME = 30;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function setTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  localStorage.setItem("arroz-theme", theme);
  $$("#themeToggle").forEach(btn => {
    btn.textContent = theme === "dark" ? "☀" : "☾";
  });
}

setTheme(localStorage.getItem("arroz-theme") || "light");

$$("#themeToggle").forEach(btn => {
  btn.addEventListener("click", () => {
    setTheme(document.body.classList.contains("dark") ? "light" : "dark");
  });
});

/* DATOS DE DEMOSTRACIÓN */
const seed = {
  cultivo: [
    {lote:"L-01",sector:"Naranjal Norte",hectareas:12.5,variedad:"INIAP-14",fecha:"2024-01-08",estadio:"Llenado de grano",responsable:"Carlos Vélez",observaciones:""},
    {lote:"L-02",sector:"Balzar Centro",hectareas:8,variedad:"FL-EdgarroZ 67",fecha:"2024-01-15",estadio:"Floración",responsable:"Andrés Morán",observaciones:""},
    {lote:"L-03",sector:"Yaguachi",hectareas:15.3,variedad:"INIAP-11",fecha:"2023-12-20",estadio:"Maduración",responsable:"Rosa Guamán",observaciones:""},
    {lote:"L-04",sector:"Milagro Sur",hectareas:6.8,variedad:"INIAP-14",fecha:"2024-02-01",estadio:"Macollamiento",responsable:"Luis Arias",observaciones:""}
  ],
  cosecha: [
    {lote:"L-05",fecha:"2024-01-10",toneladas:52.4,humedad:22.5,calidad:"Extra",destino:"Piladora El Triunfo"},
    {lote:"L-06",fecha:"2024-01-05",toneladas:36.8,humedad:24.1,calidad:"Primera",destino:"Exportadora Guayas"},
    {lote:"L-07",fecha:"2023-12-28",toneladas:64.3,humedad:21.8,calidad:"Extra",destino:"Piladora San Carlos"}
  ],
  mantenimiento: [
    {fecha:"2024-01-12",equipo:"Tractor John Deere",actividad:"Cambio de aceite",responsable:"Luis Arias",costo:450,estado:"Completado"},
    {fecha:"2024-01-16",equipo:"Bomba de agua",actividad:"Revisión general",responsable:"Carlos Vélez",costo:300,estado:"Completado"},
    {fecha:"2024-01-20",equipo:"Cosechadora",actividad:"Ajuste de motor",responsable:"Andrés Morán",costo:600,estado:"Completado"},
    {fecha:"2024-02-02",equipo:"Tractor Massey",actividad:"Cambio de filtros",responsable:"Luis Arias",costo:400,estado:"Pendiente"}
  ],
  transporte: [
    {fecha:"2024-02-01",vehiculo:"GSA-2041",conductor:"Pedro Vera",lote:"L-05",destino:"Piladora El Triunfo",estado:"En tránsito"},
    {fecha:"2024-01-28",vehiculo:"GBC-1182",conductor:"Mario León",lote:"L-06",destino:"Exportadora Guayas",estado:"Entregado"},
    {fecha:"2024-01-25",vehiculo:"GSC-3309",conductor:"José Ponce",lote:"L-07",destino:"Piladora San Carlos",estado:"Entregado"},
    {fecha:"2024-01-21",vehiculo:"GBA-8820",conductor:"Ana Ruiz",lote:"L-08",destino:"Bodega central",estado:"Entregado"}
  ]
};

let data = {};
let activeType = "cultivo";
let editingIndex = null;

/* FUNCIONES DE DATOS */
function cloneSeed() {
  return JSON.parse(JSON.stringify(seed));
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem("arroz-data"));
    const valid = saved &&
      ["cultivo","cosecha","mantenimiento","transporte"].every(
        key => Array.isArray(saved[key])
      );

    data = valid ? saved : cloneSeed();
  } catch {
    data = cloneSeed();
  }
}

function saveData() {
  localStorage.setItem("arroz-data", JSON.stringify(data));
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function badge(text) {
  const styles = {
    "Llenado de grano":"yellow",
    "Floración":"purple",
    "Maduración":"orange",
    "Macollamiento":"green",
    "Germinación":"blue",
    "Extra":"green",
    "Primera":"blue",
    "Segunda":"yellow",
    "En tránsito":"yellow",
    "Entregado":"green",
    "Completado":"green",
    "Pendiente":"orange"
  };

  return `<span class="status ${styles[text] || "blue"}">${escapeHTML(text)}</span>`;
}

function row(values) {
  return `<tr>${values.map(v => `<td>${v}</td>`).join("")}</tr>`;
}

/* CONFIGURACIÓN DE TABLAS */
const tableConfigs = {
  cultivo: ["lote","sector","hectareas","variedad","fecha","estadio","responsable"],
  cosecha: ["lote","fecha","toneladas","humedad","calidad","destino"],
  mantenimiento: ["fecha","equipo","actividad","responsable","costo","estado"],
  transporte: ["fecha","vehiculo","conductor","lote","destino","estado"]
};

/* TABLAS, BÚSQUEDA Y FILTROS */
function renderTables() {
  Object.keys(tableConfigs).forEach(type => {
    const query = ($(`[data-search="${type}"]`)?.value || "").toLowerCase();
    const filter = $(`[data-filter="${type}"]`)?.value || "";

    const records = data[type]
      .map((item,index) => ({item,index}))
      .filter(({item}) => {
        const matchesSearch = Object.values(item)
          .join(" ")
          .toLowerCase()
          .includes(query);

        const statusField = type === "cultivo" ? "estadio" :
          type === "cosecha" ? "calidad" : "estado";

        const matchesFilter = !filter || item[statusField] === filter;

        return matchesSearch && matchesFilter;
      });

    const tbody = $(`#table-${type}`);
    if (!tbody) return;

    tbody.innerHTML = records.length
      ? records.map(({item,index}) => {
          const cells = tableConfigs[type].map(key => {
            if (["estadio","calidad","estado"].includes(key)) {
              return badge(item[key]);
            }
            if (key === "hectareas") return `${escapeHTML(item[key])} ha`;
            if (key === "toneladas") return `${escapeHTML(item[key])} t`;
            if (key === "humedad") return `${escapeHTML(item[key])}%`;
            if (key === "costo") return `$${Number(item[key]).toFixed(2)}`;
            return escapeHTML(item[key]);
          });

          return `<tr>
            ${cells.map(v => `<td>${v}</td>`).join("")}
            <td>
              <div class="action-cell">
                <button class="action-btn edit" type="button"
                  data-action="edit" data-index="${index}">✎ Editar</button>
                <button class="action-btn delete" type="button"
                  data-action="delete" data-index="${index}">✕ Eliminar</button>
              </div>
            </td>
          </tr>`;
        }).join("")
      : `<tr><td class="empty-row" colspan="${tableConfigs[type].length + 1}">
          No hay registros para mostrar.
        </td></tr>`;

    const count = $(`#count-${type}`);
    if (count) count.textContent = `${records.length} registro(s)`;
  });
}

/* INDICADORES KPI Y RESUMEN */
function renderSummary() {
  const hectares = data.cultivo.reduce(
    (sum,item) => sum + Number(item.hectareas || 0), 0
  );

  const tons = data.cosecha.reduce(
    (sum,item) => sum + Number(item.toneladas || 0), 0
  );

  const cost = data.mantenimiento.reduce(
    (sum,item) => sum + Number(item.costo || 0), 0
  );

  $("#statHectares").innerHTML = `${hectares.toFixed(1)} <small>ha</small>`;
  $("#statLots").textContent = `${data.cultivo.length} lotes registrados`;

  $("#statTons").innerHTML = `${tons.toFixed(1)} <small>t</small>`;
  $("#statHarvests").textContent = `${data.cosecha.length} cosechas registradas`;

  $("#statCost").textContent = `$${cost.toFixed(0)}`;
  $("#statMaint").textContent = `${data.mantenimiento.length} intervenciones`;

  $("#statTransport").textContent = data.transporte.length;
  $("#statTransit").textContent =
    `${data.transporte.filter(x => x.estado === "En tránsito").length} en tránsito`;

  /* KPI: humedad promedio */
  const humidity = data.cosecha.length
    ? data.cosecha.reduce((sum,x) => sum + Number(x.humedad || 0), 0) / data.cosecha.length
    : 0;

  /* KPI: producción promedio */
  const averageTons = data.cosecha.length
    ? tons / data.cosecha.length
    : 0;

  /* KPI: mantenimientos pendientes */
  const pending = data.mantenimiento.filter(
    x => x.estado === "Pendiente"
  ).length;

  /* KPI: entregas completadas */
  const delivered = data.transporte.filter(
    x => x.estado === "Entregado"
  ).length;

  const deliveryRate = data.transporte.length
    ? (delivered / data.transporte.length) * 100
    : 0;

  $("#kpiHumidity").textContent = `${humidity.toFixed(1)}%`;
  $("#kpiAverageTons").textContent = `${averageTons.toFixed(1)} t`;
  $("#kpiPending").textContent = pending;
  $("#kpiDelivered").textContent = delivered;
  $("#kpiDeliveryRate").textContent =
    `${deliveryRate.toFixed(0)}% de entregas realizadas`;

  /* Tarjetas de lotes */
  $("#lotGrid").innerHTML = data.cultivo.slice(0,8).map(x => `
    <article class="lot-card">
      <div class="lot-top">
        <span class="lot-code">${escapeHTML(x.lote)}</span>
        ${badge(x.estadio)}
      </div>
      <div class="lot-sector">${escapeHTML(x.sector)}</div>
      <div class="lot-meta">
        ${escapeHTML(x.variedad)} · ${Number(x.hectareas).toFixed(1)} ha ·
        ${escapeHTML(x.responsable)}
      </div>
      <div class="lot-date">Siembra<br>${escapeHTML(x.fecha)}</div>
    </article>
  `).join("") || `<p class="muted">Todavía no hay lotes registrados.</p>`;

  /* Cosechas recientes */
  $("#recentHarvests").innerHTML = data.cosecha.slice(-5).reverse().map(x =>
    row([
      escapeHTML(x.lote),
      escapeHTML(x.fecha),
      escapeHTML(x.toneladas),
      `${escapeHTML(x.humedad)}%`,
      badge(x.calidad),
      escapeHTML(x.destino)
    ])
  ).join("") || `<tr><td colspan="6" class="empty-row">Sin cosechas registradas.</td></tr>`;
}

function refresh() {
  renderTables();
  renderSummary();
}

/* CAMPOS DE LOS FORMULARIOS */
const fieldSets = {
  cultivo: [
    ["lote","Lote","text","L-09",true],
    ["sector","Sector","text","Nombre del sector",true],
    ["hectareas","Hectáreas","number","10.0",true],
    ["variedad","Variedad","text","INIAP-14",true],
    ["fecha","Fecha de siembra","date","",true],
    ["estadio","Estadio","select",["Germinación","Macollamiento","Floración","Llenado de grano","Maduración"],true],
    ["responsable","Responsable","text","Nombre del encargado",true],
    ["observaciones","Observaciones","text","Notas adicionales",false,"full"]
  ],
  cosecha: [
    ["lote","Lote","text","L-05",true],
    ["fecha","Fecha","date","",true],
    ["toneladas","Toneladas","number","0.0",true],
    ["humedad","Humedad (%)","number","22.5",true],
    ["calidad","Calidad","select",["Extra","Primera","Segunda"],true],
    ["destino","Destino","text","Piladora o comprador",true]
  ],
  mantenimiento: [
    ["fecha","Fecha","date","",true],
    ["equipo","Equipo","text","Nombre de maquinaria",true],
    ["actividad","Actividad","text","Trabajo realizado",true],
    ["responsable","Responsable","text","Nombre del encargado",true],
    ["costo","Costo ($)","number","0.00",true],
    ["estado","Estado","select",["Pendiente","Completado"],true]
  ],
  transporte: [
    ["fecha","Fecha","date","",true],
    ["vehiculo","Vehículo / placa","text","ABC-1234",true],
    ["conductor","Conductor","text","Nombre del conductor",true],
    ["lote","Lote","text","L-05",true],
    ["destino","Destino","text","Lugar de entrega",true],
    ["estado","Estado","select",["En tránsito","Entregado"],true]
  ]
};

/* CONSTRUIR FORMULARIOS */
function buildForm(type, record = null) {
  activeType = type;

  $("#modalTitle").textContent =
    `${record ? "Editar registro" : "Nuevo registro"} · ${type[0].toUpperCase() + type.slice(1)}`;

  $$(".modal-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.type === type);
  });

  $("#recordError").textContent = "";

  $("#formFields").innerHTML = fieldSets[type].map(
    ([name,label,kind,placeholder,required,span]) => {
      const control = kind === "select"
        ? `<select id="field-${name}" name="${name}" ${required ? "required" : ""}>
             <option value="">Selecciona…</option>
             ${placeholder.map(v => `<option>${escapeHTML(v)}</option>`).join("")}
           </select>`
        : `<input id="field-${name}" name="${name}" type="${kind}"
             placeholder="${kind === "date" ? "" : escapeHTML(placeholder)}"
             ${kind === "number" ? 'min="0" step="any"' : ""}
             ${required ? "required" : ""}>`;

      return `<div class="form-field ${span || ""}">
        <label for="field-${name}">${label}${required ? " *" : ""}</label>
        ${control}
      </div>`;
    }
  ).join("");

  if (record) {
    Object.entries(record).forEach(([name,value]) => {
      const field = $("#recordForm").elements[name];
      if (field) field.value = value;
    });
  }

  const submit = $('#recordForm button[type="submit"]');
  if (submit) submit.textContent = record ? "Guardar cambios" : "Guardar registro";
}

function openModal(type = "cultivo") {
  editingIndex = null;
  buildForm(type);
  $("#modalBackdrop").classList.add("open");
  $("#modalBackdrop").setAttribute("aria-hidden","false");
}

function editRecord(type,index) {
  const record = data[type][index];
  if (!record) return;

  editingIndex = index;
  buildForm(type,record);
  $("#modalBackdrop").classList.add("open");
  $("#modalBackdrop").setAttribute("aria-hidden","false");
}

function deleteRecord(type,index) {
  const record = data[type][index];
  if (!record) return;

  const label = record.lote || record.equipo || record.vehiculo || "este registro";

  if (!confirm(`¿Seguro que deseas eliminar ${label}? Esta acción no se puede deshacer.`)) {
    return;
  }

  data[type].splice(index,1);
  saveData();
  refresh();
  showToast("Registro eliminado correctamente.");
}

function closeModal() {
  $("#modalBackdrop").classList.remove("open");
  $("#modalBackdrop").setAttribute("aria-hidden","true");
  $("#recordForm").reset();
  editingIndex = null;
}

/* MENSAJES */
function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  },2600);
}

/* RESTAURAR DEMOSTRACIÓN */
function restoreDemo() {
  const accepted = confirm(
    "¿Deseas restaurar los datos de demostración? Se reemplazarán los registros actuales."
  );

  if (!accepted) return;

  data = cloneSeed();
  saveData();

  $$("[data-search]").forEach(input => input.value = "");
  $$("[data-filter]").forEach(select => select.value = "");

  refresh();
  showToast("Datos de demostración restaurados correctamente.");
}

/* CONFIGURACIÓN DE LA PLATAFORMA */
function setupPlatform() {
  loadData();
  refresh();

  $$(".nav-link").forEach(btn => {
    btn.addEventListener("click",() => switchView(btn.dataset.view));
  });

  $$("[data-go]").forEach(btn => {
    btn.addEventListener("click",() => switchView(btn.dataset.go));
  });

  $$("[data-new]").forEach(btn => {
    btn.addEventListener("click",() => openModal(btn.dataset.new));
  });

  $("#newRecordBtn").addEventListener("click",() => openModal("cultivo"));

  $("#restoreDemoBtn").addEventListener("click",restoreDemo);

  $("#logoutBtn").addEventListener("click",async () => {
    sessionStorage.removeItem("arroz-session");
    try { await sbClient.auth.signOut(); } catch {}
    window.location.href = "index.html";
  });

  $$(".search-input").forEach(input => {
    input.addEventListener("input",renderTables);
  });

  $$(".status-filter").forEach(select => {
    select.addEventListener("change",renderTables);
  });

  Object.keys(fieldSets).forEach(type => {
    const tbody = $(`#table-${type}`);

    tbody?.addEventListener("click",event => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;

      const index = Number(button.dataset.index);

      if (button.dataset.action === "edit") editRecord(type,index);
      if (button.dataset.action === "delete") deleteRecord(type,index);
    });
  });

  $$(".modal-tab").forEach(btn => {
    btn.addEventListener("click",() => {
      editingIndex = null;
      buildForm(btn.dataset.type);
    });
  });

  $("#closeModal").addEventListener("click",closeModal);
  $("#cancelModal").addEventListener("click",closeModal);

  $("#modalBackdrop").addEventListener("click",event => {
    if (event.target.id === "modalBackdrop") closeModal();
  });

  $("#recordForm").addEventListener("submit",event => {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) {
      $("#recordError").textContent =
        "Revisa los campos obligatorios y sus valores.";
      return;
    }

    const record = {};

    fieldSets[activeType].forEach(([name,,kind]) => {
      const input = form.elements[name];
      record[name] = kind === "number"
        ? Number(input.value)
        : input.value.trim();
    });

    if (Object.values(record).some(value =>
      value === "" ||
      (typeof value === "number" && (!Number.isFinite(value) || value < 0))
    )) {
      $("#recordError").textContent =
        "Completa todos los campos correctamente. Los números no pueden ser negativos.";
      return;
    }

    const wasEditing = editingIndex !== null;

    if (wasEditing) {
      data[activeType][editingIndex] = record;
    } else {
      data[activeType].push(record);
    }

    saveData();
    refresh();
    closeModal();

    showToast(
      wasEditing
        ? "Cambios guardados correctamente."
        : "Registro guardado correctamente."
    );
  });
}

/* CAMBIAR DE SECCIÓN */
function switchView(view) {
  $$(".view").forEach(el => {
    el.classList.toggle("active",el.id === `view-${view}`);
  });

  $$(".nav-link").forEach(el => {
    el.classList.toggle("active",el.dataset.view === view);
  });
}

/* SESIÓN (Supabase Auth) */
async function hasSession() {
  if (sessionStorage.getItem("arroz-session") === "demo") return true;
  try {
    const { data } = await sbClient.auth.getSession();
    return !!data.session;
  } catch {
    return false;
  }
}

function authMessage(err) {
  const m = ((err && err.message) || "").toLowerCase();
  if (m.includes("invalid login")) return "Correo o contraseña incorrectos.";
  if (m.includes("not confirmed")) return "Aún no confirmas tu correo. Revisa tu bandeja de entrada (y spam).";
  if (m.includes("already registered")) return "Ese correo ya tiene una cuenta. Usa «Ingresar».";
  if (m.includes("at least")) return "La contraseña debe tener al menos 8 caracteres.";
  if (m.includes("rate limit") || m.includes("too many")) return "Demasiados intentos o correos enviados. Espera unos minutos e inténtalo de nuevo.";
  if (m.includes("invalid") && m.includes("email")) return "El correo electrónico no es válido.";
  if (m.includes("same password")) return "La nueva contraseña debe ser distinta a la anterior.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Sin conexión. Revisa tu internet.";
  return "No se pudo completar la operación. Inténtalo de nuevo.";
}

/* INICIO DE SESIÓN */
const loginForm = $("#loginForm");

if (loginForm) {
  let mode = "login"; // login | signup | recovery
  const MIN_PASS = 8;
  const error = $("#loginError");
  const info = $("#loginInfo");
  const submitBtn = $("#loginSubmitBtn");
  const pageUrl = file => new URL(file, window.location.href).href;

  const say = (msg, ok = false) => {
    error.textContent = ok ? "" : msg;
    info.textContent = ok ? msg : "";
  };

  const setBusy = busy => {
    submitBtn.disabled = busy;
    $("#forgotBtn").disabled = busy;
    $("#magicBtn").disabled = busy;
  };

  function setMode(next) {
    mode = next;
    say("");
    $$(".auth-tab").forEach(t => t.classList.toggle("active", t.dataset.mode === mode));
    $("#authTabs").hidden = mode === "recovery";
    $("#emailBlock").hidden = mode === "recovery";
    $("#confirmBlock").hidden = mode === "login";
    $("#authLinks").hidden = mode !== "login";
    $("#password").autocomplete = mode === "login" ? "current-password" : "new-password";
    $("#passwordLabel").textContent = mode === "recovery" ? "Nueva contraseña" : "Contraseña";
    $("#submitLabel").textContent = {
      login: "Ingresar", signup: "Crear cuenta", recovery: "Guardar contraseña"
    }[mode];
    $("#authSubtitle").textContent = mode === "recovery"
      ? "Escribe tu nueva contraseña."
      : "Usa tu correo electrónico (Gmail, Outlook, Hotmail, Yahoo u otro).";
  }

  $$(".auth-tab").forEach(tab => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

  $("#showPassword").addEventListener("click", () => {
    const show = $("#password").type === "password";
    $("#password").type = show ? "text" : "password";
    $("#password2").type = show ? "text" : "password";
    $("#showPassword").textContent = show ? "Ocultar" : "Mostrar";
  });

  /* BLOQUEO TEMPORAL TRAS INTENTOS FALLIDOS */
  let lockTimer = null;
  function checkLockout() {
    const until = Number(localStorage.getItem("arroz-lockout") || 0);
    const remaining = Math.ceil((until - Date.now()) / 1000);
    if (until && remaining > 0) {
      setBusy(true);
      say(`Demasiados intentos fallidos. Bloqueado por ${remaining}s.`);
      clearTimeout(lockTimer);
      lockTimer = setTimeout(checkLockout, 1000);
      return true;
    }
    if (until) {
      localStorage.removeItem("arroz-lockout");
      localStorage.setItem("arroz-attempts", "0");
      setBusy(false);
      say("");
    }
    return false;
  }
  checkLockout();

  function registerFailure() {
    const attempts = Number(localStorage.getItem("arroz-attempts") || "0") + 1;
    localStorage.setItem("arroz-attempts", attempts);
    if (attempts >= MAX_ATTEMPTS) {
      localStorage.setItem("arroz-lockout", Date.now() + LOCKOUT_TIME * 1000);
      checkLockout();
      return true;
    }
    return false;
  }

  const getEmail = () => $("#email").value.trim();
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (checkLockout()) return;

    const email = getEmail();
    const pass = $("#password").value;
    say("");

    if (mode !== "recovery" && !validEmail(email)) return say("Escribe un correo electrónico válido.");
    if (!pass) return say("Escribe tu contraseña.");

    if (mode !== "login") {
      if (pass.length < MIN_PASS) return say(`La contraseña debe tener al menos ${MIN_PASS} caracteres.`);
      if (pass !== $("#password2").value) return say("Las contraseñas no coinciden.");
    }

    setBusy(true);
    try {
      if (mode === "login") {
        const { error: err } = await sbClient.auth.signInWithPassword({ email, password: pass });
        if (err) {
          const locked = registerFailure();
          if (!locked) say(authMessage(err));
          return;
        }
        localStorage.setItem("arroz-attempts", "0");
        sessionStorage.removeItem("arroz-session");
        window.location.href = "carga.html";
      } else if (mode === "signup") {
        const { data, error: err } = await sbClient.auth.signUp({
          email, password: pass,
          options: { emailRedirectTo: pageUrl("carga.html") }
        });
        if (err) return say(authMessage(err));
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          return say("Ese correo ya tiene una cuenta. Usa «Ingresar».");
        }
        if (data.session) {
          window.location.href = "carga.html";
        } else {
          say("Cuenta creada. Te enviamos un correo para confirmarla; revisa tu bandeja de entrada (y spam).", true);
        }
      } else {
        const { error: err } = await sbClient.auth.updateUser({ password: pass });
        if (err) return say(authMessage(err));
        say("Contraseña actualizada. Entrando...", true);
        setTimeout(() => { window.location.href = "carga.html"; }, 1200);
      }
    } catch (err) {
      say(authMessage(err));
    } finally {
      if (!checkLockout() && mode !== "recovery") setBusy(false);
      if (mode === "recovery") setBusy(false);
    }
  });

  $("#forgotBtn").addEventListener("click", async () => {
    const email = getEmail();
    if (!validEmail(email)) return say("Escribe tu correo arriba y vuelve a pulsar «¿Olvidaste tu contraseña?».");
    setBusy(true);
    const { error: err } = await sbClient.auth.resetPasswordForEmail(email, { redirectTo: pageUrl("index.html") });
    setBusy(false);
    say(err ? authMessage(err) : "Si el correo existe, te enviamos un enlace para restablecer tu contraseña.", !err);
  });

  $("#magicBtn").addEventListener("click", async () => {
    const email = getEmail();
    if (!validEmail(email)) return say("Escribe tu correo arriba y vuelve a pulsar el botón.");
    setBusy(true);
    const { error: err } = await sbClient.auth.signInWithOtp({
      email, options: { emailRedirectTo: pageUrl("carga.html") }
    });
    setBusy(false);
    say(err ? authMessage(err) : "Listo. Revisa tu correo y abre el enlace para entrar sin contraseña.", !err);
  });

  $("#demoBtn").addEventListener("click", () => {
    sessionStorage.setItem("arroz-session", "demo");
    window.location.href = "carga.html";
  });

  /* ENLACE DE RECUPERACIÓN / SESIÓN EXISTENTE */
  const isRecovery = /type=recovery/.test(window.location.hash);
  sbClient.auth.onAuthStateChange(event => {
    if (event === "PASSWORD_RECOVERY") setMode("recovery");
  });
  if (!isRecovery) {
    hasSession().then(ok => { if (ok) window.location.href = "carga.html"; });
  }
}

/* PANTALLA DE CARGA: 5 SEGUNDOS */
if (document.querySelector(".loading-page")) {
  hasSession().then(ok => {
    if (!ok) {
      window.location.href = "index.html";
    } else {
      setTimeout(() => { window.location.href = "plataforma.html"; }, 5000);
    }
  });
}

/* INICIAR PLATAFORMA */
if ($("#view-resumen")) {
  hasSession().then(ok => {
    if (ok) setupPlatform();
    else window.location.href = "index.html";
  });
}

/* SERVICE WORKER */
if ("serviceWorker" in navigator) {
  window.addEventListener("load",() => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}