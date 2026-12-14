import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import supplierRoutes from './routes/supplierRoutes.js';
import unitRoutes from './routes/unitRoutes.js';

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

app.get('/node-api/hello', (request, response) => {
    response.json({ message: 'Hello from Node.js' });
});

app.use('/node-api/suppliers', supplierRoutes);
app.use('/node-api/units', unitRoutes);

app.listen(port, () => {
    console.log(`Node.js API running at http://localhost:${port}`);
});
