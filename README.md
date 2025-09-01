# KBC Frontend Dashboard

A modern React-based admin dashboard for managing Kaun Banega Crorepati (KBC) questions. Built with TypeScript, Tailwind CSS, and React Router.

## Features

- 🔐 **Authentication System** - Secure login with JWT token management
- 📊 **Dashboard Overview** - Statistics and quick actions
- ❓ **Question Management** - CRUD operations for KBC questions
- 🔍 **Advanced Search & Filtering** - Find questions by text, difficulty, category, and status
- 📱 **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- 🎨 **Modern UI** - Beautiful interface with Tailwind CSS
- ⚡ **Real-time Updates** - Instant feedback and loading states
- 🔒 **Protected Routes** - Secure access to admin features

## Tech Stack

- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **React Hook Form** - Form management with validation
- **Yup** - Schema validation
- **Axios** - HTTP client for API calls
- **Heroicons** - Beautiful SVG icons

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running (see backend setup)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd kbc-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment variables:
```bash
# Create .env file
REACT_APP_API_URL=http://localhost:3000/api
```

4. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx      # Main layout with sidebar
│   ├── LoginPage.tsx   # Authentication page
│   └── QuestionForm.tsx # Question creation/editing form
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication state management
├── pages/              # Page components
│   ├── Dashboard.tsx   # Main dashboard
│   ├── QuestionsList.tsx # Questions listing with filters
│   └── QuestionDetail.tsx # Individual question view
├── services/           # API services
│   └── api.ts         # HTTP client and API functions
├── types/              # TypeScript type definitions
│   └── index.ts       # Shared interfaces and types
├── App.tsx            # Main application component
└── index.tsx          # Application entry point
```

## Features Overview

### Dashboard
- Overview statistics (total questions, active questions, difficulty distribution)
- Quick action cards for common tasks
- Recent questions list
- Responsive grid layout

### Question Management
- **List View**: Table with search, filtering, and pagination
- **Create**: Form with validation for adding new questions
- **Edit**: Update existing questions
- **View**: Detailed question display with all information
- **Delete**: Soft delete with confirmation

### Search & Filtering
- Text search across question content
- Filter by difficulty (Easy, Medium, Hard)
- Filter by category
- Filter by status (Active/Inactive)
- Sort by various fields
- Pagination support

### Authentication
- Login form with validation
- JWT token management
- Protected routes
- Automatic logout on token expiration
- Persistent login state

## API Integration

The frontend integrates with the KBC backend API:

- **Questions**: Full CRUD operations
- **Authentication**: Login/logout (currently mocked)
- **Error Handling**: Comprehensive error management
- **Loading States**: User-friendly loading indicators

## Styling

The application uses Tailwind CSS with a custom color scheme:

- **Primary Colors**: Blue shades for main actions
- **Gold Accents**: KBC-themed gold colors
- **Status Colors**: Green (success), Yellow (warning), Red (danger)
- **Responsive Design**: Mobile-first approach

## Development

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### Code Style

- TypeScript for type safety
- Functional components with hooks
- Consistent naming conventions
- Proper error handling
- Loading states for better UX

## Deployment

The application can be deployed to any static hosting service:

1. Build the application: `npm run build`
2. Deploy the `build` folder to your hosting service
3. Configure environment variables for production API URL

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
