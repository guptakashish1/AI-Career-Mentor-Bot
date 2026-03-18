# Deployment Guide

## Prerequisites
- GitHub account
- Telegram Bot Token (from @BotFather)
- OpenAI API Key
- MongoDB Atlas account (free tier)

---

## Option 1: Deploy to Render

### Step 1: Setup MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster
3. Create database user (username + password)
4. Whitelist all IPs: `0.0.0.0/0`
5. Get connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/ai-career-mentor
   ```

### Step 2: Prepare Repository

1. Push code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/ai-career-mentor.git
   git push -u origin main
   ```

### Step 3: Deploy to Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name:** ai-career-mentor-bot
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free

5. Add Environment Variables:
   ```
   TELEGRAM_BOT_TOKEN=your_bot_token
   OPENAI_API_KEY=your_openai_key
   MONGODB_URI=your_mongodb_connection_string
   ```

6. Click "Create Web Service"
7. Wait for deployment (3-5 minutes)

### Step 4: Keep Bot Running

Add to `package.json`:
```json
"scripts": {
  "start": "node src/bot.js",
  "dev": "node --watch src/bot.js"
}
```

Render will automatically restart on crashes.

---

## Option 2: Deploy to Railway

### Step 1: Setup MongoDB Atlas
(Same as Render - Step 1)

### Step 2: Deploy to Railway

1. Go to [Railway](https://railway.app/)
2. Click "New Project" → "Deploy from GitHub repo"
3. Connect GitHub and select repository
4. Railway auto-detects Node.js

5. Add Environment Variables:
   - Go to "Variables" tab
   - Add:
     ```
     TELEGRAM_BOT_TOKEN=your_bot_token
     OPENAI_API_KEY=your_openai_key
     MONGODB_URI=your_mongodb_connection_string
     ```

6. Deploy automatically starts
7. Check logs in "Deployments" tab

### Railway Advantages
- Automatic deployments on git push
- Better free tier (500 hours/month)
- Built-in metrics and logging
- Easier environment management

---

## Option 3: Deploy to Heroku

### Step 1: Install Heroku CLI
```bash
npm install -g heroku
heroku login
```

### Step 2: Create Heroku App
```bash
heroku create ai-career-mentor-bot
```

### Step 3: Add MongoDB
```bash
heroku addons:create mongolab:sandbox
```

### Step 4: Set Environment Variables
```bash
heroku config:set TELEGRAM_BOT_TOKEN=your_token
heroku config:set OPENAI_API_KEY=your_key
```

### Step 5: Deploy
```bash
git push heroku main
```

### Step 6: Scale Worker
```bash
heroku ps:scale web=1
```

---

## Option 4: Deploy to VPS (DigitalOcean/AWS)

### Step 1: Setup Server
```bash
# SSH into server
ssh root@your_server_ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install MongoDB
apt install -y mongodb

# Install PM2
npm install -g pm2
```

### Step 2: Deploy Application
```bash
# Clone repository
git clone https://github.com/yourusername/ai-career-mentor.git
cd ai-career-mentor

# Install dependencies
npm install

# Create .env file
nano .env
# Add your environment variables

# Start with PM2
pm2 start src/bot.js --name ai-career-mentor
pm2 save
pm2 startup
```

### Step 3: Setup Nginx (Optional)
```bash
apt install -y nginx
# Configure reverse proxy if needed
```

---

## Environment Variables Reference

```env
# Required
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxx
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname

# Optional
NODE_ENV=production
PORT=3000
LOG_LEVEL=info
```

---

## Post-Deployment Checklist

- [ ] Bot responds to `/start` command
- [ ] Database connection successful
- [ ] Questions generate correctly
- [ ] Evaluations work properly
- [ ] Sessions persist across restarts
- [ ] Error logging configured
- [ ] Monitoring setup (optional)

---

## Monitoring & Maintenance

### Check Logs

**Render:**
```
Dashboard → Logs tab
```

**Railway:**
```
Dashboard → Deployments → View Logs
```

**Heroku:**
```bash
heroku logs --tail
```

**VPS:**
```bash
pm2 logs ai-career-mentor
```

### Update Deployment

**Render/Railway:**
- Push to GitHub → Auto-deploys

**Heroku:**
```bash
git push heroku main
```

**VPS:**
```bash
cd ai-career-mentor
git pull
pm2 restart ai-career-mentor
```

---

## Troubleshooting

### Bot Not Responding
1. Check logs for errors
2. Verify TELEGRAM_BOT_TOKEN
3. Ensure bot is running: `pm2 status`
4. Check network connectivity

### Database Connection Failed
1. Verify MONGODB_URI format
2. Check IP whitelist in MongoDB Atlas
3. Ensure database user has correct permissions

### OpenAI API Errors
1. Verify API key is valid
2. Check API quota/billing
3. Review rate limits

### Out of Memory
1. Increase dyno size (Heroku)
2. Upgrade plan (Render/Railway)
3. Optimize code/queries

---

## Cost Estimation

### Free Tier Options
- **Render:** Free (sleeps after 15 min inactivity)
- **Railway:** 500 hours/month free
- **Heroku:** 550 hours/month free (with credit card)
- **MongoDB Atlas:** 512MB free forever

### Paid Options (Monthly)
- **Render:** $7/month (always on)
- **Railway:** $5/month (no sleep)
- **Heroku:** $7/month (hobby dyno)
- **DigitalOcean:** $6/month (basic droplet)
- **MongoDB Atlas:** $9/month (shared cluster)

### Recommended for Production
**Railway + MongoDB Atlas Free Tier**
- Total: $5/month
- Always on, no sleep
- 500 hours = ~20 days uptime
- Perfect for side projects

---

## Security Best Practices

1. Never commit `.env` file
2. Use environment variables for secrets
3. Enable MongoDB authentication
4. Whitelist specific IPs (production)
5. Rotate API keys regularly
6. Enable HTTPS (automatic on Render/Railway)
7. Implement rate limiting
8. Monitor for suspicious activity

---

## Scaling Considerations

### Horizontal Scaling
- Deploy multiple bot instances
- Use Redis for session management
- Implement load balancing

### Database Optimization
- Add compound indexes
- Enable MongoDB sharding
- Use read replicas

### Caching
- Cache frequent queries
- Use Redis for session data
- Implement CDN for static assets
