# PNG Visitor Arrival System - Database Setup

This guide will help you set up the Supabase database for the PNG Visitor Arrival System.

## Prerequisites

- Supabase project: `https://tolnkelpsvpuhxdysfcc.supabase.co`
- Environment variables already configured in `.env.local`

## Quick Setup

Run this command to see the SQL schema that needs to be executed:

```bash
bun db:setup
```

## Manual Setup Steps

### Step 1: Execute Database Schema

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard/project/tolnkelpsvpuhxdysfcc)
2. Navigate to **SQL Editor** in the left sidebar
3. Click **"New Query"**
4. Copy and paste the SQL schema (run `bun db:schema` to see it)
5. Click **"Run"** to execute the SQL

### Step 2: Verify Setup

After executing the SQL, run the verification script:

```bash
bun db:verify
```

This will:
- ✅ Check if all tables exist
- ✅ Test database connection
- ✅ Verify storage bucket
- ✅ Create demo users
- ✅ Provide setup summary

## What Gets Created

### Database Tables

1. **`visitors`** - Stores visitor registration data
   - Personal information, passport details
   - QR codes, status tracking
   - Travel dates and purposes

2. **`arrivals`** - Arrival processing log
   - Officer processing records
   - Port information, decisions
   - Processing notes

3. **`profiles`** - User roles and profiles
   - Links to auth.users
   - Role management (visitor/officer/admin)
   - User metadata

### Storage Bucket

- **`passport-docs`** - Secure storage for passport document uploads

### Security Policies

- **Row Level Security (RLS)** enabled on all tables
- Role-based access control
- Visitors can only see their own data
- Officers/admins can see all data

### Demo Users

After setup, you'll have these test accounts:

| Email | Password | Role | Access |
|-------|----------|------|--------|
| `admin@test.com` | `admin123` | Admin | Full system access |
| `officer@test.com` | `officer123` | Officer | Processing interface |

## Available Scripts

```bash
# Show database schema SQL
bun db:schema

# Verify database setup
bun db:verify

# Complete setup process
bun db:setup

# Start development server
bun dev
```

## Troubleshooting

### Common Issues

1. **Tables not found**
   - Make sure you've executed the SQL schema in Supabase dashboard
   - Check for any SQL execution errors

2. **Permission denied**
   - Verify your environment variables are correct
   - Ensure RLS policies were created properly

3. **Demo users not created**
   - This is normal - user creation may require email confirmation
   - You can manually create users in Supabase Auth dashboard

### Manual User Creation

If automatic user creation fails:

1. Go to **Authentication > Users** in Supabase dashboard
2. Click **"Add user"**
3. Create users with emails: `admin@test.com`, `officer@test.com`
4. Set temporary passwords
5. Manually insert profiles:

```sql
-- Insert admin profile
INSERT INTO public.profiles (id, email, role, full_name)
VALUES ('[user-uuid]', 'admin@test.com', 'admin', 'Admin User');

-- Insert officer profile
INSERT INTO public.profiles (id, email, role, full_name)
VALUES ('[user-uuid]', 'officer@test.com', 'officer', 'Officer User');
```

## Next Steps

After successful setup:

1. Start the development server: `bun dev`
2. Test visitor registration at `/register`
3. Test officer interface at `/officer/scan`
4. Test admin dashboard at `/admin/dashboard`

## Support

If you encounter issues:
- Check the console output of `bun db:verify`
- Review Supabase dashboard for error messages
- Ensure all environment variables are properly set
