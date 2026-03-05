const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const twilio = require('twilio');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const DATA_FILE = path.join(__dirname, '../data/goals.json');

// Initialize data file
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [], goals: [] }, null, 2));
}

function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Twilio WhatsApp client
function getTwilioClient() {
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

async function sendWhatsAppMessage(to, message) {
  try {
    const client = getTwilioClient();
    const msg = await client.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${to}`,
      body: message
    });
    console.log(`✅ WhatsApp sent to ${to}: ${msg.sid}`);
    return { success: true, sid: msg.sid };
  } catch (err) {
    console.error(`❌ WhatsApp failed to ${to}:`, err.message);
    return { success: false, error: err.message };
  }
}

// ============ USER ROUTES ============

// Register a user
app.post('/api/users', (req, res) => {
  const { name, phone } = req.body;
  if (!name || !phone) return res.status(400).json({ error: 'Name and phone required' });

  const data = readData();
  const existing = data.users.find(u => u.phone === phone);
  if (existing) return res.status(409).json({ error: 'User already exists', user: existing });

  const user = {
    id: Date.now().toString(),
    name,
    phone: phone.replace(/\D/g, '').startsWith('91') ? `+${phone.replace(/\D/g, '')}` : `+91${phone.replace(/\D/g, '')}`,
    createdAt: new Date().toISOString()
  };
  data.users.push(user);
  writeData(data);
  res.json({ success: true, user });
});

// Get all users
app.get('/api/users', (req, res) => {
  const data = readData();
  res.json(data.users);
});

// ============ GOAL ROUTES ============

// Create goal
app.post('/api/goals', async (req, res) => {
  const { userId, title, description, targetDate, milestones, reminderFrequency } = req.body;
  if (!userId || !title) return res.status(400).json({ error: 'userId and title required' });

  const data = readData();
  const user = data.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const goal = {
    id: Date.now().toString(),
    userId,
    title,
    description: description || '',
    targetDate: targetDate || null,
    reminderFrequency: reminderFrequency || 'weekly', // daily, weekly, monthly
    milestones: (milestones || []).map((m, i) => ({
      id: `${Date.now()}-${i}`,
      title: m.title,
      targetDate: m.targetDate || null,
      completed: false,
      completedAt: null
    })),
    progress: 0,
    status: 'active', // active, completed, paused
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastReminderSent: null
  };

  data.goals.push(goal);
  writeData(data);

  // Send welcome message
  const milestoneText = goal.milestones.length > 0
    ? `\n\n🎯 *Milestones:*\n${goal.milestones.map((m, i) => `${i + 1}. ${m.title}`).join('\n')}`
    : '';

  await sendWhatsAppMessage(user.phone,
    `🚀 *New Goal Created!*\n\nHi ${user.name}! Your goal has been set:\n\n📌 *${title}*\n${description ? `📝 ${description}` : ''}${milestoneText}\n\n⏰ Reminders: ${reminderFrequency}\n\nYou've got this! 💪`
  );

  res.json({ success: true, goal });
});

// Get all goals (optionally filter by userId)
app.get('/api/goals', (req, res) => {
  const { userId } = req.query;
  const data = readData();
  const goals = userId ? data.goals.filter(g => g.userId === userId) : data.goals;
  
  // Enrich with user info
  const enriched = goals.map(g => ({
    ...g,
    user: data.users.find(u => u.id === g.userId)
  }));
  res.json(enriched);
});

// Update goal progress
app.patch('/api/goals/:goalId/progress', async (req, res) => {
  const { progress, note } = req.body;
  const data = readData();
  const goalIdx = data.goals.findIndex(g => g.id === req.params.goalId);
  if (goalIdx === -1) return res.status(404).json({ error: 'Goal not found' });

  const goal = data.goals[goalIdx];
  const user = data.users.find(u => u.id === goal.userId);
  const oldProgress = goal.progress;
  goal.progress = Math.min(100, Math.max(0, progress));
  goal.updatedAt = new Date().toISOString();
  if (goal.progress === 100) goal.status = 'completed';

  writeData(data);

  // Send progress update message
  const emoji = goal.progress >= 75 ? '🔥' : goal.progress >= 50 ? '💪' : goal.progress >= 25 ? '📈' : '🌱';
  let message = `${emoji} *Progress Update!*\n\nHi ${user.name}!\n\n📌 *${goal.title}*\nProgress: ${oldProgress}% → *${goal.progress}%*`;
  if (note) message += `\n📝 ${note}`;
  if (goal.progress === 100) message += `\n\n🎉🎊 *GOAL COMPLETED! AMAZING WORK!* 🎊🎉`;
  else message += `\n\nKeep it up! You're doing great! 🌟`;

  await sendWhatsAppMessage(user.phone, message);
  res.json({ success: true, goal });
});

