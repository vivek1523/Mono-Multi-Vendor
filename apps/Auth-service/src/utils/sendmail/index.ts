import Nodemailer from 'nodemailer';
import Dotenv from 'dotenv';
import Ejs from 'ejs'
import Path from 'path'

Dotenv.config();

const Transporter = Nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    service: process.env.SMTP_SERVICE,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
    },
});

//Renser EJS email template
const RenderEmailTemplate = async(templateName: string, data: Record<string, any>): Promise<string> =>{
    const TemplatePath = Path.join(
        process.cwd(),
        "apps",
        "Auth-service",
        "src",
        "utils",
        "email-templates",
        `${templateName}.ejs`
    );

    return Ejs.renderFile(TemplatePath, data);
};

//Send Mail using Nodemailer
export const SendEmail = async(to: string, subject: string, templateName: string, data: Record<string, any>) =>{
    try {
        const html = await RenderEmailTemplate(templateName, data);

        await Transporter.sendMail({
            from: `<${process.env.SMPT_USER}`,
            to,
            subject,
            html,
        });
        return true;
    } catch (error) {
       console.log("Error Sending mail", error);
       return false;   
    }
}

