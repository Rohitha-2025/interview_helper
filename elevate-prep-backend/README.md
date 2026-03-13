# Elevate Prep Backend

Complete Node.js + Express backend for the Interview Preparation App.

## **Installation**

```bash
cd elevate-prep-backend
npm install
```

## **Running the Server**

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server runs at: `http://localhost:5000`

---

## **API Endpoints**

### **Authentication**

#### Sign Up
```
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "username": "johndoe"
}

Response:
{
  "message": "User created successfully",
  "user": {
    "id": "550e8400...",
    "email": "user@example.com",
    "username": "johndoe"
  }
}
```

#### Sign In
```
POST /api/auth/signin
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "message": "Signed in successfully",
  "user": {
    "id": "550e8400...",
    "email": "user@example.com"
  },
  "token": "eyJhbGc..."
}
```

#### Sign Out
```
POST /api/auth/signout
Response: { "message": "Signed out successfully" }
```

---

### **Quiz Endpoints**

#### Save Quiz Result
```
POST /api/quiz/save-result
Content-Type: application/json

{
  "user_id": "550e8400...",
  "quiz_type": "aptitude",
  "score": 4,
  "total_questions": 5
}

Response:
{
  "message": "Quiz result saved",
  "data": { ... }
}
```

#### Get User's Quiz Results
```
GET /api/quiz/results/:user_id

Response:
{
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "quiz_type": "aptitude",
      "score": 4,
      "total_questions": 5,
      "created_at": "2026-02-08T..."
    }
  ]
}
```

#### Get Quiz Statistics
```
GET /api/quiz/stats/:user_id

Response:
{
  "total_attempts": 5,
  "average_score": "3.5",
  "high_score": 5,
  "results": [ ... ]
}
```

---

### **Profile Endpoints**

#### Get User Profile
```
GET /api/profile/:user_id

Response:
{
  "id": "550e8400...",
  "username": "johndoe",
  "full_name": "John Doe",
  "email": "user@example.com",
  "created_at": "2026-02-08T..."
}
```

#### Update Profile
```
PUT /api/profile/:user_id
Content-Type: application/json

{
  "username": "newusername",
  "full_name": "New Name",
  "email": "newemail@example.com"
}

Response:
{
  "message": "Profile updated",
  "data": { ... }
}
```

#### Save Setup Data
```
POST /api/profile/:user_id/setup
Content-Type: application/json

{
  "dreamCompany": "Google",
  "skills": "React, Node.js, SQL",
  "experience": "3-5 years",
  "degree": "B.Tech",
  "domain": "Software Development"
}

Response:
{
  "message": "Setup data saved",
  "setup": { ... }
}
```

---

### **Interview Endpoints**

#### Save Interview Response
```
POST /api/interview/save-response
Content-Type: application/json

{
  "user_id": "550e8400...",
  "question": "Tell me about yourself",
  "response": "I am a software engineer with...",
  "category": "gd"
}

Response:
{
  "message": "Response saved",
  "data": { ... }
}
```

#### Get User's Responses
```
GET /api/interview/responses/:user_id?category=gd

Response:
{
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "question": "Tell me about yourself",
      "response": "I am a software engineer with...",
      "category": "gd",
      "created_at": "2026-02-08T..."
    }
  ]
}
```

#### Get Interview Statistics
```
GET /api/interview/stats/:user_id

Response:
{
  "total_responses": 10,
  "gd_responses": 5,
  "technical_responses": 5,
  "recent_responses": [ ... ]
}
```

#### Delete Response
```
DELETE /api/interview/:response_id

Response: { "message": "Response deleted" }
```

---

## **Health Check**

```
GET /api/health

Response:
{
  "status": "Server is running",
  "time": "2026-02-08T10:30:00.000Z"
}
```

---

## **Environment Variables**

Create `.env` file with:
```
PORT=5000
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
NODE_ENV=development
```

---

## **Project Structure**

```
elevate-prep-backend/
├── server.js           # Main server file
├── package.json        # Dependencies
├── .env               # Environment variables
├── lib/
│   └── supabase.js    # Supabase client
└── routes/
    ├── auth.js        # Authentication routes
    ├── quiz.js        # Quiz routes
    ├── profile.js     # Profile routes
    └── interview.js   # Interview routes
```

---

## **Next Steps**

1. ✅ Install dependencies: `npm install`
2. ✅ Setup `.env` file with Supabase credentials
3. ✅ Start server: `npm run dev`
4. ✅ Test endpoints with Postman or curl
5. ✅ Update React frontend to use backend API

---

**Developed with Express.js & Supabase** 🚀
