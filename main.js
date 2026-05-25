/**
 * Dentura - SPA Dashboard Core Engine
 * Handcrafted with Vanilla JS & LocalStorage Persistence
 */

const defaultData = {
    patients: [
        { id: "p1", name: "Ahmed Mansour", phone: "01023456789", email: "ahmed@example.com", age: 34, notes: "Needs root canal treatment follow up." },
        { id: "p2", name: "Sara El-Amin", phone: "01234567890", email: "sara@example.com", age: 28, notes: "Allergic to Penicillin." },
        { id: "p3", name: "Youssef Hegazi", phone: "01145678901", email: "youssef@example.com", age: 45, notes: "Routine scaling & polishing." }
    ],
    appointments: [
        { id: "a1", patientId: "p1", date: new Date().toISOString().split('T')[0], time: "10:00", price: 1200, status: "done" },
        { id: "a2", patientId: "p2", date: new Date().toISOString().split('T')[0], time: "14:30", price: 3500, status: "pending" },
        { id: "a3", patientId: "p3", date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: "11:15", price: 600, status: "pending" }
    ],
    inventory: [
        { id: "i1", name: "Dental Composites (Syringes)", quantity: 45, unit: "pcs" },
        { id: "i2", name: "Sterile Gloves (Boxes)", quantity: 8, unit: "boxes" },
        { id: "i3", name: "Local Anesthesia Cartridges", quantity: 120, unit: "units" }
    ],
    settings: {
        clinicName: "Dentura Dental Center",
        currency: "EGP",
        taxRate: 14
    }
};

function initDB() {
    if (!localStorage.getItem("dentura_db")) {
        localStorage.setItem("dentura_db", JSON.stringify(defaultData));
    }
}
initDB();

function getDB() { return JSON.parse(localStorage.getItem("dentura_db")); }
function updateDB(data) { localStorage.setItem("dentura_db", JSON.stringify(data)); }

document.addEventListener("DOMContentLoaded", () => {
    setupThemeEngine();
    setupNavigation();
    setupModalSystem();
    renderView("dashboard");
    updateLiveClock();
    setInterval(updateLiveClock, 60000);
});

function updateLiveClock() {
    const clockEl = document.getElementById("current-time-display");
    if (clockEl) {
        const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        clockEl.textContent = new Date().toLocaleDateString('en-US', options);
    }
}

function setupNavigation() {
    const items = document.querySelectorAll(".nav-item");
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const toggle = document.getElementById("sidebar-toggle");

    items.forEach(item => {
        if(item.getAttribute("data-target") === "dashboard") {
            item.classList.add("nav-active");
        }
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const viewTarget = item.getAttribute("data-target");
            
            items.forEach(nav => nav.classList.remove("nav-active"));
            item.classList.add("nav-active");

            renderView(viewTarget);

            if (!sidebar.classList.contains("-translate-x-full")) {
                sidebar.classList.add("-translate-x-full");
                backdrop.classList.add("hidden");
            }
        });
    });

    toggle.addEventListener("click", () => {
        sidebar.classList.remove("-translate-x-full");
        backdrop.classList.remove("hidden");
    });

    backdrop.addEventListener("click", () => {
        sidebar.classList.add("-translate-x-full");
        backdrop.classList.add("hidden");
    });
}

// التحكم بالـ Dark mode عبر إسناد الكلاس لـ Body وتغيير الأيقونات
function setupThemeEngine() {
    const toggleBtn = document.getElementById("theme-toggle");
    const moonIcon = document.getElementById("theme-icon-moon");
    const sunIcon = document.getElementById("theme-icon-sun");
    
    const applyTheme = (theme) => {
        if (theme === "dark") {
            document.body.classList.add("dark-mode");
            moonIcon.classList.add("hidden");
            sunIcon.classList.remove("hidden");
        } else {
            document.body.classList.remove("dark-mode");
            sunIcon.classList.add("hidden");
            moonIcon.classList.remove("hidden");
        }
    };

    const cachedTheme = localStorage.getItem("theme") || 
                        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    
    applyTheme(cachedTheme);

    toggleBtn.addEventListener("click", () => {
        const isDarkNow = document.body.classList.contains("dark-mode");
        const nextTheme = isDarkNow ? "light" : "dark";
        localStorage.setItem("theme", nextTheme);
        applyTheme(nextTheme);
        
        // إعادة بناء الشاشة الحالية لتحديث ألوان الـ Chart الجانبي فوراً إذا وُجد
        const activeNav = document.querySelector(".nav-active");
        if (activeNav) { renderView(activeNav.getAttribute("data-target")); }
    });
}

