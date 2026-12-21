# LeadFlow CRM

LeadFlow is a full-stack customer enquiry and lead management
platform built using the MERN stack.

It centralizes customer enquiries, conversation history, lead
tracking, follow-ups and business analytics in a single dashboard.

## Live Application

- Frontend: https://leadflow-crm-topaz-nine.vercel.app/
- Backend: https://leadflow-crm-liqi.onrender.com

## Problem Statement

Small businesses receive customer enquiries through multiple
communication channels, making it difficult to organize leads,
track conversations and manage follow-ups.

LeadFlow addresses this problem through a centralized inbox and
a reusable message ingestion architecture.

## Features

- JWT-based authentication and HTTP-only cookies
- Business-level data isolation
- Unified customer inbox
- Customer and conversation management
- Conversation history and recorded replies
- Lead pipeline with status tracking
- Customer notes and tags
- Follow-up scheduling
- Dashboard analytics
- Public website enquiry forms
- Simulated WhatsApp and Instagram message ingestion
- Duplicate message prevention
- Socket.IO notification infrastructure
- Secure customer chat session APIs
- Search, filtering and pagination

## Technology Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- Axios
- React Router
- Recharts
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Socket.IO

### Deployment

- Vercel
- Render
- MongoDB Atlas

## Application Architecture

    React Frontend
         |
         | REST APIs
         v
    Express Routes
         |
    Authentication Middleware
         |
    Controllers
         |
    Service Layer
         |
    Mongoose Models
         |
    MongoDB Atlas

The message ingestion service centralizes customer identification,
conversation creation, duplicate detection and message storage.

MongoDB transactions are used during incoming message ingestion
to maintain consistency across related database operations.

## Database Models

- User: Business account and authentication information
- Customer: Customer information, lead status and follow-ups
- Conversation: Customer conversation and communication channel
- Message: Incoming and outgoing messages
- ChatSession: Token-based customer chat sessions

## Local Installation

Clone the repository:

    git clone https://github.com/Naazil-shaikh/leadflow-crm.git
    cd leadflow-crm

### Backend Setup

    cd backend
    npm install

Create a .env file containing:

    PORT=8000
    MONGO_DB_URI=your_mongodb_connection_string
    JWT_SECRET=your_secret_key
    NODE_ENV=development
    FRONTEND_URL=http://localhost:5173

Start the backend:

    npm run dev

### Frontend Setup

Open another terminal:

    cd frontend
    npm install

Create a .env file containing:

    VITE_API_URL=http://localhost:8000/api/v1
    VITE_SOCKET_URL=http://localhost:8000

Start the frontend:

    npm run dev

Visit http://localhost:5173

## Testing and Debugging

Major backend workflows were manually tested using Postman,
including authentication, message ingestion, conversation
retrieval and customer management.

Testing and debugging focused on:

- Authentication and protected routes
- Request validation
- Customer and message creation
- Duplicate incoming events
- Conversation status updates
- Secure chat session token validation

Automated test coverage and comprehensive production testing
remain areas for improvement.

## AI Development Experience - Code0

Code0 was used as a development assistant for code review,
architecture analysis and identifying potential bugs.

### Activity 1: Database Model Review

Task:
Review User, Customer, Conversation and Message models.

Code0 assistance:

- Reviewed schema relationships and indexes.
- Identified potential duplicate customer records.
- Highlighted tenant isolation and referential integrity concerns.
- Identified possible document growth from embedded notes.

Independent verification:
Reviewed schema definitions, ownerId filters and message uniqueness
constraints against the application design.

Outcome:
Identified database integrity improvements and scalability
considerations for future development.

### Activity 2: Controller and API Review

Task:
Review customer, conversation and message controllers.

Code0 assistance:

- Reviewed authorization and input validation.
- Analyzed pagination and error handling.
- Identified potential concurrency issues.

Independent verification:
Reviewed controller queries, ownership filters and validation
logic. Tested major backend API workflows using Postman.

Outcome:
Confirmed the existing approach to owner-scoped queries and
identified areas requiring further concurrency testing.

Not every suggested change was accepted. Ownership checks
already present in database queries and timestamp conditions
were retained where appropriate.

### Activity 3: Message Ingestion Service Review

Task:
Review message ingestion, transaction correctness,
identity matching and webhook idempotency.

Code0 assistance:

- Identified potential concurrent duplicate-key conflicts.
- Highlighted customer identity matching edge cases.
- Suggested additional validation and test cases.

Independent verification:
Reviewed message ingestion logic and tested incoming messages
and repeated external message identifiers.

Outcome:
Validated the basic ingestion workflow and identified concurrent
event handling as an area for further improvement.

Code0 suggestions were evaluated rather than automatically
accepted. The developer remains responsible for understanding,
testing and maintaining the implementation.

## Known Limitations

- WhatsApp and Instagram integrations are simulated.
- Live Meta API integrations are not implemented.
- Recorded social-channel replies are not delivered externally.
- Cross-channel customer identity matching is limited to
  available identifiers.
- Concurrent webhook handling requires additional testing.
- Automated test coverage is limited.
- Production authentication and real-time communication
  require final deployment verification.

## Future Improvements

- Official WhatsApp Cloud API integration
- Instagram Messaging API integration
- Embeddable customer chat widget
- Improved automated testing
- Advanced analytics and notification system

## Developer

Naazil Shaikh

Developed as part of the Software Developer Intern
technical assessment for Frigga Cloud Labs.

## Screenshots

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Unified Inbox

![Inbox](screenshots/inbox.png)

### Lead Pipeline

![Pipeline](screenshots/pipeline.png)

### Integrations

![Integrations](screenshots/integrations.png)
