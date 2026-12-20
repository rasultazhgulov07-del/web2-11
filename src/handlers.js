const { randomUUID } = require('crypto');
const { readAll, writeAll, withStorage } = require('./storage');
const { validateTask } = require('./validate');
const { sendJson, sendError, parseBody } = require('./utils');

function info(req, res) {
    sendJson(res, 200, {
        fullName: 'Rasul Tazhgulov',
        group: 'SE-2533',
        variant: 0,
        resource: 'Tasks',
        endpoints: [
            'GET /',
            'GET /api/tasks',
            'GET /api/tasks?status=todo',
            'GET /api/tasks/:id',
            'POST /api/tasks',
            'PUT /api/tasks/:id',
            'PATCH /api/tasks/:id',
            'DELETE /api/tasks/:id'
        ]
    });
}

async function listTasks(req, res, url) {
    await withStorage(async () => {
        let tasks = await readAll();
        const status = url.searchParams.get('status');
        if (status !== null) {
            tasks = tasks.filter(task => task.status.toLowerCase() === status.toLowerCase());
        }
        sendJson(res, 200, { count: tasks.length, data: tasks });
    });
}

async function getTask(req, res, id) {
    await withStorage(async () => {
        const tasks = await readAll();
        const task = tasks.find(item => item.id === id);
        if (!task) return sendError(res, 404, 'Task not found');
        sendJson(res, 200, { data: task });
    });
}

async function createTask(req, res) {
    const parsed = await parseBody(req);
    if (parsed.error) return sendError(res, 400, parsed.error);

    const { errors, task } = validateTask(parsed.body);
    if (errors.length) return sendError(res, 400, 'Validation failed', errors);

    await withStorage(async () => {
        const tasks = await readAll();
        const now = new Date().toISOString();
        const created = { id: randomUUID(), ...task, createdAt: now, updatedAt: now };
        tasks.push(created);
        await writeAll(tasks);
        sendJson(res, 201, { data: created }, { Location: '/api/tasks/' + created.id });
    });
}

async function updateTask(req, res, id, partial) {
    await withStorage(async () => {
        const tasks = await readAll();
        const index = tasks.findIndex(item => item.id === id);

        // The assignment requires checking existence before checking the body.
        if (index === -1) return sendError(res, 404, 'Task not found');

        const parsed = await parseBody(req);
        if (parsed.error) return sendError(res, 400, parsed.error);
        const { errors, task } = validateTask(parsed.body, partial);
        if (errors.length) return sendError(res, 400, 'Validation failed', errors);

        const existing = tasks[index];
        const fields = partial ? { ...existing, ...task } : task;
        const updated = {
            ...fields,
            id: existing.id,
            createdAt: existing.createdAt,
            updatedAt: new Date().toISOString()
        };
        tasks[index] = updated;
        await writeAll(tasks);
        sendJson(res, 200, { data: updated });
    });
}

async function deleteTask(req, res, id) {
    await withStorage(async () => {
        const tasks = await readAll();
        const index = tasks.findIndex(task => task.id === id);
        if (index === -1) return sendError(res, 404, 'Task not found');
        tasks.splice(index, 1);
        await writeAll(tasks);
        sendJson(res, 204);
    });
}

module.exports = { info, listTasks, getTask, createTask, updateTask, deleteTask };
