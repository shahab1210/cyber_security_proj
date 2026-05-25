/**
 * Seed Script – populates MongoDB with initial data
 * Run: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const SecurityTool = require('../models/SecurityTool');
const Feedback = require('../models/Feedback');

const tools = [
  { toolName: 'Windows Defender', category: 'antivirus', description: 'Built-in antivirus and antimalware solution for Windows. Provides real-time protection against viruses, malware, spyware, and ransomware.', isFree: true, platforms: ['Windows'], rating: 4.0, featured: true, tags: ['antivirus', 'windows', 'free'] },
  { toolName: 'Malwarebytes', category: 'antivirus', description: 'Advanced malware scanner that detects and removes threats missed by traditional antivirus software. Great for secondary scanning.', isFree: true, website: 'https://malwarebytes.com', platforms: ['Windows', 'macOS', 'Android', 'iOS'], rating: 4.5, featured: true, tags: ['antivirus', 'malware', 'cross-platform'] },
  { toolName: 'Bitdefender', category: 'antivirus', description: 'Award-winning antivirus with multi-layer ransomware protection, advanced threat defense, and privacy tools.', isFree: false, website: 'https://bitdefender.com', platforms: ['Windows', 'macOS', 'Android', 'iOS'], rating: 4.8, featured: false, tags: ['antivirus', 'premium', 'ransomware'] },
  { toolName: 'ProtonVPN', category: 'vpn', description: 'Open-source VPN with a strict no-logs policy. Based in Switzerland, it offers unlimited bandwidth on the free plan.', isFree: true, website: 'https://protonvpn.com', platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'], rating: 4.7, featured: true, tags: ['vpn', 'privacy', 'open-source', 'free-tier'] },
  { toolName: 'NordVPN', category: 'vpn', description: 'Fast, secure VPN with 5400+ servers in 60 countries. Includes CyberSec (ad/malware blocking) and Double VPN features.', isFree: false, website: 'https://nordvpn.com', platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'], rating: 4.6, featured: true, tags: ['vpn', 'fast', 'premium'] },
  { toolName: 'Bitwarden', category: 'password-manager', description: 'Open-source password manager that stores encrypted passwords. Free tier includes unlimited passwords across unlimited devices.', isFree: true, website: 'https://bitwarden.com', platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS', 'Web'], rating: 4.8, featured: true, tags: ['passwords', 'open-source', 'free'] },
  { toolName: '1Password', category: 'password-manager', description: 'Premium password manager with a Travel Mode, Watchtower security alerts, and seamless cross-device sync.', isFree: false, website: 'https://1password.com', platforms: ['Windows', 'macOS', 'Android', 'iOS', 'Web'], rating: 4.7, featured: false, tags: ['passwords', 'premium', 'travel-mode'] },
  { toolName: 'KeePassXC', category: 'password-manager', description: 'Free, open-source, offline password manager. Your database stays local – no cloud syncing unless you configure it.', isFree: true, website: 'https://keepassxc.org', platforms: ['Windows', 'macOS', 'Linux'], rating: 4.5, featured: false, tags: ['passwords', 'offline', 'open-source'] },
  { toolName: 'pfSense', category: 'firewall', description: 'Open-source firewall and router platform based on FreeBSD. Highly configurable for home labs and enterprise alike.', isFree: true, website: 'https://pfsense.org', platforms: ['Linux'], rating: 4.6, featured: false, tags: ['firewall', 'router', 'open-source'] },
  { toolName: 'Little Snitch', category: 'firewall', description: 'macOS application firewall that monitors and controls outgoing network connections from applications.', isFree: false, website: 'https://obdev.at/products/littlesnitch', platforms: ['macOS'], rating: 4.7, featured: false, tags: ['firewall', 'macos', 'outbound'] },
  { toolName: 'uBlock Origin', category: 'browser-protection', description: 'Wide-spectrum content blocker. Blocks ads, trackers, and malware domains with minimal memory footprint.', isFree: true, website: 'https://ublockorigin.com', platforms: ['Web'], rating: 4.9, featured: true, tags: ['browser', 'adblocker', 'privacy', 'open-source'] },
  { toolName: 'Privacy Badger', category: 'browser-protection', description: 'EFF browser extension that automatically learns to block invisible trackers based on behavior analysis.', isFree: true, website: 'https://privacybadger.org', platforms: ['Web'], rating: 4.5, featured: false, tags: ['browser', 'tracker-blocker', 'eff'] },
];

const sampleFeedback = [
  { name: 'Alice Sharma', email: 'alice@example.com', subject: 'feedback', message: 'This platform is amazing! The quiz really helped me understand phishing better. Please add more questions!', status: 'reviewed' },
  { name: 'Ravi Kumar', email: 'ravi@example.com', subject: 'question', message: 'Is there a way to get a certificate after completing the quiz? That would be great for my resume.', status: 'pending' },
  { name: 'Priya Singh', email: 'priya@example.com', subject: 'threat', message: 'I received a suspicious email claiming to be from my bank. It had a fake link. Reporting this for awareness.', status: 'resolved' },
];

async function seed() {
  try {
    await connectDB();
    console.log('🌱 Starting seed…\n');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      SecurityTool.deleteMany({}),
      Feedback.deleteMany({}),
    ]);
    console.log('🗑  Cleared existing data.');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@cybershield.in',
      password: 'Admin@1234',
      role: 'admin',
    });
    console.log(`👤 Admin created: ${admin.email}`);

    // Create regular demo user
    const demo = await User.create({
      name: 'Demo User',
      email: 'demo@cybershield.in',
      password: 'Demo@1234',
      role: 'user',
      bestScore: 7,
      quizzesTaken: 3,
    });
    console.log(`👤 Demo user created: ${demo.email}`);

    // Seed tools
    const createdTools = await SecurityTool.insertMany(tools);
    console.log(`🛠  Seeded ${createdTools.length} security tools.`);

    // Seed feedback
    const createdFeedback = await Feedback.insertMany(sampleFeedback);
    console.log(`📩 Seeded ${createdFeedback.length} feedback entries.`);

    console.log('\n✅ Database seeded successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin   → admin@cybershield.in  / Admin@1234');
    console.log('Demo    → demo@cybershield.in   / Demo@1234');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
