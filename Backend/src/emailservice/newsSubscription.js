const sgMail = require("@sendgrid/mail");

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

module.exports.sendNewsNotification = async function (to, newsData) {
    if (!to || to.length === 0) return;

    const msg = {
        to, // Array of emails
        from: "paarthoceaniq25040@gmail.com",
        subject: `OceanIQ Update: ${newsData.title}`,
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>OceanIQ News</title>
        <style>
          body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7f6; }
          .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
          .header { background: linear-gradient(135deg, #013D47 0%, #046371 100%); padding: 30px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 28px; letter-spacing: 1px; }
          .content { padding: 40px 30px; color: #333333; }
          .news-image { width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin-bottom: 20px; }
          .tag { display: inline-block; background: #e0f2f1; color: #00695c; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-bottom: 10px; }
          .btn { display: inline-block; background: #046371; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; margin-top: 20px; }
          .footer { background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #888888; border-top: 1px solid #eeeeee; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>OCEAN IQ</h1>
          </div>
          <div class="content">
            ${newsData.image ? `<img src="${newsData.image}" alt="News Image" class="news-image" />` : ''}
            
            <span class="tag">${newsData.category || 'Update'}</span>
            
            <h2 style="margin-top: 0; color: #013D47;">${newsData.title}</h2>
            
            <p style="font-size: 16px; line-height: 1.6; color: #555;">
              ${newsData.excerpt || 'New update available on OceanIQ.'}
            </p>
            
            <div style="text-align: center;">
              <a href="http://localhost:5173/news/${newsData._id}" class="btn">Read Full Article</a>
            </div>
          </div>
          <div class="footer">
            <p>You are receiving this email because you subscribed to OceanIQ updates.</p>
            <p><a href="http://localhost:5173/news" style="color: #046371;">Unsubscribe</a></p>
            <p>&copy; ${new Date().getFullYear()} OceanIQ. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
        isMultiple: true // Important for sending to multiple recipients efficiently
    };

    try {
        await sgMail.send(msg);
        console.log(`News notification sent to ${to.length} recipients.`);
    } catch (error) {
        console.error("Error sending news notification:", error);
        if (error.response) {
            console.error(error.response.body);
        }
    }
}
