import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const usersFile = path.join(__dirname, '../data/users.json');

// Ensure data directory exists
const dataDir = path.dirname(usersFile);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Load users from file
function loadUsers() {
  try {
    if (fs.existsSync(usersFile)) {
      const data = fs.readFileSync(usersFile, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading users:', error);
  }
  return [];
}

// Save users to file
function saveUsers(users) {
  try {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error saving users:', error);
  }
}

// Find user by email
export function findUserByEmail(email) {
  const users = loadUsers();
  return users.find(u => u.email === email);
}

// Create user
export async function createUser(email, password, username) {
  const users = loadUsers();
  
  // Check if user already exists
  if (users.find(u => u.email === email)) {
    throw new Error('Email already registered');
  }
  
  // Hash password
  const hashedPassword = await bcryptjs.hash(password, 10);
  
  // Create user
  const user = {
    id: Date.now().toString(),
    email,
    username,
    password: hashedPassword,
    createdAt: new Date().toISOString()
  };
  
  users.push(user);
  saveUsers(users);
  
  return { id: user.id, email, username };
}

// Verify password
export async function verifyPassword(password, hashedPassword) {
  return await bcryptjs.compare(password, hashedPassword);
}

// Generate token
export function generateToken(userId, email) {
  return jwt.sign(
    { id: userId, email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Verify token
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}
