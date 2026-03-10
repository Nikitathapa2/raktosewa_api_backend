#!/usr/bin/env node

/**
 * Direct Password Reset Script for Organization Users
 * Usage: node resetPassword.js
 * 
 * Add your email and new password when prompted
 */

import readline from 'readline';
import bcryptjs from 'bcryptjs';
import { connectDB, disconnectDB } from './src/utils/dbConnection.js';
import { OrganizationUserModel } from './src/models/OrganizationUser.model.ts';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise(resolve => rl.question(query, resolve));

async function resetPassword() {
  try {
    console.log('\n========== Organization User - Direct Password Reset ==========\n');
    
    // Connect to database
    await connectDB();
    console.log('✓ Connected to database\n');
    
    // Get email from user
    const email = await question('Enter organization email: ');
    
    if (!email || !email.trim()) {
      throw new Error('Email cannot be empty');
    }
    
    // Find user
    const user = await OrganizationUserModel.findOne({ email: email.trim() });
    
    if (!user) {
      throw new Error(`No organization user found with email: ${email}`);
    }
    
    console.log(`\n✓ Found user: ${user.organizationName}`);
    
    // Get new password
    const newPassword = await question('Enter new password: ');
    
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
    
    // Confirm password
    const confirmPassword = await question('Confirm password: ');
    
    if (newPassword !== confirmPassword) {
      throw new Error('Passwords do not match');
    }
    
    // Hash password
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(newPassword, salt);
    
    // Update password
    user.password = hashedPassword;
    await user.save();
    
    console.log('\n✓ Password updated successfully!\n');
    console.log('Organization:', user.organizationName);
    console.log('Email:', user.email);
    console.log('Updated at:', new Date().toLocaleString());
    
  } catch (error) {
    console.error('\n✗ Error:', error.message);
    process.exit(1);
  } finally {
    rl.close();
    await disconnectDB();
  }
}

// Run the script
resetPassword();
