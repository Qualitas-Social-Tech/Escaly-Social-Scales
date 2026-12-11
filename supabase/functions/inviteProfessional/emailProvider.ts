export interface EmailPayload {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export interface EmailProvider {
  sendEmail(payload: EmailPayload): Promise<{ success: boolean; error?: string }>;
}

// SendGrid implementation stub
export class SendGridProvider implements EmailProvider {
  private apiKey: string;
  private from: string;

  constructor(apiKey: string, from: string) {
    this.apiKey = apiKey;
    this.from = from;
  }

  async sendEmail(payload: EmailPayload): Promise<{ success: boolean; error?: string }> {
    const url = 'https://api.sendgrid.com/v3/mail/send';
    const body = {
      personalizations: [
        { to: [{ email: payload.to }], subject: payload.subject }
      ],
      from: { email: this.from, name: 'Escaly' },
      content: [] as { type: string; value: string }[],
      tracking_settings: {
        click_tracking: {
          enable: false,
          enable_text: false
        },
        open_tracking: {
          enable: false
        },
        subscription_tracking: {
          enable: false
        }
      },
      mail_settings: {
        footer: {
          enable: false
        },
        sandbox_mode: {
          enable: false
        }
      }
    };
    if (payload.text) {
      body.content.push({ type: 'text/plain', value: payload.text });
    }
    if (payload.html) {
      body.content.push({ type: 'text/html', value: payload.html });
    }
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const errorText = await res.text();
        console.error('[SendGrid] Error sending email:', errorText);
        return { success: false, error: errorText };
      }
      return { success: true };
    } catch (err: any) {
      console.error('[SendGrid] Exception sending email:', err);
      return { success: false, error: err?.message || String(err) };
    }
  }
} 