# 🎤 AI-Powered Public Speaking Training Platform

A sophisticated, gamified platform that uses **Google Gemini AI** to provide real-time speech analysis, feedback, and training through three interactive public speaking games.

## 🚀 **Platform Overview**

This platform transforms public speaking training into an engaging, AI-powered experience. Users practice speaking skills through three distinct games while receiving real-time AI feedback on their performance, energy levels, topic coherence, and word integration abilities.

## 🎯 **Core Features**

### **🎮 Three Training Games**
1. **Rapid Fire Analogies** - Builds improvisation and confidence
2. **The Conductor** - Develops energy modulation and vocal variety
3. **Triple Step** - Enhances focus and integration under pressure

### **🤖 AI-Powered Analysis**
- **Real-time speech processing** using Google Gemini AI
- **Instant feedback** on performance metrics
- **Intelligent scoring** and difficulty adaptation
- **Personalized improvement suggestions**

### **📊 Analytics Dashboard**
- **Performance tracking** across all games
- **Progress visualization** with charts and trends
- **Skill development insights** and recommendations

## 🏗️ **Architecture Overview**

```
┌─────────────────────────────────────────────────────────────┐
│                    SYSTEM ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────┤
│  🎯 Frontend (React + Vite)                                │
│  ├── Game Interfaces (3 games)                             │
│  ├── Analytics Dashboard                                   │
│  ├── Real-time Feedback Display                            │
│  └── Modern UI Components (Radix UI, Shadcn)              │
├─────────────────────────────────────────────────────────────┤
│  🔌 Backend (Node.js + Express)                            │
│  ├── Game Engine & Logic                                   │
│  ├── AI Integration Service                                │
│  ├── WebSocket Communication                                │
│  └── Database Management                                   │
├─────────────────────────────────────────────────────────────┤
│  🧠 AI Engine (Google Gemini)                              │
│  ├── Speech Energy Analysis                                │
│  ├── Topic Coherence Evaluation                            │
│  ├── Word Integration Assessment                           │
│  └── Intelligent Feedback Generation                       │
├─────────────────────────────────────────────────────────────┤
│  💾 Data Layer                                             │
│  ├── PostgreSQL Database                                   │
│  ├── Drizzle ORM                                           │
│  └── In-Memory Storage (Development)                       │
└─────────────────────────────────────────────────────────────┘
```

## 🛠️ **Technology Stack**

### **Frontend**
- **React 18** - Modern UI framework
- **Vite** - Fast build tool and dev server
- **TypeScript** - Type-safe development
- **Radix UI** - Accessible component primitives
- **Shadcn UI** - Beautiful, customizable components
- **Recharts** - Data visualization library
- **Wouter** - Lightweight routing

### **Backend**
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type-safe development
- **WebSockets** - Real-time communication
- **Drizzle ORM** - Type-safe database queries

### **AI & ML**
- **Google Gemini AI** - Advanced language model
- **Real-time speech analysis** - Voice processing
- **Intelligent feedback generation** - Performance insights

### **Database**
- **PostgreSQL** - Primary database
- **Drizzle ORM** - Type-safe database layer
- **In-memory storage** - Development fallback

### **Development Tools**
- **ESBuild** - Fast TypeScript compilation
- **Cross-env** - Cross-platform environment variables
- **TSX** - TypeScript execution

## 📋 **Prerequisites**

### **System Requirements**
- **Node.js** 18+ 
- **npm** 9+ or **yarn**
- **PostgreSQL** 14+ (optional for development)
- **Modern web browser** with microphone access

### **API Keys Required**
- **Google Gemini AI API Key** for AI features
- **Environment variables** configured

## 🚀 **Installation & Setup**

### **1. Clone Repository**
```bash
git clone <your-repository-url>
cd SpeakCoach
```

### **2. Install Dependencies**
```bash
npm install
```

### **3. Environment Configuration**
Create `.env` file in root directory:
```env
# AI Configuration
GOOGLE_GENAI_API_KEY=your_gemini_api_key_here

# Database Configuration (Optional for development)
DATABASE_URL=postgresql://localhost:5432/speakcoach

# Server Configuration
PORT=5000
NODE_ENV=development
```

