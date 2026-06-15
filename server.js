const express = require('express');
const cors = require('cors');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ===== BASE DE DATOS SQLite =====
const db = new Database(path.join(__dirname, 'villacob.db'));
db.pragma('journal_mode = WAL');

// Crear tablas
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('recepcionista','jefe','rectificador')),
        active INTEGER DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS clients (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        client TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        motorType TEXT NOT NULL,
        motorRef TEXT NOT NULL,
        fuel TEXT NOT NULL,
        service TEXT NOT NULL,
        technicianId INTEGER,
        status TEXT DEFAULT 'en_recepcion',
        date TEXT,
        diagnosis TEXT DEFAULT '',
        tests TEXT DEFAULT '',
        observations TEXT DEFAULT '',
        FOREIGN KEY (technicianId) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS order_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId TEXT NOT NULL,
        status TEXT NOT NULL,
        date TEXT NOT NULL,
        user TEXT NOT NULL,
        FOREIGN KEY (orderId) REFERENCES orders(id)
    );
    CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId TEXT NOT NULL,
        message TEXT NOT NULL,
        channel TEXT NOT NULL,
        status TEXT DEFAULT 'sent',
        date TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_counter (
        value INTEGER DEFAULT 0
    );
`);

// Insertar datos iniciales si la BD está vacía
const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
if (userCount === 0) {
    const insertUser = db.prepare('INSERT INTO users (username, password, name, role, active) VALUES (?,?,?,?,1)');
    insertUser.run('recepcion', '1234', 'María Rodríguez', 'recepcionista');
    insertUser.run('jefe', '1234', 'Jorge Villacob', 'jefe');
    insertUser.run('carlos', '1234', 'Carlos Mendoza', 'rectificador');
    insertUser.run('pedro', '1234', 'Pedro Villalba', 'rectificador');
    insertUser.run('andres', '1234', 'Andrés Cobo', 'rectificador');
    insertUser.run('miguel', '1234', 'Miguel Torres', 'rectificador');
    insertUser.run('raul', '1234', 'Raúl Jiménez', 'rectificador');
    insertUser.run('fabian', '1234', 'Fabián Ortega', 'rectificador');

    const insertClient = db.prepare('INSERT INTO clients (id, name, phone, email) VALUES (?,?,?,?)');
    insertClient.run('1001234567', 'Juan Pérez', '300 456 7890', 'jperez@correo.com');
    insertClient.run('1002345678', 'María López', '311 234 5678', 'mlopez@correo.com');
    insertClient.run('1003456789', 'Roberto García', '315 876 5432', 'rgarcia@correo.com');

    const insertOrder = db.prepare('INSERT INTO orders (id, client, phone, email, motorType, motorRef, fuel, service, technicianId, status, date, diagnosis, tests, observations) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
    const insertHistory = db.prepare('INSERT INTO order_history (orderId, status, date, user) VALUES (?,?,?,?)');

    insertOrder.run('ORD-001','Juan Pérez','300 456 7890','jperez@correo.com','Motor en línea 4 cilindros','Toyota 1AZ-FE 2.0L','Gasolina','Rectificación completa de bloque y culata',3,'en_diagnostico','2026-05-20','Desgaste excesivo en camisas de cilindros 2 y 3.','Prueba de planitud de culata.','Se recomienda rectificación completa.');
    insertHistory.run('ORD-001','en_recepcion','2026-05-20 09:15','María Rodríguez');
    insertHistory.run('ORD-001','asignada','2026-05-20 16:00','Jorge Villacob');
    insertHistory.run('ORD-001','en_diagnostico','2026-05-21 10:30','Carlos Mendoza');

    insertOrder.run('ORD-002','María López','311 234 5678','mlopez@correo.com','Motor en línea 4 cilindros','Chevrolet F16D3 1.6L','Gas (GNV)','Rectificación de cigüeñal',4,'en_rectificacion','2026-05-18','Cigüeñal con desgaste en muñones.','Medición con micrómetro.','Rectificar a segunda medida.');
    insertHistory.run('ORD-002','en_recepcion','2026-05-18 08:00','María Rodríguez');
    insertHistory.run('ORD-002','asignada','2026-05-18 14:00','Jorge Villacob');
    insertHistory.run('ORD-002','en_diagnostico','2026-05-19 09:00','Pedro Villalba');
    insertHistory.run('ORD-002','en_rectificacion','2026-05-20 11:00','Pedro Villalba');

    db.prepare('INSERT INTO order_counter (value) VALUES (2)').run();

    console.log('  [DB] Datos iniciales insertados');
}

// ===== HELPERS =====
function getNow() {
    const now = new Date();
    return now.toISOString().split('T')[0] + ' ' + String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');
}

function getOrderWithHistory(orderId) {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) return null;
    order.history = db.prepare('SELECT status, date, user FROM order_history WHERE orderId = ? ORDER BY id ASC').all(orderId);
    return order;
}

// ===== API ENDPOINTS =====

// --- 1. LOGIN (RF08) ---
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ success: false, message: 'Usuario y contraseña son obligatorios' });
    const user = db.prepare('SELECT * FROM users WHERE username = ? AND password = ? AND active = 1').get(username, password);
    if (!user) return res.status(401).json({ success: false, message: 'Usuario o contraseña incorrectos' });
    const { password: _, ...userResp } = user;
    userResp.active = userResp.active === 1;
    res.json({ success: true, message: 'Login exitoso', user: userResp });
});

// --- 2. CREAR ORDEN (RF01) ---
app.post('/api/orders', (req, res) => {
    const { client, phone, email, motorType, motorRef, fuel, service } = req.body;
    if (!client || !phone || !motorType || !motorRef || !fuel || !service) {
        return res.status(400).json({ success: false, message: 'Todos los campos obligatorios deben ser completados' });
    }
    const counter = db.prepare('SELECT value FROM order_counter LIMIT 1').get();
    const newVal = (counter ? counter.value : 0) + 1;
    db.prepare('UPDATE order_counter SET value = ?').run(newVal);

    const orderId = 'ORD-' + String(newVal).padStart(3, '0');
    const date = new Date().toISOString().split('T')[0];

    db.prepare('INSERT INTO orders (id, client, phone, email, motorType, motorRef, fuel, service, technicianId, status, date) VALUES (?,?,?,?,?,?,?,?,NULL,?,?)').run(orderId, client, phone, email || '', motorType, motorRef, fuel, service, 'en_recepcion', date);
    db.prepare('INSERT INTO order_history (orderId, status, date, user) VALUES (?,?,?,?)').run(orderId, 'en_recepcion', getNow(), 'Sistema');
    db.prepare('INSERT INTO notifications (orderId, message, channel, status, date) VALUES (?,?,?,?,?)').run(orderId, 'Su motor ha sido recibido en el taller', 'email', 'sent', getNow());

    const order = getOrderWithHistory(orderId);
    res.status(201).json({ success: true, message: 'Orden creada exitosamente', order });
});

// --- 3. OBTENER TODAS LAS ÓRDENES (RF04) ---
app.get('/api/orders', (req, res) => {
    const { status, search } = req.query;
    let query = 'SELECT * FROM orders WHERE 1=1';
    const params = [];
    if (status) { query += ' AND status = ?'; params.push(status); }
    if (search) { query += ' AND (id LIKE ? OR client LIKE ? OR motorRef LIKE ?)'; const s = `%${search}%`; params.push(s, s, s); }
    query += ' ORDER BY id DESC';

    const orders = db.prepare(query).all(...params);
    orders.forEach(o => { o.history = db.prepare('SELECT status, date, user FROM order_history WHERE orderId = ? ORDER BY id ASC').all(o.id); });
    res.json({ success: true, total: orders.length, orders });
});

// --- 4. OBTENER ORDEN POR ID ---
app.get('/api/orders/:id', (req, res) => {
    const order = getOrderWithHistory(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Orden no encontrada' });
    const tech = order.technicianId ? db.prepare('SELECT name FROM users WHERE id = ?').get(order.technicianId) : null;
    res.json({ success: true, order, technician: tech ? tech.name : 'Sin asignar' });
});

// --- 5. ASIGNAR TÉCNICO (RF02) ---
app.put('/api/orders/:id/assign', (req, res) => {
    const { technicianId } = req.body;
    if (!technicianId) return res.status(400).json({ success: false, message: 'Debe seleccionar un técnico' });
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Orden no encontrada' });
    if (order.status !== 'en_recepcion') return res.status(400).json({ success: false, message: 'Solo se puede asignar técnico a órdenes en recepción' });
    const tech = db.prepare('SELECT * FROM users WHERE id = ? AND role = ? AND active = 1').get(technicianId, 'rectificador');
    if (!tech) return res.status(404).json({ success: false, message: 'Técnico no encontrado o inactivo' });

    db.prepare('UPDATE orders SET technicianId = ?, status = ? WHERE id = ?').run(technicianId, 'asignada', req.params.id);
    db.prepare('INSERT INTO order_history (orderId, status, date, user) VALUES (?,?,?,?)').run(req.params.id, 'asignada', getNow(), 'Jefe de Taller');
    db.prepare('INSERT INTO notifications (orderId, message, channel, status, date) VALUES (?,?,?,?,?)').run(req.params.id, 'Se ha asignado un técnico: ' + tech.name, 'email', 'sent', getNow());

    const updated = getOrderWithHistory(req.params.id);
    res.json({ success: true, message: `Técnico ${tech.name} asignado a ${req.params.id}`, order: updated });
});

// --- 6. ACTUALIZAR ESTADO (RF06) ---
app.put('/api/orders/:id/status', (req, res) => {
    const { newStatus, user } = req.body;
    const flow = ['en_recepcion', 'asignada', 'en_diagnostico', 'en_rectificacion', 'listo_entrega', 'entregada'];
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Orden no encontrada' });

    const currentIdx = flow.indexOf(order.status);
    const newIdx = flow.indexOf(newStatus);
    if (newIdx === -1) return res.status(400).json({ success: false, message: 'Estado inválido' });
    if (newIdx !== currentIdx + 1) return res.status(400).json({ success: false, message: `Solo puede avanzar al siguiente estado. Actual: ${order.status}, siguiente válido: ${flow[currentIdx + 1]}` });
    if (!order.technicianId && newStatus !== 'asignada' && newStatus !== 'en_recepcion') {
        return res.status(400).json({ success: false, message: 'La orden debe tener un técnico asignado para avanzar' });
    }

    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(newStatus, req.params.id);
    db.prepare('INSERT INTO order_history (orderId, status, date, user) VALUES (?,?,?,?)').run(req.params.id, newStatus, getNow(), user || 'Sistema');

    const messages = { 'en_diagnostico':'Su motor está en diagnóstico', 'en_rectificacion':'Su motor pasó a rectificación', 'listo_entrega':'Su motor está listo para entrega', 'entregada':'Su motor ha sido entregado' };
    if (messages[newStatus]) {
        db.prepare('INSERT INTO notifications (orderId, message, channel, status, date) VALUES (?,?,?,?,?)').run(req.params.id, messages[newStatus], 'whatsapp,email', 'sent', getNow());
    }

    const updated = getOrderWithHistory(req.params.id);
    res.json({ success: true, message: `Estado actualizado a "${newStatus}"`, order: updated });
});

// --- 7. REGISTRAR DIAGNÓSTICO (RF03) ---
app.put('/api/orders/:id/diagnosis', (req, res) => {
    const { diagnosis, tests, observations } = req.body;
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Orden no encontrada' });
    if (order.status !== 'asignada' && order.status !== 'en_diagnostico') {
        return res.status(400).json({ success: false, message: 'Solo se puede registrar diagnóstico en órdenes asignadas o en diagnóstico' });
    }

    db.prepare('UPDATE orders SET diagnosis = ?, tests = ?, observations = ? WHERE id = ?').run(diagnosis || '', tests || '', observations || '', req.params.id);

    if (order.status === 'asignada') {
        db.prepare('UPDATE orders SET status = ? WHERE id = ?').run('en_diagnostico', req.params.id);
        db.prepare('INSERT INTO order_history (orderId, status, date, user) VALUES (?,?,?,?)').run(req.params.id, 'en_diagnostico', getNow(), 'Rectificador');
        db.prepare('INSERT INTO notifications (orderId, message, channel, status, date) VALUES (?,?,?,?,?)').run(req.params.id, 'Su motor está en diagnóstico', 'whatsapp', 'sent', getNow());
    }

    const updated = getOrderWithHistory(req.params.id);
    res.json({ success: true, message: 'Diagnóstico registrado exitosamente', order: updated });
});

// --- 8. GESTIÓN DE USUARIOS (RF09) ---
app.get('/api/users', (req, res) => {
    const users = db.prepare('SELECT id, username, name, role, active FROM users ORDER BY id').all();
    users.forEach(u => u.active = u.active === 1);
    res.json({ success: true, total: users.length, users });
});

app.post('/api/users', (req, res) => {
    const { name, username, password, role } = req.body;
    if (!name || !username || !password || !role) return res.status(400).json({ success: false, message: 'Todos los campos son obligatorios' });
    const validRoles = ['recepcionista', 'jefe', 'rectificador'];
    if (!validRoles.includes(role)) return res.status(400).json({ success: false, message: 'Rol inválido' });
    const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (exists) return res.status(409).json({ success: false, message: 'El nombre de usuario ya existe' });

    const result = db.prepare('INSERT INTO users (username, password, name, role, active) VALUES (?,?,?,?,1)').run(username, password, name, role);
    res.status(201).json({ success: true, message: 'Usuario registrado exitosamente', user: { id: result.lastInsertRowid, username, name, role, active: true } });
});

app.put('/api/users/:id/status', (req, res) => {
    const { active } = req.body;
    const userId = parseInt(req.params.id);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    if (active === undefined) return res.status(400).json({ success: false, message: 'Debe enviar el campo "active"' });

    db.prepare('UPDATE users SET active = ? WHERE id = ?').run(active ? 1 : 0, userId);
    const { password: _, ...userResp } = db.prepare('SELECT id, username, name, role, active FROM users WHERE id = ?').get(userId);
    userResp.active = userResp.active === 1;
    res.json({ success: true, message: `Usuario "${user.name}" ${active ? 'activado' : 'desactivado'}`, user: userResp });
});

app.put('/api/users/reset-password', (req, res) => {
    const { username, newPassword } = req.body;
    if (!username || !newPassword) return res.status(400).json({ success: false, message: 'Usuario y nueva contraseña son obligatorios' });
    if (newPassword.length < 4) return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 4 caracteres' });
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });

    db.prepare('UPDATE users SET password = ? WHERE username = ?').run(newPassword, username);
    res.json({ success: true, message: 'Contraseña restablecida exitosamente' });
});

app.put('/api/users/:id/password', (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const userId = parseInt(req.params.id);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    if (user.password !== currentPassword) return res.status(401).json({ success: false, message: 'Contraseña actual incorrecta' });
    if (!newPassword || newPassword.length < 4) return res.status(400).json({ success: false, message: 'La nueva contraseña debe tener al menos 4 caracteres' });

    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(newPassword, userId);
    res.json({ success: true, message: 'Contraseña actualizada exitosamente' });
});

// --- 9. GESTIÓN DE CLIENTES (RF10) ---
app.get('/api/clients', (req, res) => {
    const clients = db.prepare('SELECT * FROM clients ORDER BY name').all();
    res.json({ success: true, total: clients.length, clients });
});

app.post('/api/clients', (req, res) => {
    const { id, name, phone, email } = req.body;
    if (!id || !name || !phone) return res.status(400).json({ success: false, message: 'Identificación, nombre y teléfono son obligatorios' });
    const exists = db.prepare('SELECT id FROM clients WHERE id = ?').get(id);
    if (exists) return res.status(409).json({ success: false, message: 'Ya existe un cliente con esa identificación' });

    db.prepare('INSERT INTO clients (id, name, phone, email) VALUES (?,?,?,?)').run(id, name, phone, email || '');
    res.status(201).json({ success: true, message: 'Cliente registrado exitosamente', client: { id, name, phone, email: email || '' } });
});

app.put('/api/clients/:id', (req, res) => {
    const { name, phone, email } = req.body;
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
    if (!client) return res.status(404).json({ success: false, message: 'Cliente no encontrado' });
    if (!name || !phone) return res.status(400).json({ success: false, message: 'Nombre y teléfono son obligatorios' });

    db.prepare('UPDATE clients SET name = ?, phone = ?, email = ? WHERE id = ?').run(name, phone, email || '', req.params.id);
    res.json({ success: true, message: 'Cliente actualizado', client: { id: req.params.id, name, phone, email: email || '' } });
});

app.delete('/api/clients/:id', (req, res) => {
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
    if (!client) return res.status(404).json({ success: false, message: 'Cliente no encontrado' });
    const hasOrders = db.prepare('SELECT COUNT(*) as c FROM orders WHERE client = ?').get(client.name).c;
    if (hasOrders > 0) return res.status(400).json({ success: false, message: 'No se puede eliminar un cliente con órdenes asociadas' });

    db.prepare('DELETE FROM clients WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: 'Cliente eliminado exitosamente' });
});

// --- 10. NOTIFICACIONES (RF07) ---
app.get('/api/notifications', (req, res) => {
    const notifications = db.prepare('SELECT * FROM notifications ORDER BY id DESC').all();
    res.json({ success: true, total: notifications.length, notifications });
});

// ===== SERVIDOR =====
app.listen(PORT, () => {
    console.log('');
    console.log('  ╔═══════════════════════════════════════════════════╗');
    console.log('  ║   VILLACOB - Rectificadora de Motores            ║');
    console.log('  ║   API REST + SQLite + Sistema Web                ║');
    console.log('  ╠═══════════════════════════════════════════════════╣');
    console.log(`  ║   App:  http://localhost:${PORT}                     ║`);
    console.log(`  ║   API:  http://localhost:${PORT}/api                 ║`);
    console.log('  ║   DB:   villacob.db (SQLite)                     ║');
    console.log('  ║   Presione Ctrl+C para detener                   ║');
    console.log('  ╚═══════════════════════════════════════════════════╝');
    console.log('');
});
