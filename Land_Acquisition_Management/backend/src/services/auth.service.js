import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

const safe = u => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  ministryType: u.ministryType,
  stateId: u.stateId,
  districtId: u.districtId
});

export async function login(email, password) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() }
  });
  if (!user || !await bcrypt.compare(password, user.passwordHash)) {
    throw Object.assign(new Error('Invalid email or password.'), {
      status: 401,
      expose: true
    });
  }
  const token = jwt.sign(
    { userId: user.id, role: user.role },
    env.JWT_SECRET,
    { expiresIn: '8h' }
  );
  return { token, user: safe(user) };
}

export async function register(name, email, password, role) {
  const existing = await prisma.user.findUnique({
    where: { email: email.toLowerCase() }
  });
  if (existing) {
    throw Object.assign(new Error('Email already registered.'), {
      status: 400,
      expose: true
    });
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: role || 'LANDOWNER'
    }
  });
  return { user: safe(user) };
}

export async function forgotPassword(phone) {
  const user = await prisma.user.findFirst({
    where: { phone }
  });
  if (!user) {
    throw Object.assign(new Error('No account is linked to this mobile number.'), {
      status: 404,
      expose: true
    });
  }
  const resetToken = jwt.sign(
    { userId: user.id },
    env.JWT_SECRET,
    { expiresIn: '10m' }
  );
  return { resetToken, phone: user.phone };
}

export async function sendPasswordResetEmail(email, resetToken) {
  try {
    const nodemailer = await import('nodemailer');
    const resetLink = `${env.FRONTEND_URL}/reset-password/${resetToken}`;
    
    const transporter = nodemailer.default.createTransport({
      host: env.SMTP_HOST || 'localhost',
      port: env.SMTP_PORT || 1025,
      secure: false,
      auth: env.SMTP_USER ? {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS
      } : undefined
    });
    
    await transporter.sendMail({
      from: env.SMTP_FROM || 'noreply@landportal.gov',
      to: email,
      subject: 'Password Reset Request - Land Portal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0b1f3a;">Password Reset Request</h2>
          <p>You'\''ve requested to reset your password for your Land Portal account.</p>
          <p style="margin: 30px 0;">
            <a href="${resetLink}" style="background-color: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; display: inline-block;">
              Reset Password
            </a>
          </p>
          <p style="color: #666; font-size: 14px;">Or copy this link: <code>${resetLink}</code></p>
          <p style="color: #999; font-size: 12px;">This link will expire in 10 minutes for security.</p>
          <p style="color: #999; font-size: 12px;">If you didn'\''t request this, please ignore this email.</p>
        </div>
      `
    });
    return true;
  } catch (err) {
    console.error('Email sending failed:', err);
    return false;
  }
}

export async function resetPassword(token, password) {
  try {
    const { userId } = jwt.verify(token, env.JWT_SECRET);
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash }
    });
    return { success: true };
  } catch (e) {
    throw Object.assign(new Error('Invalid or expired reset token.'), {
      status: 400,
      expose: true
    });
  }
}

export const getSafeUser = safe;
