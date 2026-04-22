# Chiku AI Desktop - Complete Project Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Folder Structure](#folder-structure)
3. [How It Works (Simple Explanation)](#how-it-works-simple-explanation)
4. [Libraries & Technologies](#libraries--technologies)
5. [External Integrations](#external-integrations)
6. [Key Features Explained](#key-features-explained)
7. [Code Flow Examples](#code-flow-examples)
8. [User Journey](#user-journey)

---

## Project Overview

### What is Chiku AI Desktop?

**Chiku AI Desktop** is a smart interview preparation application for your computer. Imagine having an AI tutor sitting next to you during a job interview to help you prepare and practice your answers.

**Simple Analogy:**
- Traditional way: You practice interviews alone or with a friend
- Chiku AI way: A smart AI assistant watches your interview, listens to you speak, and gives you suggestions in real-time

### Main Purpose
This application helps job interviewees practice by:
- Recording what interviewers ask
- Analyzing your responses
- Providing AI-suggested answers on the side
- Tracking your progress with session history
- Protecting your privacy during screen sharing

### Application Type
- **Type:** Electron Desktop Application
- **Platforms:** Windows, macOS
- **Version:** 3.1.7
- **Backend:** Connected to Chiku AI cloud services

---

## Folder Structure

### Project Layout

```
shadow_source/
├── dist/                          # 📦 Built/Compiled files (final output)
│   ├── main.js                    # ⚙️ Main Electron process (controls the app)
│   ├── preload.js                 # 🔐 Security layer (bridges UI and system)
│   ├── renderer.js                # 🎨 Frontend logic (user interface behavior)
│   ├── index.html                 # 📄 Main UI structure (what users see)
│   ├── styles/                    # 🎨 Visual styling
│   │   ├── variables.css          # Color, size settings
│   │   ├── base.css               # Basic element styles
│   │   ├── components.css         # Reusable UI parts
│   │   ├── dashboard.css          # Dashboard screen styles
│   │   ├── interview.css          # Interview mode styles
│   │   ├── login.css              # Login screen styles
│   │   ├── animations.css         # Movement effects
│   │   └── ...more.css            # Other screen styles
│   ├── js/                        # JavaScript files
│   │   └── custom-dropdown.js     # Custom dropdown component
│   ├── fonts/                     # 🔤 Fonts used in app
│   ├── AppIcons/                  # App icon variations
│   ├── katex.min.css              # Mathematical formula styling
│   └── hero_image.png             # Logo/branding image
│
├── node_modules/                  # 📚 External libraries (3rd party code)
├── package.json                   # 📄 Project configuration & dependencies
├── package-lock.json              # 🔒 Locked dependency versions
└── (source files not in dist/)    # (TypeScript source would be here before build)
```

### Understanding Each Folder:

**dist/ folder** = Compiled production-ready code (Like a packaged lunch box)
**node_modules/** = Pre-built libraries from internet (Like ingredients in your kitchen)
**package.json** = Recipe file (lists what ingredients/libraries you need)

---

## How It Works (Simple Explanation)

### Step-by-Step User Journey

#### 1. **User Opens the App**
```
User clicks Chiku AI Desktop icon
         ↓
Electron opens the app window
         ↓
main.js (controls the app) starts running
         ↓
index.html (the UI) loads
         ↓
User sees the login screen
```

#### 2. **User Logs In**
```
User clicks "Login with Chiku AI" button
         ↓
Browser opens automatically (web login page)
         ↓
User enters email/password on web
         ↓
Backend verifies credentials
         ↓
Token (permission slip) sent back to app
         ↓
App stores token locally (remembers you're logged in)
         ↓
Shows Dashboard
```

#### 3. **User Starts Interview Session**
```
User clicks "Create Free Session"
         ↓
App shows: Company name, Position, and resume selection
         ↓
User enters company "Google", position "Engineer"
         ↓
User clicks "Activate"
         ↓
App transforms to "Interview Mode"
         ↓
Timer starts (e.g., 10 minutes free session)
         ↓
AI panel appears on side (ready to help)
```

#### 4. **During Interview**
```
Interviewer asks a question
         ↓
Speech is captured (microphone)
         ↓
AI listens and understands the question
         ↓
AI generates answer automatically (if Auto AI enabled)
         ↓
Answer appears in AI panel on the right
         ↓
User can copy or modify the answer
         ↓
Time counts down
```

#### 5. **Session Ends**
```
Timer reaches zero OR user clicks "Stop"
         ↓
AI saves conversation history
         ↓
Backend saves session data
         ↓
Shows feedback form (Rate this session 1-5 stars)
         ↓
Returns to Dashboard
```

---

## Libraries & Technologies

### Core Framework

| Library | Version | Purpose | Simple Explanation |
|---------|---------|---------|-------------------|
| **Electron** | 41.2.2 | Desktop app framework | Lets you use web technology (HTML/CSS/JS) to make desktop apps (like Windows/Mac apps) |
| **Node.js** | Built-in | Server runtime | JavaScript that runs on your computer (not just browser) |

### UI & Styling

| Library | Version | Purpose |
|---------|---------|---------|
| **HTML/CSS/JavaScript** | Native | Basic web technologies for the user interface |
| **KaTeX** | 0.16.28 | Render mathematical formulas beautifully |
| **highlight.js** | 11.11.1 | Syntax highlighting for code display |

### Text & Markdown Processing

| Library | Version | Purpose | Use Case |
|---------|---------|---------|----------|
| **marked** | 17.0.1 | Convert markdown to HTML | Turn `**bold**` into <b>bold</b> text |
| **marked-highlight** | 2.2.3 | Add syntax highlighting to markdown code | Make code look pretty with colors |
| **marked-katex-extension** | 5.1.6 | Render math formulas in markdown | Display equations in AI responses |

### Audio & Screen Recording

| Library | Version | Purpose |
|---------|---------|---------|
| **audiotee** | 0.0.7 | Capture system audio (macOS) |
| **chartjs-node-canvas** | 5.0.0 | Render charts/graphs as images |
| **chart.js** | 4.5.1 | Create interactive charts |

### Database & Storage

| Library | Version | Purpose | Simple Explanation |
|---------|---------|---------|-------------------|
| **mongodb** | 7.0.0 | Database connection | Connect to cloud database to save conversations |
| **electron-store** | 8.1.0 | Local storage | Save user preferences on their computer (like browser cookies but for desktop apps) |

### Updates & Monitoring

| Library | Version | Purpose |
|---------|---------|---------|
| **electron-updater** | 6.8.3 | Auto-update the app when new versions release |
| **electron-log** | 5.0.0 | Record logs (app activity) for debugging |
| **@sentry/electron** | 5.0.0 | Error tracking (catches bugs automatically) |

### Utilities

| Library | Version | Purpose |
|---------|---------|---------|
| **uuid** | 9.0.1 | Generate unique IDs for sessions |
| **node-addon-api** | 8.0.0 | Allow C++ code to work with JavaScript |

---

## External Integrations

### 1. **Chiku AI Backend Server**
```
What it is: The brain of the application (cloud server)
Location: https://www.chiku-ai.in (Web address)

What it does:
- Authenticates users (checks if you're the real user)
- Processes AI responses (generates answers using AI)
- Stores sessions (saves your interview history)
- Provides user data (loads your credits, remaining minutes)
```

**Example Flow:**
```
App → Sends API request → Backend → Processes → Sends response back → App displays
```

### 2. **Sentry (Error Tracking)**
```
What it is: An error monitoring service
What it does: 
- Catches crashes automatically
- Sends error reports to developers
- Helps developers fix bugs faster
```

### 3. **MongoDB (Database)**
```
What it is: Cloud storage for all data
What it stores:
- User profiles
- Session histories
- Transcripts
- AI conversations
- Payment information
```

### 4. **Authentication System**
```
How it works:
1. User logs in on web
2. Browser redirects to app with special token
3. App stores token locally
4. Every API call includes this token
5. Backend verifies token before responding
```

---

## Key Features Explained

### Feature 1: Auto AI Answer ✨ (BETA)

**What it does:** AI listens to interviewer's question and automatically provides an answer

**How it works:**
```
1. User enables "Auto AI Answer" toggle
2. Interview starts
3. Interviewer speaks → Speech captured
4. AI analyzes the question
5. AI generates suggested answer
6. Answer appears in right panel automatically
7. If new speech detected → Answer updates
```

**Example:**
```
Interviewer: "Tell me about your experience with Python?"
         ↓ (2 seconds later)
AI Panel: "I have 5 years of Python experience. 
          I've built web applications using Django..."
```

**Why BETA?** Still improving accuracy and reducing false triggers

---

### Feature 2: Screen Analyze (Coding Questions)

**What it does:** AI reads your screen and generates answers for coding problems

**How it works:**
```
1. User clicks "Analyze Screen" button
2. Screenshot taken of current display
3. Screenshot sent to AI backend
4. AI reads the code/problem on screen
5. AI generates solution/explanation
6. Answer appears in AI panel
```

**Example:**
```
Screen shows: "Write a function to find maximum in array"
         ↓
AI generates: "Here's a Python solution..."
         ↓
Answer appears in AI panel
```

---

### Feature 3: Session Timer & Credits ⏱️

**What it does:** Tracks time spent and manages free/paid minutes

**Types of Sessions:**

| Session Type | Duration | Cost | Features |
|------------|----------|------|----------|
| **Free** | 10 minutes | Free | Basic AI answers |
| **Paid** | Unlimited | Credits | All features + no time limit |
| **Subscriber** | Unlimited | Monthly fee | Everything + priority support |

**Cooldown System:**
```
After using 10-minute free session:
- Must wait 12 minutes before next free session
- Prevents abuse
- Encourages trying paid sessions
```

---

### Feature 4: Window Positioning

**What it does:** Let users move the AI panel to different corners

**Positions Available:**
```
┌─────────────────────────────────────┐
│ ↖ TOP-LEFT   ↑ TOP-CENTER   ↗ TOP-RIGHT   │
│                                     │
│ ↙ BOT-LEFT   ↓ BOT-CENTER   ↘ BOT-RIGHT   │
└─────────────────────────────────────┘
```

**Why useful?** Different interview setups need different window positions

---

### Feature 5: Collapse to Logo

**What it does:** Minimize app to small icon, click to expand

**Purpose:** 
- Reduce screen clutter during interview
- Quick access when needed
- Doesn't interfere with interviewer's view

---

### Feature 6: Keyboard Shortcuts

| Shortcut | Action | Platform |
|----------|--------|----------|
| Cmd+Enter (Mac) / Ctrl+Enter (Windows) | Get AI Answer | Interview Mode |
| Cmd+Shift+Enter | Analyze Screen | Interview Mode |
| Cmd+Shift+R | Re-Answer (refresh AI response) | Interview Mode |
| Cmd+Shift+C | Collapse/Expand | All |
| Cmd+Shift+M | Toggle Microphone | Interview Mode |
| Cmd+[ / Cmd+] | Navigate previous/next answer | Interview Mode |
| Cmd+1-5 | Select alternate question | Interview Mode |

---

## Code Flow Examples

### Example 1: Login Process (Code Level)

```javascript
// Step 1: User clicks login button
User clicks "Login with Chiku AI"

// Step 2: Main process opens browser
→ shell.openExternal(loginURL)  // Opens browser automatically

// Step 3: Backend generates token
User enters credentials on web
Backend verifies and sends token back

// Step 4: App receives token
handleAuthCallback(authURL with token)

// Step 5: Token stored
store.set('user', {
  id: "user123",
  email: "user@example.com",
  token: "jwt_token_string",
  timestamp: Date.now()
})

// Step 6: UI updates
overlayWindow.webContents.send('auth-status-changed', {
  isAuthenticated: true,
  user: userData
})

// Result: User sees Dashboard instead of Login screen
```

---

### Example 2: Interview Session Flow

```javascript
// Step 1: User clicks "Start Interview"
startInterviewSession({
  company: "Google",
  position: "Software Engineer",
  sessionType: "free"
})

// Step 2: Backend creates session
POST /api/sessions/create
Response: { sessionId: "session-123-abc" }

// Step 3: Timer starts
setInterval(() => {
  remainingSeconds = remainingSeconds - 1
  updateUI(remainingSeconds)
}, 1000)

// Step 4: User speaks during interview
Speech captured → Sent to transcription

// Step 5: AI generates answer (if Auto AI enabled)
POST /api/chat with transcript
Response: { response: "Here's my answer..." }

// Step 6: Answer displayed
window.renderMarkdown(aiResponse)
→ Format with colors and formatting

// Step 7: Timer runs out
if (remainingSeconds === 0) {
  endSession()
  showFeedbackForm()
  saveToDB()
}

// Result: Session ended, data saved, feedback collected
```

---

### Example 3: Chat Message Flow

```javascript
// Step 1: User types in AI chat and presses Enter
User: "Explain what is REST API?"

// Step 2: Message captured
message = document.getElementById("aiPanelChatInput").value
// Result: "Explain what is REST API?"

// Step 3: Send to backend
POST /api/chat {
  message: "Explain what is REST API?",
  context: previousConversation
}

// Step 4: Streaming response starts
Response comes back chunk by chunk (not all at once)
Chunk 1: "REST API is"
Chunk 2: " a way to communicate with servers"
Chunk 3: " using HTTP requests..."

// Step 5: Display in real-time
aiPanel.innerHTML += chunk  // Add each chunk as it arrives

// Step 6: Formatting applied
Markdown processed → renderMarkdown()
Code highlighted → highlight.js
Math formulas formatted → KaTeX

// Result: User sees AI response appearing word-by-word (streaming)
```

---

## User Journey

### Scenario: First-Time User

```
1️⃣  DOWNLOAD & OPEN
    ├─ Download app from website
    ├─ Install on computer
    └─ Click to open

2️⃣  SEE LOGIN SCREEN
    └─ Shows Chiku AI logo, "Login with Chiku AI" button

3️⃣  LOGIN
    ├─ Click login button
    ├─ Browser opens automatically
    ├─ Enter email & password
    └─ Browser redirects back to app

4️⃣  SEE DASHBOARD
    ├─ Shows "Create Session" tab
    ├─ Shows past sessions (empty at first)
    └─ Shows credits balance

5️⃣  START FREE SESSION
    ├─ Click "Free Session" button
    ├─ Enter company name: "Microsoft"
    ├─ Enter position: "SDE 2"
    ├─ Select resume (optional)
    ├─ Add custom instructions (optional)
    └─ Click "Continue"

6️⃣  AUDIO SETUP
    ├─ Select microphone from dropdown
    ├─ Test audio (see levels)
    ├─ Confirm everything works
    └─ Click "Activate (Free)"

7️⃣  INTERVIEW MODE STARTS
    ├─ Window position set (top-right, bottom-left, etc.)
    ├─ Timer shows: 10:00 (10 minutes remaining)
    ├─ AI panel visible on side
    ├─ Microphone ON (listening for questions)
    └─ Interviewer can now ask questions

8️⃣  DURING INTERVIEW
    ├─ Interviewer asks: "Tell me about yourself?"
    ├─ You answer while speaking
    ├─ AI listens and generates response
    ├─ Response appears in right panel
    ├─ You can copy & use it
    ├─ Or click "Re-Answer" for different version
    └─ Timer continues counting down

9️⃣  SESSION ENDS
    ├─ Either timer reaches 0:00 OR you click Stop
    ├─ App stops listening to microphone
    ├─ Saves all conversations
    ├─ Shows feedback form: "Rate this session 1-5 stars"
    └─ You rate and submit (or skip)

🔟  BACK TO DASHBOARD
    ├─ Session appears in "Past Sessions" tab
    ├─ Shows company, duration, rating
    ├─ Shows next free session availability
    ├─ Can start another session or quit
    └─ All data synced to cloud
```

---

## Technical Architecture

### Application Layers

```
┌─────────────────────────────────────────────────┐
│        USER INTERFACE LAYER (renderer.js)       │
│  - Buttons, forms, chat, interview overlay      │
│  - Runs in browser window                       │
└────────────────┬────────────────────────────────┘
                 │ IPC Messages
                 ↓
┌─────────────────────────────────────────────────┐
│      MAIN PROCESS LAYER (main.js)               │
│  - Controls app windows                         │
│  - Manages file system                          │
│  - Handles system integrations                  │
│  - Makes API calls                              │
└────────────────┬────────────────────────────────┘
                 │ Network Requests
                 ↓
┌─────────────────────────────────────────────────┐
│   CLOUD BACKEND (Chiku AI Servers)              │
│  - Authentication                               │
│  - AI Response Generation                       │
│  - Data Storage                                 │
│  - User Management                              │
└─────────────────────────────────────────────────┘
```

### Communication Flow

```
User clicks button (UI)
         ↓
JavaScript event triggered (renderer.js)
         ↓
Calls window.electronAPI.functionName()
         ↓
IPC (Inter-Process Communication) sends to main.js
         ↓
main.js calls backend API or performs system task
         ↓
Response comes back
         ↓
IPC sends back to renderer
         ↓
JavaScript receives response
         ↓
UI updates to show result
         ↓
User sees changes
```

---

## Security Features

### 1. **Content Protection**
- Prevents screenshots during interview mode
- Blocks screen sharing/recording protection
- Visible on all workspaces

### 2. **Token-Based Authentication**
```
Every API request includes JWT token:
GET /api/user/data
Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiIs..."
}
```

### 3. **Local Data Encryption**
- Session data stored locally with electron-store
- Preferences saved securely on computer
- Token stored after encryption

### 4. **Network Security**
- All communication over HTTPS (encrypted)
- API calls validated
- CORS enabled for trusted domains

---

## Session Management

### How Sessions Work

```
┌─ FREE TIER (10 minutes)
│  ├─ Free per day
│  ├─ 12-minute cooldown between sessions
│  └─ Basic AI features
│
├─ PAID TIER (Credits)
│  ├─ Purchase minutes/credits
│  ├─ No cooldown between sessions
│  ├─ Premium AI features
│  └─ Priority support
│
└─ SUBSCRIBER TIER (Unlimited)
   ├─ Monthly subscription
   ├─ Unlimited session time
   ├─ All features
   └─ Best value
```

### Session Lifecycle

```
┌─────────────┐
│   Created   │ ← Session ID generated
└──────┬──────┘
       │
┌──────▼──────────┐
│     Active      │ ← Timer running, AI listening
└──────┬──────────┘
       │
┌──────▼──────────┐
│   Completed     │ ← Session ended normally
└──────┬──────────┘
       │
┌──────▼──────────┐
│     Saved       │ ← Data stored in DB
└──────┬──────────┘
       │
┌──────▼──────────┐
│  Rated & Done   │ ← User gave feedback
└─────────────────┘
```

---

## Performance Monitoring

### Built-in Metrics Tracked

```
Every 60 seconds (in interview mode):

1. Heap Memory Used (MB)
   - How much RAM the app is using
   - Example: "heap=250MB"

2. RSS Memory (MB)
   - Total memory allocated
   - Example: "rss=450MB"

3. CPU Usage (ms)
   - How hard the processor is working
   - Example: "cpuTotal=1500ms"

4. Uptime (seconds)
   - How long the app has been running
   - Example: "uptime=3600s" (1 hour)

Example Log:
[PERF] heap=245MB | rss=420MB | cpuTotal=1250ms | uptime=1800s
```

### Error Tracking with Sentry

```
When an error happens:

1. Error caught in try-catch or uncaught handler
2. Error logged locally
3. Error sent to Sentry (if packaged/production)
4. Error tagged with:
   - App version
   - User email
   - Session ID
   - Platform (Windows/Mac)

Developers can then:
- See error dashboard
- Fix bug in next release
- Notify affected users
```

---

## File Formats Used

| Format | Purpose | Example |
|--------|---------|---------|
| **JSON** | Data exchange | User info, API responses |
| **HTML** | User interface | index.html |
| **CSS** | Styling | colors, layouts, animations |
| **JavaScript** | Logic & interactivity | button clicks, AI integration |
| **Markdown** | Text formatting | AI responses with **bold**, *italic* |
| **PNG/SVG** | Images | App icons, logos |
| **JWT** | Authentication token | Secure user session proof |

---

## Common Issues & How They're Fixed

### Issue 1: App Crashed
```
What happens:
- App suddenly closes
- User loses unsaved work

How it's handled:
- main.js catches the error
- Error logged with full stack trace
- Error sent to Sentry with context
- User can restart app
- Developer gets alert in Sentry dashboard
- Can fix in next update
```

### Issue 2: Lost Internet Connection
```
What happens:
- API call fails
- Can't reach backend server

How it's handled:
- Catch error in API call
- Show message: "Connection lost. Check your internet."
- Retry automatically after a delay
- Save data locally (electron-store)
- Sync when connection restored
```

### Issue 3: Session Timeout
```
What happens:
- User inactive for long time
- Token expires

How it's handled:
- Check token expiration before each API call
- If expired: Force logout
- Show: "Please login again"
- Redirect to login screen
- User re-enters credentials
```

---

## Summary Table: What Each File Does

| File/Folder | What It Does | Analogy |
|---|---|---|
| **main.js** | Controls the app, makes decisions | Brain of the app |
| **renderer.js** | Handles user interactions | Nervous system |
| **preload.js** | Secure bridge between UI and system | Security guard |
| **index.html** | Structure of what user sees | Skeleton of a person |
| **styles/** | Colors, fonts, layouts | Clothing & appearance |
| **js/** | Additional functionality | Skills & abilities |
| **package.json** | List of dependencies needed | Recipe ingredients |
| **node_modules/** | All the external code libraries | Pre-made ingredients in kitchen |

---

## Conclusion

### What Makes Chiku AI Desktop Powerful:

1. **AI-Powered:** Uses machine learning to generate interview answers
2. **Real-time:** Processes and displays answers instantly (streaming)
3. **Screen Analysis:** Can understand code and diagrams on your screen
4. **Privacy First:** Blocks screenshot/recording during interviews
5. **Flexible Pricing:** Free tier + paid options with no lockdown
6. **Cross-Platform:** Works on Windows and macOS
7. **Always Improving:** Auto-updates with new features

### Technology Stack Summary:
```
Frontend: HTML/CSS/JavaScript (Vanilla - no heavy frameworks)
Desktop: Electron (Web technology → Desktop app)
Styling: KaTeX, Highlight.js, Marked (for beautiful formatting)
Backend: Node.js + REST API
Database: MongoDB
Monitoring: Sentry, electron-log
Storage: electron-store (local) + MongoDB (cloud)
```

---

**Document Created:** For Beginner-to-Intermediate Developers  
**Purpose:** Understanding Chiku AI Desktop Architecture & Logic  
**Accuracy Level:** Technical accuracy with simplified explanations  

