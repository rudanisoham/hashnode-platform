# Hashnode MERN Platform

A complete, original MERN implementation of the Hashnode-style developer publishing experience described in the supplied PRD. It includes secure JWT authentication, author-owned post CRUD, Markdown publishing, syntax highlighting, public feeds, tag filtering, author profiles, and responsive UI.

## Project structure

```text
Hashnode/
├── client/                 # React + Vite SPA
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       └── utils/
└── server/                 # Express + Mongoose REST API
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── test/
    └── utils/
```

## Step-by-step setup

### 1. Install prerequisites

- Node.js 20 or newer
- npm
- MongoDB Community Server or MongoDB Atlas

### 2. Install all packages

From the project root:

```powershell
npm install
npm run install:all
```

### 3. Configure the server

Copy `server/.env.example` to `server/.env`, then edit it:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hashnode
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

### 4. Configure the client

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Run development servers

From the project root:

```powershell
npm run dev
```

The client runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

## Verification

```powershell
npm test
npm run build
```

The test command runs server utility tests and client utility tests. The build command creates the production client bundle.

## Main API routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | JWT |
| GET | `/api/posts` | Public |
| GET | `/api/posts/:slug` | Public |
| GET | `/api/posts/mine` | JWT |
| POST | `/api/posts` | JWT |
| PUT | `/api/posts/:id` | JWT owner |
| DELETE | `/api/posts/:id` | JWT owner |
| GET | `/api/tags` | Public |
| GET | `/api/tags/:slug/posts` | Public |
| GET | `/api/users/:id` | Public |
| PUT | `/api/users/me` | JWT |

## Production deployment

1. Deploy `server/` to Render or Railway.
2. Set `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, and `PORT` in the host environment.
3. Deploy `client/` to Vercel or Netlify.
4. Set `VITE_API_URL` to the deployed API URL ending in `/api`.
5. Rebuild the frontend after changing `VITE_API_URL`.

## Security and ownership

- Passwords are hashed with bcryptjs before being stored.
- JWTs are verified by server middleware.
- Post update/delete controllers compare `post.author` with `req.user._id`.
- Public feed and tag queries explicitly filter for `status: "published"`.
- The client hides protected navigation, while the server remains the authority.
