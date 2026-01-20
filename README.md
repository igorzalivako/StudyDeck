# StudyDeck - Intelligent Flashcards with Spaced Repetition

![.NET](https://img.shields.io/badge/.NET-9.0-purple)
![React](https://img.shields.io/badge/React-19.2-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue)
![License](https://img.shields.io/badge/license-MIT-green)

StudyDeck is a modern, full-stack flashcard application that helps you learn more efficiently using spaced repetition. Create decks, add cards, study with intelligent scheduling, and track your progress-all in one beautiful application.

## Features

- **Deck Management**
  - Create, edit, and organize study decks
  - Public and private deck options
  - Deck statistics and progress tracking
  - Search and filter functionality

- **Smart Flashcards**
  - Create cards with front/back text, examples, and media
  - Card difficulty ratings (Easy/Normal/Hard)
  - Search and filter cards within decks

- **Spaced Repetition System**
  - SM-2 algorithm for optimal memory retention
  - Intelligent review scheduling
  - Quality ratings (0–5) for each review
  - Due cards and new cards separation

- **Collaboration**
  - Share decks with specific users
  - Different permission levels (Read/Edit)
  - Public decks for community learning
  - Access control management

- **Progress Tracking**
  - Study session statistics
  - Retention rate calculations
  - Due cards overview
  - Visual progress indicators

- **Modern UI/UX**
  - Clean, responsive Material-UI design
  - Mobile-friendly interface
  - Smooth animations and transitions

## Architecture
  ### Backend (ASP.NET Core)
  ```plaintext
  src/
  ├── StydyDeck.API/                 # Web API layer
  ├── StudyDeck.Application/         # Business logic layer
  ├── StudyDeck.Domain/              # Domain models and business rules
  └── StudyDeck.Infrastructure/      # Data access and external services
  ```
  
  ### Frontend (React + TypeScript)
  ```plaintext
  studdeck-frontend/
  ├── src/
      ├── api/            # API clients and services
      ├── components/     # Reusable UI components
      ├── context/        # React contexts (Auth, Theme)
      ├── hooks/          # Custom React hooks
      ├── pages/          # Page components
      ├── types/          # TypeScript definitions
      └── utils/          # Helper functions
  ```
## Tech Stack
- **Backend**
    - ASP.NET Core 9.0 — Web API framework
    - Entity Framework Core — ORM with MySql
    - JWT Authentication — token-based security
    - MSTest/Moq — unit testing
- **Frontend**
    - React 19 — UI library
    - TypeScript — type-safe JavaScript
    - Material-UI — component library
    - React Router 6 — client-side routing
    - Axios — HTTP client with interceptors
- **Database**
    - MySql database
    - Entity Framework Core Migrations — database versioning