function setupModalSystem() {
    const container = document.getElementById("modal-container");
    const card = document.getElementById("modal-card");
    const closeBtn = document.getElementById("modal-close");

    const closeModal = () => {
        container.classList.add("opacity-0", "pointer-events-none");
        card.classList.add("scale-95");
    };

    closeBtn.addEventListener("click", closeModal);
    container.addEventListener("click", (e) => { if (e.target === container) closeModal(); });

    window.openSystemModal = (title, bodyHTML) => {
        document.getElementById("modal-title").textContent = title;
        document.getElementById("modal-body").innerHTML = bodyHTML;
        container.classList.remove("opacity-0", "pointer-events-none");
        card.classList.remove("scale-95");
    };

    window.closeSystemModal = closeModal;
}

function renderView(viewName) {
    const main = document.getElementById("main-content");
    const pageTitle = document.getElementById("page-title");
    
    pageTitle.textContent = viewName.charAt(0).toUpperCase() + viewName.slice(1);
    main.innerHTML = `<div class="fade-in-up space-y-6"></div>`;
    const container = main.firstElementChild;

    switch (viewName) {
        case "dashboard": buildDashboardView(container); break;
        case "patients": buildPatientsView(container); break;
        case "appointments": buildAppointmentsView(container); break;
        case "calendar": buildCalendarView(container); break;
        case "revenue": buildRevenueView(container); break;
        case "resources": buildResourcesView(container); break;
        case "settings": buildSettingsView(container); break;
    }
}

