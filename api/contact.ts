import type { IncomingMessage, ServerResponse } from 'node:http';

const DEFAULT_RECIPIENT = 'azkueainhoa@gmail.com';

const ALLOWED_INQUIRY_TYPES = new Set([
  'Auxiliar Administrativo',
  'Educación y Atención Infantil',
  'Acción Social y Dinamización',
  'Entrevista o Consulta General',
]);

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (data: unknown) => void;
}

function sendJson(res: VercelResponse, statusCode: number, data: unknown) {
  if (typeof res.status === 'function') {
    const statusRes = res.status(statusCode);
    if (typeof statusRes.json === 'function') {
      statusRes.json(data);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function getRecipientEmail(): string {
  const configured = (process.env.CONTACT_RECIPIENT_EMAIL || DEFAULT_RECIPIENT).trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(configured) ? configured : DEFAULT_RECIPIENT;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function resolveRequestOrigin(req: VercelRequest): { origin: string; referer: string } {
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  const refererHeader = typeof req.headers.referer === 'string' ? req.headers.referer.trim() : '';

  let origin = '';
  if (/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(originHeader)) {
    origin = originHeader;
  } else if (/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(refererHeader)) {
    try {
      origin = new URL(refererHeader).origin;
    } catch {
      origin = '';
    }
  }

  if (!origin) {
    const host =
      (typeof req.headers['x-forwarded-host'] === 'string' && req.headers['x-forwarded-host'].split(',')[0].trim()) ||
      (typeof req.headers.host === 'string' ? req.headers.host : 'vercel.app');
    const proto =
      (typeof req.headers['x-forwarded-proto'] === 'string' && req.headers['x-forwarded-proto'].split(',')[0].trim()) ||
      'https';
    origin = `${proto}://${host}`;
  }

  const referer = /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(refererHeader) ? refererHeader : `${origin}/`;
  return { origin, referer };
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Método no permitido.' });
    return;
  }

  const body = await readJsonBody(req);
  const name = sanitizeText(body.name, 100);
  const email = sanitizeText(body.email, 160);
  const phone = sanitizeText(body.phone, 30);
  const rawInquiryType = sanitizeText(body.inquiryType, 80);
  const inquiryType = ALLOWED_INQUIRY_TYPES.has(rawInquiryType)
    ? rawInquiryType
    : 'Entrevista o Consulta General';
  const subject = sanitizeText(body.subject, 120) || 'Consulta desde la web';
  const message = sanitizeText(body.message, 2500);
  const companyWebsite = sanitizeText(body.companyWebsite, 200);

  if (companyWebsite.length > 0) {
    sendJson(res, 400, { ok: false, error: 'Solicitud rechazada por el filtro antispam.' });
    return;
  }

  if (name.length < 2) {
    sendJson(res, 400, { ok: false, error: 'Introduce tu nombre completo (mínimo 2 caracteres).' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email)) {
    sendJson(res, 400, { ok: false, error: 'Introduce una dirección de correo electrónico válida.' });
    return;
  }

  if (message.length < 10) {
    sendJson(res, 400, { ok: false, error: 'El mensaje debe tener al menos 10 caracteres.' });
    return;
  }

  const recipient = getRecipientEmail();
  const { origin, referer } = resolveRequestOrigin(req);
  const userAgent =
    (typeof req.headers['user-agent'] === 'string' && req.headers['user-agent']) ||
    'Mozilla/5.0 (compatible; PortfolioContact/1.0)';
  const formSubmitUrl = `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`;

  try {
    const fsResponse = await fetch(formSubmitUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: origin,
        Referer: referer,
        'User-Agent': userAgent,
      },
      body: JSON.stringify({
        name,
        email,
        phone: phone || 'No especificado',
        motivo: inquiryType,
        asunto: subject,
        message,
        _subject: `[Web CV Ainhoa Azkue] ${inquiryType}: ${subject}`,
        _replyto: email,
        _template: 'table',
        _captcha: 'false',
      }),
    });

    const fsData = (await fsResponse.json().catch(() => ({}))) as {
      success?: string | boolean;
      message?: string;
    };

    const rawFsMsg = typeof fsData.message === 'string' ? fsData.message : '';
    const needsActivation = /activate\s*form|activation|confirm/i.test(rawFsMsg);

    const succeeded =
      fsResponse.ok &&
      (fsData.success === true || fsData.success === 'true' || fsData.success === undefined);

    if (!succeeded) {
      sendJson(res, 502, {
        ok: false,
        recipient,
        needsActivation,
        error:
          rawFsMsg ||
          'El servicio de envío devolvió un error. Puedes usar el botón de respaldo por correo.',
      });
      return;
    }

    sendJson(res, 200, {
      ok: true,
      deliveredVia: 'formsubmit',
      recipient,
      needsActivation,
      formSubmitMessage: rawFsMsg,
      message: needsActivation
        ? `Mensaje registrado. Por ser la primera vez, revisa la bandeja de ${recipient} (también spam) y pulsa "Activate Form" en el correo de FormSubmit.`
        : `Tu mensaje ha sido enviado correctamente a ${recipient}.`,
    });
  } catch {
    sendJson(res, 502, {
      ok: false,
      recipient,
      error: 'No se pudo conectar con el servicio de correo desde la función serverless.',
    });
  }
}
