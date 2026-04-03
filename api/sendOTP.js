import sgMail from '@sendgrid/mail';

// Initialize SendGrid with API key from environment variables
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export default async function handler(req, res) {
  // ✅ ADD CORS HEADERS
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // Handle preflight request
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Allow only POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, otp } = req.body;

  // Validate input
  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP required' });
  }

  try {
    console.log(`Attempting to send OTP to ${email}`);
    
    // Verify API key exists
    if (!process.env.SENDGRID_API_KEY) {
      console.error('SendGrid API key not found in environment variables');
      return res.status(500).json({
        error: 'Email service not configured',
        details: 'SendGrid API key missing'
      });
    }

    // Create email message
    const msg = {
      to: email,
      from: 'noreply@vita-app.com',
      subject: 'VITA - Email Verification OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #00d2ff 0%, #0099cc 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 32px; letter-spacing: 2px;">VITA</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Nutrition Tracker</p>
          </div>

          <!-- Content -->
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0; border-top: none;">
            <p style="color: #333; font-size: 16px; margin: 0 0 20px 0;">
              Hi ${email.split('@')[0]},
            </p>

            <p style="color: #555; font-size: 15px; line-height: 1.6; margin: 0 0 30px 0;">
              Welcome to VITA! To verify your email address and complete your account setup, please use the verification code below:
            </p>

            <!-- OTP Code -->
            <div style="background: white; border: 2px solid #00d2ff; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0;">
              <p style="color: #999; font-size: 14px; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 1px;">Your Verification Code</p>
              <p style="color: #00d2ff; font-size: 36px; font-weight: bold; margin: 0; letter-spacing: 5px; font-family: 'Courier New', monospace;">
                ${otp}
              </p>
            </div>

            <!-- Instructions -->
            <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; border-radius: 4px; margin: 20px 0;">
              <p style="color: #856404; font-size: 14px; margin: 0;">
                <strong>⏱️ This code expires in 5 minutes</strong>
              </p>
              <p style="color: #856404; font-size: 14px; margin: 5px 0 0 0;">
                Do not share this code with anyone
              </p>
            </div>

            <p style="color: #555; font-size: 15px; line-height: 1.6; margin: 30px 0 0 0;">
              After verification, you'll be able to:
            </p>
            <ul style="color: #555; font-size: 15px; line-height: 1.8; margin: 10px 0 30px 0; padding-left: 20px;">
              <li>Track your nutrition intake</li>
              <li>View detailed reports</li>
              <li>Manage your health goals</li>
            </ul>

            <!-- Support -->
            <p style="color: #999; font-size: 13px; line-height: 1.6; margin: 20px 0 0 0; padding-top: 20px; border-top: 1px solid #e0e0e0;">
              If you didn't request this verification code, please ignore this email or contact our support team.
            </p>
          </div>

          <!-- Footer -->
          <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
            <p style="margin: 0;">© 2024 VITA. All rights reserved.</p>
            <p style="margin: 5px 0 0 0;">This is an automated message, please do not reply to this email.</p>
          </div>
        </div>
      `
    };

    // Send email
    await sgMail.send(msg);

    console.log(`✅ OTP email sent successfully to ${email}`);

    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      email: email
    });

  } catch (error) {
    console.error('❌ Error sending email:', error);
    return res.status(500).json({
      error: 'Failed to send email',
      details: error.message,
      code: error.code
    });
  }
}
