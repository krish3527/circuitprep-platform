# CircuitPrep

### Learn. Practice. Master.

**CircuitPrep** is a dynamic, expandable learning and practice platform designed to help students understand and practise Electrical and Electronics Engineering (EEE) concepts.

The platform initially focuses on the **Electric Circuit Analysis** subject, covering selected practical activities from sessions S4–S5, S9–S10, and S14–S15.

Unlike a static question bank, CircuitPrep is designed to allow faculty to add, update, and manage learning materials and practice questions dynamically, making newly published content accessible to students.

---

## 🎯 Project Objectives

- Provide students with an organised platform for subject-wise learning and practice.
- Make practice questions and learning materials accessible in one place.
- Allow faculty to manage questions, study materials, and assessments.
- Support future expansion to additional subjects and departments.
- Build a reusable platform where content can be updated without modifying the application code.

## 👥 User Modules

### 1. Student Module
- Access subject-wise learning materials.
- Explore practice sessions and activities.
- Practise theoretical and numerical questions.
- Access circuit diagrams, formulas, and explanations.
- Attempt quizzes and assessments.
- Track learning progress and performance.

### 2. Faculty Module
- Add, edit, and manage practice questions.
- Upload study materials, PDFs, and circuit diagrams.
- Create and manage assessments.
- Add explanations and solutions.
- Organise content according to subjects, sessions, and topics.

### 3. Admin Module
- Manage student and faculty accounts.
- Manage subjects and practice sessions.
- Oversee platform content.
- Manage user roles and platform settings.

## 📚 Initial Subject Coverage

**Subject:** Electric Circuit Analysis

| Practice Session | Activities |
|---|---|
| S4–S5 | 5 practical activities |
| S9–S10 | 5 practical activities |
| S14–S15 | 5 practical activities |

The initial scope includes 15 practical activities. Additional sessions, subjects, and learning resources can be introduced in future versions.

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS / Tailwind CSS |
| Backend (Planned) | Python FastAPI |
| Database (Planned) | PostgreSQL |
| Authentication (Planned) | Secure role-based authentication |
| Version Control | Git and GitHub |

*The backend, database, and authentication components are planned for future integration.*

## 🎨 Design Approach

- Clean and responsive user interface.
- Navy, emerald, and off-white colour palette.
- Separate dashboards for students, faculty, and administrators.
- Simple navigation and accessible interface components.
- Architecture designed to support future backend integration.

## 🚀 Future Scope

- Dynamic question bank connected to a database.
- Automatic availability of newly published faculty content.
- Interactive circuit diagrams and simulations.
- Timed quizzes and numerical assessments.
- Student performance analytics.
- Support for multiple EEE subjects and other departments.
- Faculty-managed learning resources and question collections.

## 💻 Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/YOUR-USERNAME/circuitprep-platform.git
   ```

2. Navigate to the project directory:

   ```bash
   cd circuitprep-platform
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

## 🔐 Authentication

CircuitPrep is designed around three user roles: Student, Faculty, and Admin.

The interface includes official university email validation for `@srmist.edu.in` addresses. Actual account verification, secure authentication, and role-based authorization will be implemented through the backend.

## 🌱 Project Vision

The long-term vision of CircuitPrep is to create a centralised academic practice platform where faculty can continuously contribute learning resources and students can access updated content whenever they need it.

The platform aims to make practical learning more organised, interactive, accessible, and scalable.

---

**Project:** CircuitPrep  
**Domain:** Education Technology | Electrical and Electronics Engineering  
**Institution:** SRM Institute of Science and Technology  
**Status:** In Development
