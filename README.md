# Escaly - Social Scales Platform

A comprehensive platform for psychological assessments and quality of life measurements.

## Project Overview

This application provides a robust system for:
- Managing psychological assessments
- Quality of life evaluations  
- Multi-organization support
- Subscription management with Stripe
- Professional collaboration tools

## Environment Setup

This project uses separate **Development** and **Production** environments:

### 🔧 Development Environment
- **Project ID**: `<your-dev-project-ref>`
- **URL**: https://<your-dev-project-ref>.supabase.co
- **Purpose**: Safe testing, feature development, schema changes

### 🚀 Production Environment  
- **Project ID**: `<your-prod-project-ref>`
- **URL**: https://<your-prod-project-ref>.supabase.co
- **Purpose**: Live application with real user data

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase CLI

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Escaly-Social-Scales
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment files**

   The project includes pre-configured environment files:
   - `.env.development` - Development environment variables
   - `.env.production` - Production environment variables
   - `.env.example` - Template for new environments

4. **Start development server**
   ```bash
   # Development environment (default)
   npm run dev
   
   # Or explicitly use production environment
   npm run dev:prod
   ```

## 📋 Available Scripts

### Development Scripts
```bash
# Start development server with development environment
npm run dev

# Start development server with production environment  
npm run dev:prod

# Build for development
npm run build:dev

# Build for production
npm run build
```

### Supabase Management Scripts
```bash
# Link to development project
npm run supabase:link:dev

# Link to production project  
npm run supabase:link:prod

# Deploy functions to development
npm run supabase:deploy:dev

# Deploy functions to production
npm run supabase:deploy:prod

# Generate TypeScript types from development DB
npm run supabase:types:dev

# Generate TypeScript types from production DB
npm run supabase:types:prod

# Push local migrations to development
npm run supabase:push:dev

# Push local migrations to production
npm run supabase:push:prod
```

## 🗄️ Database Architecture

### Core Tables
- **scales**: Assessment scales and questionnaires
- **scale_dimensions**: Dimensions within each scale
- **scale_questions**: Individual questions for each dimension
- **beneficiaries**: Users being assessed
- **assessments**: Completed assessments
- **assessment_scores**: Calculated scores and results

### Organization System
- **organizations**: Multi-tenant organization support
- **organization_members**: User membership in organizations
- **organization_invitations**: Pending invitations
- **organization_audit_logs**: Activity tracking

### Subscription Management
- **plans**: Available subscription plans
- **subscriptions**: User subscriptions
- **subscription_features**: Feature limits per plan

### Scoring Tables
- **barem_general**: General population scoring norms
- **barem_gent_gran**: Elderly population norms
- **barem_discapacitat_intellectual**: Intellectual disability norms
- **barem_altres_collectius**: Other collective norms
- **quality_of_life_index**: Quality of life scoring

## 🔐 Security Features

- **Row Level Security (RLS)**: Enabled on all tables
- **Organization-based access control**: Users can only access their organization's data
- **User authentication**: Supabase Auth integration
- **Role-based permissions**: Admin and Member roles

## 🎨 Frontend Features

- **React 18** with TypeScript
- **TailwindCSS** for styling
- **React Router** for navigation
- **Recharts** for data visualization
- **Responsive design** for all devices
- **Multi-language support** (English, Spanish, Catalan)

## 🔄 Edge Functions

The project includes several Edge Functions for:
- **Stripe integration**: Payment processing and webhooks
- **Organization management**: Invitations and member management
- **Subscription handling**: Creating and managing subscriptions
- **Email notifications**: Invitation emails via SendGrid

## 🧪 Development Workflow

### Making Schema Changes

1. **Development First**: Always test schema changes in development
   ```bash
   npm run supabase:link:dev
   # Make your changes
   npx supabase db push
   ```

2. **Update Types**: Generate new TypeScript types
   ```bash
   npm run supabase:types:dev
   ```

3. **Test Thoroughly**: Ensure your changes work correctly

4. **Apply to Production**: Only after thorough testing
   ```bash
   npm run supabase:link:prod
   npx supabase db push
   npm run supabase:types:prod
   ```

### Environment-Specific Development

```bash
# Work with development environment
npm run dev  # Uses .env.development

# Test against production data (be careful!)
npm run dev:prod  # Uses .env.production
```

## 🚀 Deployment

### Development Deployment
```bash
npm run build:dev
# Deploy to development hosting
```

### Production Deployment
```bash
npm run build
# Deploy to production hosting
```

## 📚 Environment Variables

Required environment variables (see `.env.example`):

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Stripe Configuration
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_or_live_key
STRIPE_SECRET_KEY=sk_test_or_live_key
STRIPE_WEBHOOK_SECRET=whsec_webhook_secret

# SendGrid Configuration (for Edge Functions)
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM=noreply@yourdomain.com

# App Configuration
APP_URL=http://localhost:5173
VITE_ENVIRONMENT=development
```

## 📄 License

MIT