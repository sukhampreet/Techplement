const express = require('express');
const path = require('path');
const cors = require('cors');
const app = express();

require('./db'); // database
const authRoutes = require('./routes/auth');

app.use(cors()); // allow browser requests
app.use(express.json());

// serve test.html
app.use(express.static(__dirname));

// routes
app.use('/api', authRoutes);

app.get('/', (req, res) => res.send('User Registration API is running 🚀'));

// start
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
