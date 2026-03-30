# Second Brain — Frontend

A clean, dark-themed React app for managing notes with tags, search, and full CRUD.

## Getting Started

```bash
npm install
npm start
```

The app expects your Node.js backend at `http://localhost:5000/api`.
Override this with a `.env` file:

```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Backend API Contract

Your Node.js backend must implement these endpoints:

### GET /api/notes
Returns all notes.
```json
[
  {
    "id": "1",
    "title": "My Note",
    "content": "Note content here",
    "tags": ["react", "javascript"],
    "createdAt": "2024-01-15T10:30:00Z"
  }
]
```

### POST /api/notes
Create a new note. Body:
```json
{ "title": "string", "content": "string", "tags": ["string"] }
```
Returns the created note (with `id` and `createdAt`).

### PUT /api/notes/:id
Update a note. Body same as POST.
Returns the updated note.

### DELETE /api/notes/:id
Delete a note. Returns `204 No Content`.

---

## File Structure

```
second-brain/
├── public/
│   └── index.html
├── src/
│   ├── api/
│   │   └── notes.js          # All fetch() calls to backend
│   ├── components/
│   │   ├── NoteCard.js       # Individual note display card
│   │   ├── NoteForm.js       # Add / Edit form
│   │   └── SearchBar.js      # Search input
│   ├── App.css               # All styles
│   ├── App.js                # Root component & state
│   └── index.js              # React entry point
└── package.json
```

## Features

- **Add notes** with title, content, and tags
- **Edit notes** in-place (form switches to edit mode)
- **Delete notes** with a 2-click confirmation (prevents accidents)
- **Search** by title or tag in real-time
- **Colour-coded** accent bar per card (deterministic from note ID)
- **Skeleton loading** state while fetching
- **Error banner** if backend is unreachable