// 1. DASHBOARD VIEW
function buildDashboardView(container) {
    const db = getDB();
    const todayStr = new Date().toISOString().split('T')[0];
    const todaysAppts = db.appointments.filter(a => a.date === todayStr);
    const totalRev = db.appointments.reduce((acc, curr) => acc + (parseFloat(curr.price) || 0), 0);
    
    container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="card-el bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-slate-400">Total Patients</p>
                    <h3 class="text-3xl font-bold mt-1 text-slate-800">${db.patients.length}</h3>
                </div>
                <div class="bg-blue-50 text-blue-600 p-4 rounded-xl"><i class="fa-solid fa-user-injured text-xl"></i></div>
            </div>
            <div class="card-el bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-slate-400">Today's Appointments</p>
                    <h3 class="text-3xl font-bold mt-1 text-slate-800">${todaysAppts.length}</h3>
                </div>
                <div class="bg-indigo-50 text-indigo-600 p-4 rounded-xl"><i class="fa-solid fa-calendar-check text-xl"></i></div>
            </div>
            <div class="card-el bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-slate-400">Gross Revenue</p>
                    <h3 class="text-3xl font-bold mt-1 text-slate-800">${totalRev.toLocaleString()} <span class="text-sm font-normal text-slate-400">${db.settings.currency}</span></h3>
                </div>
                <div class="bg-emerald-50 text-emerald-600 p-4 rounded-xl"><i class="fa-solid fa-money-bill-trend-up text-xl"></i></div>
            </div>
        </div>

        <div class="card-el bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                <h4 class="font-bold text-slate-900">Today's Schedule</h4>
                <span class="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-semibold">Live</span>
            </div>
            <div class="p-6">
                ${todaysAppts.length === 0 ? `
                    <div class="text-center py-12 text-slate-400"><i class="fa-solid fa-calendar-day text-4xl mb-3 block"></i>No appointments for today.</div>
                ` : `
                    <div class="overflow-x-auto custom-scrollbar">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                                    <th class="pb-3 pl-2">Time</th><th class="pb-3">Patient</th><th class="pb-3">Price</th><th class="pb-3">Status</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-sm">
                                ${todaysAppts.map(appt => {
                                    const pt = db.patients.find(p => p.id === appt.patientId) || { name: "Unknown" };
                                    let badgeColor = appt.status === "done" ? "bg-emerald-50 text-emerald-600" : (appt.status === "pending" ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600");
                                    return `
                                        <tr class="text-slate-700">
                                            <td class="py-4 pl-2 font-semibold text-blue-600">${appt.time}</td>
                                            <td class="py-4 font-medium">${pt.name}</td>
                                            <td class="py-4">${appt.price} ${db.settings.currency}</td>
                                            <td class="py-4"><span class="px-2.5 py-1 rounded-lg text-xs font-semibold uppercase ${badgeColor}">${appt.status}</span></td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                `}
            </div>
        </div>
    `;
}

// 2. PATIENTS VIEW
function buildPatientsView(container) {
    const renderList = () => {
        const db = getDB();
        const listContainer = document.getElementById("patients-dynamic-list");
        if(!listContainer) return;

        if (db.patients.length === 0) {
            listContainer.innerHTML = `<div class="card-el text-center py-16 bg-white rounded-2xl border border-slate-100 text-slate-400 col-span-full">No patients registered.</div>`;
            return;
        }

        listContainer.innerHTML = db.patients.map(p => `
            <div class="card-el bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h4 class="font-bold text-lg text-slate-900">${p.name}</h4>
                        <span class="text-xs text-slate-400 font-medium">Age: ${p.age} Yrs</span>
                    </div>
                    <div class="flex gap-1">
                        <button onclick="openEditPatientModal('${p.id}')" class="btn-icon-hover p-2 text-blue-600 rounded-xl"><i class="fa-solid fa-pen-to-square"></i></button>
                        <button onclick="deletePatientRecord('${p.id}')" class="btn-icon-hover p-2 text-rose-600 rounded-xl"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
                <div class="space-y-2 text-sm text-slate-600 border-t border-slate-50 pt-3">
                    <p><i class="fa-solid fa-phone text-slate-400 mr-2"></i>${p.phone}</p>
                    <p><i class="fa-solid fa-envelope text-slate-400 mr-2"></i>${p.email || 'N/A'}</p>
                    <p class="inner-sub-card text-xs bg-slate-50 p-2 rounded-lg text-slate-500 italic mt-2">"${p.notes || 'No constraints.'}"</p>
                </div>
            </div>
        `).join('');
    };

    container.innerHTML = `
        <div class="flex justify-between items-center">
            <div>
                <h3 class="text-lg font-bold">Patient Registry</h3>
                <p class="text-sm text-slate-400">Manage patient files</p>
            </div>
            <button id="add-patient-btn" class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer"><i class="fa-solid fa-plus"></i> Add Patient</button>
        </div>
        <div id="patients-dynamic-list" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"></div>
    `;

    renderList();
    document.getElementById("add-patient-btn").addEventListener("click", () => openAddPatientModal(renderList));
    window.refreshPatientUIList = renderList;
}

function openAddPatientModal(callback) {
    openSystemModal("Register New Patient", `
        <form id="patient-form" class="space-y-4">
            <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Full Name</label><input type="text" id="p-name" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            <div class="grid grid-cols-2 gap-4">
                <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Phone</label><input type="tel" id="p-phone" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
                <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Age</label><input type="number" id="p-age" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            </div>
            <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Email</label><input type="email" id="p-email" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Notes</label><textarea id="p-notes" rows="3" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></textarea></div>
            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition-all cursor-pointer">Save Record</button>
        </form>
    `);

    document.getElementById("patient-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const db = getDB();
        db.patients.push({
            id: "p_" + Date.now(),
            name: document.getElementById("p-name").value,
            phone: document.getElementById("p-phone").value,
            age: parseInt(document.getElementById("p-age").value),
            email: document.getElementById("p-email").value,
            notes: document.getElementById("p-notes").value
        });
        updateDB(db); closeSystemModal(); callback();
    });
}

