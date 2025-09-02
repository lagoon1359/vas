# PNG Visitor Arrival System (VAS)

A comprehensive digital visitor arrival system designed for Papua New Guinea's Tourism Promotion Authority, celebrating PNG's 50th Anniversary of tourism. Built with modern web technologies for seamless visitor registration, QR code generation, and efficient arrival processing.

## 🌟 Features

### Core Functionality
- **Digital Visitor Registration**: Streamlined online registration process for visitors
- **QR Code Generation**: Automatic QR code creation for registered visitors
- **Mobile QR Scanning**: Officer-friendly mobile scanner for arrival processing
- **Role-Based Access Control**: Multi-tier user system (Visitor, Officer, Admin)
- **Real-time Dashboard**: Administrative oversight and analytics
- **PNG Tourism Branding**: Official PNG Tourism Promotion Authority styling

### Advanced Features
- **50th Anniversary Integration**: Special tourism milestone celebration
- **Supabase Backend**: Scalable cloud database and authentication
- **Responsive Design**: Mobile-first approach for all devices
- **Secure Authentication**: Email-based registration with role verification
- **Export Capabilities**: Data export for reporting and analysis

## 🚀 Technology Stack

- **Frontend**: Next.js 15.3.2, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Supabase (Database, Auth, Real-time)
- **QR Code**: QRCode.js for generation, html5-qrcode for scanning
- **Deployment**: Netlify/Vercel ready

## 🏗️ Project Structure

```
visitor-arrival-png/
├── src/
│   ├── app/
│   │   ├── (auth)/login/          # Authentication pages
│   │   ├── register/              # Visitor registration
│   │   ├── officer/scan/          # QR code scanning
│   │   ├── admin/dashboard/       # Admin dashboard
│   │   ├── admin/roles/           # Role management
│   │   └── my/qr/                 # Visitor QR code view
│   ├── components/
│   │   ├── ui/                    # Reusable UI components
│   │   └── auth/                  # Authentication components
│   └── lib/
│       ├── supabase.ts           # Supabase client
│       └── utils.ts              # Utility functions
├── supabase/
│   └── migrations/               # Database schema
└── scripts/
    ├── show-schema.js           # Database setup script
    └── verify-setup.js          # Setup verification
```

## 📋 Setup Instructions

### Prerequisites
- Node.js 18+ or Bun runtime
- Supabase account
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/lagoon1359/vas.git
cd vas
```

### 2. Install Dependencies
```bash
# Using Bun (recommended)
bun install

# Or using npm
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Database Setup
**Important**: The database schema must be run manually in your Supabase dashboard for security reasons.

1. View the required schema:
```bash
bun run db:schema
```

2. Copy the output SQL and run it in your Supabase SQL editor
3. Verify the setup:
```bash
bun run db:verify
```

The schema includes:
- Users table with role-based access
- Visitor arrivals tracking
- Audit logs for admin oversight
- Row Level Security (RLS) policies

### 5. Run the Development Server
```bash
bun run dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 👥 Demo Credentials

### Test Users (Create these after database setup)
- **Admin**: admin@pngtourism.gov.pg / password123
- **Officer**: officer@pngtourism.gov.pg / password123
- **Visitor**: visitor@example.com / password123

### User Roles
- **Visitor**: Register, view personal QR code
- **Officer**: Scan QR codes, process arrivals
- **Admin**: Full system access, role management, analytics

## 🌐 Deployment

### Netlify Deployment
1. Connect your GitHub repository to Netlify
2. Set environment variables in Netlify dashboard
3. Deploy using the included `netlify.toml` configuration

### Vercel Deployment
1. Connect repository to Vercel
2. Configure environment variables
3. Deploy with zero configuration

### Manual Deployment
```bash
# Build the application
bun run build

# Start production server
bun run start
```

## 🎯 Usage Guide

### For Visitors
1. Register at `/register` with valid email
2. Complete profile information
3. Receive QR code at `/my/qr`
4. Present QR code upon arrival in PNG

### For Officers
1. Access scanner at `/officer/scan`
2. Scan visitor QR codes using device camera
3. Process arrivals and update visitor status

### For Administrators
1. Access dashboard at `/admin/dashboard`
2. Manage user roles at `/admin/roles`
3. View arrival statistics and system analytics

## 🔧 Development

### Available Scripts
- `bun run dev` - Start development server with Turbopack
- `bun run build` - Build for production
- `bun run start` - Start production server
- `bun run lint` - Run TypeScript and ESLint checks
- `bun run format` - Format code with Biome
- `bun run db:schema` - Display database schema
- `bun run db:verify` - Verify database setup

### Code Quality
- TypeScript for type safety
- ESLint for code linting
- Biome for code formatting
- Tailwind CSS for consistent styling

## 🏛️ PNG Tourism Authority Integration

This system is officially designed for the Papua New Guinea Tourism Promotion Authority, featuring:
- Official PNG Tourism branding and colors
- 50th Anniversary tourism celebration elements
- Government-standard security protocols
- Compliance with PNG digital governance standards

## 📄 License

This project is proprietary software developed for the Papua New Guinea Tourism Promotion Authority.

## 🤝 Support

For technical support or feature requests, please contact the PNG Tourism Promotion Authority development team.

---

**🇵🇬 Celebrating 50 Years of PNG Tourism | Tourism Promotion Authority**
