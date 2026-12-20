# Assignment 1 — Tasks REST API

- **Student:** Rasul Tazhgulov
- **Group:** SE-2533
- **Last digit of Student ID:** 0
- **Variant:** 0 — Tasks
- **Course:** Web Technologies 2 (Back End)

A REST-style API built with Node.js and the built-in HTTP server. No Express, database server, or runtime dependencies are used. Tasks are stored in `data/tasks.json`.

## Installation and run

Requirements: Node.js 22 LTS or newer, npm, Git and Postman.

Open the project folder in IntelliJ IDEA. In the Terminal, run:

```bash
npm install
npm start
```

The default address is http://localhost:3000. For development with automatic restart:

```bash
npm run dev
```

To use a different port in Windows PowerShell:

```powershell
$env:PORT = "4000"
npm start
```

## Task fields

| Field | Type | Rules |
| --- | --- | --- |
| title | string | Required, 1–100 characters, not blank |
| description | string | Optional |
| status | string | Required: todo, in-progress, done |
| dueDate | string | Optional, valid YYYY-MM-DD date |
| id | string | Server-generated UUID |
| createdAt | string | Server-generated ISO 8601 timestamp |
| updatedAt | string | Server-generated ISO 8601 timestamp |

Unrecognized fields and client-provided server fields are ignored. POST and PUT require title and status. PATCH validates only supplied fields. PUT removes omitted optional fields; PATCH preserves them.

## API endpoints

Examples use curl in Git Bash. Replace `TASK_ID` with an actual UUID returned by POST or GET.

| Method | Path | Success | curl example |
| --- | --- | --- | --- |
| GET | / | 200 | `curl http://localhost:3000/` |
| GET | /api/tasks | 200 | `curl http://localhost:3000/api/tasks` |
| GET | /api/tasks?status=TODO | 200 | `curl "http://localhost:3000/api/tasks?status=TODO"` |
| GET | /api/tasks/:id | 200 | `curl http://localhost:3000/api/tasks/TASK_ID` |
| POST | /api/tasks | 201 | `curl -i -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":"Study Node.js","status":"todo"}'` |
| PUT | /api/tasks/:id | 200 | `curl -X PUT http://localhost:3000/api/tasks/TASK_ID -H "Content-Type: application/json" -d '{"title":"Study HTTP","status":"in-progress"}'` |
| PATCH | /api/tasks/:id | 200 | `curl -X PATCH http://localhost:3000/api/tasks/TASK_ID -H "Content-Type: application/json" -d '{"status":"done"}'` |
| DELETE | /api/tasks/:id | 204 | `curl -i -X DELETE http://localhost:3000/api/tasks/TASK_ID` |

One task: `{"data":{...}}`. List: `{"count":5,"data":[...]}`.

Validation example:

```json
{
  "error": {
    "status": 400,
    "message": "Validation failed",
    "details": [
      "title is required",
      "status must be one of: todo, in-progress, done"
    ]
  }
}
```

Invalid JSON and non-object bodies return 400. Unknown paths and absent records return 404. Unsupported methods on known paths return 405 with the Allow header. Unexpected request errors return 500 with a generic message. POST returns a Location header. DELETE has an empty response body.

## Modules

| File | Responsibility |
| --- | --- |
| src/server.js | HTTP server, port configuration, error handling and logging |
| src/router.js | Parses the URL and selects the handler |
| src/handlers.js | Info route, CRUD and filtering |
| src/storage.js | Asynchronous JSON file operations and operation queue |
| src/validate.js | Task field validation |
| src/utils.js | Request stream parsing and JSON response helpers |

Request flow: client → server → router → handler → validation/storage → JSON response.

## Testing in Postman

1. Start the server with `npm start`.
2. In Postman choose Import and select `postman/assignment1.postman_collection.json`.
3. Run the complete collection in order. The default base URL is http://localhost:3000.
4. POST creates a temporary task and stores its ID automatically. PUT, PATCH and DELETE use that ID. DELETE removes the temporary test record.
5. The collection also checks filtering, invalid JSON, validation failure, missing task, unsupported method, and unknown path.

For a persistence check, create a task, stop the server, restart it, and request the same task ID. The task should still exist. Delete the temporary task afterwards.

Manual Testing Results
The API was tested locally on Windows using Postman.
All 35 initial tests passed successfully with no failures.
CRUD operations, filtering, validation, and HTTP error
responses were verified.

## AI usage statement
AI Usage Statement
ChatGPT was used as a development assistant to help
with the initial implementation, project structure,
code explanations, and troubleshooting.
I independently configured the development environment,
ran the application locally, tested the API using Postman,
and reviewed and modified the code with AI guidance.
I also managed Git commits and repository setup myself.