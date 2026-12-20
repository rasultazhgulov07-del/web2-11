const http = require('http');
const { route } = require('./router');
const { initializeStorage } = require('./storage');
const { sendError } = require('./utils');

const PORT = process.env.PORT === undefined ? 3000 : Number(process.env.PORT);

const server = http.createServer(async (req, res) => {
    const started = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - started;
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
    });

    try {
        await route(req, res);
    } catch (error) {
        console.error('Request failed:', error.message);
        if (!res.headersSent) {
            sendError(res, 500, 'Internal server error');
        } else {
            res.end();
        }
    }
});

async function start() {
    await initializeStorage();
    server.listen(PORT, () => {
        console.log(`Server running at http://localhost:${server.address().port}`);
    });
}

start().catch(error => {
    console.error('Could not start server:', error.message);
    process.exitCode = 1;
});
