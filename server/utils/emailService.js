const nodemailer = require('nodemailer');
const logger = require('./logger');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Email templates
const emailTemplates = {
  emailVerification: (data) => ({
    subject: 'Verify your email address',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to Complaint Platform!</h2>
        <p>Hi ${data.name},</p>
        <p>Thank you for registering with us. Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.verificationUrl}" 
             style="background-color: #3b82f6; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 6px; display: inline-block;">
            Verify Email
          </a>
        </div>
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p>${data.verificationUrl}</p>
        <p>This link will expire in 24 hours.</p>
        <hr>
        <p><small>If you didn't create an account, please ignore this email.</small></p>
      </div>
    `
  }),

  passwordReset: (data) => ({
    subject: 'Reset your password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>Hi ${data.name},</p>
        <p>You requested to reset your password. Click the button below to set a new password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.resetUrl}" 
             style="background-color: #ef4444; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 6px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p>${data.resetUrl}</p>
        <p>This link will expire in 1 hour.</p>
        <hr>
        <p><small>If you didn't request this reset, please ignore this email.</small></p>
      </div>
    `
  }),

  complaintUpdate: (data) => ({
    subject: `Update on your complaint: ${data.complaintTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Complaint Update</h2>
        <p>Hi ${data.name},</p>
        <p>There's an update on your complaint:</p>
        <div style="border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; margin: 20px 0;">
          <h3>${data.complaintTitle}</h3>
          <p><strong>Status:</strong> ${data.status}</p>
          <p><strong>Update:</strong> ${data.updateMessage}</p>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.complaintUrl}" 
             style="background-color: #3b82f6; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 6px; display: inline-block;">
            View Complaint
          </a>
        </div>
      </div>
    `
  }),

  complaintResolved: (data) => ({
    subject: `Your complaint has been resolved: ${data.complaintTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>🎉 Complaint Resolved!</h2>
        <p>Hi ${data.name},</p>
        <p>Great news! Your complaint has been marked as resolved:</p>
        <div style="border: 1px solid #10b981; border-radius: 6px; padding: 16px; margin: 20px 0; background-color: #f0fdf4;">
          <h3>${data.complaintTitle}</h3>
          <p><strong>Resolved by:</strong> ${data.solverName}</p>
          <p><strong>Resolution:</strong> ${data.resolutionMessage}</p>
        </div>
        <p>Please take a moment to rate the resolution and provide feedback:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.ratingUrl}" 
             style="background-color: #22c55e; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 6px; display: inline-block;">
            Rate Resolution
          </a>
        </div>
      </div>
    `
  })
};

// Send email function
exports.sendEmail = async ({ to, template, data, subject, html }) => {
  try {
    const transporter = createTransporter();

    let emailContent;
    if (template && emailTemplates[template]) {
      emailContent = emailTemplates[template](data);
    } else {
      emailContent = { subject, html };
    }

    const mailOptions = {
      from: `"Complaint Platform" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to,
      subject: emailContent.subject,
      html: emailContent.html,
    };

    const result = await transporter.sendMail(mailOptions);
    logger.info(`Email sent successfully to ${to}: ${result.messageId}`);
    
    return {
      success: true,
      messageId: result.messageId
    };
  } catch (error) {
    logger.error(`Failed to send email to ${to}:`, error);
    throw error;
  }
};

// Send bulk emails
exports.sendBulkEmail = async (emails) => {
  const results = [];
  
  for (const emailData of emails) {
    try {
      const result = await exports.sendEmail(emailData);
      results.push({ ...emailData, success: true, messageId: result.messageId });
    } catch (error) {
      results.push({ ...emailData, success: false, error: error.message });
    }
  }
  
  return results;
};

// Verify email configuration
exports.verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    logger.info('Email configuration verified successfully');
    return true;
  } catch (error) {
    logger.error('Email configuration verification failed:', error);
    return false;
  }
};
