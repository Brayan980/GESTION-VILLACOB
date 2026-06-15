// ===== VILLACOB - Sistema de Gestión de Órdenes =====
// Frontend conectado a API REST (server.js)

const API = 'http://localhost:3000/api';
let currentRole = '';
let currentUser = null;
let currentSection = 'dashboard';

// ===== API HELPERS =====
async function api(endpoint, method = 'GET', body = null) {
    const options = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) options.body = JSON.stringify(body);
    const res = await fetch(API + endpoint, options);
    return { status: res.status, data: await res.json() };
}

// ===== LOGIN & REGISTER =====
async function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById('login-user').value.trim().toLowerCase();
    const password = document.getElementById('login-pass').value;
    const errorEl = document.getElementById('login-error');

    const { status, data } = await api('/login', 'POST', { username, password });

    if (status !== 200) {
        errorEl.textContent = data.message || 'Error al iniciar sesión';
        errorEl.classList.remove('hidden');
        return false;
    }

    errorEl.classList.add('hidden');
    currentUser = data.user;
    currentRole = data.user.role;

    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');

    const roleNames = { 'recepcionista': 'Recepcionista', 'jefe': 'Jefe de Taller', 'rectificador': 'Rectificador' };
    document.getElementById('user-role-display').textContent = roleNames[currentRole];
    document.getElementById('user-name-display').textContent = currentUser.name;

    applyRolePermissions();
    navigateTo('dashboard');
    return false;
}

async function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const username = document.getElementById('reg-username').value.trim().toLowerCase();
    const password = document.getElementById('reg-password').value;
    const role = document.getElementById('reg-role').value;
    const errorEl = document.getElementById('register-error');

    const { status, data } = await api('/users', 'POST', { name, username, password, role });

    if (status !== 201) {
        errorEl.textContent = data.message || 'Error al registrar';
        errorEl.classList.remove('hidden');
        return false;
    }

    errorEl.classList.add('hidden');
    showLoginForm();
    showToast('Usuario registrado exitosamente. Ahora puede iniciar sesión.');
    return false;
}

function showRegisterForm() {
    document.getElementById('login-form-container').classList.add('hidden');
    document.getElementById('register-form-container').classList.remove('hidden');
}
function showLoginForm() {
    document.getElementById('register-form-container').classList.add('hidden');
    document.getElementById('forgot-form-container').classList.add('hidden');
    document.getElementById('login-form-container').classList.remove('hidden');
}

function showForgotPassword() {
    document.getElementById('login-form-container').classList.add('hidden');
    document.getElementById('register-form-container').classList.add('hidden');
    document.getElementById('forgot-form-container').classList.remove('hidden');
}

async function handleForgotPassword(event) {
    event.preventDefault();
    const username = document.getElementById('forgot-username').value.trim().toLowerCase();
    const newPass = document.getElementById('forgot-new-pass').value;
    const confirmPass = document.getElementById('forgot-confirm-pass').value;
    const errorEl = document.getElementById('forgot-error');
    const successEl = document.getElementById('forgot-success');

    errorEl.classList.add('hidden');
    successEl.classList.add('hidden');

    if (newPass !== confirmPass) {
        errorEl.textContent = 'Las contraseñas no coinciden';
        errorEl.classList.remove('hidden');
        return false;
    }
    if (newPass.length < 4) {
        errorEl.textContent = 'La contraseña debe tener al menos 4 caracteres';
        errorEl.classList.remove('hidden');
        return false;
    }

    const { status, data } = await api('/users/reset-password', 'PUT', { username, newPassword: newPass });
    if (status === 200) {
        successEl.textContent = '¡Contraseña actualizada! Ya puede iniciar sesión.';
        successEl.classList.remove('hidden');
        setTimeout(() => showLoginForm(), 2500);
    } else {
        errorEl.textContent = data.message || 'Error al restablecer';
        errorEl.classList.remove('hidden');
    }
    return false;
}

function logout() {
    document.getElementById('app-container').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('login-user').value = '';
    document.getElementById('login-pass').value = '';
    currentRole = '';
    currentUser = null;
}

function applyRolePermissions() {
    document.querySelectorAll('.nav-item[data-section]').forEach(item => item.style.display = 'flex');
    
    if (currentRole === 'recepcionista') {
        // Recepcionista: crear órdenes, ver órdenes, clientes, seguimiento, notificaciones, perfil
        // NO puede: asignar técnicos, diagnosticar, reportes, gestionar usuarios
        hideNavItem('tecnicos');
        hideNavItem('diagnostico');
        hideNavItem('reportes');
        hideNavItem('usuarios');
    } else if (currentRole === 'rectificador') {
        // Rectificador: diagnóstico, ver sus órdenes, seguimiento, notificaciones, perfil
        // NO puede: crear órdenes, asignar técnicos, reportes, gestionar usuarios/clientes
        hideNavItem('tecnicos');
        hideNavItem('reportes');
        hideNavItem('crear-orden');
        hideNavItem('usuarios');
        hideNavItem('clientes');
    }
    // Jefe de Taller: acceso completo a todo
}
function hideNavItem(section) {
    const item = document.querySelector(`[data-section="${section}"]`);
    if (item) item.style.display = 'none';
}

