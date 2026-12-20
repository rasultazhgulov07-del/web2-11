const fs = require('fs/promises');
const path = require('path');

const dataDirectory = path.join(__dirname, '..', 'data');
const dataFile = path.join(dataDirectory, 'tasks.json');

// Create an empty data file only when it does not exist.
async function initializeStorage() {
    await fs.mkdir(dataDirectory, { recursive: true });
    try {
        await fs.writeFile(dataFile, '[]\n', { flag: 'wx' });
    } catch (error) {
        if (error.code !== 'EEXIST') throw error;
    }
}

async function readAll() {
    await initializeStorage();
    const content = await fs.readFile(dataFile, 'utf8');
    const tasks = JSON.parse(content);
    if (!Array.isArray(tasks)) {
        throw new Error('The data file must contain an array.');
    }
    return tasks;
}

async function writeAll(tasks) {
    await fs.mkdir(dataDirectory, { recursive: true });
    const tempFile = dataFile + '.tmp';

    await fs.writeFile(tempFile, JSON.stringify(tasks, null, 2) + '\n', 'utf8');
    await fs.rename(tempFile, dataFile);
}

// Queue file operations so two requests cannot overwrite each other's changes.
let pending = Promise.resolve();
function withStorage(operation) {
    const result = pending.then(operation);
    pending = result.catch(() => {});
    return result;
}

module.exports = { initializeStorage, readAll, writeAll, withStorage };
