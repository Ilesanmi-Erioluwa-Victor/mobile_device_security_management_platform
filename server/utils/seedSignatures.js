const mongoose = require('mongoose');
const dotenv = require('dotenv');
const MalwareSignature = require('../models/MalwareSignature');

dotenv.config();

const signatures = [
  { fileHash: 'A1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1', threatName: 'Trojan.Demo.A1', severity: 'critical' },
  { fileHash: 'B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2', threatName: 'Ransomware.Demo.X2', severity: 'critical' },
  { fileHash: 'C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3', threatName: 'Spyware.Demo.Y3', severity: 'high' },
  { fileHash: 'D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3D4', threatName: 'Adware.Demo.Z4', severity: 'medium' },
  { fileHash: 'E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3D4E5', threatName: 'Rootkit.Demo.B5', severity: 'high' },
  { fileHash: 'F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3D4E5F6', threatName: 'Keylogger.Demo.C6', severity: 'high' },
  { fileHash: 'A7B8C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3D4E5F6A7', threatName: 'BankingTrojan.Demo.D7', severity: 'critical' },
  { fileHash: 'B8C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3D4E5F6A7B8', threatName: 'Worm.Demo.E8', severity: 'medium' },
  { fileHash: 'C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3D4E5F6A7B8C9', threatName: 'Dropper.Demo.F9', severity: 'high' },
  { fileHash: 'D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3D4E5F6A7B8C9D0', threatName: 'Miner.Demo.G0', severity: 'low' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await MalwareSignature.deleteMany({});
    await MalwareSignature.insertMany(signatures);
    console.log(`Seeded ${signatures.length} malware signatures`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seed();
