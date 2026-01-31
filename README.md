# FanakaLabs

A self-hosting web-based IDE that runs on your local machine, powered by local AI models.

## Prerequisites

Before running this application, ensure you have the following installed on your machine:

1.  **Node.js** (v20 or higher)
2.  **PostgreSQL** (for chat history storage)
3.  **Ollama** (for local AI reasoning)

## Installation

1.  Clone this repository:
    ```bash
    git clone <repository-url>
    cd FanakaLabs
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

## Configuration

### 1. Database Setup
Create a PostgreSQL database (e.g., `fanakalabs`).
Create a `.env` file in the root directory and add your database connection string:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/fanakalabs
```

### 2. AI Model Setup
Install Ollama from [ollama.com](https://ollama.com).
Pull the required models:

```bash
ollama pull dolphin-llama3
ollama pull gemma2:2b
```

Ensure Ollama is running:
```bash
ollama serve
```

## Running the Application

1.  Push the database schema:
    ```bash
    npm run db:push
    ```

2.  Start the development server:
    ```bash
    npm run dev
    ```

3.  Open your browser and navigate to:
    ```
    http://localhost:5000
    ```

## Features

-   **File Explorer**: View and manage files in the `workspace/` directory.
-   **Code Editor**: Monaco-based editor with syntax highlighting.
-   **Terminal**: Execute commands directly on your machine (scoped to the workspace).
-   **AI Architect**: Chat with your local LLMs (dolphin-llama3/gemma2) to plan and build your project.

## Troubleshooting

-   **Ollama Connection Failed**: Ensure Ollama is running on port 11434 (`http://127.0.0.1:11434`). If you are running this inside a container (like Replit) and trying to access Ollama on your host, it may not work without tunneling. This app is designed to be run **locally** on your host machine.
-   **Database Errors**: Ensure your `DATABASE_URL` is correct and the database exists. Run `npm run db:push` to ensure tables are created.
