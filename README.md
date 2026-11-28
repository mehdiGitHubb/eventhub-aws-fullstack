# EventHub – AWS Full Stack Event Management Platform

**A full-stack event management and RSVP platform built with React and AWS serverless services.**

[![Live Demo](https://img.shields.io/badge/Live-Demo-orange)](https://d33fznp6evyq32.cloudfront.net)
[![React](https://img.shields.io/badge/Frontend-React-blue)](https://react.dev/)
[![AWS](https://img.shields.io/badge/Cloud-AWS-orange)](https://aws.amazon.com/)

## Project Overview

EventHub is a full-stack web application that allows users to discover events, view event details, register their attendance, and manage RSVP information.

The application uses a React frontend and an AWS-based backend architecture, combining serverless computing, relational and NoSQL databases, and cloud storage.

The user interface is entirely in French.

## Live Demo

**Website:** https://d33fznp6evyq32.cloudfront.net

## Features

- Browse available events.
- View detailed event information.
- Register or decline attendance (RSVP).
- View attendance statistics.
- Display attendee lists.
- Filter attendees by RSVP response.
- Display event images stored in Amazon S3.
- Responsive user interface.

## AWS Architecture

The application uses the following AWS services:

| AWS Service | Role |
|---|---|
| Amazon CloudFront | Frontend content delivery over HTTPS |
| Amazon S3 | Frontend hosting assets and event images |
| Amazon API Gateway | HTTP API endpoints |
| AWS Lambda | Serverless backend processing |
| Amazon RDS (MySQL) | Relational event data storage |
| Amazon DynamoDB | RSVP records and attendance counters |

### Architecture Diagram

```mermaid
flowchart TD
    U[User / Browser]
    CF[Amazon CloudFront]
    S3[Amazon S3 - React Frontend]
    API[Amazon API Gateway]
    L[AWS Lambda]
    RDS[(Amazon RDS - MySQL)]
    DDB[(Amazon DynamoDB)]
    IMG[Amazon S3 - Event Images]

    U --> CF
    CF --> S3
    U --> API
    API --> L
    L --> RDS
    L --> DDB
    U --> IMG
```

## Technologies Used

### Frontend
- React
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Node.js
- AWS Lambda
- Amazon API Gateway
- MySQL
- DynamoDB
- AWS SDK for JavaScript

### Cloud & Deployment
- Amazon S3
- Amazon CloudFront
- Amazon RDS
- AWS IAM
- Amazon VPC

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events` | Retrieve all events |
| GET | `/event/{event_id}` | Retrieve event details |
| POST | `/rsvp` | Register an RSVP response |
| GET | `/stats/{event_id}` | Retrieve attendance statistics |
| GET | `/attendees/{event_id}` | Retrieve event attendees |

## Database Design

**Amazon RDS – MySQL**

Stores event information, including:
- Event ID
- Title
- Description
- Date and time
- Venue
- Banner image URL

**Amazon DynamoDB**

Stores:
- Individual RSVP responses
- Attendance counters (Yes / No)
- Attendee information

## Deployment

The frontend production build is deployed to Amazon S3 and distributed through Amazon CloudFront.

The backend is deployed using AWS Lambda and exposed through Amazon API Gateway.

Amazon RDS and DynamoDB provide persistent data storage.

## Running Locally

Clone the repository:

```bash
git clone https://github.com/mehdiGitHubb/eventhub-aws-fullstack.git
cd eventhub-aws-fullstack
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

## Project Status

**Completed – Initial AWS deployment**

The frontend and backend have been integrated and deployed on AWS.

## Author

**Mehdi**

GitHub: https://github.com/mehdiGitHubb

Project: https://github.com/mehdiGitHubb/eventhub-aws-fullstack
## Screenshots

![Homepage](screenshots/homepage.png)

![Homepage](screenshots/homepage2.png)

![Event Details](screenshots/event_details.png)

![Statistics](screenshots/stat.png)