// ===== NAVIGATION =====
function navigateTo(section) {
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    const navItem = document.querySelector(`[data-section="${section}"]`);
    if (navItem) navItem.classList.add('active');

    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
    const target = document.getElementById(`section-${section}`);
    if (target) target.classList.add('active');

    const titles = { 'dashboard':'Dashboard','ordenes':'Órdenes de Trabajo','crear-orden':'Nueva Orden','tecnicos':'Asignación de Técnicos','diagnostico':'Diagnóstico','seguimiento':'Seguimiento','reportes':'Reportes','notificaciones':'Notificaciones','usuarios':'Gestión de Usuarios','clientes':'Gestión de Clientes','perfil':'Perfil y Roles' };
    document.getElementById('page-title').textContent = titles[section] || 'Dashboard';
    currentSection = section;

    if (section === 'dashboard') renderDashboard();
    if (section === 'ordenes') renderOrders();
    if (section === 'crear-orden') populateClientDatalist();
    if (section === 'tecnicos') renderTechnicians();
    if (section === 'diagnostico') renderDiagnostics();
    if (section === 'seguimiento') renderKanban();
    if (section === 'reportes') renderReports();
    if (section === 'notificaciones') renderNotifications();
    if (section === 'usuarios') renderUsers();
    if (section === 'clientes') renderClients();
    if (section === 'perfil') renderProfile();

    document.getElementById('sidebar').classList.remove('open');
}

document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.nav-item[data-section]').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            navigateTo(this.getAttribute('data-section'));
        });
    });
});

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }

// ===== DASHBOARD =====
async function renderDashboard() {
    const { data } = await api('/orders');
    const orders = data.orders || [];
    const { data: usersData } = await api('/users');
    const users = usersData.users || [];

    document.getElementById('stat-active').textContent = orders.filter(o => o.status !== 'entregada').length;
    document.getElementById('stat-diagnosis').textContent = orders.filter(o => o.status === 'en_diagnostico').length;
    document.getElementById('stat-rectification').textContent = orders.filter(o => o.status === 'en_rectificacion').length;
    document.getElementById('stat-ready').textContent = orders.filter(o => o.status === 'listo_entrega').length;
    document.getElementById('stat-techs').textContent = users.filter(u => u.role === 'rectificador' && u.active !== false).length;

    initCharts(orders);
}

// ===== ORDERS =====
async function renderOrders() {
    const searchVal = document.getElementById('order-search') ? document.getElementById('order-search').value.toLowerCase() : '';
    const statusFilter = document.getElementById('order-status-filter') ? document.getElementById('order-status-filter').value : '';

    let url = '/orders?';
    if (statusFilter) url += `status=${statusFilter}&`;
    if (searchVal) url += `search=${searchVal}`;

    const { data } = await api(url);
    const orders = data.orders || [];
    const { data: usersData } = await api('/users');
    const users = usersData.users || [];

    const tbody = document.getElementById('orders-tbody');
    if (!tbody) return;

    const newOrderBtn = document.getElementById('btn-new-order-section');
    if (newOrderBtn) newOrderBtn.style.display = (currentRole === 'rectificador') ? 'none' : 'inline-flex';

    const statusLabels = {
        'en_recepcion': '<span class="badge badge-reception">En recepción</span>',
        'asignada': '<span class="badge badge-assigned">Asignada</span>',
        'en_diagnostico': '<span class="badge badge-diagnosis">En diagnóstico</span>',
        'en_rectificacion': '<span class="badge badge-rectification">En rectificación</span>',
        'listo_entrega': '<span class="badge badge-ready">Listo para entrega</span>',
        'entregada': '<span class="badge badge-delivered">Entregada</span>'
    };

    tbody.innerHTML = orders.map(order => {
        const tech = order.technicianId ? users.find(u => u.id === order.technicianId) : null;
        
        // Determinar si este rol puede actualizar esta orden
        let canUpdate = false;
        if (order.status === 'entregada') canUpdate = false;
        else if (currentRole === 'jefe') canUpdate = true;
        else if (currentRole === 'recepcionista' && order.status === 'listo_entrega') canUpdate = true;
        else if (currentRole === 'rectificador' && order.technicianId === currentUser.id && ['asignada','en_diagnostico','en_rectificacion'].includes(order.status)) canUpdate = true;

        return `<tr>
            <td><strong>${order.id}</strong></td>
            <td>${order.client}</td>
            <td>${order.motorRef}</td>
            <td>${tech ? tech.name : 'Sin asignar'}</td>
            <td>${formatDate(order.date)}</td>
            <td>${statusLabels[order.status] || order.status}</td>
            <td class="actions-cell">
                <button class="btn-icon" title="Ver detalle" onclick="showOrderDetail('${order.id}')"><i class="fas fa-eye"></i></button>
                ${canUpdate ? `<button class="btn-icon" title="Actualizar estado" onclick="showStatusModal('${order.id}')"><i class="fas fa-sync-alt"></i></button>` : ''}
            </td>
        </tr>`;
    }).join('');
}

function formatDate(d) { if (!d) return '-'; const p = d.split('-'); return `${p[2]}/${p[1]}/${p[0]}`; }

// ===== CREATE ORDER =====
async function populateClientDatalist() {
    const { data } = await api('/clients');
    const datalist = document.getElementById('client-datalist');
    if (datalist) datalist.innerHTML = (data.clients || []).map(c => `<option value="${c.name}">`).join('');
}

async function autofillClient() {
    const name = document.getElementById('new-client-name').value;
    const { data } = await api('/clients');
    const client = (data.clients || []).find(c => c.name === name);
    if (client) {
        document.getElementById('new-client-phone').value = client.phone;
        document.getElementById('new-client-email').value = client.email || '';
    }
}