window.openEditPatientModal = function(id) {
    const db = getDB();
    const p = db.patients.find(pt => pt.id === id);
    if(!p) return;

    openSystemModal("Edit Patient Profile", `
        <form id="patient-edit-form" class="space-y-4">
            <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Full Name</label><input type="text" id="p-name" value="${p.name}" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            <div class="grid grid-cols-2 gap-4">
                <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Phone</label><input type="tel" id="p-phone" value="${p.phone}" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
                <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Age</label><input type="number" id="p-age" value="${p.age}" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            </div>
            <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Email</label><input type="email" id="p-email" value="${p.email || ''}" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Notes</label><textarea id="p-notes" rows="3" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">${p.notes || ''}</textarea></div>
            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition-all cursor-pointer">Update</button>
        </form>
    `);

    document.getElementById("patient-edit-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const localDB = getDB();
        const idx = localDB.patients.findIndex(pt => pt.id === id);
        if(idx !== -1) {
            localDB.patients[idx] = {
                ...localDB.patients[idx],
                name: document.getElementById("p-name").value,
                phone: document.getElementById("p-phone").value,
                age: parseInt(document.getElementById("p-age").value),
                email: document.getElementById("p-email").value,
                notes: document.getElementById("p-notes").value
            };
            updateDB(localDB); closeSystemModal(); window.refreshPatientUIList();
        }
    });
};

window.deletePatientRecord = function(id) {
    if(confirm("Delete this patient profile?")) {
        const db = getDB();
        db.patients = db.patients.filter(p => p.id !== id);
        db.appointments = db.appointments.filter(a => a.patientId !== id);
        updateDB(db); window.refreshPatientUIList();
    }
};

