const express = require('express');
const { port } = require('./config/config');
const authRoutes = require('./app/routes/authRoutes');

const app = express();
app.use(express.json());

app.use('/auth', authRoutes);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
