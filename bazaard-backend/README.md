# BAAZARD backend setup

## Configure MySQL

1. Create a MySQL database using MySQL Workbench or the MySQL command line.
2. Set the database credentials in `bazaard-backend/.env`. Start with `.env.example` and provide `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.
3. Open `schema.sql` in MySQL Workbench, select the database you created, and execute the file. Alternatively, from the backend directory, run this command in Command Prompt after substituting your database name and username:

   ```cmd
   mysql -u YOUR_MYSQL_USERNAME -p YOUR_DATABASE_NAME < schema.sql
   ```

The schema file creates the `sellers`, `products`, `orders`, and `order_items` tables with their indexes, primary keys, and foreign-key relationships. The application does not create tables or run schema setup automatically.

## Run the backend

From `bazaard-backend`:

```bash
npm install
npm run dev
```

The backend verifies the MySQL connection before listening for HTTP requests. Set the exact frontend origin in `FRONTEND_URL`, a long random `JWT_SECRET`, and your real database credentials in `.env` before starting it. In development, a temporary token secret is generated if neither `JWT_SECRET` nor the legacy `SESSION_SECRET` is set; tokens are invalidated on restart. In production, configure `JWT_SECRET` (or retain the existing `SESSION_SECRET`). In production, serve the app over HTTPS so the secure, cross-site authentication cookie can be used.

Sellers can create an account at `/signup` or sign in at `/login`. The API uses Passport Local for `POST /api/auth/register` and `POST /api/auth/login`, and Passport JWT for protected routes, `GET /api/auth/me`, and `POST /api/auth/logout`. JWTs are kept in an HTTP-only cookie and validated against the existing `sellers` table; no session table is used or created. Frontend API requests include the cookie automatically. Admin role assignment is not available through public registration.

## Indian competitor pricing

The Marketing price comparison uses SerpApi's Google Shopping engine with India (`gl=in`), English (`hl=en`), and the `google.co.in` domain. It displays up to 40 listings from the first Google Shopping results page so marketplaces such as Amazon and Flipkart are not omitted just because they rank after the first few results. Add `SERPAPI_API_KEY` to `bazaard-backend/.env`; get a key from [SerpApi](https://serpapi.com/users/sign_up). Google Shopping returns India-localized prices, which the app displays in INR.