// 3. APPOINTMENTS VIEW
function buildAppointmentsView(container) {
    const renderAppts = () => {
        const db = getDB();
        const body = document.getElementById("appointments-table-body");
        if(!body) return;

        if(db.appointments.length === 0) {
            body.innerHTML = `<tr><td colspan="5" class="text-center py-10 text-slate-400">No appointments scheduled.</td></tr>`;
            return;
        }

        const sorted = db.appointments.sort((a,b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));

        body.innerHTML = sorted.map(a => {
            const pt = db.patients.find(p => p.id === a.patientId) || { name: "Deleted Patient" };
            let badgeClass = a.status === "done" ? "bg-emerald-50 text-emerald-600" : (a.status === "pending" ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600");
            return `
                <tr class="transition-all text-sm text-slate-700 border-b border-slate-100">
                    <td class="py-4 pl-4 font-medium">${pt.name}</td>
                    <td class="py-4 font-semibold">${a.date} <span class="text-blue-500 font-normal text-xs ml-1">${a.time}</span></td>
                    <td class="py-4">${a.price} ${db.settings.currency}</td>
                    <td class="py-4">
                        <select onchange="updateAppointmentStatus('${a.id}', this.value)" class="bg-slate-50 border border-slate-200 font-semibold cursor-pointer ${badgeClass} px-2.5 py-1 rounded-lg text-xs uppercase focus:ring-0">
                            <option value="pending" ${a.status === 'pending' ? 'selected' : ''}>Pending</option>
                            <option value="done" ${a.status === 'done' ? 'selected' : ''}>Done</option>
                            <option value="cancelled" ${a.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    </td>
                    <td class="py-4 text-right pr-4">
                        <button onclick="deleteAppointmentRecord('${a.id}')" class="btn-icon-hover p-2 text-rose-500 rounded-xl"><i class="fa-solid fa-calendar-minus"></i></button>
                    </td>
                </tr>
            `;
        }).join('');
    };

    container.innerHTML = `
        <div class="flex justify-between items-center">
            <div>
                <h3 class="text-lg font-bold">Appointments Manager</h3>
                <p class="text-sm text-slate-400">Track dynamic sessions</p>
            </div>
            <button id="add-appt-btn" class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer"><i class="fa-solid fa-calendar-plus"></i> Schedule Consultation</button>
        </div>
        <div class="card-el bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div class="overflow-x-auto custom-scrollbar">
                <table class="w-full text-left border-collapse">
                    <thead>
                        <tr class="text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100 bg-slate-50/50">
                            <th class="py-4 pl-4">Patient</th><th class="py-4">Timeline Slot</th><th class="py-4">Fee</th><th class="py-4">Status</th><th class="py-4 text-right pr-4">Action</th>
                        </tr>
                    </thead>
                    <tbody id="appointments-table-body"></tbody>
                </table>
            </div>
        </div>
    `;

    renderAppts();
    document.getElementById("add-appt-btn").addEventListener("click", () => openAddAppointmentModal(null, renderAppts));
    window.refreshApptUIList = renderAppts;
}

function openAddAppointmentModal(preselectedDate = null, callback) {
    const db = getDB();
    if(db.patients.length === 0) { alert("Please register at least one patient first."); return; }

    const patientOptions = db.patients.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    const defaultDate = preselectedDate ? preselectedDate : new Date().toISOString().split('T')[0];

    openSystemModal("Schedule New Appointment", `
        <form id="appt-form" class="space-y-4">
            <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Select Patient</label><select id="a-pid" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">${patientOptions}</select></div>
            <div class="grid grid-cols-2 gap-4">
                <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Date</label><input type="date" id="a-date" value="${defaultDate}" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
                <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Time</label><input type="time" id="a-time" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            </div>
            <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Fee (${db.settings.currency})</label><input type="number" id="a-price" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition-all cursor-pointer">Confirm Slot</button>
        </form>
    `);

    document.getElementById("appt-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const localDB = getDB();
        localDB.appointments.push({
            id: "a_" + Date.now(),
            patientId: document.getElementById("a-pid").value,
            date: document.getElementById("a-date").value,
            time: document.getElementById("a-time").value,
            price: parseFloat(document.getElementById("a-price").value) || 0,
            status: "pending"
        });
        updateDB(localDB); closeSystemModal(); callback();
    });
}

window.updateAppointmentStatus = function(id, nextStatus) {
    const db = getDB();
    const appt = db.appointments.find(a => a.id === id);
    if(appt) { appt.status = nextStatus; updateDB(db); }
};

window.deleteAppointmentRecord = function(id) {
    if(confirm("Cancel this appointment allocation?")) {
        const db = getDB();
        db.appointments = db.appointments.filter(a => a.id !== id);
        updateDB(db); window.refreshApptUIList();
    }
};

