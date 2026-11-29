# PHONE X: Full-Stack Tech Store (TD-TP 4)

**Student name:** Farouk Ben Abed  
**Module:** WAMD, ENSTA — TD-TP 2, 3 and 4  
**Credits:** React storefront base adapted from TD-TP 2 work by OUINTEN Mohammed Amine.

## Application description

PHONE X sells phones, laptops, and tablets. Instead of relying on static local data, the React frontend communicates with an Express REST API backed by MongoDB. Visitors can browse, search, filter products, and manage their cart or favourites in Redux (orders are out of scope). Registered users can sign in and use the "Manage products" panel to create, update, and delete products.

```text
React + Redux (frontend)  -->  Express REST API (backend)  -->  MongoDB
      http://localhost:5173        http://localhost:3000/api
```

## Technologies used

- **Frontend:** React 19, Redux Toolkit (`createAsyncThunk`), Vite, Fetch API
- **Backend:** Node.js, Express 4, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`, `cors`, `helmet`
- **Database:** MongoDB (Atlas or Community Server)
- **Testing:** Postman / Thunder Client, plus `npm run smoke` in `backend/`

## Folders

```text
backend/    REST API (see backend/README.md for details)
frontend/   React application
  src/api/client.js              Fetch wrapper that attaches JWT and normalizes API errors
  src/api/endpoints.js           productsApi and authApi plus field mapping (name -> title, imageUrl -> thumbnail)
  src/store/slices.js            Async thunks and Redux slices (products, auth, cart, favorites, ui)
  src/store/index.js             Persists cart, favourites, theme, and auth token in localStorage
  src/components/AuthModal.jsx   Login and registration modal
  src/components/AdminPanel.jsx  Create, edit, and delete products (authenticated users)
  src/components/Shop.jsx        Loading states, error retry banner, and product catalog grid
```

## Database models

- **Product:** `name`, `description`, `price`, `category` (`Phones`, `Laptops`, `Tablets`), `imageUrl`, `stock`, plus optional `brand`, `oldPrice`, `rating`, `reviews`, and `images[]`.
- **User:** `name`, `email` (unique), `passwordHash` (hashed with `bcryptjs`, never exposed to the client).

## API endpoints and access

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Authenticate and return a JWT | Public (5 req / 15 min per IP) |
| GET | `/api/products` | List products | Public |
| GET | `/api/products/:id` | Get a single product | Public |
| POST | `/api/products` | Create a product | JWT required |
| PUT | `/api/products/:id` | Update a product | JWT required |
| DELETE | `/api/products/:id` | Delete a product | JWT required |

Rate limiting: 100 requests / 15 min per IP across `/api` routes. Error responses follow `{ "error": { "status": 400, "message": "...", "details": [] } }`.

## JWT authentication mechanism

1. Logging in via `POST /api/auth/login` returns `{ token, user }`.
2. Redux (`auth` slice) stores the token and persists it in `localStorage`, reusing it only while unexpired.
3. Protected product mutations (`POST`, `PUT`, `DELETE`) read the token from state and send `Authorization: Bearer <token>` via `src/api/client.js`.
4. A `401` response clears the session in Redux so the user logs in again.
5. UI controls like "Manage products" appear when authenticated, while the backend enforces token verification on protected routes.

## Install and run

Requires Node.js 18+ and a MongoDB instance.

**1. Backend**
```bash
cd backend
npm install
copy .env.example .env      # macOS/Linux: cp .env.example .env
# Set MONGODB_URI and JWT_SECRET in .env
npm run seed                # Seed sample products
npm start                   # Starts on http://localhost:3000
```

**2. Frontend**
```bash
cd frontend
npm install
copy .env.example .env      # Optional if API runs at http://localhost:3000/api
npm run dev                 # Starts on http://localhost:5173
```

## Configure MongoDB and environment variables

Backend `.env` (do not commit `.env`):

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas URI (`mongodb+srv://USER:PASSWORD@cluster.xxxx.mongodb.net/phonex?retryWrites=true&w=majority`) or local URI (`mongodb://127.0.0.1:27017/phonex`) |
| `JWT_SECRET` | Random secret string (16+ characters) |
| `CLIENT_ORIGIN` | Allowed frontend origin for CORS (default `http://localhost:5173`) |
| `PORT` | Server port (default `3000`) |

Frontend `.env`:
```env
VITE_API_URL=http://localhost:3000/api
```

## Verification checklist

1. Products load from MongoDB in the shop; stopping the backend displays the error message with "Try again".
2. Registering a user works, and registering the same email again fails with a duplicate email error.
3. Wrong password login fails; valid login reveals "Manage products".
4. Creating, editing price, and deleting a product persists after a page reload.
5. Logging out hides "Manage products"; calling `POST /api/products` without a token returns `401`.