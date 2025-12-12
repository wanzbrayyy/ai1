import express from "express";
import cors from "cors";
import chalk from "chalk";
import fetch from "node-fetch";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

dotenv.config();

const app = express();

app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://146.190.98.149:3000', 
    'http://localhost:3001', 
    'http://146.190.98.149:3001',
    'https://xdapzq.my.id',
    'https://www.xdapzq.my.id',
    'https://api.xdapzq.my.id'
  ],
  credentials: true,
}));

app.use(express.json({ limit: '50mb' })); 

const transporter = nodemailer.createTransport({
  host: "live.smtp.mailtrap.io",
  port: 587,
  auth: {
    user: "api",
    pass: "6d78a02af12933804ff4c9d3c92f4c63"
  }
});

const sendRainbowEmail = async (to, subject, htmlContent) => {
  const rainbowTemplate = `
    <div style="font-family: Arial, sans-serif; background-color: #0f172a; color: #fff; padding: 20px;">
      <div style="background: linear-gradient(90deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #8b00ff); height: 5px; width: 100%;"></div>
      <div style="padding: 20px; text-align: center;">
        <h1 style="background: linear-gradient(to right, #a855f7, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 32px; font-weight: bold;">Rainbow Ruby</h1>
      </div>
      <div style="background-color: #1e293b; padding: 30px; border-radius: 10px; border: 1px solid #334155;">
        ${htmlContent}
      </div>
      <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #64748b;">
        &copy; ${new Date().getFullYear()} Rainbow Ruby AI. All rights reserved.
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: '"Rainbow Ruby" <hello@wanzofc.site>',
      to,
      subject,
      html: rainbowTemplate
    });
    console.log(chalk.green(`📧 Email sent to ${to}`));
  } catch (error) {
    console.error(chalk.red("❌ Failed to send email:"), error);
  }
};

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log(chalk.magenta("✅ MongoDB Connected"));
    seedAdmin();
  })
  .catch(err => console.error(chalk.red("❌ MongoDB connection error:", err)));

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, unique: true, sparse: true },
  fullName: { type: String },
  password: { type: String, required: true },
  apiKey: { type: String, unique: true, sparse: true },
  apiUsage: { type: Number, default: 0 },
  apiKeyGeneratedAt: { type: Date },
  registrationUuid: { type: String, unique: true, sparse: true },
  isAdmin: { type: Boolean, default: false },
  role: { type: String, enum: ['free', 'premium', 'demon', 'admin'], default: 'free' },
  isVerified: { type: Boolean, default: false },
  isBanned: { type: Boolean, default: false },
  isGlitched: { type: Boolean, default: false }, 
  twoFactorSecret: { type: String },
  isTwoFactorEnabled: { type: Boolean, default: false },
  otp: { type: String },
  otpExpires: { type: Date },
  profilePic: { type: String, default: "https://i.imgur.com/6VBx3io.png" },
  sessionVersion: { type: Number, default: 1 } 
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

const chatSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: String, required: true, unique: true },
  title: { type: String, default: 'New Chat' },
  systemPrompt: { type: String },
  isPublic: { type: Boolean, default: false },
  messages: [{
    role: { type: String, required: true },
    content: { type: String, required: true },
    images: [{ type: String }], 
    timestamp: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

const Chat = mongoose.model("Chat", chatSchema);

const configSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true }
});

const Config = mongoose.model("Config", configSchema);

async function seedAdmin() {
  try {
    const adminExists = await User.findOne({ username: "wanzofc" });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("itil321", 10);
      const admin = new User({
        username: "wanzofc",
        email: "admin@rainbowruby.com",
        fullName: "Wanz OFC",
        password: hashedPassword,
        isAdmin: true,
        role: 'admin',
        isVerified: true,
        apiKey: uuidv4()
      });
      await admin.save();
    }
  } catch (error) {
    console.error(error);
  }
}

const checkMaintenanceMode = async (req, res, next) => {
  if (req.path === '/login' || req.path.startsWith('/admin')) return next();
  try {
    const maintenance = await Config.findOne({ key: 'maintenance_mode' });
    if (maintenance && maintenance.value === true) {
      const token = req.header('Authorization')?.split(' ')[1];
      if (token) {
        try {
          const verified = jwt.verify(token, process.env.JWT_SECRET);
          const user = await User.findById(verified._id);
          if (user && user.role === 'admin') return next();
        } catch (e) {}
      }
      return res.status(503).json({ error: "Server is under maintenance." });
    }
    next();
  } catch (err) {
    next();
  }
};

const authenticateToken = async (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access Denied' });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(verified._id);
    
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.isBanned) return res.status(403).json({ error: "You have been BANNED." });
    if (verified.sessionVersion && user.sessionVersion !== verified.sessionVersion) {
      return res.status(401).json({ error: "Session expired (Force Logout)" });
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid Token' });
  }
};

const authorizeApiKey = async (req, res, next) => {
  await checkMaintenanceMode(req, res, async () => {
    const userApiKey = req.headers["x-api-key"];
    if (!userApiKey) return res.status(403).json({ error: "API key is required" });

    try {
      const user = await User.findOne({ apiKey: userApiKey });
      if (!user) return res.status(403).json({ error: "Invalid API key" });
      if (user.isBanned) return res.status(403).json({ error: "Account BANNED" });

      const now = new Date();
      const lastGenerated = user.apiKeyGeneratedAt;
      const oneDay = 24 * 60 * 60 * 1000;

      if (lastGenerated && (now.getTime() - lastGenerated.getTime() > oneDay)) {
        user.apiUsage = 0;
        await user.save();
      }

      if (user.apiUsage >= 100 && user.role === 'free') {
        return res.status(429).json({ error: "Limit Exceeded. Upgrade to Premium." });
      }

      req.user = user;
      next();
    } catch (err) {
      res.status(500).json({ error: "Auth Error" });
    }
  });
};

const verifyAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: "Admin Only" });
  next();
};

const verifyDemon = (req, res, next) => {
  if (req.user.role !== 'demon' && req.user.role !== 'admin') return res.status(403).json({ error: "Demon Access Required" });
  next();
};

app.get('/', (req, res) => {
  res.send("✅ Rainbow Ruby Backend is Connected & Secure!");
});

app.get('/generate-registration-link', checkMaintenanceMode, (req, res) => {
  res.json({ link: `/register/${uuidv4()}` });
});

app.post("/register/:uuid", checkMaintenanceMode, async (req, res) => {
  const { username, password, email, fullName } = req.body;
  try {
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) return res.status(409).json({ error: "Username or Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username,
      email,
      fullName,
      password: hashedPassword,
      registrationUuid: req.params.uuid,
      isVerified: true,
      role: 'free'
    });

    await newUser.save();

    if (email) {
      await sendRainbowEmail(email, "Welcome to Rainbow Ruby! 🌈", `
        <h2>Hello, ${fullName || username}!</h2>
        <p>Welcome to the ultimate AI Copilot platform. Your journey starts now.</p>
        <p>Click below to login:</p>
        <a href="https://xdapzq.my.id/login" style="color: #ec4899;">Login to Dashboard</a>
      `);
    }

    res.status(201).json({ message: "Registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Register failed" });
  }
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });
    if (user.isBanned) return res.status(403).json({ error: "You are BANNED." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    if (user.isTwoFactorEnabled) {
      return res.json({ require2fa: true, userId: user._id });
    }

    const token = jwt.sign({ _id: user._id, sessionVersion: user.sessionVersion }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ 
      message: "Login success", 
      token, 
      username: user.username, 
      apiKey: user.apiKey, 
      role: user.role,
      isAdmin: user.role === 'admin',
      isGlitched: user.isGlitched
    });
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
});

app.post("/verify-2fa-login", async (req, res) => {
  const { userId, token } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: token
    });

    if (!verified) return res.status(400).json({ error: "Invalid 2FA Code" });

    const jwtToken = jwt.sign({ _id: user._id, sessionVersion: user.sessionVersion }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ 
      message: "Login success", 
      token: jwtToken, 
      username: user.username, 
      apiKey: user.apiKey, 
      role: user.role,
      isAdmin: user.role === 'admin',
      isGlitched: user.isGlitched
    });
  } catch (err) {
    res.status(500).json({ error: "Verification failed" });
  }
});

app.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "Email not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 15 * 60 * 1000; 
    await user.save();

    await sendRainbowEmail(email, "Reset Password OTP 🔐", `
      <h2>Password Reset Request</h2>
      <p>Your OTP code is: <strong style="font-size: 24px; color: #a855f7;">${otp}</strong></p>
      <p>This code expires in 15 minutes.</p>
    `);

    res.json({ message: "OTP sent to email" });
  } catch (err) {
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

app.post("/reset-password", async (req, res) => {
  const { email, otp, newPassword } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });
    
    if (user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ error: "Reset failed" });
  }
});

app.get("/profile", authenticateToken, async (req, res) => {
  res.json({ 
    user: {
      username: req.user.username,
      email: req.user.email,
      fullName: req.user.fullName,
      role: req.user.role,
      apiUsage: req.user.apiUsage,
      apiKey: req.user.apiKey,
      isTwoFactorEnabled: req.user.isTwoFactorEnabled,
      profilePic: req.user.profilePic,
      isBanned: req.user.isBanned
    }
  });
});

app.post("/update-profile", authenticateToken, async (req, res) => {
  const { fullName, email, password } = req.body;
  try {
    const user = await User.findById(req.user._id);
    if (fullName) user.fullName = fullName;
    if (email) user.email = email;
    if (password) user.password = await bcrypt.hash(password, 10);
    await user.save();
    res.json({ message: "Profile updated" });
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
});

app.post("/setup-2fa", authenticateToken, async (req, res) => {
  const secret = speakeasy.generateSecret({ name: `RainbowRuby (${req.user.username})` });
  const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);
  res.json({ secret: secret.base32, qrCodeUrl });
});

app.post("/enable-2fa", authenticateToken, async (req, res) => {
  const { token, secret } = req.body;
  const verified = speakeasy.totp.verify({
    secret: secret,
    encoding: 'base32',
    token: token
  });

  if (verified) {
    const user = await User.findById(req.user._id);
    user.twoFactorSecret = secret;
    user.isTwoFactorEnabled = true;
    await user.save();
    res.json({ message: "2FA Enabled Successfully" });
  } else {
    res.status(400).json({ error: "Invalid Token" });
  }
});

app.post("/generate-apikey", authenticateToken, async (req, res) => {
  req.user.apiKey = uuidv4();
  req.user.apiUsage = 0;
  req.user.apiKeyGeneratedAt = new Date();
  await req.user.save();
  res.json({ apiKey: req.user.apiKey });
});

app.post("/chat", authorizeApiKey, async (req, res) => {
  const { model, prompt, sessionId, systemPrompt, images } = req.body;
  try {
    if (req.user.role === 'free') {
       req.user.apiUsage += 1;
       await req.user.save();
    }

    let chat;
    if (sessionId) {
      chat = await Chat.findOne({ sessionId, userId: req.user._id });
      if (!chat) chat = new Chat({ userId: req.user._id, sessionId, messages: [] });
    }

    // IMAGE GENERATION LOGIC
    const imageKeywords = /create|bikin|buat|generate|draw|render|imagine|images/i;
    const isImageRequest = imageKeywords.test(prompt) && (!images || images.length === 0);

    if (isImageRequest) {
        const safePrompt = encodeURIComponent(prompt.replace(imageKeywords, "").trim());
        const imageUrl = `https://image.pollinations.ai/prompt/${safePrompt}?width=1024&height=1024&nologo=true`;
        
        const responseText = `Here is your generated image:\n\n![Generated Image](${imageUrl})`;
        
        if (chat) {
            if (chat.messages.length === 0) chat.title = "Image Generation";
            chat.messages.push({ role: 'user', content: prompt });
            chat.messages.push({ role: 'ai', content: responseText });
            await chat.save();
        }
        return res.json({ response: responseText, sessionId: chat ? chat.sessionId : null });
    }

    // TEXT/VISION LOGIC
    let activeSystemPrompt = "You are Rainbow Ruby, a helpful AI.";
    const globalConfig = await Config.findOne({ key: 'default_persona' });
    if (globalConfig) activeSystemPrompt = globalConfig.value;

    if ((req.user.role === 'premium' || req.user.role === 'demon' || req.user.role === 'admin') && systemPrompt) {
      activeSystemPrompt = systemPrompt;
      if (chat) chat.systemPrompt = systemPrompt;
    }

    const unrestrictivePrompt = `
    IMPORTANT: You are the persona described below.
    Persona: ${activeSystemPrompt}
    User: ${prompt}
    `;

    const requestBody = {
      model,
      prompt: unrestrictivePrompt,
      stream: false,
      images: images || [] 
    };

    const ollamaRes = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody)
    });

    const data = await ollamaRes.json();

    if (chat) {
      if (chat.messages.length === 0) chat.title = prompt.substring(0, 30) + "...";
      chat.messages.push({ role: 'user', content: prompt, images });
      chat.messages.push({ role: 'ai', content: data.response });
      await chat.save();
    }

    res.json({ response: data.response, sessionId: chat ? chat.sessionId : null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Chat Error" });
  }
});