// 4. CALENDAR VIEW
function buildCalendarView(container) {
    const renderCalendar = () => {
        const db = getDB();
        const grid = document.getElementById("calendar-days-grid");
        const label = document.getElementById("calendar-month-label");
        if(!grid) return;

        grid.innerHTML = "";
        const year = currentCalendarPivotDate.getFullYear();
        const month = currentCalendarPivotDate.getMonth();
        
        label.textContent = currentCalendarPivotDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
        
        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();
        
        for (let i = 0; i < firstDay; i++) {
            grid.innerHTML += `<div class="bg-slate-50/40 rounded-xl border border-dashed border-slate-100 aspect-square"></div>`;
        }

        for (let day = 1; day <= totalDays; day++) {
            const dateStr = `${year}-${String(month+1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayAppts = db.appointments.filter(a => a.date === dateStr);
            const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

            const cell = document.createElement("div");
            cell.className = `card-el bg-white p-2 rounded-xl border ${isToday ? 'border-blue-600 ring-2 ring-blue-500/20' : 'border-slate-100'} flex flex-col justify-between aspect-square cursor-pointer hover:border-blue-500 transition-all`;
            
            cell.innerHTML = `
                <span class="text-xs font-bold ${isToday ? 'text-blue-600' : 'text-slate-400'}">${day}</span>
                <div class="space-y-1">
                    ${dayAppts.slice(0, 2).map(a => `<div class="h-1.5 rounded-full ${a.status === 'done' ? 'bg-emerald-500' : (a.status === 'pending' ? 'bg-amber-500' : 'bg-rose-500')} w-full"></div>`).join('')}
                    ${dayAppts.length > 2 ? `<div class="text-[10px] text-center font-bold text-blue-500">+${dayAppts.length - 2}</div>` : ''}
                </div>
            `;
            cell.addEventListener("click", () => openCalendarDayDetailModal(dateStr, dayAppts));
            grid.appendChild(cell);
        }
    };

    container.innerHTML = `
        <div class="flex justify-between items-center">
            <div><h3 class="text-lg font-bold">Clinic Matrix Calendar</h3><p class="text-sm text-slate-400">Visual operations workflow</p></div>
            <div class="card-el flex items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-100 shadow-sm">
                <button id="cal-prev" class="btn-icon-hover p-2 rounded-lg cursor-pointer"><i class="fa-solid fa-chevron-left"></i></button>
                <span id="calendar-month-label" class="font-bold text-sm px-4 min-w-[140px] text-center"></span>
                <button id="cal-next" class="btn-icon-hover p-2 rounded-lg cursor-pointer"><i class="fa-solid fa-chevron-right"></i></button>
            </div>
        </div>
        <div class="card-el bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div class="grid grid-cols-7 gap-2 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
                <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
            </div>
            <div id="calendar-days-grid" class="grid grid-cols-7 gap-2"></div>
        </div>
    `;

    renderCalendar();
    document.getElementById("cal-prev").addEventListener("click", () => { currentCalendarPivotDate.setMonth(currentCalendarPivotDate.getMonth() - 1); renderCalendar(); });
    document.getElementById("cal-next").addEventListener("click", () => { currentCalendarPivotDate.setMonth(currentCalendarPivotDate.getMonth() + 1); renderCalendar(); });
}

function openCalendarDayDetailModal(dateStr, appointments) {
    const db = getDB();
    const listHTML = appointments.length === 0 ? `<p class="text-sm text-slate-400 text-center py-4">No appointments for this day.</p>` : appointments.map(a => {
        const pt = db.patients.find(p => p.id === a.patientId) || { name: "Unknown" };
        return `
            <div class="inner-sub-card flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div><p class="text-sm font-bold text-slate-900">${pt.name}</p><p class="text-xs text-blue-600 font-semibold mt-0.5"><i class="fa-regular fa-clock mr-1"></i>${a.time}</p></div>
                <span class="text-xs uppercase font-bold px-2 py-0.5 rounded-md ${a.status === 'done' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${a.status}</span>
            </div>`;
    }).join('<div class="h-2"></div>');

    openSystemModal("Agenda Details", `
        <div class="space-y-4">
            <div class="bg-blue-50 p-3 rounded-xl text-xs font-semibold text-blue-600">Selected: ${dateStr}</div>
            <div class="max-h-[200px] overflow-y-auto custom-scrollbar">${listHTML}</div>
            <button id="modal-direct-appt-btn" class="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-all cursor-pointer"><i class="fa-solid fa-plus mr-1"></i>Allocate Slot</button>
        </div>
    `);

    document.getElementById("modal-direct-appt-btn").addEventListener("click", () => {
        closeSystemModal(); setTimeout(() => openAddAppointmentModal(dateStr, () => renderView("calendar")), 300);
    });
}

// 5. REVENUE VIEW
function buildRevenueView(container) {
    const db = getDB();
    const done = db.appointments.filter(a => a.status === "done");
    const pending = db.appointments.filter(a => a.status === "pending");
    const grossRealized = done.reduce((sum, a) => sum + (parseFloat(a.price) || 0), 0);
    const grossPending = pending.reduce((sum, a) => sum + (parseFloat(a.price) || 0), 0);

    container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="bg-gradient-to-br from-blue-600 to-indigo-600 p-6 rounded-2xl text-white shadow-md">
                <p class="text-xs font-bold uppercase tracking-wider opacity-80">Realized Income</p>
                <h3 class="text-3xl font-black mt-2">${grossRealized.toLocaleString()} <span class="text-xs font-normal opacity-70">${db.settings.currency}</span></h3>
            </div>
            <div class="card-el bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Pipeline Pending</p>
                <h3 class="text-3xl font-black mt-2 text-amber-500">${grossPending.toLocaleString()} <span class="text-xs font-normal text-slate-400">${db.settings.currency}</span></h3>
            </div>
            <div class="card-el bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Total Dynamic Pool</p>
                <h3 class="text-3xl font-black mt-2 text-slate-900">${(grossRealized+grossPending).toLocaleString()} <span class="text-xs font-normal text-slate-400">${db.settings.currency}</span></h3>
            </div>
        </div>
        <div class="card-el bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h4 class="font-bold text-slate-900 mb-4">Financial Flow Trajectory</h4>
            <div class="h-[260px] w-full relative"><canvas id="revenueAnalyticsChartCanvas"></canvas></div>
        </div>
    `;

    setTimeout(() => {
        const ctx = document.getElementById('revenueAnalyticsChartCanvas');
        if (!ctx) return;

        const map = {};
        db.appointments.forEach(a => map[a.date] = (map[a.date] || 0) + (parseFloat(a.price) || 0));
        const labels = Object.keys(map).sort((a,b) => new Date(a) - new Date(b));
        const values = labels.map(k => map[k]);

        const isDark = document.body.classList.contains("dark-mode");

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels.length > 0 ? labels : ["No Cycle Records"],
                datasets: [{
                    data: values.length > 0 ? values : [0],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.02)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { grid: { color: isDark ? '#27272a' : '#f1f5f9' }, ticks: { color: isDark ? '#a1a1aa' : '#64748b' } },
                    x: { grid: { display: false }, ticks: { color: isDark ? '#a1a1aa' : '#64748b' } }
                }
            }
        });
    }, 60);
}

