# Task Manager Application

A comprehensive task management application built with React frontend and Node.js backend, featuring user authentication, task management, and admin panel functionality.

## Features

### Authentication & User Management
- User registration with email verification
- Secure login with JWT tokens
- Password reset functionality with OTP
- Role-based access control (User/Admin)
- Email notifications for verification and password reset

### Task Management
- Create, edit, and delete tasks
- Task categorization (Work, Personal, Health, Education, Shopping, Other)
- Priority levels (Low, Medium, High, Urgent)
- Task status tracking (Pending, In-Progress, Completed, Cancelled)
- Task assignment to users
- Due date management
- Reminder system
- Task comments and collaboration
- File attachments support
- Search and filtering capabilities

### Admin Panel
- User management (view, edit, delete users)
- System statistics and analytics
- Task overview and management
- User activity monitoring

### Frontend Features
- Modern, responsive UI with React
- Real-time updates
- Interactive dashboards
- Beautiful and intuitive design
- Mobile-friendly interface

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **nodemailer** - Email functionality
- **express-validator** - Input validation

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Icons** - Icon library

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- Gmail account for email functionality

### Backend Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create environment file:**
   Create a `.env` file in the root directory with the following variables:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/task-manager
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   FRONTEND_URL=http://localhost:3000
   ```

3. **Configure Gmail for email:**
   - Enable 2-factor authentication on your Gmail account
   - Generate an App Password
   - Use the App Password in EMAIL_PASS

4. **Start the server:**
   ```bash
   npm run server
   ```

### Frontend Setup

1. **Navigate to client directory:**
   ```bash
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the React app:**
   ```bash
   npm start
   ```

### Running Both Frontend and Backend

From the root directory:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/verify-email` - Verify email with OTP
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Send password reset email
- `POST /api/auth/reset-password` - Reset password with OTP
- `GET /api/auth/me` - Get current user

### Tasks
- `GET /api/tasks` - Get all tasks (with filters)
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get task by ID
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/comments` - Add comment to task
- `GET /api/tasks/stats/overview` - Get task statistics

### Users (Admin)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/:id/tasks` - Get user's tasks
- `GET /api/users/stats/overview` - Get user statistics

## Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (user/admin),
  isEmailVerified: Boolean,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  createdAt: Date
}
```

### Task Model
```javascript
{
  title: String,
  description: String,
  category: String,
  priority: String,
  status: String,
  assignedTo: ObjectId (ref: User),
  createdBy: ObjectId (ref: User),
  dueDate: Date,
  reminderDate: Date,
  tags: [String],
  attachments: [Object],
  comments: [Object],
  completedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Features in Detail

### Email Verification
- Users receive a 6-digit OTP upon registration
- OTP expires after 10 minutes
- Email verification required before login

### Password Reset
- Users can request password reset via email
- 6-digit OTP sent to registered email
- Secure password update process

### Task Management
- **Categories:** Work, Personal, Health, Education, Shopping, Other
- **Priorities:** Low, Medium, High, Urgent
- **Status:** Pending, In-Progress, Completed, Cancelled
- **Assignment:** Tasks can be assigned to any registered user
- **Due Dates:** Required field with reminder functionality
- **Comments:** Users can add comments to tasks
- **Attachments:** File upload support for task attachments

### Admin Features
- **User Management:** View, edit, and delete users
- **Statistics:** Overview of system usage
- **Task Overview:** Monitor all tasks in the system
- **User Analytics:** Track user activity and task creation

### Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- CORS configuration
- Secure email handling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions, please open an issue in the repository. 