// src/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const electionRoutes = require('./routes/elections');
const voteRoutes = require('./routes/vote');


const app = express();
app.use(cors());
app.use(express.json());

// routes
app.use('/api/auth', authRoutes);
app.use('/api/elections', electionRoutes); // GET /, GET /:id/ballot
app.use('/api/elections', voteRoutes);     // POST /:id/vote

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(` Server running   `));
