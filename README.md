
# Full Stack Open – University of Helsinki

## About This Repository

This repository contains my solutions and practical projects for the Full Stack Open course offered by the University of Helsinki.

I undertook this course as part of my Software Engineering studies at GISMA University of Applied Sciences to strengthen my knowledge of modern full stack web development.

The repository covers Parts 0–5, including frontend development, backend development, database integration, REST APIs, authentication, automated testing and cloud deployment.

## Technologies Used

- JavaScript
- React
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Axios
- HTML and CSS
- Vite
- React Router
- Material UI
- JSON Web Tokens (JWT)
- bcrypt
- Vitest
- React Testing Library
- Supertest
- Playwright
- ESLint
- Git and GitHub
- Render

## Course Content

| Part | Topic | Exercises |
|------|-------|-----------|
| Part 0 | Fundamentals of Web Applications | 0.4–0.6 |
| Part 1 | Introduction to React | 1.1–1.14 |
| Part 2 | Communicating with Servers | 2.1–2.20 |
| Part 3 | Programming a Server with Node.js and Express | 3.1–3.22 |
| Part 4 | Testing Express Servers and User Administration | 4.1–4.23 |
| Part 5 | Testing React Applications | 5.1–5.31 |

## Repository Structure

```text
exercises-full-stack/
├── part0/
├── part1/
│   ├── courseinfo/
│   ├── unicafe/
│   └── anecdotes/
├── part2/
│   ├── courseinfo/
│   ├── phonebook/
│   └── countries/
├── part3/
│   └── phonebook-backend/
├── part4/
│   └── bloglist/
├── part5/
│   ├── bloglist-frontend/
│   └── bloglist-e2e/
└── README.md
```

## Projects

### Part 0 – Fundamentals of Web Applications

Sequence diagrams demonstrating:

- Client-server communication
- HTTP requests and responses
- Traditional web applications
- Single-page applications (SPAs)

### Part 1 – Introduction to React

#### Course Information

A React application demonstrating reusable components, props and structured data rendering.

#### Unicafe

A customer feedback application that calculates:

- Positive, neutral and negative feedback
- Total feedback
- Average feedback score
- Percentage of positive feedback

#### Anecdotes

An interactive application that displays random programming anecdotes, allows users to vote and identifies the anecdote with the highest number of votes.

### Part 2 – Communicating with Servers

#### Enhanced Course Information

An improved version of the Course Information application supporting multiple courses, dynamic list rendering and automatic calculation of exercise totals.

#### Phonebook

A contact management application featuring:

- Adding and deleting contacts
- Updating telephone numbers
- Searching and filtering contacts
- Duplicate prevention
- REST API communication
- Success and error notifications

#### Countries Information

An application that retrieves country information from external APIs.

Features include:

- Country search and filtering
- Capital city information
- Geographical area
- Official languages
- National flags
- OpenWeatherMap API integration

### Part 3 – Phonebook Backend

A full stack Phonebook application developed using Node.js, Express and MongoDB Atlas.

Features include:

- RESTful API endpoints
- CRUD operations
- Permanent database storage
- Backend data validation
- Error-handling middleware
- HTTP request logging
- Environment variable configuration
- Cloud deployment using Render

### Part 4 – Blog List Backend

A RESTful backend application for managing blogs and users.

Features include:

- Blog creation, retrieval, updating and deletion
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- User-specific deletion permissions
- MongoDB database relationships
- Unit and integration testing
- Separate development and testing databases
- Modular backend architecture

### Part 5 – Blog List Frontend

A React frontend integrated with the Blog List backend.

Features include:

- User authentication and session persistence
- Blog creation and management
- Blog voting and popularity-based sorting
- Conditional rendering
- React Router navigation
- Material UI styling
- Success and error notifications
- Component testing using Vitest
- End-to-end testing using Playwright

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git

A MongoDB Atlas account is required for applications that use a database.

### Clone the Repository

```bash
git clone https://github.com/SoniaN12/exercises-full-stack.git

cd exercises-full-stack
```

### Run a React Application

Navigate to the application directory. For example:

```bash
cd part1/courseinfo

npm install
npm run dev
```

Open the local URL displayed in the terminal.

### Run the Phonebook Application

Start the backend:

```bash
cd part3/phonebook-backend

npm install
npm run dev
```

In a separate terminal, start the frontend from the repository root:

```bash
cd part2/phonebook

npm install
npm run dev
```

### Run the Blog List Application

Start the backend:

```bash
cd part4/bloglist

npm install
npm run dev
```

In a separate terminal, start the frontend from the repository root:

```bash
cd part5/bloglist-frontend

npm install
npm run dev
```

## Environment Variables

The backend applications require environment variables to establish database connections and configure authentication.

Example configuration for the Blog List backend:

```env
MONGODB_URI=your_mongodb_connection_string
TEST_MONGODB_URI=your_test_database_connection_string
PORT=3003
SECRET=your_jwt_secret
```

For the Countries Information application:

```env
VITE_WEATHER_API_KEY=your_openweathermap_api_key
```

Create the appropriate `.env` or `.env.local` file in the application directory.

Sensitive credentials and API keys must not be committed to GitHub.

## Automated Testing

### Backend Testing

From the repository root:

```bash
cd part4/bloglist
npm test
```

### Frontend Component Testing

From the repository root:

```bash
cd part5/bloglist-frontend
npm test
```

### End-to-End Testing

Start the Blog List backend in testing mode:

```bash
cd part4/bloglist
npm run start:test
```

Keep the frontend running and open another terminal:

```bash
cd part5/bloglist-e2e

npm install
npx playwright install chromium
npm test
```

To view the Playwright testing report:

```bash
npx playwright show-report
```

## Learning Outcomes

Throughout this course, I developed practical knowledge and experience in:

- Building responsive and interactive web applications.
- Developing and integrating RESTful APIs.
- Managing application state using React.
- Connecting backend applications to cloud databases.
- Implementing authentication and authorisation.
- Writing unit, integration and end-to-end tests.
- Deploying full stack applications.
- Debugging and resolving technical problems.
- Maintaining clean and modular code.
- Managing source code using Git and GitHub.

## Certification

Full Stack Open – University of Helsinki

Course website: https://fullstackopen.com/en/

## Author

**Mutavu Sonia Nyagatare**

Software Engineering Student  
GISMA University of Applied Sciences

GitHub: https://github.com/SoniaN12

## Acknowledgements

Special thanks to the University of Helsinki for providing the Full Stack Open course and its comprehensive learning materials.

This repository was created for educational purposes and documents my practical learning journey in full stack software development.
