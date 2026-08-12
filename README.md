# DocuMind-AI

Small full-stack project: Spring Boot backend + Vite React frontend for PDF document handling and processing.

## Tech stack

- Backend: Java, Spring Boot (Maven wrapper included)
- Frontend: React + Vite
- Build tools: Maven (mvnw), npm

## Repo layout

- `backend/` — Spring Boot application (controllers, models, services)
- `frontend/` — Vite + React app

## Quickstart (local)

Prerequisites: Java 17+ (or the JDK required by the project), Node 16+, Git.

Run backend (Windows):

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Run backend (macOS / Linux):

```bash
cd backend
./mvnw spring-boot:run
```

Build backend (package jar):

```bash
cd backend
# Windows: .\mvnw.cmd package
# Unix: ./mvnw package
java -jar target/*.jar
```

Run frontend:

```bash
cd frontend
npm install
npm run dev
```

Build frontend for production:

```bash
cd frontend
npm run build
```

Open two terminals to run backend and frontend concurrently (backend on port 8080 by default, Vite on 5173).

## Tests

```bash
cd backend
./mvnw test
```

## Deploying to GitHub

1. Create a repository on GitHub.
2. From the project root:

```bash
git add README.md
git commit -m "Add README"
git remote add origin <your-repo-url>
git push -u origin main
```

For the frontend you can use GitHub Pages (deploy `frontend/dist` or `frontend/build` depending on tooling), or deploy both with a CI/CD pipeline.

## Notes

- Backend entry point: `backend/src/main/java/com/documind/DocuMindAiApplication.java`
- If you want, I can add a GitHub Actions CI workflow to build the backend and frontend on push.

---

If you'd like, I can commit & push this README for you, or create a simple GitHub Actions workflow next.