### **4. Database Setup (Optional)**
```bash
# If using PostgreSQL
npm run db:push

# For development (uses in-memory storage)
# No database setup required
```

### **5. Start Development Server**
```bash
npm run dev
```

### **6. Access Application**
Open your browser and navigate to:
```
http://localhost:5000
```

## 🎮 **End-to-End Workflow**

### **🔄 Complete User Journey**

#### **Phase 1: User Onboarding**
1. **Landing Page** → User arrives at platform
2. **Game Selection** → Choose from 3 training games
3. **Instructions** → Learn game rules and objectives
4. **Microphone Setup** → Grant browser permissions

#### **Phase 2: Game Execution**
1. **Game Start** → Begin speaking exercise
2. **Real-Time Processing** → AI analyzes speech continuously
3. **Performance Tracking** → Monitor metrics in real-time
4. **Game Completion** → Finish exercise session

#### **Phase 3: AI Analysis & Feedback**
1. **Speech Processing** → Google Gemini AI analyzes performance
2. **Metrics Calculation** → Generate scores and insights
3. **Feedback Generation** → Create personalized recommendations
4. **Results Display** → Show comprehensive performance summary

#### **Phase 4: Progress Tracking**
1. **Data Storage** → Save session results to database
2. **Analytics Update** → Update progress dashboard
3. **Skill Assessment** → Evaluate improvement areas
4. **Next Steps** → Suggest future training focus

### **🎯 Detailed Game Workflows**

#### **Game 1: Rapid Fire Analogies**
```
User Flow:
1. Select "Rapid Fire Analogies"
2. Adjust timer settings (2-5 seconds)
3. Click "Ready" to begin
4. Receive analogy prompts (e.g., "Success is like --")
5. Speak response within time limit
6. Continue through 20 prompts
7. Receive AI-generated feedback on:
   - Response rate (spoke vs. silent)
   - Average response time
   - Confidence indicators
   - Improvement suggestions
```

#### **Game 2: The Conductor**
```
User Flow:
1. Select "The Conductor"
2. Choose speaking topic or enter custom
3. Click "Start Speaking"
4. Begin speaking about the topic
5. Energy levels change every 15-30 seconds
6. Adapt voice to match energy indicators (1-9 scale)
7. Handle "BREATHE" cues for recovery
8. Receive AI feedback on:
   - Energy transition success rate
   - Response time to changes
   - Vocal variety demonstrated
   - Content continuity maintained
```

#### **Game 3: Triple Step**
```
User Flow:
1. Select "Triple Step"
2. Review main speaking topic
3. Click "Start Speaking"
4. Begin speaking about the topic
5. Random words appear every 20-40 seconds
6. Integrate each word naturally into speech
7. Continue until all words used or time expires
8. Receive AI analysis on:
   - Word integration success rate
   - Topic coherence maintained
   - Smoothness of transitions
   - Areas for improvement
```

### **🤖 AI Processing Workflow**

#### **Real-Time Speech Analysis**
```
1. Audio Capture → Browser microphone input
2. Speech Processing → Real-time voice analysis
3. AI Analysis → Google Gemini processes speech
4. Metrics Calculation → Performance indicators
5. Feedback Generation → Personalized insights
6. Real-Time Display → Live performance updates
```

#### **AI Analysis Components**
- **Speech Energy Analysis** → Voice level and enthusiasm detection
- **Topic Coherence Evaluation** → Content relevance assessment
- **Word Integration Assessment** → Natural language flow analysis
- **Performance Scoring** → Multi-factor evaluation algorithm
- **Improvement Suggestions** → Personalized recommendations

## 📊 **Analytics & Progress Tracking**

### **Dashboard Features**
- **Performance Trends** → Progress over time visualization
- **Game Distribution** → Activity across different exercises
- **Skill Metrics** → Specific improvement areas
- **Session History** → Complete training record
- **Achievement Tracking** → Milestones and goals

### **Data Visualization**
- **Line Charts** → Performance progression
- **Bar Charts** → Game comparison
- **Pie Charts** → Skill distribution
- **Heat Maps** → Performance patterns

## 🔧 **Development Workflow**