// Complete a milestone
app.patch('/api/goals/:goalId/milestones/:milestoneId', async (req, res) => {
  const data = readData();
  const goalIdx = data.goals.findIndex(g => g.id === req.params.goalId);
  if (goalIdx === -1) return res.status(404).json({ error: 'Goal not found' });

  const goal = data.goals[goalIdx];
  const milestone = goal.milestones.find(m => m.id === req.params.milestoneId);
  if (!milestone) return res.status(404).json({ error: 'Milestone not found' });

  const user = data.users.find(u => u.id === goal.userId);
  milestone.completed = true;
  milestone.completedAt = new Date().toISOString();

  // Auto-calculate progress
  const completedCount = goal.milestones.filter(m => m.completed).length;
  goal.progress = Math.round((completedCount / goal.milestones.length) * 100);
  goal.updatedAt = new Date().toISOString();

  writeData(data);

  // Send milestone completion message
  const remaining = goal.milestones.filter(m => !m.completed);
  let message = `🏆 *Milestone Achieved!*\n\nHi ${user.name}!\n\n✅ *${milestone.title}*\n(Part of: ${goal.title})\n\nProgress: *${goal.progress}%* complete!`;
  if (remaining.length > 0) {
    message += `\n\n⏭️ *Next up:*\n${remaining.slice(0, 3).map(m => `• ${m.title}`).join('\n')}`;
  } else {
    message += `\n\n🎉 All milestones completed! Amazing job! 🎊`;
  }

  await sendWhatsAppMessage(user.phone, message);
  res.json({ success: true, goal });
});

// Send manual reminder
app.post('/api/goals/:goalId/remind', async (req, res) => {
  const data = readData();
  const goal = data.goals.find(g => g.id === req.params.goalId);
  if (!goal) return res.status(404).json({ error: 'Goal not found' });

  const user = data.users.find(u => u.id === goal.userId);
  const nextMilestone = goal.milestones.find(m => !m.completed);

  let message = `⏰ *Goal Reminder!*\n\nHi ${user.name}! Just checking in on your goal:\n\n📌 *${goal.title}*\nProgress: *${goal.progress}%*`;
  if (goal.targetDate) {
    const daysLeft = Math.ceil((new Date(goal.targetDate) - new Date()) / (1000 * 60 * 60 * 24));
    message += `\n📅 ${daysLeft > 0 ? `${daysLeft} days left` : 'Deadline passed!'}`;
  }
  if (nextMilestone) message += `\n🎯 Next milestone: *${nextMilestone.title}*`;
  message += `\n\nYou can do this! 💫`;

  const result = await sendWhatsAppMessage(user.phone, message);
  goal.lastReminderSent = new Date().toISOString();
  writeData(data);
  res.json({ success: true, result });
});

// Delete goal
app.delete('/api/goals/:goalId', (req, res) => {
  const data = readData();
  const idx = data.goals.findIndex(g => g.id === req.params.goalId);
  if (idx === -1) return res.status(404).json({ error: 'Goal not found' });
  data.goals.splice(idx, 1);
  writeData(data);
  res.json({ success: true });
});

