require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();

app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000','http://127.0.0.1:5500','http://localhost:5500'],
  methods: ['GET','POST','PATCH','DELETE'],
  allowedHeaders: ['Content-Type','Authorization'],
}));
app.use(express.json());
app.use(morgan('dev'));
app.use('/api', rateLimit({ windowMs: 15*60*1000, max: 100 }));

app.use('/api/districts',  require('./routes/districts'));
app.use('/api/orphanages', require('./routes/orphanages'));
app.use('/api/donations',  require('./routes/donations'));
app.use('/api/admin',      require('./routes/admin'));
app.get('/api/health', (req, res) => res.json({ status:'ok' }));
app.use((req, res) => res.status(404).json({ success:false, message:'Not found' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀  API running at http://localhost:${PORT}`));