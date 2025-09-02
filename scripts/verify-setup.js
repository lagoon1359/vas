import { createClient } from '@supabase/supabase-js'

// Load environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tolnkelpsvpuhxdysfcc.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRvbG5rZWxwc3ZwdWh4ZHlzZmNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3Mjk0OTQsImV4cCI6MjA3MjMwNTQ5NH0.SdSZKeZRvMEsJGxVBw2INuef2Ikkte94RTWMRUYE8vw'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

console.log('🔍 Verifying PNG Visitor Arrival System Database Setup...')
console.log(`📍 Connected to: ${supabaseUrl}`)

async function verifyTables() {
  console.log('\n📊 Checking database tables...')

  const tables = [
    { name: 'visitors', description: 'Visitor registrations' },
    { name: 'arrivals', description: 'Arrival processing log' },
    { name: 'profiles', description: 'User profiles and roles' }
  ]

  const results = {}

  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table.name)
        .select('*')
        .limit(1)

      if (error) {
        results[table.name] = {
          status: '❌ Missing/Error',
          description: table.description,
          error: error.message
        }
      } else {
        results[table.name] = {
          status: '✅ Available',
          description: table.description,
          error: null
        }
      }
    } catch (err) {
      results[table.name] = {
        status: '❌ Error',
        description: table.description,
        error: err.message
      }
    }
  }

  console.table(results)

  const allTablesExist = Object.values(results).every(r => r.status.includes('✅'))
  return allTablesExist
}

async function createDemoUsers() {
  console.log('\n👥 Creating demo users...')

  const users = [
    { email: 'admin@test.com', password: 'admin123', role: 'admin', name: 'Admin User' },
    { email: 'officer@test.com', password: 'officer123', role: 'officer', name: 'Officer User' }
  ]

  for (const user of users) {
    try {
      // Try to sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password
      })

      if (authError && authError.message.includes('already been registered')) {
        console.log(`ℹ️  ${user.role} user (${user.email}) already exists`)

        // Try to sign in to verify
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: user.email,
          password: user.password
        })

        if (!signInError) {
          console.log(`✅ ${user.role} user can sign in successfully`)

          // Check if profile exists
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', signInData.user.id)
            .single()

          if (profileError) {
            console.log(`⚠️  Profile missing for ${user.role} user`)
          } else {
            console.log(`✅ Profile exists for ${user.role} user (role: ${profileData.role})`)
          }

          await supabase.auth.signOut()
        }

      } else if (authError) {
        console.log(`❌ Could not create ${user.role} user: ${authError.message}`)
      } else {
        console.log(`✅ ${user.role} user created successfully`)

        // Create profile entry (may need manual intervention due to RLS)
        if (authData.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .insert([{
              id: authData.user.id,
              email: user.email,
              role: user.role,
              full_name: user.name
            }])

          if (profileError) {
            console.log(`⚠️  Could not create profile for ${user.role}: ${profileError.message}`)
            console.log(`   Please manually insert profile: id=${authData.user.id}, role=${user.role}`)
          } else {
            console.log(`✅ Profile created for ${user.role} user`)
          }
        }
      }
    } catch (error) {
      console.log(`❌ Error with ${user.role} user:`, error.message)
    }
  }
}

async function checkStorageBucket() {
  console.log('\n🗂️  Checking storage bucket...')

  try {
    const { data: buckets, error } = await supabase.storage.listBuckets()

    if (error) {
      console.log('❌ Could not check storage buckets:', error.message)
      return false
    }

    const passportBucket = buckets?.find(bucket => bucket.name === 'passport-docs')

    if (passportBucket) {
      console.log('✅ passport-docs bucket exists')
      return true
    } else {
      console.log('❌ passport-docs bucket missing')
      return false
    }
  } catch (error) {
    console.log('❌ Storage check error:', error.message)
    return false
  }
}

async function testConnection() {
  console.log('\n🌐 Testing database connection...')

  try {
    // Simple connection test
    const { data, error } = await supabase
      .rpc('version')

    if (error) {
      console.log('❌ Connection test failed:', error.message)
      return false
    } else {
      console.log('✅ Database connection successful')
      return true
    }
  } catch (error) {
    console.log('❌ Connection error:', error.message)
    return false
  }
}

// Main verification function
async function main() {
  try {
    const connectionOk = await testConnection()

    if (!connectionOk) {
      console.log('\n❌ Cannot connect to database. Please check your environment variables.')
      return
    }

    const tablesOk = await verifyTables()

    if (!tablesOk) {
      console.log('\n❌ Some tables are missing. Please run the schema SQL first.')
      console.log('   Run: node scripts/show-schema.js')
      return
    }

    await checkStorageBucket()
    await createDemoUsers()

    console.log('\n🎉 Database verification completed!')
    console.log('\n📋 Summary:')
    console.log('- Database tables: Available')
    console.log('- Demo users: admin@test.com / admin123')
    console.log('              officer@test.com / officer123')
    console.log('- Next steps: Start the application with "bun dev"')

  } catch (error) {
    console.error('\n❌ Verification failed:', error)
  }
}

main()