async function createOrder(event) {
    event.preventDefault();
    const body = {
        client: document.getElementById('new-client-name').value,
        phone: document.getElementById('new-client-phone').value,
        email: document.getElementById('new-client-email').value,
        motorType: document.getElementById('new-motor-type').value,
        motorRef: document.getElementById('new-motor-ref').value,
        fuel: document.getElementById('new-fuel').value,
        service: document.getElementById('new-service').value
    };
    const { status, data } = await api('/orders', 'POST', body);
    if (status === 201) {
        showToast('¡Orden ' + data.order.id + ' creada exitosamente!');
        event.target.reset();
        setTimeout(() => navigateTo('ordenes'), 1500);
    } else {
        showToast(data.message || 'Error al crear orden');
    }
    return false;
}

// ===== ORDER DETAIL =====
async function showOrderDetail(orderId) {
    const { data } = await api('/orders/' + orderId);
    if (!data.success) return;
    const order = data.order;
    const statusLabels = { 'en_recepcion':'En recepción','asignada':'Asignada','en_diagnostico':'En diagnóstico','en_rectificacion':'En rectificación','listo_entrega':'Listo para entrega','entregada':'Entregada' };

    let html = `<div class="detail-grid">
        <div class="detail-item"><label>N° Orden:</label><span>${order.id}</span></div>
        <div class="detail-item"><label>Cliente:</label><span>${order.client}</span></div>
        <div class="detail-item"><label>Teléfono:</label><span>${order.phone}</span></div>
        <div class="detail-item"><label>Correo:</label><span>${order.email}</span></div>
        <div class="detail-item"><label>Motor:</label><span>${order.motorRef}</span></div>
        <div class="detail-item"><label>Combustible:</label><span>${order.fuel}</span></div>
        <div class="detail-item"><label>Técnico:</label><span>${data.technician}</span></div>
        <div class="detail-item"><label>Estado:</label><span class="badge badge-${getStatusClass(order.status)}">${statusLabels[order.status]}</span></div>
    </div>`;
    if (order.diagnosis) html += `<div class="detail-section"><h4><i class="fas fa-stethoscope"></i> Diagnóstico</h4><p>${order.diagnosis}</p></div>`;
    if (order.tests) html += `<div class="detail-section"><h4><i class="fas fa-flask"></i> Pruebas</h4><p>${order.tests}</p></div>`;
    if (order.observations) html += `<div class="detail-section"><h4><i class="fas fa-comment"></i> Observaciones</h4><p>${order.observations}</p></div>`;
    html += `<div class="detail-history"><h4><i class="fas fa-history"></i> Historial</h4><div class="timeline">`;
    [...order.history].reverse().forEach(h => {
        html += `<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><strong>${statusLabels[h.status] || h.status}</strong><span>${h.date} — ${h.user}</span></div></div>`;
    });
    html += '</div></div>';
    document.getElementById('modal-detail-body').innerHTML = html;
    document.getElementById('order-detail-modal').classList.remove('hidden');
}

function getStatusClass(s) {
    return { 'en_recepcion':'reception','asignada':'assigned','en_diagnostico':'diagnosis','en_rectificacion':'rectification','listo_entrega':'ready','entregada':'delivered' }[s] || 'reception';
}

// ===== STATUS UPDATE =====
let statusOrderId = '';

