# 🚗 AI-Based Vehicle Rental System

A comprehensive, full-stack vehicle rental management system with advanced AI chatbot integration, built with Angular frontend and Spring Boot backend.

## 📋 Table of Contents

- [Overview](#overview)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [System Architecture](#system-architecture)
- [User Flows](#user-flows)
- [Admin Flows](#admin-flows)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Installation & Setup](#installation--setup)
- [Configuration](#configuration)
- [Usage](#usage)
- [AI Chatbot Features](#ai-chatbot-features)
- [Constraints & Business Rules](#constraints--business-rules)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The AI-Based Vehicle Rental System is a modern, intelligent platform that streamlines vehicle rental operations with the help of an advanced AI assistant. The system supports multiple user roles, real-time vehicle management, and provides an intuitive user experience with smart recommendations and automated assistance.

### Key Highlights
- 🤖 **Advanced AI Chatbot** with OpenAI GPT-4 integration
- 🔐 **Role-based Authentication** (Admin, Renter, Guest)
- 🚗 **Vehicle Management** with real-time availability
- 📱 **Responsive Design** with modern UI/UX
- 🔔 **Toast Notifications** for better user feedback
- 🛒 **Shopping Cart** functionality
- 📊 **Rental Analytics** and reporting
- 🎤 **Voice Input** support

## 🛠 Technology Stack

### Frontend
- **Framework**: Angular 17+ (Standalone Components)
- **Language**: TypeScript
- **Styling**: CSS3 with modern animations
- **State Management**: RxJS Observables
- **HTTP Client**: Angular HttpClient
- **Routing**: Angular Router with Guards

### Backend
- **Framework**: Spring Boot 3.4.2
- **Language**: Java 21
- **Database**: MySQL 8.0
- **ORM**: Spring Data JPA with Hibernate
- **Security**: JWT-based authentication
- **API**: RESTful Web Services

### AI Integration
- **Primary Model**: OpenAI GPT-4o-mini
- **Fallback System**: Rule-based responses
- **Voice Recognition**: Web Speech API
- **Context Management**: Smart conversation memory

### Database
- **Primary**: MySQL 8.0
- **Connection**: JDBC with connection pooling
- **Migration**: Hibernate DDL auto-update

## ✨ Features

### 🔐 Authentication & Authorization
- User registration and login
- JWT token-based authentication
- Role-based access control (ADMIN, RENTER, GUEST)
- Session management with expiration
- Password security

### 🚗 Vehicle Management
- Add, edit, and delete vehicles
- Vehicle availability tracking
- Service scheduling and maintenance
- Image upload and management
- Vehicle categorization (CAR, BIKE)
- Real-time inventory updates

### 🛒 Rental Operations
- Browse available vehicles
- Add vehicles to cart
- Process rental bookings
- Rental extensions (up to 2 times)
- Vehicle return with damage assessment
- Security deposit management
- Payment processing (Security Deposit, Cash, Credit)

### 👥 User Management
- User profile management
- Security deposit tracking
- Rental history
- Order management
- User role administration

### 🤖 AI Assistant
- Natural language processing
- Vehicle recommendations
- Rental assistance
- Navigation help
- Voice input support
- Context-aware responses
- Quick action buttons

### 📊 Admin Dashboard
- Vehicle inventory management
- User management
- Rental analytics
- System configuration
- Service scheduling

## 🏗 System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Angular UI    │    │  Spring Boot    │    │     MySQL       │
│   (Frontend)    │◄──►│   (Backend)     │◄──►│   (Database)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│   OpenAI API    │    │   File Storage  │
│   (AI Chatbot)  │    │   (Images)      │
└─────────────────┘    └─────────────────┘
```

### Component Architecture
- **Frontend**: Modular Angular components with lazy loading
- **Backend**: Layered architecture (Controller → Service → Repository)
- **Database**: Normalized relational schema
- **AI Integration**: Asynchronous API calls with fallback mechanisms

## 🔄 User Flows

### 1. Guest User Flow
```
Landing Page → Browse Vehicles → View Details → Register/Login → Add to Cart → Checkout → Rental Confirmation
```

### 2. Renter Flow
```
Login → Dashboard → Browse Vehicles → Add to Cart → View Cart → Rent Vehicle → Manage Orders → Return Vehicle
```

### 3. Rental Process Flow
```
Select Vehicle → Add to Cart → Review Cart → Confirm Rental → Payment (Security Deposit) → Vehicle Assignment → Rental Period → Extension (Optional) → Return → Damage Assessment → Final Payment
```

### 4. AI Assistant Flow
```
Open Chat → Voice/Text Input → AI Processing → Context Analysis → Response Generation → Action Execution (if applicable)
```

## 👨‍💼 Admin Flows

### 1. Vehicle Management Flow
```
Admin Login → Vehicle Dashboard → Add/Edit/Delete Vehicles → Upload Images → Set Pricing → Manage Availability
```

### 2. User Management Flow
```
Admin Dashboard → User List → View User Details → Update Security Deposits → Manage User Roles
```

### 3. Rental Management Flow
```
Admin Dashboard → Active Rentals → Monitor Returns → Process Extensions → Handle Damages → Generate Reports
```

### 4. System Administration Flow
```
Admin Panel → System Settings → Configure AI Parameters → Manage Service Schedules → View Analytics
```

## 🗄 Database Schema

### Core Entities

#### Users Table
```sql
- id (Primary Key)
- userName
- email (Unique)
- phoneNo
- securityDeposit
- role (ADMIN/RENTER)
- imageUrl
```

#### Vehicles Table
```sql
- id (Primary Key)
- name
- type (CAR/BIKE)
- numberPlate (Unique)
- rentalPrice
- available (Boolean)
- needsService (Boolean)
- totalKmsDriven
- lastServiceAt
- imageUrl
```

#### Rentals Table
```sql
- id (Primary Key)
- borrower (Foreign Key → Users)
- vehicle (Foreign Key → Vehicles)
- rentalDate
- returnDate
- isReturned (Boolean)
- extensionCount
- totalCost
- fineAmount
```

#### Cart Table
```sql
- id (Primary Key)
- user (Foreign Key → Users)
- vehicle (Foreign Key → Vehicles)
- addedDate
```

### Relationships
- **Users** → **Rentals** (One-to-Many)
- **Vehicles** → **Rentals** (One-to-Many)
- **Users** → **Cart** (One-to-Many)
- **Vehicles** → **Cart** (One-to-Many)

## 🔌 API Endpoints

### Authentication
- `POST /login` - User login
- `POST /register` - User registration
- `PUT /profile/{userId}` - Update user profile

### Vehicles
- `GET /vehicles/all` - Get all vehicles
- `POST /vehicles/add` - Add new vehicle
- `PUT /vehicles/update/{id}` - Update vehicle
- `DELETE /vehicles/delete/{id}` - Delete vehicle
- `POST /vehicles/upload` - Upload vehicle image

### Rentals
- `GET /orders/user/{userId}` - Get user active rentals
- `GET /orders/history/{userId}` - Get user rental history
- `POST /rentals/rent/{vehicleId}` - Rent vehicle
- `PUT /rentals/return/{rentalId}` - Return vehicle
- `POST /rentals/extend` - Extend rental

### Cart
- `GET /cart/user/{userId}` - Get user cart
- `POST /cart/add` - Add to cart
- `DELETE /cart/remove/{cartId}` - Remove from cart

### AI Chat
- `POST /chat` - Send message to AI assistant

### Admin
- `GET /rentals/all` - Get all rentals (Admin)
- `GET /renters` - Get all renters
- `PUT /update-deposit/{userId}` - Update security deposit

## 🚀 Installation & Setup

### Prerequisites
- Java 21+
- Node.js 18+
- MySQL 8.0+
- Maven 3.6+
- Angular CLI 17+

### Backend Setup
```bash
# Clone the repository
git clone https://github.com/KJothilingam/Ai-Based-Vehicle-Rental-System-.git
cd Ai-Based-Vehicle-Rental-System-/Spring_Boot

# Create MySQL database
mysql -u root -p
CREATE DATABASE vehicle_rental;

# Update application.properties with your database credentials
# spring.datasource.username=your_username
# spring.datasource.password=your_password

# Build and run
mvn clean install
mvn spring-boot:run
```

### Frontend Setup
```bash
cd AngularUI

# Install dependencies
npm install

# Start development server
ng serve
```

### Database Setup
```bash
# The application will automatically create tables using Hibernate DDL
# No manual SQL scripts required
```

## ⚙ Configuration

### Backend Configuration (`application.properties`)
```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/vehicle_rental
spring.datasource.username=root
spring.datasource.password=root
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA Configuration
spring.jpa.database-platform=org.hibernate.dialect.MySQL8Dialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# JWT Configuration
jwt.secret=your_jwt_secret_key

# OpenAI Configuration
openai.api.key=your_openai_api_key
openai.model=gpt-4o-mini
```

### Frontend Configuration
- Update API endpoints in services if needed
- Configure CORS settings
- Set up environment variables for production

## 📱 Usage

### For Renters
1. **Register/Login**: Create account or sign in
2. **Browse Vehicles**: View available cars and bikes
3. **Add to Cart**: Select vehicles for rental
4. **Checkout**: Confirm rental and pay security deposit
5. **Manage Orders**: View active rentals and history
6. **Return Vehicle**: Complete rental and handle payments

### For Administrators
1. **Login**: Access admin dashboard
2. **Manage Vehicles**: Add, edit, or remove vehicles
3. **User Management**: View and manage user accounts
4. **Monitor Rentals**: Track active rentals and returns
5. **System Configuration**: Configure AI and system settings

### AI Assistant Usage
1. **Open Chat**: Click the AI Assistant button
2. **Ask Questions**: Type or use voice input
3. **Get Help**: Receive vehicle recommendations and assistance
4. **Quick Actions**: Use predefined action buttons

## 🤖 AI Chatbot Features

### Core Capabilities
- **Natural Language Processing**: Understands user intent
- **Context Awareness**: Remembers conversation history
- **Vehicle Recommendations**: Suggests suitable vehicles
- **Navigation Assistance**: Helps users find features
- **Voice Input**: Speech-to-text functionality
- **Quick Actions**: Predefined common tasks

### AI Integration
- **Primary Model**: OpenAI GPT-4o-mini
- **Fallback System**: Rule-based responses when AI unavailable
- **Context Building**: Includes user data and vehicle inventory
- **Smart Suggestions**: Dynamic recommendation system

### Voice Features
- **Speech Recognition**: Web Speech API integration
- **Voice Commands**: Hands-free interaction
- **Audio Feedback**: Visual indicators for listening state

## 📋 Constraints & Business Rules

### Rental Constraints
- **One Vehicle Per Type**: Users can rent only one car and one bike at a time
- **Security Deposit**: Required for all rentals (₹3,000 for bikes, ₹10,000 for cars)
- **Rental Duration**: Default 1-day rental with extension options
- **Extension Limit**: Maximum 2 extensions per rental
- **Return Process**: Mandatory damage assessment and payment

### User Constraints
- **Role-based Access**: Different permissions for Admin, Renter, and Guest
- **Authentication Required**: Most features require user login
- **Security Deposit**: Must be sufficient for rental costs
- **Profile Completion**: Required information for account creation

### System Constraints
- **Vehicle Availability**: Real-time inventory management
- **Service Scheduling**: Automatic service reminders
- **Data Validation**: Input validation on all forms
- **Error Handling**: Comprehensive error management

### AI Constraints
- **API Limits**: OpenAI rate limiting considerations
- **Fallback Responses**: Rule-based system when AI unavailable
- **Context Limits**: Conversation memory management
- **Response Time**: Optimized for real-time interaction

## 📁 Project Structure

```
Ai-Based-Vehicle-Rental-System/
├── AngularUI/                          # Frontend Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/             # Reusable components
│   │   │   │   ├── toast/              # Toast notifications
│   │   │   │   └── toast-container/    # Toast container
│   │   │   ├── guards/                 # Route guards
│   │   │   ├── interceptors/           # HTTP interceptors
│   │   │   ├── Interface/              # TypeScript interfaces
│   │   │   ├── Main_App/               # Main application components
│   │   │   │   ├── home/               # Home page
│   │   │   │   ├── about/              # About page
│   │   │   │   ├── vehicle/            # Vehicle showcase
│   │   │   │   └── footer/             # Footer component
│   │   │   ├── Pages/                  # Feature pages
│   │   │   │   ├── ADMIN_OG/           # Admin pages
│   │   │   │   │   ├── admin/          # Admin dashboard
│   │   │   │   │   ├── add-vehicle/    # Add vehicle
│   │   │   │   │   ├── modify/         # Modify vehicle
│   │   │   │   │   ├── gallery/        # Vehicle gallery
│   │   │   │   │   ├── rental/         # Rental management
│   │   │   │   │   └── user-list/      # User management
│   │   │   │   ├── User_OG/            # User pages
│   │   │   │   │   ├── user/           # User dashboard
│   │   │   │   │   ├── vehicle-list/   # Vehicle browsing
│   │   │   │   │   ├── cart/           # Shopping cart
│   │   │   │   │   ├── order/          # Order management
│   │   │   │   │   ├── order-history/  # Rental history
│   │   │   │   │   ├── profile/        # User profile
│   │   │   │   │   └── user-gallery/   # User gallery
│   │   │   │   ├── login/              # Login page
│   │   │   │   └── chatbot/            # AI chatbot
│   │   │   ├── service/                # Angular services
│   │   │   │   ├── auth.service.ts     # Authentication
│   │   │   │   ├── jwt.service.ts      # JWT handling
│   │   │   │   ├── vehicle.service.ts  # Vehicle operations
│   │   │   │   ├── rental.service.ts   # Rental operations
│   │   │   │   ├── cart-service.service.ts # Cart management
│   │   │   │   ├── user.service.ts     # User operations
│   │   │   │   ├── chat.service.ts     # AI chat
│   │   │   │   └── toast.service.ts    # Notifications
│   │   │   ├── header/                 # Header component
│   │   │   ├── app.component.*         # Root component
│   │   │   ├── app.routes.ts           # Routing configuration
│   │   │   └── app.config.ts           # App configuration
│   │   ├── styles.css                  # Global styles
│   │   └── index.html                  # Main HTML
│   ├── public/                         # Static assets
│   │   └── Imgs/                       # Images
│   ├── package.json                    # Dependencies
│   ├── angular.json                    # Angular configuration
│   └── tsconfig.json                   # TypeScript configuration
├── Spring_Boot/                        # Backend Application
│   ├── src/main/java/com/VehicleRentalSystem/
│   │   ├── Controller/                 # REST Controllers
│   │   │   ├── UserController.java     # User operations
│   │   │   ├── VehicleController.java  # Vehicle operations
│   │   │   ├── RentalController.java   # Rental operations
│   │   │   ├── CartController.java     # Cart operations
│   │   │   ├── ChatController.java     # AI chat
│   │   │   └── ordercontroller.java    # Order operations
│   │   ├── Service/                    # Business Logic
│   │   │   ├── UserService.java        # User business logic
│   │   │   ├── VehicleService.java     # Vehicle business logic
│   │   │   ├── RentalService.java      # Rental business logic
│   │   │   ├── CartService.java        # Cart business logic
│   │   │   ├── ChatService.java        # AI chat logic
│   │   │   └── JWTService.java         # JWT operations
│   │   ├── Repository/                 # Data Access Layer
│   │   │   ├── UserRepository.java     # User data access
│   │   │   ├── VehicleRepository.java  # Vehicle data access
│   │   │   ├── RentalRepository.java   # Rental data access
│   │   │   └── CartRepository.java     # Cart data access
│   │   ├── Model/                      # Entity Models
│   │   │   ├── Users.java              # User entity
│   │   │   ├── Vehicle.java            # Vehicle entity
│   │   │   ├── Rental.java             # Rental entity
│   │   │   ├── Cart.java               # Cart entity
│   │   │   └── VehicleType.java        # Vehicle type enum
│   │   ├── Configuration/              # Configuration classes
│   │   │   ├── SecurityConfig.java     # Security configuration
│   │   │   └── JwtFilter.java          # JWT filter
│   │   └── VehicleRentalSystemApplication.java # Main class
│   ├── src/main/resources/
│   │   ├── application.properties      # Configuration
│   │   └── data1.sql                   # Initial data
│   ├── pom.xml                         # Maven dependencies
│   └── ErDiagram.erd                   # Database diagram
└── README.md                           # This file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines
- Follow Angular and Spring Boot best practices
- Write comprehensive tests
- Update documentation for new features
- Ensure responsive design
- Test AI chatbot functionality

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- Angular team for the excellent framework
- Spring Boot community for robust backend tools
- All contributors and testers

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation and guides

---

**Built with ❤️ by the Vehicle Rental System Team**
