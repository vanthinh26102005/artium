# Artium Web Application (SE347 - Group 16)

## 👥 Group Members

| No. | Full Name         | Student ID (MSSV) |
| --- | ----------------- | ----------------- |
| 1   | Hồ Vương Tường Vy | 23521827          |
| 2   | Phan Hữu Trí      | 23521647          |
| 3   | Ngô Văn Thịnh     | 23521500          |
| 4   | Dương Phước Thịnh | 23521497          |

---

Welcome to the **Artium Web Application** repository. This project is the final submission for the SE347 course (Web Application Development).

Artium is an online art marketplace: artists list and organise their work, collectors discover it, follow artists, chat, make offers and send purchase requests, and sellers bill buyers with Quick Sell invoices.

A later version with crypto escrow, live auctions and full checkout is at [artium-blockchain](https://github.com/vanthinh26102005/artium-blockchain).

## 📂 Project Structure

This repository is organized into two main directories:

- **[BE](./BE)** (Backend): Contains the server-side code built with **NestJS**, following a microservices architecture.
- **[FE](./FE)** (Frontend): Contains the client-side code built with **Next.js 16**, **React 19**, and **Tailwind CSS**.

## 🚀 Getting Started

To get the full application running, you will need to set up and run both the backend and frontend services.

### Backend Setup

Please navigate to the `BE` directory and follow the instructions in [BE/README.md](./BE/README.md).

```bash
cd BE
# Refer to BE/README.md for installation and running instructions
cp .env.example .env   # fill in the secrets; docker compose reads this file
# Typically involves: yarn install, docker setup, and yarn dev:all
```

### Frontend Setup

Please navigate to the `FE/artium-web` directory and follow the instructions in [FE/artium-web/README.md](./FE/artium-web/README.md).

```bash
cd FE/artium-web
# Refer to FE/artium-web/README.md for installation and running instructions
cp .env.example .env.local
# Typically involves: npm install and npm run dev
```

## 🛠️ Tech Stack Overview

| Area         | Technologies                                             |
| ------------ | -------------------------------------------------------- |
| **Frontend** | Next.js 16, React 19, Tailwind CSS v4, Zustand, Radix UI |
| **Backend**  | NestJS, TypeScript, GraphQL/REST, TypeORM                |
| **Database** | PostgreSQL, MySQL, Redis                                 |
| **Infra**    | Docker, RabbitMQ                                         |
