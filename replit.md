# Overview

SpeakPro AI is a comprehensive speech training application that helps users develop public speaking skills through three AI-powered games. The platform focuses on building confidence, energy modulation, and resilience under pressure through interactive speaking exercises with real-time feedback.

The application features three distinct training games:
1. **Rapid Fire** - Quick-response training with timed prompts to build confidence and reaction speed
2. **Conductor** - Energy modulation training where users practice varying their speaking intensity
3. **Triple Step** - Word integration challenges that test adaptability and topic coherence

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built as a modern React SPA using:
- **React 18** with TypeScript for type safety and component-based architecture
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query** for server state management and caching
- **Shadcn/ui** component library built on Radix UI primitives for consistent, accessible UI components
- **Tailwind CSS** for utility-first styling with custom design tokens
- **Vite** as the build tool for fast development and optimized production builds

### State Management Strategy
- Server state managed through TanStack Query with intelligent caching
- Local component state using React hooks
- Real-time game state synchronized via WebSocket connections
- Audio processing handled through Web APIs (MediaRecorder, AudioContext)

### Audio Processing Pipeline
- Real-time audio capture using MediaRecorder API
- Speech-to-text conversion for transcript analysis
- Audio visualization components for user feedback
- Volume analysis for energy level detection

## Backend Architecture
The server follows a REST API pattern with WebSocket support:
- **Express.js** with TypeScript for the HTTP server
- **WebSocket Server** for real-time game communication
- **Memory-based storage** with interface design for future database integration
- **Modular service architecture** separating concerns:
  - Game engine for prompt generation and game logic
  - Speech analysis service for audio processing
  - OpenAI integration for AI-powered feedback

### Game Engine Design
- Pluggable game modules for each training type
- Configurable difficulty levels and session parameters
- Real-time prompt generation and validation
- Score calculation algorithms for performance metrics

### Storage Layer
- Abstract storage interface (`IStorage`) for data persistence
- In-memory implementation for development/demo
- Schema definitions shared between client and server
- Support for user profiles, game sessions, and performance analytics

## Data Flow Architecture
1. **Session Creation**: User configures game parameters → Server creates session → Client receives session ID
2. **Real-time Gaming**: WebSocket connection established → Game engine sends prompts → Client captures audio → Server analyzes speech → Feedback sent to client
3. **Performance Analysis**: Session completion → AI analysis of transcript and audio → Detailed feedback generation → Results storage

## Component Architecture
### Shared Components
- Audio recording and visualization components
- Timer and countdown utilities
- Energy meter and waveform visualizers
- Form components with validation

### Game-Specific Pages
- Setup pages for game configuration
- Active game pages with real-time interaction
- Feedback pages with performance analysis

# External Dependencies

## Core Framework Dependencies
- **React ecosystem**: React, React DOM, TypeScript for the frontend framework
- **Node.js runtime**: Express.js for server framework
- **Vite**: Build tool and development server with HMR support

## UI and Styling
- **Radix UI**: Headless UI primitives for accessibility and consistent behavior
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography

## Data Management
- **TanStack Query**: Server state management with caching and synchronization
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL support
- **Zod**: Schema validation for runtime type checking

## Database and Storage
- **PostgreSQL**: Primary database (configured for Neon serverless)
- **Drizzle Kit**: Database migrations and schema management
- **Connect PG Simple**: PostgreSQL session store

## AI and Speech Processing
- **OpenAI API**: GPT-4o for speech analysis and feedback generation
- **Web Speech API**: Browser-based speech recognition
- **MediaRecorder API**: Audio capture and processing

## Real-time Communication
- **WebSocket (ws)**: Real-time bidirectional communication for game sessions
- **Custom WebSocket handlers**: Game-specific message routing and session management

## Development and Build Tools
- **ESBuild**: Fast JavaScript bundler for server-side code
- **TypeScript**: Static type checking across the entire stack
- **Replit integration**: Development environment plugins and error handling

## Audio Processing
- **Web Audio API**: Audio analysis and visualization
- **MediaStream API**: Microphone access and audio stream management
- **Custom audio utilities**: WAV conversion and audio buffer processing

The application is designed to be easily deployable on Replit with potential for scaling to dedicated infrastructure as needed.