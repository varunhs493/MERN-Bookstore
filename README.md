# Bookstore (MERN)

This is a full-stack Bookstore project using:
- React + Vite (frontend)
- Node.js + Express (backend)
- MongoDB Atlas (database)
- JWT authentication

This README is written for complete beginners so anyone can set up and run the project.

## 1) Before You Start

Install these tools first:
- Git: https://git-scm.com/downloads
- Node.js (LTS): https://nodejs.org

Check installation:

```bash
git --version
node -v
npm -v
```

## 2) Push This Project To GitHub

If this project is already in a local folder and you want to upload it to GitHub:

1. Create a new empty repository on GitHub (do not add README, .gitignore, or license there).
2. Open terminal in the project root folder (`Bookstore`).
3. Run:

```bash
git init
git add .
git commit -m "Initial project commit"
git branch -M main
git remote add origin https://github.com/<github-username>/<repository-name>.git
git push -u origin main
```

If Git says remote already exists, run this and push again:

```bash
git remote set-url origin https://github.com/<github-username>/<repository-name>.git
git push -u origin main
```

## 3) How To Download The Project

Run:

```bash
git clone https://github.com/<github-username>/<repository-name>.git
cd <repository-name>
```

## 4) Create MongoDB Atlas Database (Step-by-Step)

1. Go to https://www.mongodb.com/cloud/atlas/register and create an account.
2. Create a free cluster (M0).
3. In Atlas, go to Database Access:
4. Create a database user:
- Username: choose any username
- Password: choose a strong password and save it
5. Go to Network Access:
6. Add IP address:
- For easy setup: `0.0.0.0/0` (allow from anywhere)
7. Go to Clusters and click Connect.
8. Choose Drivers and copy the connection string.
9. Replace `<username>` and `<password>` in that URL with your database user credentials.

Example format:

```text
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

## 5) Create .env File (Important)

Create a file named `.env` in the project root (same level as `package.json`).

Use this exact format:

```env
PORT=3000
mongoDBURL=your_mongodb_atlas_connection_string
JWT_SECRET=change_this_to_a_long_random_secret
```

Notes:
- Keep `mongoDBURL` exactly as shown (this project supports that key).
- `JWT_SECRET` should be a long random string.
- Do not share or commit `.env` to GitHub.

## 6) Install All Node Modules (Requirements File)

This project includes a dependency installer file:
- `requirements.bat`

From project root, run:

```bash
requirements.bat
```

This installs all required modules for:
- Root project
- Server (`server/node_modules`)
- Client (`client/node_modules`)

If you do not want to use the batch file, run manually:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

## 7) Seed Sample Data (Recommended)

```bash
npm run seed
```

This creates sample books and default users:
- Admin: `admin@bookstore.com` / `Admin@123`
- Customer: `customer@bookstore.com` / `Customer@123`

## 8) Run The Project

From project root:

```bash
npm run dev
```

Open:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## 9) Quick Checks

Backend checks:
- http://localhost:3000/api/health
- http://localhost:3000/api/books

Frontend checks:
- Open http://localhost:5173
- Browse books
- Login/register
- Add items to cart

## 10) Useful Commands

```bash
npm run client    # run frontend only
npm run server    # run backend only
npm run build     # build frontend for production
```

## 11) Important Security Note

If you ever pushed a real MongoDB password or connection URL publicly, rotate/change it immediately in MongoDB Atlas and update `.env`.
