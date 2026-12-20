const { URL } = require('url');
const handlers = require('./handlers');
const { sendError, sendJson } = require('./utils');

function methodNotAllowed(res, allowed) {
    sendJson(res, 405, { error: { status: 405, message: 'Method not allowed' } }, {
        Allow: allowed.join(', ')
    });
}

async function route(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const { pathname } = url;
    const method = req.method;

    if (pathname === '/') {
        if (method === 'GET') return handlers.info(req, res);
        return methodNotAllowed(res, ['GET']);
    }

    if (pathname === '/api/tasks') {
        if (method === 'GET') return handlers.listTasks(req, res, url);
        if (method === 'POST') return handlers.createTask(req, res);
        return methodNotAllowed(res, ['GET', 'POST']);
    }

    const match = pathname.match(/^\/api\/tasks\/([^/]+)$/);
    if (match) {
        const id = match[1];
        if (method === 'GET') return handlers.getTask(req, res, id);
        if (method === 'PUT') return handlers.updateTask(req, res, id, false);
        if (method === 'PATCH') return handlers.updateTask(req, res, id, true);
        if (method === 'DELETE') return handlers.deleteTask(req, res, id);
        return methodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
    }

    sendError(res, 404, 'Route not found');
}

module.exports = { route };
