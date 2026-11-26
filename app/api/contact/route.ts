
import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(request: Request) {
    try {
        const apiKey = process.env.RESEND_API_KEY;

        if (!apiKey) {
            console.error("RESEND_API_KEY is not configured.");

            return NextResponse.json(
                { error: "Email service is not configured." },
                { status: 500 }
            );
        }

        const resend = new Resend(apiKey);

        const { name, email, message } = await request.json();

        if (!name || !email || !message) {
            return NextResponse.json(
                { error: "Missing required fields." },
                { status: 400 }
            );
        }

        const adminEmail = process.env.ADMIN_EMAIL;

        if (!adminEmail) {
            return NextResponse.json(
                { error: "Admin email is not configured." },
                { status: 500 }
            );
        }

        // Email to you
        const adminResult = await resend.emails.send({
            from: "Manan Khatri <hello@manankhatri.xyz>",
            to: adminEmail,
            replyTo: email,
            subject: `New message from ${name}`,
            text: `You received a new message through manankhatri.xyz.

Name: ${name}
Email: ${email}

Message:
${message}`,
        });

        if (adminResult.error) {
            console.error("Admin email error:", adminResult.error);

            return NextResponse.json(
                { error: "Failed to send notification email." },
                { status: 500 }
            );
        }

        // Confirmation email to visitor
        const visitorResult = await resend.emails.send({
            from: "Manan Khatri <hello@manankhatri.xyz>",
            to: email,
            subject: "Thanks for reaching out!",
            text: `Hi ${name},

Thanks for reaching out through my website.

I've received your message and will get back to you soon.

Your message:

"${message}"

— Manan`,
        });

        if (visitorResult.error) {
            console.error("Visitor confirmation email error:", visitorResult.error);

            return NextResponse.json(
                {
                    success: true,
                    warning: "Message received, but confirmation email could not be sent."
                },
                { status: 200 }
            );
        }

        return NextResponse.json({
            success: true,
        });

    } catch (error) {
        console.error("Email sending error:", error);

        return NextResponse.json(
            { error: "Failed to send email." },
            { status: 500 }
        );
    }
}
