const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

const app = express();
const PORT = 5000;


// MongoDB Connection

mongoose.connect('mongodb://127.0.0.1:27017/userDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("✅ Database userDB connected and ready"))
  .catch(err => console.log("❌ MongoDB connection error:", err));

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  contactNumber: String,
  image: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

// Uploads Folder

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}


// Middleware

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));


// Multer (file upload)

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files (jpeg, jpg, png, gif) are allowed'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Validation Middleware

const validateContact = (req, res, next) => {
  const { name, email, contactNumber } = req.body;
  const errors = [];

  // Name
  if (!name || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }

  // Email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.push('Please provide a valid email address');
  }

  // Contact Number
  const phoneRegex = /^[+]?[\d\s\-\(\)]{10,15}$/;
  if (!contactNumber || !phoneRegex.test(contactNumber.replace(/\s/g, ''))) {
    errors.push('Please provide a valid contact number (10-15 digits)');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  next();
};


// Routes


// Get all contacts
app.get('/api/contacts', async (req, res) => {
  try {
    const users = await User.find();
    const formatted = users.map(u => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      contactNumber: u.contactNumber,
      image: u.image,
      createdAt: u.createdAt,
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single contact
app.get('/api/contacts/:id', async (req, res) => {
  try {
    const contact = await User.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json({
      id: contact._id.toString(),
      name: contact.name,
      email: contact.email,
      contactNumber: contact.contactNumber,
      image: contact.image,
      createdAt: contact.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new contact
app.post('/api/contacts', upload.single('image'), validateContact, async (req, res) => {
  try {
    const { name, email, contactNumber } = req.body;
    const newContact = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      contactNumber: contactNumber.trim(),
      image: req.file ? `/uploads/${req.file.filename}` : null,
    });

    await newContact.save();
    res.status(201).json({
      id: newContact._id.toString(),
      name: newContact.name,
      email: newContact.email,
      contactNumber: newContact.contactNumber,
      image: newContact.image,
      createdAt: newContact.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update contact
app.put('/api/contacts/:id', upload.single('image'), validateContact, async (req, res) => {
  try {
    const contact = await User.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    // If new image uploaded, delete old one
    if (req.file && contact.image) {
      const oldImagePath = path.join(__dirname, '..', contact.image);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }

    contact.name = req.body.name.trim();
    contact.email = req.body.email.toLowerCase().trim();
    contact.contactNumber = req.body.contactNumber.trim();
    if (req.file) {
      contact.image = `/uploads/${req.file.filename}`;
    }
    contact.updatedAt = new Date();

    const updated = await contact.save();
    res.json({
      id: updated._id.toString(),
      name: updated.name,
      email: updated.email,
      contactNumber: updated.contactNumber,
      image: updated.image,
      createdAt: updated.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete contact
app.delete('/api/contacts/:id', async (req, res) => {
  try {
    const contact = await User.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    // Delete image if exists
    if (contact.image) {
      const imagePath = path.join(__dirname, '..', contact.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Contact deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Error Handling
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 5MB' });
    }
  }
  res.status(500).json({ error: error.message || 'Something went wrong!' });
});


// Start Server

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
