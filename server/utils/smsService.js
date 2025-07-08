const logger = require('./logger');

// Mock SMS service for development
// In production, you would integrate with Twilio, AWS SNS, or similar service

exports.sendSMS = async (phoneNumber, message) => {
  try {
    // For development, just log the SMS
    if (process.env.NODE_ENV === 'development') {
      logger.info(`SMS to ${phoneNumber}: ${message}`);
      return {
        success: true,
        messageId: `mock_${Date.now()}`,
        message: 'SMS sent successfully (development mode)'
      };
    }

    // In production, implement actual SMS sending
    // Example with Twilio:
    /*
    const twilio = require('twilio');
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });
    
    logger.info(`SMS sent successfully to ${phoneNumber}: ${result.sid}`);
    
    return {
      success: true,
      messageId: result.sid,
      message: 'SMS sent successfully'
    };
    */

    // Fallback for production without SMS service configured
    logger.warn(`SMS service not configured. Message for ${phoneNumber}: ${message}`);
    return {
      success: false,
      message: 'SMS service not configured'
    };

  } catch (error) {
    logger.error(`Failed to send SMS to ${phoneNumber}:`, error);
    throw error;
  }
};

// Send bulk SMS
exports.sendBulkSMS = async (messages) => {
  const results = [];
  
  for (const { phoneNumber, message } of messages) {
    try {
      const result = await exports.sendSMS(phoneNumber, message);
      results.push({ phoneNumber, success: true, ...result });
    } catch (error) {
      results.push({ phoneNumber, success: false, error: error.message });
    }
  }
  
  return results;
};

// Send OTP SMS
exports.sendOTPSMS = async (phoneNumber, otp) => {
  const message = `Your OTP for Complaint Platform verification is: ${otp}. This code will expire in 10 minutes.`;
  return exports.sendSMS(phoneNumber, message);
};

// Send notification SMS
exports.sendNotificationSMS = async (phoneNumber, title, content) => {
  const message = `${title}: ${content}`;
  return exports.sendSMS(phoneNumber, message);
};
