# PHONE X Backend

**Student name:** YOUR NAME HERE  <!-- write your own name -->
**Module:** WAMD, ENSTA, TD-TP 3

## Application description

REST API for the PHONE X tech store (phones, laptops, tablets). It replaces the product array that lived inside the React app from TD-TP 2: products now come from MongoDB, and users can register and log in. Creating, updating and deleting products needs a token. The shopping cart stays in Redux in the frontend (orders are out of scope for this lab).

## Technologies used

Node.js, Express.js 4, MongoDB with Mongoose, JSON Web Tokens (`jsonwebtoken`), OAuth 2.0 / OpenID Connect token check (`jose`), `bcryptjs` (password hashing), `express-rate-limit`, `cors`, `helmet`, `dotenv`.

## Project structure

```
src/
  server.js            start-up (connect to MongoDB, then listen)
  app.js               middleware and routes
  config/env.js        reads and checks environment variables
  config/db.js         Mongoose connection
  models/Product.js    Product model
  models/User.js       User model
  routes/auth.js       register and login
  routes/products.js   product CRUD
  middleware/auth.js   token check (JWT and OAuth2)
  middleware/rateLimit.js
  middleware/errors.js consistent error format
scripts/seed.js        loads 24 sample products
scripts/smoke-test.js  runs the lab's test list automatically
data/sample-products.json
```

## Database models

**Product:** `name`, `description`, `price` (number >= 0), `category` (`Phones`, `Laptops` or `Tablets`), `imageUrl`, `stock` (whole number >= 0). Optional extras so the React store keeps working: `brand`, `oldPrice`, `rating`, `reviews`, `images[]`. Mongo's `_id` is returned to clients as `id`.

**User:** `name`, `email` (unique, lowercase), `passwordHash` (bcrypt, never returned by the API).

## API endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Log in and get a JWT | Public (5 requests / 15 min / IP) |
| GET | `/api/products` | List products. Optional query: `category`, `search`, `minPrice`, `maxPrice`, `sort` (`price-asc`, `price-desc`, `rating`, `newest`) | Public |
| GET | `/api/products/:id` | One product | Public |
| POST | `/api/products` | Create a product | Token required |
| PUT | `/api/products/:id` | Update a product | Token required |
| DELETE | `/api/products/:id` | Delete a product | Token required |

All `/api` routes share a limit of 100 requests / 15 min per IP.

**Status codes:** 200 OK, 201 Created, 400 invalid input or invalid id, 401 missing or invalid token or wrong login, 404 not found, 409 duplicate email, 429 too many requests, 500 server error.

**Error format (always the same):**
```json
{ "error": { "status": 400, "message": "Validation failed", "details": ["price must be 0 or more"] } }
```

## JWT authentication

1. `POST /api/auth/login` checks the email and password (bcrypt compare). If correct, the API signs a JWT (HS256) with `JWT_SECRET`. It contains the user id (`sub`), the email and an expiry (`JWT_EXPIRES_IN`, default 1 hour).
2. The client sends it on protected requests: `Authorization: Bearer <JWT_TOKEN>`.
3. The `requireAuth` middleware (`src/middleware/auth.js`) reads the header, verifies the signature and expiry, and either continues the request or answers `401`.
4. `JWT_SECRET` only lives in `.env`. Passwords are stored only as bcrypt hashes. Wrong email and wrong password give the same `401` message.

## OAuth 2.0 (Postman / Thunder Client)

The same middleware also accepts an access token from an OAuth 2.0 / OpenID Connect provider, so you can test with Postman's **OAuth 2.0** authorization type (Authorization Code with PKCE). Fill in `.env` for your provider:

- Provider gives **JWT tokens** (Auth0, Okta, Google ID token...): set `OAUTH_JWKS_URI` (and `OAUTH_ISSUER`, `OAUTH_AUDIENCE` if you want them checked). Google example: `OAUTH_JWKS_URI=https://www.googleapis.com/oauth2/v3/certs`, `OAUTH_ISSUER=https://accounts.google.com`, `OAUTH_AUDIENCE=<your client id>` (use the ID token).
- Provider gives **opaque access tokens** (Google access token): set `OAUTH_USERINFO_URL` (Google: `https://openidconnect.googleapis.com/v1/userinfo`). The API asks the provider who the token belongs to.

Leave them empty to turn OAuth off. Then only the API's own JWT works. Register the redirect URI exactly as written in Postman.

## Install and run

Requirements: Node.js 18+ and a MongoDB database.

```bash
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env
# edit .env (see below)
npm run seed              # loads the 24 sample products
npm start                 # http://localhost:3000   (npm run dev restarts on changes)
```

## Configure MongoDB and environment variables

Pick one:
- **MongoDB Atlas (free):** create a cluster, create a database user, allow your IP under Network Access, click Connect > Drivers and copy the connection string. Add the database name: `mongodb+srv://USER:PASSWORD@cluster.xxxx.mongodb.net/phonex?retryWrites=true&w=majority`
- **MongoDB Community Server (local):** `MONGODB_URI=mongodb://127.0.0.1:27017/phonex`

`.env` values:

| Variable | Meaning |
|---|---|
| `PORT` | API port (default 3000) |
| `MONGODB_URI` | connection string |
| `JWT_SECRET` | long random text, 16+ characters. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `JWT_EXPIRES_IN` | token lifetime (default `1h`) |
| `CLIENT_ORIGIN` | React origin allowed by CORS (default `http://localhost:5173`, comma-separate several) |
| `OAUTH_*` | optional, see the OAuth section |

**Security:** `.env` is in `.gitignore`. Never commit real credentials or secrets. Commit only `.env.example`.

## Testing

Use Postman or Thunder Client for the screenshots. `npm run smoke` runs the lab's whole test list automatically (register, duplicate email, login, CRUD, 401 cases, bad ids, bad input, rate limits). It ends by using up the rate limits, so restart the server or wait 15 minutes before running it again.

## Using it from React later

`GET /api/products` returns `{ count, products: [...] }`. Field names differ a little from the React store (`name` instead of `title`, `imageUrl` instead of `thumbnail`), so map them when you connect the frontend.