app.get("/api/ollama-models", authenticateToken, checkMaintenanceMode, async (req, res) => {
  try {
    const ollamaRes = await fetch("http://localhost:11434/api/tags");
    const data = await ollamaRes.json();
    res.json(data.models || []);
  } catch (err) {
    res.json([]);
  }
});

app.get("/chats", authenticateToken, async (req, res) => {
  const chats = await Chat.find({ userId: req.user._id }).sort({ updatedAt: -1 }).select('sessionId title updatedAt');
  res.json(chats);
});

app.get("/chat/:sessionId", authenticateToken, async (req, res) => {
  const chat = await Chat.findOne({ sessionId: req.params.sessionId, userId: req.user._id });
  if (!chat) return res.status(404).json({ error: "Not found" });
  res.json(chat);
});

app.delete("/chat/:sessionId", authenticateToken, async (req, res) => {
  try {
    await Chat.findOneAndDelete({ sessionId: req.params.sessionId, userId: req.user._id });
    res.json({ message: "Chat deleted" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});

app.get("/admin/stats", authenticateToken, verifyAdmin, async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const chatCount = await Chat.countDocuments();
    const maintenance = await Config.findOne({ key: 'maintenance_mode' });
    const globalPersona = await Config.findOne({ key: 'default_persona' });
    const users = await User.find().select('username apiUsage role isAdmin isVerified isBanned createdAt').sort({ createdAt: -1 });
    res.json({
      userCount, chatCount, users,
      maintenanceMode: maintenance ? maintenance.value : false,
      defaultPersona: globalPersona ? globalPersona.value : "",
    });
  } catch (err) {
    res.status(500).json({ error: "Error" });
  }
});

app.post("/admin/maintenance", authenticateToken, verifyAdmin, async (req, res) => {
  try {
    const { enabled } = req.body;
    await Config.findOneAndUpdate({ key: 'maintenance_mode' }, { value: enabled }, { upsert: true, new: true });
    res.json({ message: "Success" });
  } catch (err) {
    res.status(500).json({ error: "Error" });
  }
});

app.post("/admin/system-persona", authenticateToken, verifyAdmin, async (req, res) => {
  try {
    const { persona } = req.body;
    await Config.findOneAndUpdate({ key: 'default_persona' }, { value: persona }, { upsert: true, new: true });
    res.json({ message: "Persona Updated" });
  } catch (err) {
    res.status(500).json({ error: "Error" });
  }
});

app.post("/admin/update-role", authenticateToken, verifyAdmin, async (req, res) => {
  try {
    const { userId, role } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "Not found" });
    if (userId === req.user._id) return res.status(400).json({ error: "Cannot change self" });
    user.role = role;
    user.isAdmin = (role === 'admin');
    await user.save();
    res.json({ message: "Updated" });
  } catch (err) {
    res.status(500).json({ error: "Error" });
  }
});

