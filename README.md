# PHONE X: full-stack tech store (TD-TP 4)

**Student name:** YOUR NAME HERE  <!-- write your own name -->
**Module:** WAMD, ENSTA, TD-TP 2, 3 and 4
**Credits:** the React shop in `frontend/` is based on the TD-TP 2 solution by OUINTEN Mohammed Amine. <!-- keep this line, or replace it with your own TD-TP 2 work -->

## Application description

PHONE X sells phones, laptops and tablets. The React frontend no longer keeps products in a local file: it asks the Express REST API, which reads and writes MongoDB. Visitors can browse, search, filter and fill a cart. Users can register and log in. A logged-in user can add, edit and delete products from the "Manage products" window. The cart and favourites stay in Redux (orders are out of scope).

```
React + Redux (frontend)  -->  Express REST API (backend)  -->  MongoDB
      http://localhost:5173        http://localhost:3000/api
```

## Technologies used

- Frontend: React 19, Redux Toolkit (`createAsyncThunk`), Vite, Fetch API
- Backend: Node.js, Express 4, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`, `cors`, `helmet`
- Database: MongoDB (Atlas or Community Server)
- Tests: Postman or Thunder Client, plus `npm run smoke` in `backend/`

## Folders

```
backend/    the REST API (see backend/README.md for every detail)
frontend/   the React app
  src/api/client.js        the only place that calls fetch(): adds the JWT, turns errors into one format
  src/api/endpoints.js     productsApi and authApi, and the name mapping (name -> title, imageUrl -> thumbnail)
  src/store/slices.js      thunks (fetchProducts, createProduct, updateProduct, deleteProduct, registerUser, loginUser) and slices (products, auth, cart, favorites, ui)
  src/store/index.js       saves the cart, favourites, theme and login token in localStorage
  src/components/AuthModal.jsx   login and register window
  src/components/AdminPanel.jsx add, edit and delete products (needs login)
  src/components/Shop.jsx       loading placeholders, error message with "Try again", product grid
```

## Database models

**Product:** `name`, `description`, `price`, `category` (`Phones`, `Laptops`, `Tablets`), `imageUrl`, `stock`, plus optional `brand`, `oldPrice`, `rating`, `reviews`, `images[]`.
**User:** `name`, `email` (unique), `passwordHash` (bcrypt, never sent to the client).

## API endpoints and access

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register | Public |
| POST | `/api/auth/login` | Log in, returns a JWT | Public (5 / 15 min per IP) |
| GET | `/api/products` | List products | Public |
| GET | `/api/products/:id` | One product | Public |
| POST | `/api/products` | Create | JWT required |
| PUT | `/api/products/:id` | Update | JWT required |
| DELETE | `/api/products/:id` | Delete | JWT required |

All `/api` routes: 100 requests / 15 min per IP. Errors always look like `{ "error": { "status": 400, "message": "...", "details": [] } }`.

## JWT authentication, from the React side

1. The user logs in. `POST /api/auth/login` returns `{ token, user }`.
2. Redux (`auth` slice) keeps the token and saves it in `localStorage`. A saved token is only reused if it has not expired.
3. For create, update and delete, the thunk reads the token from the store and `src/api/client.js` sends `Authorization: Bearer <token>`.
4. If the server answers `401` (missing, wrong or expired token), the `auth` slice clears the login and the user must log in again.
5. The "Manage products" button only exists when a token is present. The real protection is on the server: without a valid token the API refuses the request.

## Install and run

You need Node.js 18+ and a MongoDB database.

**1. Backend**
```bash
cd backend
npm install
copy .env.example .env      # macOS/Linux: cp .env.example .env
# edit .env: set MONGODB_URI and JWT_SECRET
npm run seed                # loads 24 sample products
npm start                   # http://localhost:3000
```

**2. Frontend** (a second terminal)
```bash
cd frontend
npm install
copy .env.example .env      # optional: only needed if the API is not on http://localhost:3000/api
npm run dev                 # http://localhost:5173
```

## Configure MongoDB and environment variables

Backend `.env` (never commit it):

| Variable | Meaning |
|---|---|
| `MONGODB_URI` | MongoDB Atlas string `mongodb+srv://USER:PASSWORD@cluster.xxxx.mongodb.net/phonex?retryWrites=true&w=majority`, or local `mongodb://127.0.0.1:27017/phonex` |
| `JWT_SECRET` | long random text (16+ characters) |
| `CLIENT_ORIGIN` | the React address allowed by CORS, default `http://localhost:5173` |
| `PORT` | default 3000 |

Frontend `.env`: `VITE_API_URL=http://localhost:3000/api`

## Test checklist (for your screenshots)

1. The shop shows the products from MongoDB (stop the API: you see the error message and "Try again").
2. Register, then try the same email again (message: email already exists).
3. Log in with a wrong password (message), then with the right one (the "Manage products" button appears).
4. Add a product, edit its price, delete it. Reload the page: the changes are still there.
5. Log out: the manage button disappears. Postman: `POST /api/products` without a token returns 401.
