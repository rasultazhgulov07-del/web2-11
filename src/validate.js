const allowedStatuses = ['todo', 'in-progress', 'done'];

function isDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00.000Z');
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Unknown keys, including id and timestamps, are never copied.
function validateTask(body, partial = false) {
    const errors = [];
    const task = {};

    if (!Object.hasOwn(body, 'title')) {
        if (!partial) errors.push('title is required');
    } else if (typeof body.title !== 'string' || body.title.trim().length === 0 || body.title.length > 100) {
        errors.push('invalid title must be a non-empty string of 1-100 characters');
    } else {
        task.title = body.title;
    }

    if (!Object.hasOwn(body, 'status')) {
        if (!partial) errors.push('status is required');
    } else if (!allowedStatuses.includes(body.status)) {
        errors.push('status must be one of: todo, in-progress, done');
    } else {
        task.status = body.status;
    }

    if (Object.hasOwn(body, 'description')) {
        if (typeof body.description !== 'string') {
            errors.push('description must be a string');
        } else {
            task.description = body.description;
        }
    }

    if (Object.hasOwn(body, 'dueDate')) {
        if (!isDate(body.dueDate)) {
            errors.push('dueDate must be a valid date in YYYY-MM-DD format');
        } else {
            task.dueDate = body.dueDate;
        }
    }

    return { errors, task };
}

module.exports = { validateTask };