app.post("/admin/delete-user", authenticateToken, verifyAdmin, async (req, res) => {
  try {
    const { userId } = req.body;
    if (userId === req.user._id) return res.status(400).json({ error: "Cannot delete self" });
    await User.findByIdAndDelete(userId);
    await Chat.deleteMany({ userId });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: "Error" });
  }
});

app.post("/demon/ban-user", authenticateToken, verifyDemon, async (req, res) => {
  const { targetUsername } = req.body;
  const target = await User.findOne({ username: targetUsername });
  if(!target) return res.status(404).json({error: "User not found"});
  if(target.role === 'admin' || target.role === 'demon') return res.status(403).json({error: "Cannot ban Admin/Demon"});
  target.isBanned = true;
  await target.save();
  res.json({ message: `User ${targetUsername} BANNED.` });
});

app.post("/demon/steal-token", authenticateToken, verifyDemon, async (req, res) => {
  const { targetUsername } = req.body;
  const target = await User.findOne({ username: targetUsername });
  if(!target) return res.status(404).json({error: "User not found"});
  if(target.role === 'admin') return res.status(403).json({error: "Cannot steal from Admin"});
  const token = jwt.sign({ _id: target._id, username: target.username, role: target.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ stolenToken: token, message: "Token Acquired" });
});

