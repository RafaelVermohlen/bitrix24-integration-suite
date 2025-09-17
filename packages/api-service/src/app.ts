import express from 'express';
import * as dotenv from 'dotenv'; // Corrigido
import cors from 'cors'; // Novo

import authRoutes from './api/v1/auth';
import crmRoutes from './api/v1/crm';

dotenv.config();

const app = express();

// Habilita o CORS para todas as origens (ideal para desenvolvimento)
app.use(cors()); // Novo

app.use('/auth', authRoutes);
app.use('/api/v1/crm', crmRoutes);

export default app;