const { Resend } = require('resend');

async function sendCode(email, code, purpose) {
    const reset = purpose === 'reset';
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
        from: reset ? 'noreply@amardaatgal.risk.mn' : 'onboarding@resend.dev',
        to: email,
        subject: reset ? 'Нууц үг сэргээх код' : 'Амар Даатгалд тавтай морилно уу!',
        html: '<p>Таны баталгаажуулалтын код</p><h1>' + code + '</h1>',
    });
    if (error) throw new Error('Verification email failed');
}

module.exports = { sendCode };