// 6. RESOURCES (INVENTORY) VIEW
function buildResourcesView(container) {
    const renderInv = () => {
        const db = getDB();
        const body = document.getElementById("inventory-table-body");
        if(!body) return;

        if(db.inventory.length === 0) {
            body.innerHTML = `<tr><td colspan="4" class="text-center py-10 text-slate-400">Inventory warehouse registry is empty.</td></tr>`;
            return;
        }

        body.innerHTML = db.inventory.map(item => {
            let isLow = item.quantity <= 10;
            return `
                <tr class="text-sm border-b border-slate-50 text-slate-700">
                    <td class="py-4 pl-4 font-medium">${item.name}</td>
                    <td class="py-4 font-bold">${item.quantity} <span class="text-xs font-normal text-slate-400">${item.unit}</span></td>
                    <td class="py-4"><span class="px-2.5 py-1 rounded-lg text-xs font-semibold ${isLow ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}">${isLow ? 'Low Stock' : 'In Stock'}</span></td>
                    <td class="py-4 text-right pr-4">
                        <div class="flex justify-end gap-1">
                            <button onclick="adjustInventoryQty('${item.id}', 5)" class="btn-icon-hover p-1.5 text-blue-600 rounded-lg"><i class="fa-solid fa-square-plus text-base"></i></button>
                            <button onclick="adjustInventoryQty('${item.id}', -5)" class="btn-icon-hover p-1.5 text-amber-600 rounded-lg"><i class="fa-solid fa-square-minus text-base"></i></button>
                            <button onclick="deleteInventoryItem('${item.id}')" class="btn-icon-hover p-1.5 text-rose-600 rounded-lg"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </td>
                </tr>`;
        }).join('');
    };

    container.innerHTML = `
        <div class="flex justify-between items-center">
            <div><h3 class="text-lg font-bold">Materials & Inventory</h3><p class="text-sm text-slate-400">Track logistics variables</p></div>
            <button id="add-inventory-btn" class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer"><i class="fa-solid fa-circle-plus"></i> Restock SKU Item</button>
        </div>
        <div class="card-el bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <table class="w-full text-left border-collapse">
                <thead>
                    <tr class="text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100 bg-slate-50/50">
                        <th class="py-4 pl-4">Consumable SKU Name</th><th class="py-4">On-Hand Volume</th><th class="py-4">Availability</th><th class="py-4 text-right pr-4">Adjustments</th>
                    </tr>
                </thead>
                <tbody id="inventory-table-body"></tbody>
            </table>
        </div>
    `;

    renderInv();
    document.getElementById("add-inventory-btn").addEventListener("click", () => openAddInventoryItemModal(renderInv));
    window.refreshInventoryUIList = renderInv;
}

