# Production Control System By Nazareno Araya

Web application developed to manage **products**, **raw materials**, and **production capacity** in an industrial environment.

This project was built as a technical assessment using a **full-stack API architecture**, separating backend and frontend.

---

## 🚀 Technologies

### Backend
- Java 17
- Quarkus
- Hibernate ORM + Panache
- PostgreSQL
- REST API

### Frontend
- React + TypeScript
- Axios
- Bootstrap (responsive UI)

---

## 🏗 Architecture

React Frontend  
⬇  
Quarkus REST API  
⬇  
PostgreSQL Database  

---

## ✅ Features

### Products (RF001)
- Create, list and delete products
- Each product contains:
  - Code
  - Name
  - Price

### Raw Materials (RF002)
- CRUD management
- Stock quantity control

### Product Materials (RF003)
- Associate multiple raw materials to products
- Define quantity required per unit
- Add and remove associations dynamically

### Production Suggestion (RF004)
System calculates:
- Which products can be produced
- Maximum producible quantity
- Based on available stock
- Prioritized by higher product value

---

Create database:

```sql
CREATE DATABASE production_control;

CREATE USER production_user WITH PASSWORD '1234';
ALTER ROLE production_user SUPERUSER;

---

Run The BackEnd

cd backend/production-api
./mvnw quarkus:dev

(http://localhost:8080/q/swagger-ui)


Run The FrontEnd

cd frontend
npm install
npm run dev

http://localhost:5173

--------------------------------

🧠 Usage

Create raw materials

Create products

Link materials to products

View production suggestion calculated automatically

✨ Extra Improvements

Responsive interface

Delete confirmations

Safe/force deletion handling

Multi-material product support

Improved UX feedback

👨‍💻 Author

Nazareno — Full Stack Developer Jr
