# Personal Finance Manager

A modern web application for managing personal finances with OCR-powered receipt/bank statement parsing, built with React, Node.js, and Google Vision API.

## 🚀 Features

- **Transaction Management**: Create, read, update, and delete financial transactions
- **OCR Integration**: Upload receipts and bank statements for automatic transaction extraction using Google Vision API
- **Smart Categorization**: Automatically categorize transactions based on merchant and description
- **Cursor-based Pagination**: Efficient pagination for large transaction datasets
- **Authentication**: Secure login with email/password, Google OAuth, and GitHub OAuth
- **Analytics & Summary**: Visual dashboards with charts and spending insights
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: Live data synchronization across the application

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Query** for data fetching and caching
- **React Hook Form** with Zod validation
- **Recharts** for data visualization
- **React Hot Toast** for notifications
- **Day.js** for date manipulation

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **Prisma ORM** for database management
- **JWT** for authentication
- **bcrypt** for password hashing
- **Multer** for file uploads
- **Google Vision API** for OCR

### Database
- **PostgreSQL** (or your preferred SQL database)

## 📋 Prerequisites

Before setting up the project, ensure you have:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **PostgreSQL** database
- **Google Cloud Platform** account (for Vision API)
- **Google OAuth** credentials (optional)
- **GitHub OAuth** app (optional)

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/finance-manager.git
cd finance-manager
```

### 2. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 3. Environment Configuration

Copy the example environment files and configure them:

**Backend (.env):**
```bash
cd backend
cp .env.example .env
```

**Frontend (.env):**
```bash
cd frontend
cp .env.example .env
```

### 4. Configure Environment Variables

#### Backend Environment Variables (.env)

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/finance_db"

# JWT Secret (generate a strong random string)
JWT_SECRET="your-super-secret-jwt-key-here"

# Google Vision API
GOOGLE_APPLICATION_CREDENTIALS="path/to/your/service-account-key.json"

```

#### Frontend Environment Variables (.env)

```env
REACT_APP_API_URL=http://localhost:4000
```

## 🔍 Google Vision API Setup

The OCR functionality uses Google Vision API to extract text from receipts and bank statements. Here's how to set it up:

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Vision API** for your project

### 2. Create Service Account

1. Navigate to **IAM & Admin** → **Service Accounts**
2. Click **Create Service Account**
3. Fill in the service account details
4. Grant the service account the **Vision API User** role
5. Create and download the **JSON key file**

### 3. Configure Credentials

Place the downloaded JSON key file in your project and set the path in your `.env` file:

```env
GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/service-account-key.json"
```

**Alternative**: Set the environment variable system-wide:
```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/service-account-key.json"
```

### 4. OCR Features

The application supports:
- **Receipt Processing**: Extracts merchant, amount, date, and description
- **Bank Statement Processing**: Parses transactions with dates, descriptions, and amounts
- **Smart Detection**: Automatically detects document type (receipt vs bank statement)
- **Multiple Formats**: Supports PDF, JPG, PNG file uploads
- **Error Handling**: Graceful fallback when OCR fails

## 🗄 Database Setup

### 1. Create Database (Start PostgreSQL Container)


```bash
cd backend

# Start the database container
docker-compose up -d

# Check if container is running
docker-compose ps

# View logs if needed
docker-compose logs postgres
```

### 2. Configure Environment Variables

Update your `backend/.env` file with the Docker database connection:

```env
# Database (Docker PostgreSQL)
DATABASE_URL="postgresql://postgres:password@localhost:5432/finance_db"
```

Make sure the credentials match your `docker-compose.yml` settings.

### 3. Verify Database Connection

Test the connection:
```bash
# Using Docker to access psql
docker-compose exec postgres psql -U postgres -d finance_db

```

### 4. Run Prisma Migrations

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations to set up database schema
npx prisma migrate dev

# Optional: Open Prisma Studio to view/edit data
npx prisma studio
```

### 5. Seed Database

If you have seed data:
```bash
npm run seed
```


## 🚀 Running the Application

### Development Mode

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000


## 📚 API Endpoints

### Authentication
```
POST /auth/register          - Register new user
POST /auth/login             - Login with email/password
POST /auth/google            - Google OAuth login
POST /auth/github            - GitHub OAuth login
```

### Transactions
```
GET    /transactions          - Get transactions (with cursor pagination)
POST   /transactions          - Create new transaction
PUT    /transactions/:id      - Update transaction
DELETE /transactions/:id      - Delete transaction
POST   /transactions/import   - Upload and process receipt/statement
```

### Categories
```
GET    /categories            - Get all categories
POST   /categories            - Create category
PUT    /categories/:id        - Update category
DELETE /categories/:id        - Delete category
```

### Analytics
```
GET /transactions/by-category           - Get spending by category
GET /transactions/by-category/:category/by-date - Get category trends
```

## 🔐 Authentication Flow

### Local Authentication
1. User registers with email/password
2. Password is hashed with bcrypt
3. JWT token is issued upon successful login


## 📱 Usage

### Adding Transactions
1. Fill out the transaction form
2. Select category, amount, date, and type
3. Add optional merchant and description
4. Click "Add Transaction"

### OCR Upload
1. Click "Import from PDF" button
2. Upload receipt image or PDF
3. System automatically extracts transaction details
4. Review and confirm the extracted information

### Managing Categories
1. Navigate to Categories page
2. Create income/expense categories
3. Assign colors and descriptions

