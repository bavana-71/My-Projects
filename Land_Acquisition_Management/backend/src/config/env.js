import 'dotenv/config';
export const env={PORT:Number(process.env.PORT||5000),DATABASE_URL:process.env.DATABASE_URL,JWT_SECRET:process.env.JWT_SECRET||'dev-only-change-me',FRONTEND_URL:process.env.FRONTEND_URL||'http://localhost:5173',NODE_ENV:process.env.NODE_ENV||'development'};
