# SWS Document Hub - Frontend Dashboard

A premium, search-engine-optimized, and highly interactive **React frontend dashboard** for a Document Management System. Designed using modern styling systems (**Tailwind CSS v4**), custom Google typography (**Livvic**), and clean vector icons (**Lucide-react**). 

This is a **simulated interactive demo** where all uploads, queues, progress tracking, logging, search filtration, and file manipulations are processed strictly client-side. No files are stored or sent to external servers, providing an ultra-fast and secure browsing experience.

---

## 🚀 Key Features

*   **Premium Interactive Layout**: Sleek layout featuring custom interactive scrollbars, responsive headers, a live demo badge, and soft shadow palettes.
*   **Dynamic Document Upload Queue**:
    *   **Drag & Drop Zone**: Supports dragover/dragleave visual cues and file browse selections.
    *   **Concurrent Upload Simulation**: Realistic uploads with progress bars (0 to 100%) and percentage ticks, styled precisely to match visual reference specs.
    *   **Queue Action Controls**: Supports individual upload cancellation with soft fading layout removals.
    *   **Green Completed Cards**: Transition into success containers with checkmarks when complete.
*   **Special Orange Bulk Progress Banner**:
    *   Triggered automatically when uploading **4 or more files** concurrently.
    *   Displays a bright golden-orange notification banner under the header navigation tabs: `Upload in progress — processing X files in the background...` with an animated white spinner.
    *   Auto-clears and disappears smoothly once all concurrent files in the background queue finish uploading.
*   **Robust Document Library List**:
    *   Displays name, file size, and upload timestamps.
    *   Displays individual file extensions with colored file-type badges (PDF, Excel, Word, images, etc.).
    *   **Search bar**: Search documents by title instantly.
    *   **Format Filters**: Filter by document types (All types, PDFs, Word, Sheets, Images, Other).
    *   **Actions**: Simulated file download triggers and local document deletes.
    *   **Empty State Illustrated card**: A clean empty state prompting the user to drop files when the library is clear.
*   **Activity logs bell ledger**: Clicking the bell toggles a sleek list tracking all recent user actions (files uploaded, deleted, queues cleared, etc.) with unread badge indicators.

---

## 📂 Directory Layout

The complete Vite project has been organized cleanly inside a dedicated **`frontend/`** sub-directory:

```text
c:\saransrinivaas\DocumentManagementApplication\
├── frontend/                     # Relocated React App Project files
│   ├── src/
│   │   ├── assets/               # Local static assets
│   │   ├── App.jsx               # Main React dashboard code (Upload queue, library, bell log)
│   │   ├── App.css               # Clean styling sheet overrides
│   │   ├── index.css             # Tailwind v4 imports, Livvic font bindings, custom loaders
│   │   └── main.jsx              # React 19 entry points
│   ├── index.html                # Main html shell, loaded with SEO viewport tags and Livvic
│   ├── vite.config.js            # Vite bundler, integrated with @tailwindcss/vite
│   ├── package.json              # Project packages & dev scripts
│   └── eslint.config.js          # ESLint rules
├── .gitignore                    # Root level Git ignores (ignores frontend/node_modules/ and dist/)
└── README.md                     # General documentation guidelines (This file!)
```

---

## 💻 Tech Stack & Packages

1.  **Core Framework**: [React 19](https://react.dev/) & [Vite 8](https://vite.dev/)
2.  **Styles Compilation**: [Tailwind CSS v4](https://tailwindcss.com/) via `@tailwindcss/vite`
3.  **Vector Icons**: [Lucide React](https://lucide.dev/)
4.  **Google Web Fonts**: [Livvic](https://fonts.google.com/specimen/Livvic)

---

## 🛠️ Local Development Setup

To run this dashboard locally, ensure you have [Node.js](https://nodejs.org/) installed and follow these simple steps:

### 1. Navigate to the frontend folder
Open your terminal at your workspace root and change directory to the `frontend` folder:
```bash
cd frontend
```

### 2. Install dependencies
Install React and Tailwind compilation packages:
```bash
npm install
```

### 3. Start the Vite local dev server
Launch the local HMR dev server:
```bash
npm run dev
```
Vite will host the application at a local port (e.g. `http://localhost:5173/`). Command line links are printed directly in the shell!

### 4. Build for Production
To build highly optimized, minified production assets inside `frontend/dist/`:
```bash
npm run build
```

---

## 🧪 Automated Testing

Both the backend and frontend are configured with robust, high-performance unit and integration testing suites to verify API behavior and component properties.

### 1. Backend Integration Tests
The backend uses Node's high-performance **native test runner** (`node:test`) to test server endpoints and edge cases with zero external package overhead.

* **What is tested**:
  * Health check endpoints (`GET /api/health` response verification)
  * File catalog index retrieves (`GET /api/documents` array payloads)
  * Empty file upload rejections (`POST /api/documents` returns `400 Bad Request`)
  * Non-existent Mongo ID download edge cases (`GET /api/documents/:id/download` returns `404 Not Found`)
  * Non-existent ID deletion edge cases (`DELETE /api/documents/:id` returns `404 Not Found`)
* **How to run**:
  1. Open a terminal and navigate to the `backend` folder:
     ```bash
     cd backend
     ```
  2. Run the test script (make sure the backend server `npm run dev` is active):
     ```bash
     npm run test
     ```

### 2. Frontend Component Tests
The frontend uses **Vitest** to run unit and property specification tests on visual components.

* **What is tested**:
  * `<UploadZone />` structural rendering, callback binders, and mockup badge configurations.
  * `<Header />` layout parameters, sticky styles, and notification dropdown rendering.
* **How to run**:
  1. Open a terminal and navigate to the `frontend` folder:
     ```bash
     cd frontend
     ```
  2. Run the test script:
     ```bash
     npm run test
     ```
