import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

async function startServer() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`SmartStock API listening on http://localhost:${env.port}`);
      console.log(`SMTP Mode:    ${env.hasSmtp ? `Configured (${env.smtp.host})` : 'Fallback Console Logging'}`);
      console.log(`Upload Mode:  ${env.hasCloudinary ? 'Cloudinary' : 'Local Disk (/uploads)'}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
