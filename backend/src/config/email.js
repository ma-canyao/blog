import nodemailer from 'nodemailer';

// 创建邮件传输对象
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER, // 你的 Gmail 邮箱
      pass: process.env.EMAIL_PASSWORD // Gmail 应用专用密码
    }
  });
};

// 发送密码重置邮件
export const sendPasswordResetEmail = async (to, resetUrl, username) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"${process.env.APP_NAME || '个人博客'}" <${process.env.EMAIL_USER}>`,
    to: to,
    subject: '重置您的密码',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background-color: #ffffff;
              border-radius: 10px;
              padding: 40px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 32px;
              font-weight: bold;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              margin-bottom: 10px;
            }
            .content {
              margin: 30px 0;
            }
            .button {
              display: inline-block;
              padding: 14px 32px;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              text-decoration: none;
              border-radius: 8px;
              font-weight: bold;
              margin: 20px 0;
            }
            .button:hover {
              opacity: 0.9;
            }
            .warning {
              background-color: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #eee;
              text-align: center;
              color: #666;
              font-size: 14px;
            }
            .link {
              color: #667eea;
              word-break: break-all;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">🔐 密码重置</div>
              <p>您好，${username || '用户'}！</p>
            </div>
            
            <div class="content">
              <p>我们收到了您的密码重置请求。点击下面的按钮重置您的密码：</p>
              
              <div style="text-align: center;">
                <a href="${resetUrl}" class="button">重置密码</a>
              </div>
              
              <p>或者复制以下链接到浏览器中打开：</p>
              <p class="link">${resetUrl}</p>
              
              <div class="warning">
                <strong>⚠️ 重要提示：</strong>
                <ul style="margin: 10px 0; padding-left: 20px;">
                  <li>此链接仅在 <strong>1小时内</strong> 有效</li>
                  <li>如果您没有请求重置密码，请忽略此邮件</li>
                  <li>为了您的账户安全，请勿将此链接分享给他人</li>
                </ul>
              </div>
            </div>
            
            <div class="footer">
              <p>此邮件由系统自动发送，请勿直接回复。</p>
              <p>© ${new Date().getFullYear()} ${process.env.APP_NAME || '个人博客'}. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('邮件发送成功:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('邮件发送失败:', error);
    throw error;
  }
};

// 测试邮件配置
export const testEmailConfig = async () => {
  try {
    console.log('📧 正在测试邮件配置...');
    console.log('   邮箱地址:', process.env.EMAIL_USER);
    console.log('   密码长度:', process.env.EMAIL_PASSWORD?.length, '位');
    
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ 邮件服务器配置正确');
    return true;
  } catch (error) {
    console.error('❌ 邮件服务器配置错误:');
    console.error('   错误类型:', error.code || error.name);
    console.error('   错误信息:', error.message);
    
    if (error.code === 'EAUTH') {
      console.error('\n💡 认证失败！可能的原因：');
      console.error('   1. 应用专用密码不正确');
      console.error('   2. 未启用两步验证');
      console.error('   3. 应用专用密码已被撤销');
      console.error('   解决方法：重新生成应用专用密码');
      console.error('   链接：https://myaccount.google.com/apppasswords\n');
    } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
      console.error('\n💡 网络连接失败！可能的原因：');
      console.error('   1. 无法访问 Gmail 服务器');
      console.error('   2. 防火墙阻止了连接');
      console.error('   3. 网络不稳定\n');
    }
    
    return false;
  }
};

