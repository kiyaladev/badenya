import express from 'express';
import app from './index';
import { connectDatabase } from './config/database';
import { User } from './models';
import { comparePassword } from './utils/password';
import { validateEnv } from './utils/validateEnv';

// L'API publique de démonstration a ses propres comptes et clés, sans tâches de fond.
async function startDemo() {
  validateEnv();
  const uri = new URL(process.env.MONGODB_URI || '');
  const password = process.env.SEED_DEMO_PASSWORD;
  if (uri.host !== '127.0.0.1:27029' || uri.pathname !== '/badenya_demo' || !password) {
    throw new Error('Configuration de démonstration isolée requise');
  }
  await connectDatabase();
  const roles = [
    ['admin', 'Administrateur des groupes'],
    ['fatou', 'Trésorière de la tontine'],
    ['moussa', 'Trésorier du projet'],
    ['aicha', 'Membre'],
    ['koffi', 'Membre'],
  ];
  const profiles = await Promise.all(roles.map(async ([name, role]) => {
    const email = name + '@demo.badenya.test';
    const user = await User.findOne({ email, isActive: true });
    if (!user || !(await comparePassword(password, user.password))) {
      throw new Error('Compte de démonstration indisponible');
    }
    return { fullName: user.fullName, role, email, password };
  }));

  const demo = express();
  demo.get('/api/v1/profiles.json', (_req, res) => {
    res.set('Cache-Control', 'no-store').json(profiles);
  });
  const sessions = new Set(['/api/v1/auth/login', '/api/v1/auth/logout', '/api/v1/auth/refresh-token']);
  demo.use((req, res, next) => {
    if (req.method === 'GET' || (req.method === 'POST' && sessions.has(req.path))) {
      next();
      return;
    }
    res.status(403).json({ status: 'error', message: 'Démonstration en lecture seule.' });
  });
  demo.use(app);
  demo.listen(Number(process.env.PORT), '127.0.0.1');
}

void startDemo().catch(error => {
  console.error('Démarrage de la démonstration impossible', error.message);
  process.exit(1);
});
