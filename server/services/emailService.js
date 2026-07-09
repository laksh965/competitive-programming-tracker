const nodemailer = require("nodemailer");

const getTransporter = () => {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.warn("⚠️ SMTP credentials not configured. Running email service in MOCK mode (logging to console).");
        return {
            sendMail: async (options) => {
                console.log("---------------- MOCK EMAIL ----------------");
                console.log(`To:      ${options.to}`);
                console.log(`Subject: ${options.subject}`);
                console.log(`Content length: ${options.html.length} chars`);
                console.log("--------------------------------------------");
                return { messageId: `mock-id-${Date.now()}` };
            }
        };
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: String(process.env.SMTP_PORT) === "465",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
};

const getPlatformColor = (platform) => {
    switch (String(platform).toLowerCase()) {
        case "codeforces": return "#3b82f6";
        case "leetcode": return "#f59e0b";
        case "codechef": return "#b8860b";
        case "geeksforgeeks": return "#10b981";
        default: return "#b8860b";
    }
};

const getRandomQuote = () => {
    const quotes = [
        "In competitive programming, the compiler is your editor and time is your judge. Focus, optimize, and win!",
        "Every compile error is a step closer to clean code. Go get those accepted submissions!",
        "No code is faster than no code. Keep it clean, simple, and optimal.",
        "Success is not final, failure is not fatal: it is the courage to continue that counts. Code on!",
        "The best way to predict the future is to write it. Good luck in the upcoming challenge!"
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
};

const sendContestReminderEmail = async (user, contest) => {
    const transporter = getTransporter();
    const color = getPlatformColor(contest.platform);
    const dateStr = new Date(contest.startTime).toLocaleString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName: "short"
    });

    const durationHrs = (contest.duration / 3600).toFixed(1);
    const timeRemaining = Math.max(0, Math.round((new Date(contest.startTime) - new Date()) / (3600 * 1000)));

    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f6f9fc; color: #1c1917; margin: 0; padding: 20px; }
                .card { max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e6dfd4; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
                .header { background: linear-gradient(135deg, ${color} 0%, #1c1917 100%); color: #ffffff; padding: 30px; text-align: center; }
                .header h1 { margin: 0; font-size: 24px; font-weight: bold; letter-spacing: 0.5px; }
                .platform-tag { display: inline-block; padding: 4px 10px; background-color: rgba(255,255,255,0.15); border-radius: 4px; font-size: 11px; text-transform: uppercase; font-weight: bold; margin-top: 10px; }
                .content { padding: 30px; line-height: 1.6; }
                .metric-row { display: flex; justify-content: space-between; border-bottom: 1px dashed #e6dfd4; padding: 12px 0; }
                .metric-label { color: #57534e; font-size: 13px; font-weight: 600; }
                .metric-value { font-weight: bold; color: #1c1917; }
                .btn-container { text-align: center; margin: 30px 0; }
                .btn { display: inline-block; padding: 12px 28px; background-color: ${color}; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px; text-transform: uppercase; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
                .quote-box { background-color: #fcfbf9; border-left: 4px solid ${color}; padding: 15px; font-style: italic; color: #57534e; margin-top: 20px; font-size: 13px; }
                .footer { background-color: #fcfbf9; padding: 20px; text-align: center; font-size: 11px; color: #a8a29e; border-top: 1px solid #e6dfd4; }
            </style>
        </head>
        <body>
            <div class="card">
                <div class="header">
                    <h1>Upcoming Contest Reminder</h1>
                    <div class="platform-tag">${contest.platform}</div>
                </div>
                <div class="content">
                    <p>Hello <strong>${user.name}</strong>,</p>
                    <p>This is an automated reminder that a contest you might be interested in is starting soon on <strong>${contest.platform}</strong>.</p>
                    
                    <div style="margin-top: 20px; border: 1px solid #e6dfd4; border-radius: 8px; padding: 15px;">
                        <h3 style="margin-top: 0; color: #1c1917; font-family: Georgia, serif;">${contest.name}</h3>
                        
                        <div class="metric-row">
                            <span class="metric-label">Start Time</span>
                            <span class="metric-value">${dateStr}</span>
                        </div>
                        <div class="metric-row">
                            <span class="metric-label">Duration</span>
                            <span class="metric-value">${durationHrs} Hours</span>
                        </div>
                        <div class="metric-row">
                            <span class="metric-label">Time Remaining</span>
                            <span class="metric-value" style="color: ${color};">${timeRemaining} Hours</span>
                        </div>
                    </div>

                    <div class="btn-container">
                        <a href="${contest.url}" class="btn" target="_blank">Register & Compete</a>
                    </div>

                    <div class="quote-box">
                        "${getRandomQuote()}"
                    </div>
                </div>
                <div class="footer">
                    Sent automatically by CP Tracker. You can manage notification settings in your dashboard console.<br>
                    © 2026 Competitive Programming Tracker
                </div>
            </div>
        </body>
        </html>
    `;

    return transporter.sendMail({
        from: `"CP Tracker" <${process.env.SMTP_USER || "noreply@cptracker.com"}>`,
        to: user.email,
        subject: `🔔 Contest Reminder: ${contest.name} on ${contest.platform}`,
        html: htmlContent,
    });
};

const sendContestResultEmail = async (user, perf) => {
    const transporter = getTransporter();
    const color = getPlatformColor(perf.platform);
    
    let deltaBadge = "";
    if (perf.ratingChange !== undefined && perf.ratingChange !== null) {
        const sign = perf.ratingChange >= 0 ? "+" : "";
        const badgeColor = perf.ratingChange >= 0 ? "#10b981" : "#ef4444";
        const deltaText = `${sign}${perf.ratingChange}`;
        
        deltaBadge = `<span style="background-color: ${badgeColor}15; color: ${badgeColor}; border: 1px solid ${badgeColor}30; padding: 3px 8px; border-radius: 4px; font-weight: bold; font-size: 13px;">${deltaText}</span>`;
    }

    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f6f9fc; color: #1c1917; margin: 0; padding: 20px; }
                .card { max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e6dfd4; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
                .header { background: linear-gradient(135deg, ${color} 0%, #1c1917 100%); color: #ffffff; padding: 30px; text-align: center; }
                .header h1 { margin: 0; font-size: 24px; font-weight: bold; letter-spacing: 0.5px; }
                .platform-tag { display: inline-block; padding: 4px 10px; background-color: rgba(255,255,255,0.15); border-radius: 4px; font-size: 11px; text-transform: uppercase; font-weight: bold; margin-top: 10px; }
                .content { padding: 30px; line-height: 1.6; }
                .metric-row { display: flex; justify-content: space-between; border-bottom: 1px dashed #e6dfd4; padding: 12px 0; align-items: center; }
                .metric-label { color: #57534e; font-size: 13px; font-weight: 600; }
                .metric-value { font-weight: bold; color: #1c1917; }
                .btn-container { text-align: center; margin: 25px 0; display: flex; justify-content: center; gap: 15px; }
                .btn { display: inline-block; padding: 10px 20px; background-color: ${color}; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 13px; text-transform: uppercase; box-shadow: 0 2px 4px rgba(0,0,0,0.08); }
                .btn-secondary { background-color: transparent; border: 1px solid #e6dfd4; color: #1c1917 !important; box-shadow: none; }
                .summary-box { background-color: #fcfbf9; border-left: 4px solid ${color}; padding: 15px; color: #1c1917; margin-top: 20px; font-size: 13px; }
                .footer { background-color: #fcfbf9; padding: 20px; text-align: center; font-size: 11px; color: #a8a29e; border-top: 1px solid #e6dfd4; }
            </style>
        </head>
        <body>
            <div class="card">
                <div class="header">
                    <h1>Contest Performance Report</h1>
                    <div class="platform-tag">${perf.platform}</div>
                </div>
                <div class="content">
                    <p>Hello <strong>${user.name}</strong>,</p>
                    <p>Congratulations on completing the contest! Your official ranking and rating adjustments are ready.</p>
                    
                    <div style="margin-top: 20px; border: 1px solid #e6dfd4; border-radius: 8px; padding: 15px;">
                        <h3 style="margin-top: 0; color: #1c1917; font-family: Georgia, serif;">${perf.contestName}</h3>
                        
                        <div class="metric-row">
                            <span class="metric-label">Rank</span>
                            <span class="metric-value">${perf.rank}</span>
                        </div>
                        ${perf.ratingChange !== undefined && perf.ratingChange !== null ? `
                        <div class="metric-row">
                            <span class="metric-label">Rating Change</span>
                            <span class="metric-value">${deltaBadge}</span>
                        </div>
                        ` : ''}
                        ${perf.newRating ? `
                        <div class="metric-row">
                            <span class="metric-label">New Rating</span>
                            <span class="metric-value" style="color: ${color};">${perf.newRating}</span>
                        </div>
                        ` : ''}
                        ${perf.solved !== undefined ? `
                        <div class="metric-row">
                            <span class="metric-label">Problems Solved</span>
                            <span class="metric-value">${perf.solved} ${perf.totalProblems ? ` / ${perf.totalProblems}` : ''}</span>
                        </div>
                        ` : ''}
                    </div>

                    <div class="summary-box">
                        <strong>Performance Summary:</strong> ${perf.summary || 'Contest successfully logged to CP Tracker dashboard console.'}
                    </div>

                    <div class="btn-container">
                        ${perf.standingsUrl ? `<a href="${perf.standingsUrl}" class="btn" target="_blank">View Standings</a>` : ''}
                        ${perf.submissionsUrl ? `<a href="${perf.submissionsUrl}" class="btn btn-secondary" target="_blank">My Submissions</a>` : ''}
                    </div>
                </div>
                <div class="footer">
                    Sent automatically by CP Tracker. You can manage notification settings in your dashboard settings panel.<br>
                    © 2026 Competitive Programming Tracker
                </div>
            </div>
        </body>
        </html>
    `;

    return transporter.sendMail({
        from: `"CP Tracker" <${process.env.SMTP_USER || "noreply@cptracker.com"}>`,
        to: user.email,
        subject: `📊 Performance Report: ${perf.contestName} on ${perf.platform}`,
        html: htmlContent,
    });
};

const sendTestEmail = async (user) => {
    const transporter = getTransporter();
    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f6f9fc; color: #1c1917; margin: 0; padding: 20px; }
                .card { max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e6dfd4; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
                .header { background: linear-gradient(135deg, #b8860b 0%, #1c1917 100%); color: #ffffff; padding: 35px; text-align: center; }
                .header h1 { margin: 0; font-size: 24px; font-weight: bold; }
                .content { padding: 30px; line-height: 1.6; text-align: center; }
                .success-badge { display: inline-block; font-size: 40px; margin-bottom: 20px; }
                .footer { background-color: #fcfbf9; padding: 20px; text-align: center; font-size: 11px; color: #a8a29e; border-top: 1px solid #e6dfd4; }
            </style>
        </head>
        <body>
            <div class="card">
                <div class="header">
                    <h1>CP Tracker Notification Test</h1>
                </div>
                <div class="content">
                    <span class="success-badge">✅</span>
                    <p>Hello <strong>${user.name}</strong>,</p>
                    <p>This is a test notification confirming that the SMTP server integration with your **Competitive Programming Tracker** is working successfully!</p>
                    <p style="color: #57534e; font-size: 13px; margin-top: 20px;">You are now ready to receive automated contest reminders and results reports.</p>
                </div>
                <div class="footer">
                    Sent automatically by CP Tracker.<br>
                    © 2026 Competitive Programming Tracker
                </div>
            </div>
        </body>
        </html>
    `;

    return transporter.sendMail({
        from: `"CP Tracker" <${process.env.SMTP_USER || "noreply@cptracker.com"}>`,
        to: user.email,
        subject: `🧪 CP Tracker: Email Notification Delivery Test`,
        html: htmlContent,
    });
};

module.exports = {
    sendContestReminderEmail,
    sendContestResultEmail,
    sendTestEmail,
};