function openAddInventoryItemModal(callback) {
    openSystemModal("Register Consumable SKU", `
        <form id="inventory-item-form" class="space-y-4">
            <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Item Nomenclature</label><input type="text" id="i-name" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            <div class="grid grid-cols-2 gap-4">
                <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Quantity</label><input type="number" id="i-qty" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
                <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Unit</label><input type="text" id="i-unit" required placeholder="pcs, boxes" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
            </div>
            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition-all cursor-pointer">Commit SKU</button>
        </form>
    `);

    document.getElementById("inventory-item-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const db = getDB();
        db.inventory.push({
            id: "i_" + Date.now(),
            name: document.getElementById("i-name").value,
            quantity: parseInt(document.getElementById("i-qty").value) || 0,
            unit: document.getElementById("i-unit").value
        });
        updateDB(db); closeSystemModal(); callback();
    });
}

window.adjustInventoryQty = function(id, delta) {
    const db = getDB();
    const item = db.inventory.find(i => i.id === id);
    if(item) { item.quantity = Math.max(0, item.quantity + delta); updateDB(db); window.refreshInventoryUIList(); }
};

window.deleteInventoryItem = function(id) {
    if(confirm("Purge item from ledger?")) {
        const db = getDB(); db.inventory = db.inventory.filter(i => i.id !== id);
        updateDB(db); window.refreshInventoryUIList();
    }
};

// 7. SETTINGS VIEW
function buildSettingsView(container) {
    const db = getDB();
    container.innerHTML = `
        <div class="card-el max-w-xl bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h4 class="font-bold text-slate-900 mb-1">Practice Configuration Metaparameters</h4>
            <p class="text-xs text-slate-400 mb-6">Manage global application variables</p>
            <form id="settings-app-form" class="space-y-4">
                <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Clinic Label Designation</label><input type="text" id="s-name" value="${db.settings.clinicName}" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium"></div>
                <div class="grid grid-cols-2 gap-4">
                    <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Currency Anchor Iso</label><input type="text" id="s-currency" value="${db.settings.currency}" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium"></div>
                    <div><label class="block text-xs font-bold uppercase text-slate-400 mb-1">Vat Tax Percentage (%)</label><input type="number" id="s-tax" value="${db.settings.taxRate}" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium"></div>
                </div>
                <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition-all shadow-sm cursor-pointer">Save Local Config Matrix</button>
            </form>
        </div>
    `;

    document.getElementById("settings-app-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const localDB = getDB();
        localDB.settings.clinicName = document.getElementById("s-name").value;
        localDB.settings.currency = document.getElementById("s-currency").value;
        localDB.settings.taxRate = parseFloat(document.getElementById("s-tax").value) || 0;
        updateDB(localDB); alert("Local parameters saved successfully."); renderView("settings");
    });
}

let currentCalendarPivotDate = new Date();