### **Local Development**
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Database operations
npm run db:push    # Push schema changes
npm run db:studio  # Open database studio
```

### **Code Structure**
```
SpeakCoach/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Game pages and dashboard
│   │   ├── components/    # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   └── utils/         # Utility functions
│   └── public/            # Static assets
├── server/                 # Node.js backend
│   ├── services/          # Business logic and AI services
│   ├── routes/            # API endpoints and WebSocket handlers
│   └── storage/           # Data persistence layer
├── shared/                 # Shared types and schemas
└── docs/                  # Documentation and diagrams
```

## 🚀 **Deployment**

### **Production Build**
```bash
# Build frontend
npm run build

# Start production server
npm start
```

### **Environment Variables**
```env
NODE_ENV=production
PORT=5000
GOOGLE_GENAI_API_KEY=your_production_key
DATABASE_URL=your_production_database_url
```

## 🧪 **Testing**

### **Manual Testing**
1. **Game Functionality** → Test all three games
2. **AI Integration** → Verify real-time feedback
3. **WebSocket Communication** → Test real-time features
4. **Database Operations** → Verify data persistence
5. **UI/UX** → Test responsive design and accessibility

### **Performance Testing**
- **Speech Processing** → Real-time analysis speed
- **WebSocket Latency** → Communication responsiveness
- **Database Performance** → Query execution time
- **Frontend Rendering** → UI responsiveness

## 🔒 **Security Considerations**

### **Data Protection**
- **API Key Security** → Environment variable storage
- **User Privacy** → Secure speech data handling
- **Input Validation** → Sanitize user inputs
- **CORS Configuration** → Cross-origin request handling

### **Access Control**
- **Microphone Permissions** → Browser-level security
- **Session Management** → Secure user sessions
- **API Rate Limiting** → Prevent abuse

## 📈 **Performance Optimization**

### **Frontend Optimization**
- **Code Splitting** → Lazy load game components
- **Bundle Optimization** → Minimize bundle size
- **Image Optimization** → Compress static assets
- **Caching Strategy** → Browser and service worker caching

### **Backend Optimization**
- **Database Indexing** → Optimize query performance
- **Connection Pooling** → Efficient database connections
- **Caching Layer** → Redis or in-memory caching
- **Load Balancing** → Distribute server load

## 🐛 **Troubleshooting**

### **Common Issues**

#### **Microphone Not Working**
```bash
# Check browser permissions
# Verify HTTPS in production
# Test microphone in browser settings
```

#### **AI Analysis Not Responding**
```bash
# Verify API key configuration
# Check network connectivity
# Review API rate limits
```

#### **Database Connection Issues**
```bash
# Verify DATABASE_URL
# Check PostgreSQL service status
# Review connection parameters
```

#### **Development Server Issues**
```bash
# Clear npm cache: npm cache clean --force
# Delete node_modules: rm -rf node_modules
# Reinstall: npm install
# Check port availability: netstat -an | grep 5000
```

## 📚 **API Documentation**

### **Core Endpoints**
- `GET /api/users/:userId/stats` - User performance statistics
- `GET /api/users/:userId/sessions` - User session history
- `GET /api/sessions/:sessionId/distraction-words` - Game session words
- `POST /api/analyze/speech` - Speech analysis endpoint
- `WebSocket /ws` - Real-time communication

### **WebSocket Events**
- `gameStart` - Initialize game session
- `speechData` - Real-time speech input
- `gameUpdate` - Game state updates
- `gameComplete` - Session completion
- `aiFeedback` - AI-generated insights

## 🤝 **Contributing**

### **Development Guidelines**
1. **Code Style** → Follow TypeScript best practices
2. **Testing** → Test new features thoroughly
3. **Documentation** → Update docs for new features
4. **Performance** → Consider optimization impact
5. **Security** → Follow security best practices

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 **Acknowledgments**

- **Google Gemini AI** for advanced language processing capabilities
- **Open Source Community** for excellent tools and libraries
- **Public Speaking Experts** for game design insights

## 📞 **Support**

For technical support or questions:
- **Issues** → GitHub Issues
- **Documentation** → Project Wiki
- **Community** → Discussion Forum

---

**🎯 Ready to transform public speaking training with AI-powered insights! 🚀**