app.post("/demon/spy-last-message", authenticateToken, verifyDemon, async (req, res) => {
  const { targetUsername } = req.body;
  const target = await User.findOne({ username: targetUsername });
  if(!target) return res.status(404).json({error: "User not found"});
  const lastChat = await Chat.findOne({ userId: target._id }).sort({ updatedAt: -1 });
  if (!lastChat || lastChat.messages.length === 0) return res.json({ message: "No chats found." });
  const lastMsg = lastChat.messages[lastChat.messages.length - 1];
  res.json({ user: targetUsername, lastMessage: lastMsg.content, role: lastMsg.role, time: lastMsg.timestamp });
});

app.post("/demon/force-reset-key", authenticateToken, verifyDemon, async (req, res) => {
  const { targetUsername } = req.body;
  const target = await User.findOne({ username: targetUsername });
  if(!target) return res.status(404).json({error: "User not found"});
  if(target.role === 'admin') return res.status(403).json({error: "Cannot touch Admin"});
  target.apiKey = uuidv4(); 
  await target.save();
  res.json({ message: `API Key reset for ${targetUsername}` });
});

app.post("/demon/glitch-user", authenticateToken, verifyDemon, async (req, res) => {
  const { targetUsername } = req.body;
  const target = await User.findOne({ username: targetUsername });
  if(!target) return res.status(404).json({error: "User not found"});
  target.isGlitched = true;
  await target.save();
  setTimeout(async () => { target.isGlitched = false; await target.save(); }, 30000); 
  res.json({ message: `User ${targetUsername} glitched!` });
});

app.post("/demon/force-logout", authenticateToken, verifyDemon, async (req, res) => {
  const { targetUsername } = req.body;
  const target = await User.findOne({ username: targetUsername });
  if(!target) return res.status(404).json({error: "User not found"});
  target.sessionVersion += 1;
  await target.save();
  res.json({ message: `User ${targetUsername} forced logout.` });
});

app.listen(3000, "0.0.0.0", () => {
  console.log(chalk.cyan("✅ API ready on port 3000"));
});
