# 💼 Expense Management System  
### by **Vertex Crew**

---

## Overview
The **Expense Management System** is a full-stack web application built by **Vertex Crew** to streamline and simplify expense tracking within organizations.

It provides a complete workflow — from **expense submission to approval**, ensuring **clarity, speed, and transparency** in financial management.  

---

## 📽️ Demo Video
**Watch the full walkthrough here:**  
[Expense Management System – Video Demo](https://drive.google.com/drive/folders/1682rvYTlL_yo0IceJQeo-evofYPbuThc?usp=sharing)

---

## 📊 Key Features

### 1. User Authentication & Company Setup
- When a new user signs up, a **company account** is created automatically.  
- The first user becomes the **Admin** for that company.  
- Admins can:
  - Add or remove users  
  - Assign or reassign roles (Employee / Manager / Admin)  
  - Manage company settings  
  - Prevent accidental deletion of their own account  

---

###  2. User Management
- Admins can manage users and assign a reporting hierarchy.  
- Example Setup:
  - **Siddhi (Admin)** → **Datta (Manager)** → **Vidhika & Rudra (Employees)**  
- Ensures each expense follows a proper **approval workflow**.

---

###  3. Expense Submission
- Employees can:
  - Submit new expenses with details like amount, category, date, and description  
  - Upload a receipt image (optional)  
  - Track approval status (Pending / Approved / Rejected)  
- Submitted expenses automatically route to the **assigned manager** for review.

---

###  4. Manager Approval Workflow
- Managers can view and approve expenses submitted by their team members.  
- Each entry includes:
  - Employee details  
  - Amount and category  
  - Date and description  
  - Receipt preview (if uploaded)  
- Real-time approval or rejection updates reflected across dashboards.

---

###  5. Real-Time Dashboard & Responsive Design
- The system auto-updates when any expense is submitted or approved.  
- **Role-based visibility:**
  - Employees → See only their own expenses  
  - Managers → See their team’s expenses  
  - Admins → See all expenses across the company  
- Fully **responsive** design, optimized for desktop, tablet, and mobile use.

---

### 🔧 6. Technical Stack & Architecture

| Layer | Technologies Used |
|-------|--------------------|
| **Frontend** | React 19, Vite, React Router, Tailwind CSS |
| **Backend** | FastAPI, SQLAlchemy ORM |
| **Database** | SQLite (can be extended to MySQL/PostgreSQL) |
| **Authentication** | JWT-based secure login |
| **File Handling** | Receipt upload with OCR text extraction |
| **Security** | bcrypt password hashing, token validation, role-based access |

---

##  System Design Highlights
- Separate tables for:
  - Companies  
  - Users (with role & manager mapping)  
  - Expenses  
  - Receipts and audit logs  
- Clean database schema supporting **multi-company** and **multi-user** workflows.  
- Fully RESTful API architecture ready for scaling and deployment.

---

## 👥 Team Members (Vertex Crew)
| Name |
|------|
| **Vidhika Mahida** | 
| **Siddhi Kulkarni** | 
| **Rudradutt Gohil** |
| **Dattaprasad Kavalekar** | 


