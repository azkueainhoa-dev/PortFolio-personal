import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_RECIPIENT = 'azkueainhoa@gmail.com';
const CAPTCHA_SECRET = process.env.CAPTCHA_SECRET || crypto.randomBytes(32).toString('hex');
const CAPTCHA_TTL_MS = 10 * 60 * 1000;

const activeNonces = new Map<string, number>();
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

const ALLOWED_INQUIRY_TYPES = new Set([
  'Auxiliar Administrativo',
  'Educación y Atención Infantil',
  'Acción Social y Dinamización',
  'Entrevista o Consulta General',
]);

function getRecipientEmail(): string {
  const configured = (process.env.CONTACT_RECIPIENT_EMAIL || DEFAULT_RECIPIENT).trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(configured) ? configured : DEFAULT_RECIPIENT;
}

function pruneExpiredMaps() {
  const now = Date.now();
  for (const [nonce, exp] of activeNonces.entries()) {
    if (exp < now) activeNonces.delete(nonce);
  }
  for (const [ip, entry] of rateLimitStore.entries()) {
    if (entry.resetAt < now) rateLimitStore.delete(ip);
  }
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function checkRateLimit(ip: string): boolean {
  pruneExpiredMaps();
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 8;
  const existing = rateLimitStore.get(ip);
  if (!existing || existing.resetAt < now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

function signPayload(data: string): string {
  return crypto.createHmac('sha256', CAPTCHA_SECRET).update(data).digest('hex');
}

function hashAnswer(answer: string, nonce: string): string {
  return crypto
    .createHmac('sha256', CAPTCHA_SECRET)
    .update(`${nonce}:${answer.trim().toLowerCase()}`)
    .digest('hex');
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function resolveRequestOrigin(req: Request): { origin: string; referer: string } {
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
      (typeof req.headers.host === 'string' ? req.headers.host : `localhost:${PORT}`);
    const proto =
      (typeof req.headers['x-forwarded-proto'] === 'string' && req.headers['x-forwarded-proto'].split(',')[0].trim()) ||
      'http';
    origin = `${proto}://${host}`;
  }

  const referer = /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(refererHeader) ? refererHeader : `${origin}/`;
  return { origin, referer };
}

function buildCaptchaSvg(expression: string): string {
  const chars = expression.split('');
  const width = 220;
  const height = 64;
  const startX = 24;
  const stepX = 26;

  const glyphs = chars
    .map((ch, idx) => {
      const x = startX + idx * stepX + crypto.randomInt(-2, 3);
      const y = 41 + crypto.randomInt(-4, 5);
      const rotate = crypto.randomInt(-11, 12);
      const color = idx % 2 === 0 ? '#0B1F3A' : '#1E56A0';
      return `<text x="${x}" y="${y}" transform="rotate(${rotate} ${x} ${y})" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="26" font-weight="700" fill="${color}">${escapeXml(ch)}</text>`;
    })
    .join('');

  const line1Y1 = crypto.randomInt(12, 28);
  const line1Y2 = crypto.randomInt(36, 54);
  const line2Y1 = crypto.randomInt(36, 56);
  const line2Y2 = crypto.randomInt(10, 30);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Verificacion matematica">
  <rect width="${width}" height="${height}" rx="8" fill="#F8FAFC"/>
  <path d="M 8 ${line1Y1} Q 110 ${crypto.randomInt(10, 56)}, ${width - 8} ${line1Y2}" stroke="#CBD5E1" stroke-width="1.5" fill="none"/>
  <path d="M 8 ${line2Y1} Q 110 ${crypto.randomInt(10, 56)}, ${width - 8} ${line2Y2}" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>
  ${glyphs}
</svg>`;
}

function createChallenge() {
  pruneExpiredMaps();
  const ops = ['+', '-', '×'] as const;
  const op = ops[crypto.randomInt(0, ops.length)];
  let a = 0;
  let b = 0;
  let result = 0;

  if (op === '+') {
    a = crypto.randomInt(4, 18);
    b = crypto.randomInt(3, 15);
    result = a + b;
  } else if (op === '-') {
    a = crypto.randomInt(10, 25);
    b = crypto.randomInt(2, 9);
    result = a - b;
  } else {
    a = crypto.randomInt(2, 9);
    b = crypto.randomInt(2, 9);
    result = a * b;
  }

  const expression = `${a} ${op} ${b} = ?`;
  const nonce = crypto.randomBytes(16).toString('hex');
  const exp = Date.now() + CAPTCHA_TTL_MS;
  activeNonces.set(nonce, exp);

  const answerHash = hashAnswer(String(result), nonce);
  const payload = Buffer.from(JSON.stringify({ nonce, exp, answerHash })).toString('base64url');
  const sig = signPayload(payload);

  return {
    token: `${payload}.${sig}`,
    svg: buildCaptchaSvg(expression),
    expiresInSeconds: Math.floor(CAPTCHA_TTL_MS / 1000),
  };
}

function verifyCaptchaToken(token: string, userAnswer: string): { valid: boolean; reason?: string } {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return { valid: false, reason: 'Token de verificación inválido.' };
  }
  const [payload, providedSig] = parts;
  const expectedSig = signPayload(payload);

  const sigBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, reason: 'Firma de verificación inválida.' };
  }

  let parsed: { nonce: string; exp: number; answerHash: string };
  try {
    parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, reason: 'No se pudo validar el código de verificación.' };
  }

  if (!parsed.nonce || !parsed.exp || !parsed.answerHash) {
    return { valid: false, reason: 'Token incompleto.' };
  }
  if (Date.now() > parsed.exp) {
    activeNonces.delete(parsed.nonce);
    return { valid: false, reason: 'El código captcha ha caducado. Genera uno nuevo.' };
  }
  if (!activeNonces.has(parsed.nonce)) {
    return { valid: false, reason: 'Este código captcha ya ha sido utilizado. Genera uno nuevo.' };
  }

  const candidateHash = hashAnswer(userAnswer, parsed.nonce);
  const aBuf = Buffer.from(candidateHash);
  const bBuf = Buffer.from(parsed.answerHash);
  if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
    return { valid: false, reason: 'La respuesta del captcha no es correcta.' };
  }

  activeNonces.delete(parsed.nonce);
  return { valid: true };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/captcha', (_req: Request, res: Response) => {
    const challenge = createChallenge();
    res.setHeader('Cache-Control', 'no-store');
    res.json(challenge);
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Has superado el límite temporal de envíos. Inténtalo de nuevo en unos minutos.',
      });
      return;
    }

    const body = req.body ?? {};
    const name = sanitizeText(body.name, 100);
    const email = sanitizeText(body.email, 160);
    const phone = sanitizeText(body.phone, 30);
    const rawInquiryType = sanitizeText(body.inquiryType, 80);
    const inquiryType = ALLOWED_INQUIRY_TYPES.has(rawInquiryType)
      ? rawInquiryType
      : 'Entrevista o Consulta General';
    const subject = sanitizeText(body.subject, 120) || 'Consulta desde la web';
    const message = sanitizeText(body.message, 2500);
    const captchaToken = sanitizeText(body.captchaToken, 1024);
    const captchaAnswer = sanitizeText(body.captchaAnswer, 20);
    const companyWebsite = sanitizeText(body.companyWebsite, 200);

    if (companyWebsite.length > 0) {
      res.status(400).json({ ok: false, error: 'Solicitud rechazada por el filtro antispam.' });
      return;
    }

    if (name.length < 2) {
      res.status(400).json({ ok: false, error: 'Introduce tu nombre completo (mínimo 2 caracteres).' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ ok: false, error: 'Introduce una dirección de correo electrónico válida.' });
      return;
    }

    if (message.length < 10) {
      res.status(400).json({ ok: false, error: 'El mensaje debe tener al menos 10 caracteres.' });
      return;
    }

    const captchaResult = verifyCaptchaToken(captchaToken, captchaAnswer);
    if (!captchaResult.valid) {
      res.status(400).json({ ok: false, error: captchaResult.reason || 'Captcha incorrecto.' });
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
        res.status(502).json({
          ok: false,
          recipient,
          needsActivation,
          error:
            rawFsMsg ||
            'El servicio de envío devolvió un error. Puedes usar el botón de respaldo por correo.',
        });
        return;
      }

      res.json({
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
      res.status(502).json({
        ok: false,
        recipient,
        error:
          'No se pudo contactar con el servicio de correo desde el servidor.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