async function showStatusModal(orderId) {
    statusOrderId = orderId;
    const { data } = await api('/orders/' + orderId);
    const { data: usersData } = await api('/users');
    const order = data.order;
    const users = usersData.users || [];

    const flow = ['en_recepcion','asignada','en_diagnostico','en_rectificacion','listo_entrega','entregada'];
    const labels = { 'en_recepcion':'En recepción','asignada':'Asignada','en_diagnostico':'En diagnóstico','en_rectificacion':'En rectificación','listo_entrega':'Listo para entrega','entregada':'Entregada' };
    const icons = { 'en_recepcion':'fa-inbox','asignada':'fa-user-check','en_diagnostico':'fa-search','en_rectificacion':'fa-wrench','listo_entrega':'fa-check-circle','entregada':'fa-truck' };
    const currentIdx = flow.indexOf(order.status);

    // Build flow visualization
    let flowHTML = '<div class="status-flow-visual">';
    flow.forEach((s, i) => {
        let cls = 'flow-step';
        if (i < currentIdx) cls += ' completed';
        if (i === currentIdx) cls += ' current';
        if (i === currentIdx + 1) cls += ' next';
        flowHTML += `<div class="${cls}"><i class="fas ${icons[s]}"></i><span>${labels[s]}</span></div>`;
        if (i < flow.length - 1) flowHTML += '<div class="flow-arrow"><i class="fas fa-chevron-right"></i></div>';
    });
    flowHTML += '</div>';

    const select = document.getElementById('new-status-select');
    select.innerHTML = '';
    const techDiv = document.getElementById('status-tech-assign');
    techDiv.classList.add('hidden');

    // ===== REGLAS DE PERMISOS POR ROL =====
    // Recepcionista: solo puede marcar como "entregada" (cuando el cliente recoge el motor)
    // Jefe de Taller: puede asignar técnico (recepción → asignada) y hacer cualquier avance
    // Rectificador: puede avanzar de asignada → diagnóstico → rectificación → listo para entrega

    if (currentIdx >= flow.length - 1) {
        // Ya entregada
        document.getElementById('status-flow-container').innerHTML = flowHTML + '<p class="status-complete-msg"><i class="fas fa-check-circle"></i> Esta orden ya fue entregada.</p>';
        document.getElementById('status-form-actions').classList.add('hidden');
    } else {
        const nextStatus = flow[currentIdx + 1];
        let allowed = false;
        let blockedMsg = '';

        if (currentRole === 'recepcionista') {
            // Solo puede marcar como entregada
            if (order.status === 'listo_entrega') {
                allowed = true;
            } else {
                blockedMsg = 'Como Recepcionista, solo puede marcar como "Entregada" las órdenes que están listas para entrega.';
            }
        } else if (currentRole === 'rectificador') {
            // Solo puede avanzar órdenes asignadas a él: asignada→diagnóstico, diagnóstico→rectificación, rectificación→listo
            if (order.technicianId !== currentUser.id) {
                blockedMsg = 'Solo puede actualizar órdenes asignadas a usted.';
            } else if (order.status === 'asignada' || order.status === 'en_diagnostico' || order.status === 'en_rectificacion') {
                allowed = true;
            } else {
                blockedMsg = 'No tiene permisos para este cambio de estado.';
            }
        } else if (currentRole === 'jefe') {
            // Puede hacer todo
            allowed = true;
        }

        if (!allowed) {
            document.getElementById('status-flow-container').innerHTML = flowHTML + `<div class="status-next-info" style="background:#fef2f2;color:#991b1b;"><i class="fas fa-lock"></i> <span>${blockedMsg}</span></div>`;
            document.getElementById('status-form-actions').classList.add('hidden');
        } else {
            select.innerHTML = `<option value="${nextStatus}">${labels[nextStatus]}</option>`;
            const explanations = { 'asignada':'El jefe de taller asigna un técnico responsable.','en_diagnostico':'El técnico evaluará el motor.','en_rectificacion':'Se inicia el trabajo de rectificación.','listo_entrega':'El motor queda listo para ser recogido.','entregada':'Se entrega al cliente y se cierra la orden.' };
            document.getElementById('status-flow-container').innerHTML = flowHTML + `<div class="status-next-info"><i class="fas fa-info-circle"></i> <span>${explanations[nextStatus]}</span></div>`;
            document.getElementById('status-form-actions').classList.remove('hidden');

            // Asignar técnico solo cuando pasa a "asignada" (solo jefe)
            if (nextStatus === 'asignada' && currentRole === 'jefe') {
                techDiv.classList.remove('hidden');
                const techs = users.filter(u => u.role === 'rectificador' && u.active !== false);
                document.getElementById('status-tech-select').innerHTML = techs.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
            }

            // Sin técnico no puede avanzar más allá
            if (!order.technicianId && nextStatus !== 'asignada') {
                document.getElementById('status-flow-container').innerHTML = flowHTML + '<div class="status-next-info" style="background:#fef2f2;color:#991b1b;"><i class="fas fa-exclamation-triangle"></i> Esta orden no tiene técnico asignado. El Jefe de Taller debe asignar uno primero.</div>';
                document.getElementById('status-form-actions').classList.add('hidden');
            }
        }
    }

    document.getElementById('status-order-label').textContent = orderId;
    document.getElementById('status-order-client').textContent = order.client;
    document.getElementById('status-order-motor').textContent = order.motorRef;
    document.getElementById('status-order-tech').textContent = data.technician;
    document.getElementById('status-order-current').innerHTML = `<span class="badge badge-${getStatusClass(order.status)}">${labels[order.status]}</span>`;
    document.getElementById('status-modal').classList.remove('hidden');
}

async function confirmStatusUpdate() {
    const newStatus = document.getElementById('new-status-select').value;
    if (!newStatus) return;

    // If assigning, use assign endpoint
    if (newStatus === 'asignada') {
        const techId = parseInt(document.getElementById('status-tech-select').value);
        const { status, data } = await api('/orders/' + statusOrderId + '/assign', 'PUT', { technicianId: techId });
        if (status === 200) {
            closeModal('status-modal');
            showToast(data.message);
        } else {
            showToast(data.message || 'Error');
        }
    } else {
        const { status, data } = await api('/orders/' + statusOrderId + '/status', 'PUT', { newStatus, user: currentUser.name });
        if (status === 200) {
            closeModal('status-modal');
            showToast(data.message);
        } else {
            showToast(data.message || 'Error');
        }
    }
    if (currentSection === 'ordenes') renderOrders();
    if (currentSection === 'seguimiento') renderKanban();
    if (currentSection === 'dashboard') renderDashboard();
}

