const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected ✅'))
  .catch((err) => console.log('MongoDB connection error ❌:', err));

// Alumni Schema
const alumniSchema = new mongoose.Schema({
  name: { type: String, required: true },
  headline: String,
  email: String,
  department: String,
  company: String,
  graduationYear: String,
  linkedinId: String,
  profileImage: String,
}, { timestamps: true });

const Alumni = mongoose.model('Alumni', alumniSchema);

// User Schema for Student, Alumni, and Admin
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    userType: { type: String, enum: ['student', 'alumni', 'admin'], required: true },
    mobile: String,
    department: String,
    // Student specific
    registerNumber: String,
    // Alumni specific
    passedOutYear: String,
    currentPosition: String,
    domain: String,
    // Admin specific
    idNumber: String,
    // Professional Identity (LinkedIn)
    linkedinId: String,
    profileImage: String,
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Mock DB for non-alumni/static users - REMOVED for clean DB-only auth
const staticUsers = [];

// Event Schema
const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    date: { type: String, required: true },
    type: { type: String, required: true },
    description: String,
}, { timestamps: true });
const Event = mongoose.model('Event', eventSchema);

// --- Email Automation Setup ---
const transporter = nodemailer.createTransport({
    service: 'gmail', // Standard configuration for Gmail SMTP
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

/**
 * Highly optimized, non-blocking automation function to notify all Alumni.
 * We use a "fire-and-forget" approach using Promise.allSettled so the main Express
 * response thread doesn't hang while waiting for SMTP handshakes.
 */
const notifyAlumniAboutEvent = async (event, actionType = "New Event") => {
    try {
        console.log(`[AUTOMATION INIT] Triggered by Admin Event action: ${actionType} -> ${event.title}`);
        // Only fetch emails to save memory
        const alumniUsers = await User.find({ userType: 'alumni' }).select('email name');
        
        if (!alumniUsers || alumniUsers.length === 0) {
            console.log(`[AUTOMATION STOP] ❌ No registered Alumni users found in the database to receive this email.`);
            return;
        }

        console.log(`[AUTOMATION] Triggering ${alumniUsers.length} emails for event: ${event.title}`);

        const mailPromises = alumniUsers.map(alumni => {
            const mailOptions = {
                from: `"Alumni Portal Admin" <${process.env.EMAIL_USER}>`,
                to: alumni.email,
                subject: `📢 ${actionType} Announcement: ${event.title}`,
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; max-width: 600px;">
                        <h2 style="color: #e11d48;">Hello ${alumni.name || 'Alumnus'},</h2>
                        <p>We are excited to inform you about a ${actionType.toLowerCase()} on the Alumni Portal.</p>
                        <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
                            <h3 style="margin-top: 0; color: #1e293b;">📌 ${event.title}</h3>
                            <p><strong>Date:</strong> ${event.date}</p>
                            <p><strong>Category:</strong> ${event.type}</p>
                        </div>
                        <p>Log in to your Alumni Dashboard to view more details and connect with your network.</p>
                        <br/>
                        <p style="font-size: 12px; color: #64748b;">This is an automated message from your University Alumni Admin Team.</p>
                    </div>
                `
            };
            return transporter.sendMail(mailOptions);
        });

        // Execute all email tasks concurrently in the background
        Promise.allSettled(mailPromises).then(results => {
            const successful = results.filter(r => r.status === 'fulfilled').length;
            console.log(`[AUTOMATION] Successfully sent ${successful} out of ${mailPromises.length} emails.`);
        });
    } catch (err) {
        console.error('[AUTOMATION ERROR]', err.message);
    }
};

// Signup Route
app.post('/api/signup', async (req, res) => {
    try {
        const { email, password, name, userType, ...rest } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }

        const newUser = new User({
            email,
            password, // In production, hash this password!
            name,
            userType,
            ...rest
        });

        await newUser.save();
        res.status(201).json({ 
            success: true, 
            message: 'Signup successful!', 
            user: {
                name: newUser.name,
                email: newUser.email,
                userType: newUser.userType,
                role: newUser.userType,
                linkedinId: newUser.linkedinId,
                profileImage: newUser.profileImage
            } 
        });
    } catch (err) {
        console.error('Signup error:', err);
        res.status(500).json({ success: false, message: 'Signup failed', error: err.message });
    }
});

// Login Route
app.post('/api/login', async (req, res) => {
    try {
        const { username, password, userType } = req.body;
        
        // Find user by email (username) and userType
        const user = await User.findOne({ email: username, userType });
        
        if (user && user.password === password) { // In production, use bcrypt.compare
            res.json({ 
                success: true, 
                message: 'Login successful!', 
                user: {
                    name: user.name,
                    email: user.email,
                    userType: user.userType,
                    role: user.userType,
                    linkedinId: user.linkedinId,
                    profileImage: user.profileImage
                } 
            });
        } else {
            // Check static users if not found in DB
            const staticUser = staticUsers.find(u => u.email === username && u.userType === userType);
            if (staticUser && password) {
                 return res.json({ 
                    success: true, 
                    message: 'Login successful (Static)!', 
                    user: { ...staticUser, role: staticUser.userType } 
                });
            }
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ success: false, message: 'Login failed', error: err.message });
    }
});

// --- Password Recovery ---
const otpStore = new Map(); // Store active OTPs in memory

app.post('/api/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        
        if (!user) {
             // Return false but keep it generic to prevent email enumeration, though generic is fine for this scope
             return res.status(404).json({ success: false, message: 'No account found with this email' });
        }
        
        // Generate random 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Store in memory for 15 minutes
        otpStore.set(email, { otp, expiresAt: Date.now() + 15 * 60 * 1000 });
        
        // Send email
        const mailOptions = {
            from: `"Alumni Portal Security" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `🔒 Your Password Reset Verification Code`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #efefef; border-radius: 10px; max-width: 500px; margin: 0 auto; text-align: center;">
                    <h2 style="color: #2563eb;">Password Reset Request</h2>
                    <p style="color: #4b5563;">You recently requested to reset your password for your Alumni Portal account. Use the verification code below to complete the process:</p>
                    <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 25px 0;">
                        <h1 style="margin: 0; color: #1e293b; letter-spacing: 5px;">${otp}</h1>
                    </div>
                    <p style="color: #64748b; font-size: 13px;">This code will expire in 15 minutes. If you did not request a password reset, please ignore this email.</p>
                </div>
            `
        };
        await transporter.sendMail(mailOptions);
        
        res.json({ success: true, message: 'OTP sent to your email.' });
    } catch (err) {
        console.error('Forgot password error:', err);
        res.status(500).json({ success: false, message: 'Failed to process request' });
    }
});

app.post('/api/reset-password', async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        
        const record = otpStore.get(email);
        if (!record) {
             return res.status(400).json({ success: false, message: 'OTP expired or invalid.' });
        }
        
        if (record.otp !== otp) {
             return res.status(400).json({ success: false, message: 'Incorrect OTP code.' });
        }
        
        if (Date.now() > record.expiresAt) {
             otpStore.delete(email);
             return res.status(400).json({ success: false, message: 'OTP expired. Please request a new one.' });
        }
        
        // Update user
        await User.findOneAndUpdate({ email }, { password: newPassword });
        otpStore.delete(email); // clear OTP after success
        
        res.json({ success: true, message: 'Password updated successfully! You can now login.' });
        
    } catch (err) {
         console.error('Reset password error:', err);
         res.status(500).json({ success: false, message: 'Failed to reset password' });
    }
});

// Verify Password for LinkedIn Link
app.post('/api/verify-password', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`Verifying password for: ${email}`);
        
        const user = await User.findOne({ email });
        
        if (user) {
            console.log(`User found: ${user.name}`);
            if (user.password === password) {
                console.log('Password match ✅');
                res.json({ success: true, message: 'Password verified' });
            } else {
                console.log('Password mismatch ❌');
                res.status(401).json({ success: false, message: 'Incorrect password' });
            }
        } else {
            console.log(`User not found for email: ${email} ❌`);
            res.status(404).json({ success: false, message: 'User not found' });
        }
    } catch (err) {
        console.error('Verification error:', err);
        res.status(500).json({ success: false, message: 'Verification failed' });
    }
});

// Link LinkedIn Profile
app.post('/api/link-linkedin', async (req, res) => {
    try {
        const { email, linkedinId, profileImage, name } = req.body;
        
        // Update main User
        const user = await User.findOneAndUpdate(
            { email },
            { linkedinId, profileImage },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Also update/create Alumni record for directory
        let alumni = await Alumni.findOne({ email });
        if (!alumni) {
            alumni = await Alumni.create({
                email,
                name: name || user.name,
                linkedinId,
                profileImage,
                department: user.department,
                currentPosition: user.currentPosition,
            });
        } else {
            alumni.linkedinId = linkedinId;
            alumni.profileImage = profileImage;
            await alumni.save();
        }

        res.json({ 
            success: true, 
            message: 'Profile linked successfully!',
            user: {
                name: user.name,
                email: user.email,
                userType: user.userType,
                role: user.userType,
                linkedinId: user.linkedinId,
                profileImage: user.profileImage
            }
        });
    } catch (err) {
        console.error('Linking error:', err);
        res.status(500).json({ success: false, message: 'Failed to link profile' });
    }
});

// LinkedIn Auth Routes
app.get("/auth/linkedin", (req, res) => {
  const accountEmail = req.query.email; // Pass email from frontend if logged in
  const state = accountEmail ? JSON.stringify({ email: accountEmail }) : "";
  
  const url =
    "https://www.linkedin.com/oauth/v2/authorization" +
    "?response_type=code" +
    `&client_id=${process.env.CLIENT_ID}` +
    `&redirect_uri=${process.env.REDIRECT_URI}` +
    `&state=${encodeURIComponent(state)}` +
    "&scope=openid profile email";

  res.redirect(url);
});

app.get("/auth/linkedin/callback", async (req, res) => {
  try {
    const code = req.query.code;
    const state = req.query.state;
    if (!code) return res.status(400).send("Code missing");

    let accountEmail = null;
    if (state) {
        try {
            const stateData = JSON.parse(decodeURIComponent(state));
            accountEmail = stateData.email;
        } catch (e) {
            console.error("State parsing error:", e);
        }
    }

    const tokenRes = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      null,
      {
        params: {
          grant_type: "authorization_code",
          code,
          redirect_uri: process.env.REDIRECT_URI,
          client_id: process.env.CLIENT_ID,
          client_secret: process.env.CLIENT_SECRET,
        },
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }
    );

    const accessToken = tokenRes.data.access_token;

    const profileRes = await axios.get(
      "https://api.linkedin.com/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    const profile = profileRes.data;

    // 1. If we have accountEmail, link this LinkedIn profile to the existing User
    if (accountEmail) {
        await User.findOneAndUpdate(
            { email: accountEmail },
            { 
                linkedinId: profile.sub,
                profileImage: profile.picture
            }
        );
    }

    // 2. Also keep the Alumni collection updated for legacy/directory purposes
    let alumni = await Alumni.findOne({ linkedinId: profile.sub });

    if (!alumni) {
      alumni = await Alumni.create({
        linkedinId: profile.sub,
        name: profile.name,
        email: profile.email,
        profileImage: profile.picture,
      });
    } else {
        alumni.name = profile.name;
        alumni.profileImage = profile.picture;
        await alumni.save();
    }

    // Redirect back to frontend after successful LinkedIn login
    res.redirect(`${process.env.FRONTEND_URL}/dashboard/alumni?linked=true&name=${encodeURIComponent(profile.name)}&picture=${encodeURIComponent(profile.picture || "")}`);
  } catch (err) {
    console.error(err);
    res.status(500).json(err.message);
  }
});

// Get All Users (Admin only)
app.get('/api/users', async (req, res) => {
    try {
        const dbUsers = await User.find();
        const dbAlumni = await Alumni.find();
        const formattedAlumni = dbAlumni.map(a => ({ ...a._doc, userType: 'alumni' }));
        res.json([...staticUsers, ...dbUsers, ...formattedAlumni]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete User (Admin only)
app.delete('/api/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            await User.findByIdAndDelete(req.params.id);
            if (user.userType === 'alumni') {
                await Alumni.findOneAndDelete({ email: user.email });
            }
            res.json({ success: true });
        } else {
            res.status(404).json({ success: false, message: 'User not found' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- Event Management Routes ---

// Get All Events
app.get('/api/events', async (req, res) => {
    try {
        let dbEvents = await Event.find().sort({ createdAt: -1 });
        if (dbEvents.length === 0) {
            // Seed events if empty
            await Event.insertMany([
                { title: "Tech Symposium 2026", date: "2026-04-15", type: "Technical" },
                { title: "Annual Alumni Meet", date: "2026-05-20", type: "Networking" },
                { title: "Career Fair", date: "2026-06-05", type: "Professional" }
            ]);
            dbEvents = await Event.find().sort({ createdAt: -1 });
        }
        res.json(dbEvents.map(e => ({ id: e._id, title: e.title, date: e.date, type: e.type })));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create Event
app.post('/api/events', async (req, res) => {
    try {
        const newEvent = new Event(req.body);
        await newEvent.save();
        
        // Trigger non-blocking email automation background job
        notifyAlumniAboutEvent(newEvent, "New Event Added");

        res.status(201).json({ id: newEvent._id, title: newEvent.title, date: newEvent.date, type: newEvent.type });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update Event
app.put('/api/events/:id', async (req, res) => {
    try {
        const updatedEvent = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedEvent) return res.status(404).json({ message: "Event not found" });

        // Trigger non-blocking email automation background job
        notifyAlumniAboutEvent(updatedEvent, "Event Updated");

        res.json({ id: updatedEvent._id, title: updatedEvent.title, date: updatedEvent.date, type: updatedEvent.type });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete Event
app.delete('/api/events/:id', async (req, res) => {
    try {
        await Event.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Alumni Directory (Merged DB + Query)
app.get('/api/alumni', async (req, res) => {
    try {
        const domain = req.query.domain;
        let query = {};
        if (domain) {
            query.domain = { $regex: domain, $options: 'i' };
        }
        
        // Find in both models
        const dbAlumni = await Alumni.find(query);
        const userAlumni = await User.find({ ...query, userType: 'alumni' });
        
        // Merge by email to prevent duplicates
        const alumniMap = new Map();
        
        // Add users first (usually have more registration info)
        userAlumni.forEach(u => {
            alumniMap.set(u.email, {
                name: u.name,
                email: u.email,
                domain: u.domain,
                currentPosition: u.currentPosition,
                department: u.department,
                profileImage: u.profileImage,
                linkedinId: u.linkedinId
            });
        });

        // Add/Overwrite with specialized alumni records if they have more/newer info
        dbAlumni.forEach(a => {
            const existing = alumniMap.get(a.email);
            alumniMap.set(a.email, {
                ...(existing || {}),
                name: a.name || existing?.name,
                email: a.email,
                profileImage: a.profileImage || existing?.profileImage,
                linkedinId: a.linkedinId || existing?.linkedinId,
                department: a.department || existing?.department,
                currentPosition: a.currentPosition || existing?.currentPosition,
                domain: a.domain || existing?.domain
            });
        });
        
        res.json(Array.from(alumniMap.values()));
    } catch (err) {
        console.error('Alumni fetch error:', err);
        res.status(500).json({ message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