// ============ WHATSAPP WEBHOOK ============
// Handles incoming WhatsApp replies
app.post('/webhook/whatsapp', async (req, res) => {
  const { From, Body } = req.body;
  const phone = From.replace('whatsapp:', '');
  const message = Body?.trim().toLowerCase();

  const data = readData();
  const user = data.users.find(u => u.phone === phone);

  if (!user) {
    res.send('<Response><Message>👋 You are not registered yet. Please register at the Goal Tracker app first!</Message></Response>');
    return;
  }

  const userGoals = data.goals.filter(g => g.userId === user.id && g.status === 'active');
  let reply = '';

  if (message === 'status' || message === 'goals') {
    if (userGoals.length === 0) {
      reply = `Hi ${user.name}! You have no active goals. Create one in the app! 🎯`;
    } else {
      reply = `📊 *Your Goals, ${user.name}:*\n\n${userGoals.map((g, i) =>
        `${i + 1}. ${g.title}\n   Progress: ${g.progress}%\n   Milestones: ${g.milestones.filter(m => m.completed).length}/${g.milestones.length} done`
      ).join('\n\n')}`;
    }
  } else if (message === 'help') {
    reply = `🤖 *Goal Tracker Commands:*\n\n• *status* - View all your goals\n• *goals* - Same as status\n• *help* - Show this menu\n\nUse the app to create goals, update progress, and complete milestones!`;
  } else {
    reply = `Hi ${user.name}! 👋\n\nYou have *${userGoals.length}* active goal(s).\n\nReply with:\n• *status* - See your goals\n• *help* - See all commands`;
  }

  res.set('Content-Type', 'text/xml');
  res.send(`<Response><Message>${reply}</Message></Response>`);
});

// ============ AUTOMATED REMINDERS (CRON) ============
// Runs every hour to check who needs a reminder
cron.schedule('0 9 * * *', async () => {
  console.log('⏰ Running daily reminder check...');
  const data = readData();
  const now = new Date();

  for (const goal of data.goals.filter(g => g.status === 'active')) {
    const user = data.users.find(u => u.id === goal.userId);
    if (!user) continue;

    const lastReminder = goal.lastReminderSent ? new Date(goal.lastReminderSent) : null;
    let shouldSend = false;

    if (goal.reminderFrequency === 'daily') {
      shouldSend = !lastReminder || (now - lastReminder) >= 86400000;
    } else if (goal.reminderFrequency === 'weekly') {
      shouldSend = !lastReminder || (now - lastReminder) >= 604800000;
    } else if (goal.reminderFrequency === 'monthly') {
      shouldSend = !lastReminder || (now - lastReminder) >= 2592000000;
    }

    if (shouldSend) {
      const nextMilestone = goal.milestones.find(m => !m.completed);
      let message = `⏰ *Goal Check-in!*\n\nHi ${user.name}!\n\n📌 *${goal.title}*\nProgress: *${goal.progress}%*`;
      if (goal.targetDate) {
        const daysLeft = Math.ceil((new Date(goal.targetDate) - now) / 86400000);
        message += `\n📅 ${daysLeft > 0 ? `${daysLeft} days remaining` : '⚠️ Deadline passed!'}`;
      }
      if (nextMilestone) message += `\n🎯 Next: *${nextMilestone.title}*`;
      message += `\n\nStay focused! You've got this! 💪`;

      await sendWhatsAppMessage(user.phone, message);
      goal.lastReminderSent = now.toISOString();
    }
  }
  writeData(data);
});

// Stats endpoint
app.get('/api/stats', (req, res) => {
  const data = readData();
  res.json({
    totalUsers: data.users.length,
    totalGoals: data.goals.length,
    activeGoals: data.goals.filter(g => g.status === 'active').length,
    completedGoals: data.goals.filter(g => g.status === 'completed').length,
    totalMilestones: data.goals.reduce((acc, g) => acc + g.milestones.length, 0),
    completedMilestones: data.goals.reduce((acc, g) => acc + g.milestones.filter(m => m.completed).length, 0)
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 Goal Tracker Backend running at http://localhost:${PORT}`);
  console.log(`📱 WhatsApp Webhook: http://localhost:${PORT}/webhook/whatsapp`);
  console.log(`\n📋 API Endpoints:`);
  console.log(`   POST /api/users              - Register user`);
  console.log(`   GET  /api/users              - List users`);
  console.log(`   POST /api/goals              - Create goal`);
  console.log(`   GET  /api/goals?userId=X     - Get goals`);
  console.log(`   PATCH /api/goals/:id/progress - Update progress`);
  console.log(`   PATCH /api/goals/:id/milestones/:mid - Complete milestone`);
  console.log(`   POST /api/goals/:id/remind   - Send manual reminder`);
  console.log(`   DELETE /api/goals/:id        - Delete goal\n`);
});