// ===== TECHNICIANS =====
async function renderTechnicians() {
    const { data: ordersData } = await api('/orders');
    const { data: usersData } = await api('/users');
    const orders = ordersData.orders || [];
    const users = usersData.users || [];
    const techs = users.filter(u => u.role === 'rectificador' && u.active !== false);
    const pending = orders.filter(o => o.status === 'en_recepcion');

    const pendingContainer = document.getElementById('pending-orders-list');
    if (!pendingContainer) return;
    pendingContainer.innerHTML = pending.length === 0
        ? '<p class="empty-state"><i class="fas fa-check-circle"></i> No hay órdenes pendientes</p>'
        : pending.map(o => `<div class="pending-card"><div class="pending-info"><strong>${o.id}</strong><span>${o.client} - ${o.motorRef}</span><span class="badge badge-reception">En recepción</span></div><button class="btn-assign" onclick="showAssignModal('${o.id}')"><i class="fas fa-user-plus"></i> Asignar</button></div>`).join('');

    const techContainer = document.getElementById('tech-list-container');
    techContainer.innerHTML = techs.map(t => {
        const wl = orders.filter(o => o.technicianId === t.id && o.status !== 'entregada').length;
        return `<div class="tech-card"><div class="tech-avatar"><i class="fas fa-user-cog"></i></div><div class="tech-info"><strong>${t.name}</strong><span>@${t.username}</span><div class="workload"><span>Carga: ${wl} ${wl===1?'orden':'órdenes'}</span><div class="workload-bar"><div class="workload-fill" style="width:${Math.min(wl*20,100)}%"></div></div></div></div></div>`;
    }).join('');
}

let assignOrderId = '';
async function showAssignModal(orderId) {
    assignOrderId = orderId;
    const { data } = await api('/users');
    const { data: ordersData } = await api('/orders');
    const techs = (data.users || []).filter(u => u.role === 'rectificador' && u.active !== false);
    const orders = ordersData.orders || [];
    const select = document.getElementById('assign-tech-select');
    select.innerHTML = techs.map(t => {
        const wl = orders.filter(o => o.technicianId === t.id && o.status !== 'entregada').length;
        return `<option value="${t.id}">${t.name} (${wl} órdenes)</option>`;
    }).join('');
    document.getElementById('assign-order-label').textContent = orderId;
    document.getElementById('assign-modal').classList.remove('hidden');
}

async function confirmAssignment() {
    const techId = parseInt(document.getElementById('assign-tech-select').value);
    const { status, data } = await api('/orders/' + assignOrderId + '/assign', 'PUT', { technicianId: techId });
    closeModal('assign-modal');
    showToast(status === 200 ? data.message : (data.message || 'Error'));
    renderTechnicians();
}

// ===== DIAGNOSTICS =====
let selectedDiagOrder = '';

async function renderDiagnostics() {
    const { data } = await api('/orders');
    const orders = data.orders || [];
    let myOrders = (currentRole === 'rectificador')
        ? orders.filter(o => o.technicianId === currentUser.id && (o.status === 'asignada' || o.status === 'en_diagnostico'))
        : orders.filter(o => o.status === 'asignada' || o.status === 'en_diagnostico');

    const container = document.getElementById('diagnosis-orders-list');
    if (!container) return;
    if (myOrders.length === 0) {
        container.innerHTML = '<p class="empty-state"><i class="fas fa-clipboard-check"></i> No hay órdenes pendientes de diagnóstico</p>';
        document.getElementById('diagnosis-form-container').classList.add('hidden');
        return;
    }
    container.innerHTML = myOrders.map(o => `<div class="diagnosis-order-card ${o.id===selectedDiagOrder?'selected':''}" onclick="selectDiagOrder('${o.id}')"><strong>${o.id}</strong><span>${o.client}</span><span>${o.motorRef}</span><span class="badge badge-${getStatusClass(o.status)}">${o.status==='asignada'?'Asignada':'En diagnóstico'}</span></div>`).join('');
    if (selectedDiagOrder) loadDiagnosisForm(selectedDiagOrder);
}

async function selectDiagOrder(orderId) { selectedDiagOrder = orderId; await renderDiagnostics(); await loadDiagnosisForm(orderId); }

async function loadDiagnosisForm(orderId) {
    const { data } = await api('/orders/' + orderId);
    const order = data.order;
    document.getElementById('diagnosis-form-container').classList.remove('hidden');
    document.getElementById('diag-order-id').textContent = order.id;
    document.getElementById('diag-client').textContent = order.client;
    document.getElementById('diag-motor').textContent = order.motorRef;
    document.getElementById('diag-findings').value = order.diagnosis || '';
    document.getElementById('diag-tests').value = order.tests || '';
    document.getElementById('diag-observations').value = order.observations || '';
}

async function saveDiagnosis(event) {
    event.preventDefault();
    const body = {
        diagnosis: document.getElementById('diag-findings').value,
        tests: document.getElementById('diag-tests').value,
        observations: document.getElementById('diag-observations').value
    };
    const { status, data } = await api('/orders/' + selectedDiagOrder + '/diagnosis', 'PUT', body);
    showToast(status === 200 ? 'Diagnóstico guardado para ' + selectedDiagOrder : data.message);
    renderDiagnostics();
    return false;
}

async function moveDiagToRectification() {
    const { status, data } = await api('/orders/' + selectedDiagOrder + '/status', 'PUT', { newStatus: 'en_rectificacion', user: currentUser.name });
    showToast(status === 200 ? selectedDiagOrder + ': Estado → En rectificación' : data.message);
    selectedDiagOrder = '';
    renderDiagnostics();
}

