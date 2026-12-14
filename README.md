# MyReactApp

MyReactApp is a full-stack inventory management demo for maintaining categories, models, and suppliers. It combines a React/Vite client with ASP.NET Core and Express APIs backed by Microsoft SQL Server.

## About

> This is a sample project created for learning purposes and for becoming familiar with React, Node.js, and ASP.NET Core Web API.

The application provides a browser-based interface for:

- Creating, searching, editing, and deleting inventory categories
- Creating, searching, editing, and deleting inventory models
- Creating, searching, editing, and deleting supplier records

The project demonstrates how a React frontend can work with multiple backend services while sharing one SQL Server inventory database.

## Tech Stack

- React 19 with Vite
- ASP.NET Core 9 Web API
- Node.js 20+ with Express 5
- Microsoft SQL Server
- JavaScript, C#, CSS, and HTML

## Project Structure

```text
MyReactApp/
├── myreactapp.client/       # React and Vite frontend
├── MyReactApp.Server/       # ASP.NET Core API for categories and models
├── MyReactApp.Node/         # Express API for supplier records
├── MyReactApp.sln           # Visual Studio solution
└── README.md
```

## Prerequisites

- .NET 9 SDK
- Node.js 20 or later
- Microsoft SQL Server
- npm
- Visual Studio 2022 or Visual Studio Code (optional)

The database is expected to contain:

- `tblCategory` in the configured inventory database
- `tblModel` in `dbInventory.dbo`
- Supplier data used by `MyReactApp.Node`

## Configuration

### ASP.NET Core

Configure `InventoryConnection` for the SQL Server database. Avoid keeping real credentials in `appsettings.json`; for local development, use user secrets:

```bash
dotnet user-secrets init --project MyReactApp.Server
dotnet user-secrets set "ConnectionStrings:InventoryConnection" "Server=localhost;Database=dbInventory;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=True" --project MyReactApp.Server
```

The category and model APIs use the `InventoryConnection` setting.

### Node.js Supplier API

Create a local environment file:

```bash
cd MyReactApp.Node
cp .env.example .env
npm install
```

Update `.env` with your SQL Server connection details:

```dotenv
PORT=3000
DB_SERVER=localhost
DB_PORT=
DB_INSTANCE=
DB_DATABASE=dbInventory
DB_USER=YOUR_SQL_USER
DB_PASSWORD=YOUR_SQL_PASSWORD
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
```

## Running the Application

Open the solution in Visual Studio and start the ASP.NET Core project. The SPA proxy configuration starts the Vite development server and forwards API requests.

To run the services manually:

```bash
# ASP.NET Core API
dotnet run --project MyReactApp.Server

# Node.js supplier API
cd MyReactApp.Node
npm run dev

# React client
cd myreactapp.client
npm install
npm run dev
```

The Vite development server is configured for `https://localhost:49735`, the ASP.NET API for `https://localhost:7077`, and the Node API for `http://localhost:3000`.

## API Endpoints

### Categories

```text
GET    /api/category
POST   /api/category
PUT    /api/category/{catCode}
DELETE /api/category/{catCode}
```

### Models

```text
GET    /api/model
POST   /api/model
PUT    /api/model/{mdlCode}
DELETE /api/model/{mdlCode}
```

### Suppliers

```text
GET    /node-api/suppliers
GET    /node-api/suppliers/{suppCode}
POST   /node-api/suppliers
PUT    /node-api/suppliers/{suppCode}
DELETE /node-api/suppliers/{suppCode}
```
