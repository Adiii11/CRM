
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Schema Options for ID mapping
const schemaOptions = {
  toJSON: { 
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  },
  toObject: { virtuals: true }
};

// MongoDB Schemas
const leadSchema = new mongoose.Schema({
  title: String,
  company: String,
  value: Number,
  status: { type: String, default: 'Prospect' },
  priority: { type: String, default: 'medium' },
  industry: String,
  source: String,
  createdDate: { type: Date, default: Date.now },
  closedDate: Date
}, schemaOptions);

// Explicit virtual for id
leadSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

const contactSchema = new mongoose.Schema({
  name: String,
  company: String,
  role: String,
  email: String,
  phone: String,
  interactionCount: { type: Number, default: 0 },
  lastInteraction: String,
  isOnline: Boolean,
  sentiment: Object
}, schemaOptions);

const whatsappMessageSchema = new mongoose.Schema({
  contactId: String,
  text: String,
  sender: { type: String, enum: ['me', 'client'] },
  status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
  timestamp: { type: Date, default: Date.now },
  isTemplate: { type: Boolean, default: false }
}, schemaOptions);

const Lead = mongoose.model('Lead', leadSchema);
const Contact = mongoose.model('Contact', contactSchema);
const WhatsAppMessage = mongoose.model('WhatsAppMessage', whatsappMessageSchema);

// Connect to MongoDB
if (process.env.MONGODB_URI) {
  console.log('Connecting to MongoDB...');
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Successfully connected to MongoDB Intelligence Cluster'))
    .catch(err => {
      console.error('CRITICAL: MongoDB Connection Error!');
      console.error(err.message);
    });
} else {
  console.warn('WARNING: MONGODB_URI is not defined. CRM persistence is offline.');
}

// Health Check
app.get('/', (req, res) => {
  res.json({ 
    status: 'Nexus Intelligence Core Online', 
    dbConnected: mongoose.connection.readyState === 1,
    timestamp: new Date() 
  });
});

// --- Maintenance Routes ---

app.post('/api/system/seed', async (req, res) => {
  try {
    await Promise.all([Lead.deleteMany({}), Contact.deleteMany({}), WhatsAppMessage.deleteMany({})]);

    await Contact.insertMany([
      { name: 'Sarah Chen', company: 'NovaCorp', role: 'CTO', email: 's.chen@novacorp.io', phone: '+1-555-0123', interactionCount: 12, isOnline: true },
      { name: 'Marcus Thorne', company: 'Aether Sec', role: 'COO', email: 'm.thorne@aether.sec', phone: '+1-555-9876', interactionCount: 8, isOnline: false },
      { name: 'Elena Rodriguez', company: 'BioGrid', role: 'Head of Infra', email: 'elena@biogrid.systems', phone: '+1-555-4433', interactionCount: 25, isOnline: true }
    ]);

    await Lead.insertMany([
      { title: 'Cloud Migration Phase 1', company: 'NovaCorp', value: 150000, status: 'Negotiation', priority: 'high', industry: 'Tech', source: 'Referral' },
      { title: 'Security Audit Q4', company: 'Aether Sec', value: 45000, status: 'Proposal', priority: 'medium', industry: 'Security', source: 'Web' },
      { title: 'Genomic Data Pipeline', company: 'BioGrid', value: 280000, status: 'Qualified', priority: 'high', industry: 'BioTech', source: 'Direct' },
      { title: 'Legacy Modernization', company: 'OldWorld Logistics', value: 95000, status: 'Prospect', priority: 'low', industry: 'Logistics', source: 'Event' }
    ]);

    res.json({ message: 'Neural Matrix Seeded Successfully' });
  } catch (e) {
    res.status(500).json({ error: 'Seeding failure', details: e.message });
  }
});

app.delete('/api/system/clear', async (req, res) => {
  try {
    await Promise.all([Lead.deleteMany({}), Contact.deleteMany({}), WhatsAppMessage.deleteMany({})]);
    res.json({ message: 'Intelligence Core Wiped' });
  } catch (e) {
    res.status(500).json({ error: 'Wipe failure', details: e.message });
  }
});

// --- Standard API Routes ---

app.get('/api/leads', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdDate: -1 });
    res.json(leads);
  } catch (e) {
    res.status(500).json({ error: 'Lead retrieval error' });
  }
});

app.post('/api/leads', async (req, res) => {
  try {
    const newLead = new Lead(req.body);
    await newLead.save();
    res.json(newLead);
  } catch (e) {
    res.status(500).json({ error: 'Lead creation error' });
  }
});

app.post('/api/leads/bulk', async (req, res) => {
  try {
    const rawLeads = req.body;
    if (!Array.isArray(rawLeads)) return res.status(400).json({ error: 'Expected an array of lead signals' });
    if (rawLeads.length === 0) return res.json([]);
    
    const cleanedLeads = rawLeads.map(({ id, _id, ...rest }) => rest);
    const inserted = await Lead.insertMany(cleanedLeads, { ordered: false });
    res.json(inserted);
  } catch (e) {
    console.error('Bulk Lead Sync Error:', e);
    res.status(500).json({ error: 'Bulk insertion failure', details: e.message });
  }
});

app.patch('/api/leads/:id', async (req, res) => {
  try {
    const updated = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: 'Lead update error' });
  }
});

app.get('/api/contacts', async (req, res) => {
  try {
    const contacts = await Contact.find();
    res.json(contacts);
  } catch (e) {
    res.status(500).json({ error: 'Contact retrieval error' });
  }
});

app.patch('/api/contacts/:id', async (req, res) => {
  try {
    const updated = await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: 'Contact update error' });
  }
});

app.get('/api/whatsapp/:contactId', async (req, res) => {
  try {
    const messages = await WhatsAppMessage.find({ contactId: req.params.contactId }).sort({ timestamp: 1 });
    res.json(messages);
  } catch (e) {
    res.status(500).json({ error: 'History retrieval error' });
  }
});

app.post('/api/whatsapp', async (req, res) => {
  try {
    const { contactId, text, isTemplate } = req.body;
    const msg = new WhatsAppMessage({ contactId, text, sender: 'me', status: 'sent', isTemplate });
    await msg.save();
    await Contact.findOneAndUpdate({ id: contactId }, { $inc: { interactionCount: 1 } });
    res.json(msg);
  } catch (e) {
    res.status(500).json({ error: 'Message transmission error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Nexus Backend Operational on 0.0.0.0:${PORT}`);
});