// ===== KANBAN =====
async function renderKanban() {
    const { data } = await api('/orders');
    const { data: usersData } = await api('/users');
    const orders = data.orders || [];
    const users = usersData.users || [];
    const statuses = ['en_recepcion','asignada','en_diagnostico','en_rectificacion','listo_entrega','entregada'];

    statuses.forEach(s => {
        const container = document.getElementById(`kanban-${s}`);
        if (!container) return;
        const filtered = orders.filter(o => o.status === s);
        const countEl = document.getElementById(`kanban-count-${s}`);
        if (countEl) countEl.textContent = filtered.length;
        container.innerHTML = filtered.length === 0 ? '<p class="kanban-empty">Sin órdenes</p>' :
            filtered.map(o => {
                const tech = o.technicianId ? users.find(u => u.id === o.technicianId) : null;
                return `<div class="kanban-card" onclick="showOrderDetail('${o.id}')"><div class="kanban-card-header">${o.id}</div><p><i class="fas fa-user"></i> ${o.client}</p><p><i class="fas fa-cog"></i> ${o.motorRef}</p><p><i class="fas fa-user-cog"></i> ${tech?tech.name:'Sin asignar'}</p></div>`;
            }).join('');
    });
}

// ===== REPORTS =====
async function renderReports() {
    const { data } = await api('/orders');
    const orders = data.orders || [];
    document.getElementById('report-total-orders').textContent = orders.length;
    document.getElementById('report-delivered').textContent = orders.filter(o => o.status === 'entregada').length;
    document.getElementById('report-active').textContent = orders.filter(o => o.status !== 'entregada').length;
    setTimeout(initReportCharts, 100);
}

function initReportCharts() {
    if (window.effChart) window.effChart.destroy();
    if (window.delChart) window.delChart.destroy();
    const effCtx = document.getElementById('efficiencyChart');
    if (effCtx) { window.effChart = new Chart(effCtx.getContext('2d'), { type:'line', data:{labels:['Ene','Feb','Mar','Abr','May'],datasets:[{label:'%',data:[72,78,80,82,87],borderColor:'#f97316',backgroundColor:'rgba(249,115,22,0.1)',fill:true,tension:0.4}]}, options:{responsive:true,plugins:{legend:{display:false}},scales:{y:{min:60,max:100},x:{grid:{display:false}}}} }); }
    const delCtx = document.getElementById('deliveryChart');
    if (delCtx) { window.delChart = new Chart(delCtx.getContext('2d'), { type:'bar', data:{labels:['Ene','Feb','Mar','Abr','May'],datasets:[{data:[6.2,5.8,5.1,5.0,4.2],backgroundColor:'#3b82f6',borderRadius:4}]}, options:{responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true},x:{grid:{display:false}}}} }); }
}

function exportReport(format) { showToast(`Reporte exportado en ${format.toUpperCase()} (simulado)`); }

// ===== NOTIFICATIONS =====
async function renderNotifications() {
    const { data } = await api('/notifications');
    const notifications = data.notifications || [];
    const container = document.getElementById('notifications-list');
    if (!container) return;
    if (notifications.length === 0) { container.innerHTML = '<p class="empty-state"><i class="fas fa-bell-slash"></i> No hay notificaciones</p>'; return; }
    container.innerHTML = notifications.map(n => {
        const channels = n.channel.split(',').map(c => c.trim() === 'whatsapp' ? '<i class="fab fa-whatsapp" title="WhatsApp"></i>' : '<i class="fas fa-envelope" title="Correo"></i>').join(' ');
        return `<div class="notification-item success"><div class="notif-icon"><i class="fas fa-check-circle"></i></div><div class="notif-content"><p><strong>${n.orderId}</strong> — ${n.message}</p><span>${n.date}</span></div><div class="notif-channels">${channels}</div><span class="notif-status sent">Enviado</span></div>`;
    }).join('');
}

// ===== USERS (RF09) =====
async function renderUsers() {
    const { data } = await api('/users');
    const users = data.users || [];
    const tbody = document.getElementById('users-tbody');
    if (!tbody) return;
    const roleLabels = { 'recepcionista':'Recepcionista','jefe':'Jefe de Taller','rectificador':'Rectificador' };
    const roleBadges = { 'recepcionista':'badge-reception','jefe':'badge-assigned','rectificador':'badge-rectification' };
    tbody.innerHTML = users.map(u => `<tr>
        <td>${u.id}</td><td><strong>${u.name}</strong></td><td>@${u.username}</td>
        <td><span class="badge ${roleBadges[u.role]}">${roleLabels[u.role]}</span></td>
        <td>${u.active!==false ? '<span class="badge badge-ready">Activo</span>' : '<span class="badge badge-delivered">Inactivo</span>'}</td>
        <td class="actions-cell">${u.active!==false
            ? `<button class="btn-icon" title="Desactivar" onclick="toggleUserStatus(${u.id},false)"><i class="fas fa-user-slash"></i></button>`
            : `<button class="btn-icon" title="Activar" onclick="toggleUserStatus(${u.id},true)"><i class="fas fa-user-check"></i></button>`
        }</td></tr>`).join('');
}

function showNewUserModal() { document.getElementById('new-user-modal').classList.remove('hidden'); }

async function createUser(event) {
    event.preventDefault();
    const body = {
        name: document.getElementById('modal-user-name').value.trim(),
        username: document.getElementById('modal-user-username').value.trim().toLowerCase(),
        password: document.getElementById('modal-user-password').value,
        role: document.getElementById('modal-user-role').value
    };
    const { status, data } = await api('/users', 'POST', body);
    if (status === 201) { closeModal('new-user-modal'); event.target.reset(); showToast(data.message); renderUsers(); }
    else showToast(data.message || 'Error');
    return false;
}

