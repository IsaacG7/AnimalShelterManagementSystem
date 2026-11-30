# Animal Shelter Management System

A full-stack web application for an animal shelter.

Built by Isaac Godsey and Alexander Livingston.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | ASP.NET Core (.NET 10), Entity Framework Core, SQL Server |
| Frontend | React 19, Vite, React Router |
| Authentication | [Clerk](https://clerk.com) (JWT bearer tokens) |
| Hosting | Azure App Service + Azure SQL, deployed with GitHub Actions |

## Project Structure

```
AnimalShelterManagementSystem/
├── .github/workflows/                       # CI/CD pipeline (Azure deploy)
└── AnimalShelterApplication/
    ├── AnimalShelterApplication.slnx        # Solution file
    ├── AnimalShelterApplication.Domain/     # Models and enums
    ├── AnimalShelterApplication.Application/    # Services and repository interfaces
    ├── AnimalShelterApplication.Infrastructure/ # EF Core DbContext, entities, repositories, migrations
    ├── AnimalShelterApplication.Server/     # ASP.NET Core API, controllers, DTOs, Program.cs
    └── animalshelterapplication.client/     # React + Vite frontend
```

The backend is split into layers: **Domain** has no dependencies, **Application** depends on Domain, **Infrastructure** implements the repository interfaces, and **Server** wires everything together through dependency injection.

## Prerequisites

Install the following before running the project:

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) (LTS) and npm
- Access to a SQL Server database (see [Database Setup](#database-setup))
- A [Clerk](https://clerk.com) application (see [Clerk Setup](#clerk-setup))
- Optional: Visual Studio 2022+ with the *ASP.NET and web development* workload, which runs the backend and frontend together

## Configuration

### Database Setup

The connection string lives in `AnimalShelterApplication.Server/appsettings.json` under `ConnectionStrings:DefaultConnection`. By default it points at the Azure SQL database `AnimalShelterDb` and uses `Authentication=Active Directory Default`, so you must be signed in to Azure (for example with `az login` or Visual Studio) with access to that database.


### Clerk Setup

Authentication is handled by Clerk, and both halves of the app need to point at the same Clerk application:

1. **Backend:** set `Clerk:Authority` in `AnimalShelterApplication.Server/appsettings.json` to your Clerk Frontend API URL (for example `https://your-instance.clerk.accounts.dev`).
2. **Frontend:** create `animalshelterapplication.client/.env` containing your publishable key:

   ```
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxx
   ```

## Running the App

### Option A: Visual Studio (easiest)

1. Open `AnimalShelterApplication/AnimalShelterApplication.slnx`.
2. Set `AnimalShelterApplication.Server` as the startup project.
3. Press **F5**. The SPA proxy starts the Vite dev server automatically.

### Option B: Command line

Run the backend and frontend in two terminals.

**Terminal 1: API**

```bash
cd AnimalShelterApplication/AnimalShelterApplication.Server
dotnet run --launch-profile https
```

The API listens on `https://localhost:7091` (and `http://localhost:5206`).

**Terminal 2: Frontend**

```bash
cd AnimalShelterApplication/animalshelterapplication.client
npm install
npm run dev
```

The site is served at **https://localhost:60998**. Vite proxies any request starting with `/api` to the backend, so open the frontend URL in your browser, not the API URL.

> The first `npm run dev` generates a local HTTPS dev certificate via `dotnet dev-certs`. If your browser warns about the certificate, run `dotnet dev-certs https --trust`.

## Creating an Admin User

New accounts are created in the **Customer** group. To make someone an admin:

1. Sign up through the website so the user row is created.
2. In the database, set that user's `UserGroup` to `Admin`. The column stores the enum as text (`Admin`, `Volunteer`, or `Customer`).

```sql
UPDATE Users SET UserGroup = 'Admin' WHERE Email = 'you@example.com';
```

Admins will see an admin link in the site that opens the `/admin` page.

## Frontend Routes

| Route | Page |
|-------|------|
| `/` | Home |
| `/adopt` | Browse and filter animals |
| `/volunteer` | Volunteer information |
| `/about` | About the shelter |
| `/admin` | Admin dashboard (admins only) |
| `/sign-in`, `/sign-up` | Clerk authentication |

## API Endpoints

**Public / user** (`/api/AnimalShelter`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/Animals` | No | List animals |
| POST | `/newUser` | Yes | Create the user record after Clerk sign-up |
| POST | `/AdptApplication` | Yes | Submit an adoption application |
| GET | `/MyAdptApplications` | Yes | List the current user's applications |
| GET | `/MyFavoriteAnimals` | Yes | List the current user's favorites |
| POST | `/MyFavoriteAnimals/{animalId}` | Yes | Add a favorite |
| DELETE | `/MyFavoriteAnimals/{animalId}` | Yes | Remove a favorite |

**Admin** (`/api/Admin`, requires an admin user)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/IsAdmin` | Check whether the current user is an admin |
| GET | `/Applications` | List all adoption applications |
| PUT | `/Applications/{applicationId}/Status` | Approve or deny an application |
| DELETE | `/Applications/{applicationId}` | Delete an application |
| POST | `/Animals` | Add an animal |
| PUT | `/Animals/{animalId}` | Edit an animal |
| PUT | `/Animals/{animalId}/Status` | Change an animal's adoption status |
| DELETE | `/Animals/{animalId}` | Delete an animal |


## Deployment

Pushes to the `development` branch trigger the GitHub Actions workflow in `.github/workflows/development_animalshelter.yml`, which builds, publishes, and deploys to Azure App Service. It requires these repository secrets:

- `VITE_CLERK_PUBLISHABLE_KEY`
- The Azure login secrets referenced in the workflow (client ID, tenant ID, subscription ID)

In Azure, the App Service's managed identity needs access to the Azure SQL database, since the connection string uses Azure AD authentication rather than a password.

## License

See the [LICENSE](LICENSE) file.