import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Low } from 'lowdb';
import { JSONFileSync } from 'lowdb/node';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize database
const adapter = new JSONFileSync(path.join(__dirname, 'db.json'));
const db = new Low(adapter, {});

await db.read();
db.data = db.data || { users: [], applications: [], notifications: [] };
await db.write();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

const JWT_SECRET = 'your-secret-key-change-in-production';
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes

// Auth routes
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    
    // Check if user exists
    const existingUser = db.data.users.find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      fullName,
      role: 'user',
      createdAt: new Date().toISOString()
    };

    db.data.users.push(user);
    await db.write();

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET);
    
    res.json({
      token,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = db.data.users.find(user => user.email === email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET);
    
    res.json({
      token,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Application routes
app.post('/api/applications', authenticateToken, async (req, res) => {
  try {
    const application = {
      id: uuidv4(),
      userId: req.user.userId,
      ...req.body,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.data.applications.push(application);
    await db.write();

    // Create notification
    const notification = {
      id: uuidv4(),
      userId: req.user.userId,
      message: 'Your application has been submitted successfully!',
      type: 'success',
      read: false,
      createdAt: new Date().toISOString()
    };

    db.data.notifications.push(notification);
    await db.write();

    // Emit notification to user
    io.to(req.user.userId).emit('notification', notification);

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/applications/my', authenticateToken, async (req, res) => {
  try {
    const applications = db.data.applications.filter(app => app.userId === req.user.userId);
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin routes
app.get('/api/admin/applications', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const applications = db.data.applications.map(app => {
      const user = db.data.users.find(u => u.id === app.userId);
      return { ...app, userEmail: user?.email, userFullName: user?.fullName };
    });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/admin/applications/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { id } = req.params;
    const { status, assignedProject, batch, role } = req.body;

    const applicationIndex = db.data.applications.findIndex(app => app.id === id);
    if (applicationIndex === -1) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const application = db.data.applications[applicationIndex];
    application.status = status;
    application.assignedProject = assignedProject;
    application.batch = batch;
    application.role = role;
    application.updatedAt = new Date().toISOString();

    await db.write();

    // Create notification for user
    const notificationMessage = status === 'approved' 
      ? `Congratulations! Your application has been approved. You've been assigned to ${assignedProject || 'a project'}.`
      : 'Your application has been rejected. Please feel free to apply again.';

    const notification = {
      id: uuidv4(),
      userId: application.userId,
      message: notificationMessage,
      type: status === 'approved' ? 'success' : 'error',
      read: false,
      createdAt: new Date().toISOString()
    };

    db.data.notifications.push(notification);
    await db.write();

    // Emit notification to user
    io.to(application.userId).emit('notification', notification);
    io.to(application.userId).emit('applicationUpdate', application);

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Notification routes
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const notifications = db.data.notifications
      .filter(notif => notif.userId === req.user.userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const notificationIndex = db.data.notifications.findIndex(
      notif => notif.id === req.params.id && notif.userId === req.user.userId
    );
    
    if (notificationIndex === -1) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    db.data.notifications[notificationIndex].read = true;
    await db.write();

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined room`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Create admin user if doesn't exist
const createAdminUser = async () => {
  const adminExists = db.data.users.find(user => user.email === 'admin@example.com');
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = {
      id: uuidv4(),
      email: 'admin@example.com',
      password: hashedPassword,
      fullName: 'Admin User',
      role: 'admin',
      createdAt: new Date().toISOString()
    };
    db.data.users.push(admin);
    await db.write();
    console.log('Admin user created: admin@example.com / admin123');
  }
};

createAdminUser();

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});