async function toggleUserStatus(userId, active) {
    if (userId === currentUser.id) { showToast('No puede desactivar su propia cuenta'); return; }
    const { data } = await api('/users/' + userId + '/status', 'PUT', { active });
    showToast(data.message);
    renderUsers();
}

// ===== CLIENTS (RF10) =====
async function renderClients() {
    const { data } = await api('/clients');
    const { data: ordersData } = await api('/orders');
    const clients = data.clients || [];
    const orders = ordersData.orders || [];
    const searchVal = document.getElementById('client-search') ? document.getElementById('client-search').value.toLowerCase() : '';
    let filtered = clients;
    if (searchVal) filtered = filtered.filter(c => c.name.toLowerCase().includes(searchVal) || c.id.includes(searchVal) || c.phone.includes(searchVal));

    const tbody = document.getElementById('clients-tbody');
    if (!tbody) return;
    tbody.innerHTML = filtered.length === 0 ? '<tr><td colspan="6" class="empty-state">No se encontraron clientes</td></tr>' :
        filtered.map(c => {
            const count = orders.filter(o => o.client === c.name).length;
            return `<tr>
                <td><strong>${c.id}</strong></td>
                <td>${c.name}</td>
                <td><i class="fas fa-phone" style="color:#10b981;margin-right:4px"></i>${c.phone}</td>
                <td><i class="fas fa-envelope" style="color:#3b82f6;margin-right:4px"></i>${c.email || 'No registrado'}</td>
                <td><span class="badge badge-reception">${count} ${count === 1 ? 'orden' : 'órdenes'}</span></td>
                <td class="actions-cell">
                    <button class="btn-icon" title="Editar cliente" onclick="editClientModal('${c.id}','${c.name}','${c.phone}','${c.email || ''}')"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon" title="Ver órdenes" onclick="viewClientOrders('${c.name}')"><i class="fas fa-clipboard-list"></i></button>
                    ${count === 0 ? `<button class="btn-icon" title="Eliminar" onclick="deleteClient('${c.id}')"><i class="fas fa-trash"></i></button>` : ''}
                </td>
            </tr>`;
        }).join('');
}

function showNewClientModal() {
    document.getElementById('modal-client-title').textContent = 'Registrar Cliente';
    document.getElementById('modal-client-name').value = '';
    document.getElementById('modal-client-id').value = '';
    document.getElementById('modal-client-id').disabled = false;
    document.getElementById('modal-client-phone').value = '';
    document.getElementById('modal-client-email').value = '';
    document.getElementById('modal-client-mode').value = 'create';
    document.getElementById('new-client-modal').classList.remove('hidden');
}

function editClientModal(id, name, phone, email) {
    document.getElementById('modal-client-title').textContent = 'Editar Cliente';
    document.getElementById('modal-client-id').value = id;
    document.getElementById('modal-client-id').disabled = true;
    document.getElementById('modal-client-name').value = name;
    document.getElementById('modal-client-phone').value = phone;
    document.getElementById('modal-client-email').value = email;
    document.getElementById('modal-client-mode').value = 'edit';
    document.getElementById('new-client-modal').classList.remove('hidden');
}

async function createClient(event) {
    event.preventDefault();
    const mode = document.getElementById('modal-client-mode').value;
    const body = {
        id: document.getElementById('modal-client-id').value.trim(),
        name: document.getElementById('modal-client-name').value.trim(),
        phone: document.getElementById('modal-client-phone').value.trim(),
        email: document.getElementById('modal-client-email').value.trim()
    };

    if (mode === 'edit') {
        const { status, data } = await api('/clients/' + body.id, 'PUT', body);
        if (status === 200) { closeModal('new-client-modal'); showToast('Cliente actualizado exitosamente'); renderClients(); }
        else showToast(data.message || 'Error');
    } else {
        const { status, data } = await api('/clients', 'POST', body);
        if (status === 201) { closeModal('new-client-modal'); event.target.reset(); showToast(data.message); renderClients(); }
        else showToast(data.message || 'Error');
    }
    return false;
}

async function deleteClient(id) {
    if (!confirm('¿Está seguro de eliminar este cliente?')) return;
    const { status, data } = await api('/clients/' + id, 'DELETE');
    showToast(status === 200 ? 'Cliente eliminado' : (data.message || 'Error'));
    renderClients();
}

function viewClientOrders(clientName) {
    navigateTo('ordenes');
    setTimeout(() => {
        document.getElementById('order-search').value = clientName;
        renderOrders();
    }, 200);
}

// ===== CHARTS =====
function initCharts(orders) {
    if (window.mainChart) window.mainChart.destroy();
    const counts = { en_recepcion:0, asignada:0, en_diagnostico:0, en_rectificacion:0, listo_entrega:0, entregada:0 };
    orders.forEach(o => { if (counts[o.status] !== undefined) counts[o.status]++; });
    const ctx = document.getElementById('ordersChart');
    if (ctx) {
        window.mainChart = new Chart(ctx.getContext('2d'), {
            type:'doughnut',
            data:{ labels:['Recepción','Asignada','Diagnóstico','Rectificación','Listo','Entregada'], datasets:[{data:Object.values(counts),backgroundColor:['#3b82f6','#6366f1','#f59e0b','#f97316','#10b981','#6b7280'],borderWidth:2,borderColor:'#fff'}]},
            options:{responsive:true,plugins:{legend:{position:'bottom',labels:{padding:16,usePointStyle:true}}}}
        });
    }
}

