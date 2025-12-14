const sgMail = require("@sendgrid/mail");

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

module.exports.sendOTPEmail = async function (to, otp) {
  const msg = {
    to,
    from: "paarthoceaniq25040@gmail.com", 
    subject: "Your OTP Code",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>OceanIQ Verification</title>
        <style>
          body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7f6; }
          .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
          .header { background: linear-gradient(135deg, #013D47 0%, #046371 100%); padding: 30px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 28px; letter-spacing: 1px; }
          .content { padding: 40px 30px; text-align: center; color: #333333; }
          .otp-box { background: #f0f8fa; border: 2px dashed #046371; border-radius: 8px; padding: 20px; margin: 30px 0; font-size: 32px; font-weight: bold; color: #013D47; letter-spacing: 5px; display: inline-block; }
          .warning { background-color: #fff3cd; color: #856404; padding: 15px; border-radius: 6px; font-size: 14px; margin-top: 20px; border-left: 4px solid #ffeeba; text-align: left; }
          .footer { background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #888888; border-top: 1px solid #eeeeee; }
          .highlight { color: #046371; font-weight: 600; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>OCEAN IQ</h1>
          </div>
          <div class="content">
            <h2 style="margin-top: 0; color: #013D47;">Verify Your Email</h2>
            <p>Hello,</p>
            <p>Thank you for joining OceanIQ. To complete your registration, please use the One-Time Password (OTP) below.</p>
            
            <div class="otp-box">${otp}</div>
            
            <div class="warning">
              <strong>⚠️ Security Notice:</strong>
              <ul style="margin: 5px 0 0 0; padding-left: 20px;">
                <li>This OTP is valid for <strong>5 minutes</strong> only.</li>
                <li><strong>Do not share</strong> this code with anyone, including OceanIQ support staff.</li>
              </ul>
            </div>
            
            <p style="margin-top: 30px; font-size: 14px; color: #666;">If you didn't request this code, you can safely ignore this email.</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} OceanIQ. All rights reserved.</p>
            <p>Explore • Analyze • Discover</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  await sgMail.send(msg);
  console.log("OTP email sent to:", to);
}
