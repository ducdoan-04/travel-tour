#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Travel Tour App...\n');

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
const envExamplePath = path.join(process.cwd(), 'env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📝 Creating .env.local from env.example...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env.local created! Please update with your API keys.\n');
  } else {
    console.log('⚠️  env.example not found. Please create .env.local manually.\n');
  }
} else {
  console.log('✅ .env.local already exists.\n');
}

// Install dependencies
console.log('📦 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed!\n');
} catch (error) {
  console.error('❌ Failed to install dependencies:', error.message);
  process.exit(1);
}

// Check if Convex is initialized
const convexPath = path.join(process.cwd(), 'convex');
if (!fs.existsSync(path.join(convexPath, 'convex.json'))) {
  console.log('🔧 Initializing Convex...');
  try {
    execSync('npx convex dev --once', { stdio: 'inherit' });
    console.log('✅ Convex initialized!\n');
  } catch (error) {
    console.log('⚠️  Convex initialization failed. Please run "npx convex dev" manually.\n');
  }
} else {
  console.log('✅ Convex already initialized.\n');
}

// Create necessary directories
const directories = ['store', 'services', 'types'];
directories.forEach(dir => {
  const dirPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 Created ${dir}/ directory`);
  }
});

console.log('\n🎉 Setup complete! Next steps:');
console.log('1. Update .env.local with your API keys');
console.log('2. Run "npm run dev:be" to start Convex backend');
console.log('3. Run "npm run dev:fe" to start Expo frontend');
console.log('4. Scan QR code with Expo Go app\n');

console.log('📚 For more information, see README.md');