// ===== MODALS & TOAST =====
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
function showToast(msg) { const t = document.getElementById('toast'); document.getElementById('toast-message').textContent = msg; t.classList.remove('hidden'); setTimeout(()=>t.classList.add('hidden'), 3500); }

// ===== PROFILE =====
async function renderProfile() {
    if (!currentUser) return;
    document.getElementById('profile-name').textContent = currentUser.name;
    document.getElementById('profile-username').textContent = '@' + currentUser.username;

    const roleNames = { 'recepcionista':'Recepcionista', 'jefe':'Jefe de Taller', 'rectificador':'Rectificador' };
    document.getElementById('profile-role-badge').textContent = roleNames[currentRole];
    document.getElementById('profile-role-badge').className = 'profile-role-badge role-' + currentRole;
    document.getElementById('profile-role-text').textContent = roleNames[currentRole];

    const descriptions = {
        'recepcionista': 'Encargado de la recepción de motores, registro de clientes y órdenes de trabajo, y entrega final al cliente.',
        'jefe': 'Administrador del taller. Asigna técnicos, supervisa procesos, genera reportes y gestiona el personal.',
        'rectificador': 'Técnico especializado. Realiza diagnósticos, ejecuta trabajos de rectificación y documenta hallazgos.'
    };
    document.getElementById('profile-desc').textContent = descriptions[currentRole];

    const permissionsMap = {
        'recepcionista': [
            { icon: 'fa-check', text: 'Registrar órdenes de trabajo', allowed: true },
            { icon: 'fa-check', text: 'Gestionar clientes', allowed: true },
            { icon: 'fa-check', text: 'Consultar estado de órdenes', allowed: true },
            { icon: 'fa-check', text: 'Marcar orden como entregada', allowed: true },
            { icon: 'fa-check', text: 'Ver notificaciones', allowed: true },
            { icon: 'fa-times', text: 'Asignar técnicos', allowed: false },
            { icon: 'fa-times', text: 'Registrar diagnósticos', allowed: false },
            { icon: 'fa-times', text: 'Generar reportes', allowed: false },
            { icon: 'fa-times', text: 'Gestionar usuarios', allowed: false }
        ],
        'jefe': [
            { icon: 'fa-check', text: 'Acceso total al sistema', allowed: true },
            { icon: 'fa-check', text: 'Asignar técnicos a órdenes', allowed: true },
            { icon: 'fa-check', text: 'Generar reportes operativos', allowed: true },
            { icon: 'fa-check', text: 'Gestionar usuarios del sistema', allowed: true },
            { icon: 'fa-check', text: 'Gestionar clientes', allowed: true },
            { icon: 'fa-check', text: 'Crear y administrar órdenes', allowed: true },
            { icon: 'fa-check', text: 'Ver seguimiento en tiempo real', allowed: true },
            { icon: 'fa-check', text: 'Registrar diagnósticos', allowed: true }
        ],
        'rectificador': [
            { icon: 'fa-check', text: 'Registrar diagnósticos técnicos', allowed: true },
            { icon: 'fa-check', text: 'Documentar hallazgos y pruebas', allowed: true },
            { icon: 'fa-check', text: 'Actualizar estado de sus órdenes', allowed: true },
            { icon: 'fa-check', text: 'Ver seguimiento en tiempo real', allowed: true },
            { icon: 'fa-check', text: 'Ver notificaciones', allowed: true },
            { icon: 'fa-times', text: 'Crear órdenes nuevas', allowed: false },
            { icon: 'fa-times', text: 'Asignar técnicos', allowed: false },
            { icon: 'fa-times', text: 'Generar reportes', allowed: false },
            { icon: 'fa-times', text: 'Gestionar usuarios o clientes', allowed: false }
        ]
    };

    const perms = permissionsMap[currentRole] || [];
    document.getElementById('profile-permissions-list').innerHTML = perms.map(p =>
        `<div class="perm-item ${p.allowed ? 'allowed' : 'denied'}"><i class="fas ${p.icon}"></i> ${p.text}</div>`
    ).join('');

    // Stats
    const { data } = await api('/orders');
    const orders = data.orders || [];
    let myOrders = 0;
    let myActions = 0;
    orders.forEach(o => {
        if (o.technicianId === currentUser.id) myOrders++;
        (o.history || []).forEach(h => { if (h.user === currentUser.name) myActions++; });
    });
    document.getElementById('profile-stat-orders').textContent = myOrders;
    document.getElementById('profile-stat-actions').textContent = myActions;
}

function showChangePasswordModal() {
    document.getElementById('current-password').value = '';
    document.getElementById('new-password').value = '';
    document.getElementById('confirm-password').value = '';
    document.getElementById('change-password-modal').classList.remove('hidden');
}

async function changePassword(event) {
    event.preventDefault();
    const current = document.getElementById('current-password').value;
    const newPass = document.getElementById('new-password').value;
    const confirm = document.getElementById('confirm-password').value;

    if (newPass !== confirm) { showToast('Las contraseñas no coinciden'); return false; }
    if (newPass.length < 4) { showToast('La contraseña debe tener al menos 4 caracteres'); return false; }

    const { status, data } = await api('/users/' + currentUser.id + '/password', 'PUT', { currentPassword: current, newPassword: newPass });
    if (status === 200) { closeModal('change-password-modal'); showToast('Contraseña cambiada exitosamente'); }
    else showToast(data.message || 'Error al cambiar contraseña');
    return false;
}
