let currentDate = new Date();
let tasksData = JSON.parse(localStorage.getItem('calendarTasks')) || {};
let selectedDateKey = "";
let bsModal;

const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

document.addEventListener('DOMContentLoaded', () => {
    const modalElem = document.getElementById('taskModal');
    bsModal = new bootstrap.Modal(modalElem);

    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }

    populateSelectors();
    renderCalendar();
});

function populateSelectors() {
    const mSelect = document.getElementById('monthSelect');
    const ySelect = document.getElementById('yearSelect');
    monthNames.forEach((name, i) => mSelect.add(new Option(name, i)));
    const curYear = new Date().getFullYear();
    for (let i = curYear - 50; i <= curYear + 50; i++) ySelect.add(new Option(i, i));
}

function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    const m = currentDate.getMonth();
    const y = currentDate.getFullYear();
    document.getElementById('monthSelect').value = m;
    document.getElementById('yearSelect').value = y;

    const firstDay = new Date(y, m, 1).getDay();
    const lastDate = new Date(y, m + 1, 0).getDate();

    for (let x = 0; x < firstDay; x++) {
        const empty = document.createElement('div');
        empty.className = 'day border-0 opacity-0';
        grid.appendChild(empty);
    }

    for (let i = 1; i <= lastDate; i++) {
        const key = `${y}-${m}-${i}`;
        const dayDiv = document.createElement('div');
        dayDiv.className = 'day';
        dayDiv.innerHTML = `<span class="fw-bold">${i}</span>`;
        if (tasksData[key]?.length > 0) dayDiv.classList.add('border-primary');
        dayDiv.onclick = () => openModal(key);
        grid.appendChild(dayDiv);
    }
}

function openModal(key) {
    selectedDateKey = key;
    const [y, m, d] = key.split('-');
    document.getElementById('modalTitle').innerText = `${d} de ${monthNames[m]}, ${y}`;
    renderTasks();
    bsModal.show();
}

// --- FUNÇÃO DE RENDERIZAÇÃO (ALTERADA PARA INCLUIR COMENTÁRIOS) ---
function renderTasks() {
    const list = document.getElementById('taskList');
    list.innerHTML = '';
    const tasks = tasksData[selectedDateKey] || [];

    tasks.forEach((t, i) => {
        const div = document.createElement('div');
        div.className = 'p-3 border rounded mb-3 bg-white text-dark shadow-sm';
        div.innerHTML = `
            <div class="d-flex align-items-center gap-2 mb-2">
                <input type="checkbox" class="form-check-input" ${t.completed ? 'checked' : ''} onchange="toggleT(${i})">
                <span class="flex-grow-1 fw-bold ${t.completed ? 'text-decoration-line-through text-muted' : ''}">${t.text}</span>
                <button class="btn btn-sm btn-link text-danger p-0 text-decoration-none" onclick="deleteT(${i})">Remover</button>
            </div>
            
            <div class="ms-4 border-start ps-3 small mb-3">
                ${(t.subtasks || []).map((s, si) => `
                    <div class="d-flex align-items-center gap-2 mb-1">
                        <input type="checkbox" class="form-check-input" ${s.completed ? 'checked' : ''} onchange="toggleS(${i},${si})">
                        <span class="${s.completed ? 'text-decoration-line-through text-muted' : ''}">${s.text}</span>
                    </div>
                `).join('')}
                <div class="input-group input-group-sm mt-2">
                    <input type="text" class="form-control" id="in-s-${i}" placeholder="Subtarefa...">
                    <button class="btn btn-primary" onclick="addS(${i})">+</button>
                </div>
            </div>

            <div class="ms-4 pt-2 border-top">
                <small class="text-muted fw-bold d-block mb-1" style="font-size: 0.7rem;">NOTAS</small>
                <div class="mb-2">
                    ${(t.comments || []).map((c, ci) => `
                        <div class="d-flex justify-content-between align-items-center bg-light p-1 mb-1 rounded">
                            <span class="small text-secondary" style="font-size: 0.8rem;">• ${c}</span>
                            <button class="btn btn-link btn-sm text-danger p-0 px-1 text-decoration-none" onclick="deleteC(${i}, ${ci})">&times;</button>
                        </div>
                    `).join('')}
                </div>
                <div class="input-group input-group-sm">
                    <input type="text" class="form-control" id="in-c-${i}" placeholder="Escrever nota...">
                    <button class="btn btn-secondary" onclick="addC(${i})">ok</button>
                </div>
            </div>
        `;
        list.appendChild(div);
    });
}

function save() {
    localStorage.setItem('calendarTasks', JSON.stringify(tasksData));
    renderTasks();
    renderCalendar();
}

// --- FUNÇÕES DE AÇÃO (INCLUINDO COMENTÁRIOS) ---
function addS(i) {
    const val = document.getElementById(`in-s-${i}`).value;
    if (!val.trim()) return;
    if (!tasksData[selectedDateKey][i].subtasks) tasksData[selectedDateKey][i].subtasks = [];
    tasksData[selectedDateKey][i].subtasks.push({ text: val, completed: false });
    save();
}

function addC(i) {
    const val = document.getElementById(`in-c-${i}`).value;
    if (!val.trim()) return;
    if (!tasksData[selectedDateKey][i].comments) tasksData[selectedDateKey][i].comments = [];
    tasksData[selectedDateKey][i].comments.push(val);
    save();
}

function deleteC(ti, ci) {
    tasksData[selectedDateKey][ti].comments.splice(ci, 1);
    save();
}

function toggleT(i) { tasksData[selectedDateKey][i].completed = !tasksData[selectedDateKey][i].completed; save(); }
function toggleS(i, si) { tasksData[selectedDateKey][i].subtasks[si].completed = !tasksData[selectedDateKey][i].subtasks[si].completed; save(); }
function deleteT(i) { tasksData[selectedDateKey].splice(i, 1); save(); }

document.getElementById('saveTaskBtn').onclick = () => {
    const inp = document.getElementById('newTaskInput');
    if (!inp.value.trim()) return;
    if (!tasksData[selectedDateKey]) tasksData[selectedDateKey] = [];
    // Inicializa com subtasks e comments vazios
    tasksData[selectedDateKey].push({ text: inp.value, completed: false, subtasks: [], comments: [] });
    inp.value = '';
    save();
};

document.getElementById('clearAllBtn').onclick = () => {
    if (confirm("Limpar tarefas do dia?")) { delete tasksData[selectedDateKey]; save(); bsModal.hide(); }
};

document.getElementById('prevBtn').onclick = () => { currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); };
document.getElementById('nextBtn').onclick = () => { currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); };
document.getElementById('monthSelect').onchange = (e) => { currentDate.setMonth(e.target.value); renderCalendar(); };
document.getElementById('yearSelect').onchange = (e) => { currentDate.setFullYear(e.target.value); renderCalendar(); };

document.getElementById('themeToggle').onclick = () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
};