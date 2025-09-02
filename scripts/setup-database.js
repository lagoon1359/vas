import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tolnkelpsvpuhxdysfcc.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRvbG5rZWxwc3ZwdWh4ZHlzZmNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3Mjk0OTQsImV4cCI6MjA3MjMwNTQ5NH0.SdSZKeZRvMEsJGxVBw2INuef2Ikkte94RTWMRUYE8vw'

// For database operations, we need the service role key (this would need to be provided separately)
// For this demo, we'll use the anon key which has limited permissions
const supabase = createClient(supabaseUrl, supabaseAnonKey)

console.log('🚀 Setting up PNG Visitor Arrival System Database...')
console.log(`📍 Connecting to: ${supabaseUrl}`)

async function setupDatabase() {
  try {
    // Read the schema file
    const schemaPath = join(__dirname, '..', 'supabase', 'schema.sql')
    const schema = readFileSync(schemaPath, 'utf8')

    console.log('📝 Schema file loaded successfully')

    // Note: Direct SQL execution requires service role key
    // For this setup, we'll check if we can at least connect and verify tables

    // Test connection
    const { data: connectionTest, error: connectionError } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)

    if (connectionError && (connectionError.code === '42P01' || connectionError.code === 'PGRST205')) {
      console.log('⚠️  Tables do not exist yet. Schema needs to be created.')
      console.log('📋 SQL Schema to execute:')
      console.log('='.repeat(50))
      console.log(schema)
      console.log('='.repeat(50))
      console.log('')
      console.log('❌ Cannot execute SQL directly with anon key.')
      console.log('🔧 Please run this SQL in your Supabase dashboard SQL editor:')
      console.log('   1. Go to your Supabase project dashboard')
      console.log('   2. Navigate to SQL Editor')
      console.log('   3. Copy and paste the schema above')
      console.log('   4. Run the SQL')
      console.log('   5. After running, execute: node scripts/verify-setup.js')
      return false
    } else if (connectionError) {
      console.error('❌ Connection error:', connectionError)
      return false
    }

    console.log('✅ Database connection successful')

    // Check if tables exist
    const { data: visitors, error: visitorsError } = await supabase
      .from('visitors')
      .select('count')
      .limit(1)

    const { data: arrivals, error: arrivalsError } = await supabase
      .from('arrivals')
      .select('count')
      .limit(1)

    if (!visitorsError && !arrivalsError) {
      console.log('✅ All tables exist and are accessible')

      // Try to create demo users (this requires auth admin privileges)
      console.log('👥 Attempting to create demo users...')

      // Sign up admin user
      const { data: adminUser, error: adminError } = await supabase.auth.signUp({
        email: 'admin@test.com',
        password: 'admin123'
      })

      if (adminError && adminError.message.includes('already been registered')) {
        console.log('ℹ️  Admin user already exists')
      } else if (adminError) {
        console.log('⚠️  Could not create admin user:', adminError.message)
      } else {
        console.log('✅ Admin user created successfully')
      }

      // Sign up officer user
      const { data: officerUser, error: officerError } = await supabase.auth.signUp({
        email: 'officer@test.com',
        password: 'officer123'
      })

      if (officerError && officerError.message.includes('already been registered')) {
        console.log('ℹ️  Officer user already exists')
      } else if (officerError) {
        console.log('⚠️  Could not create officer user:', officerError.message)
      } else {
        console.log('✅ Officer user created successfully')
      }

      return true
    } else {
      console.log('❌ Some tables are missing or inaccessible')
      return false
    }

  } catch (error) {
    console.error('❌ Setup failed:', error)
    return false
  }
}

async function verifySetup() {
  console.log('🔍 Verifying database setup...')

  try {
    // Check tables
    const tables = ['visitors', 'arrivals', 'profiles']
    const results = {}

    for (const table of tables) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1)

      results[table] = {
        exists: !error,
        accessible: !error,
        error: error?.message
      }
    }

    console.log('📊 Database verification results:')
    console.table(results)

    return Object.values(results).every(r => r.exists)

  } catch (error) {
    console.error('❌ Verification failed:', error)
    return false
  }
}

// Run setup
async function main() {
  const setupSuccess = await setupDatabase()

  if (setupSuccess) {
    await verifySetup()
    console.log('🎉 Database setup completed successfully!')
  } else {
    console.log('⚠️  Manual setup required - see instructions above')
  }
}

main().catch(console.error)
