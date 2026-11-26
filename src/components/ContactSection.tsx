import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, FileDown, Mail, MapPin, Phone, RefreshCw, Send } from 'lucide-react';
import { PROFILE } from '../data/cvData';

const INQUIRY_OPTIONS = [
  'Auxiliar Administrativo',
  'Educación y Atención Infantil',
  'Acción Social y Dinamización',
  'Entrevista o Consulta General',
] as const;

type InquiryOption = (typeof INQUIRY_OPTIONS)[number];

interface CaptchaState {
  mode: 'server' | 'client';
  token: string;
  imageSrc: string;
  expectedAnswer?: string;
}

const DEFAULT_RECIPIENT =
  import.meta.env.VITE_CONTACT_RECIPIENT_EMAIL || PROFILE.contactFormRecipient;

function buildCanvasMathCaptcha(): CaptchaState {
  const ops = ['+', '-', '×'] as const;
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a = 0;
  let b = 0;
  let result = 0;

  if (op === '+') {
    a = Math.floor(Math.random() * 14) + 4;
    b = Math.floor(Math.random() * 11) + 2;
    result = a + b;
  } else if (op === '-') {
    a = Math.floor(Math.random() * 14) + 10;
    b = Math.floor(Math.random() * 8) + 2;
    result = a - b;
  } else {
    a = Math.floor(Math.random() * 7) + 2;
    b = Math.floor(Math.random() * 7) + 2;
    result = a * b;
  }

  const expr = `${a} ${op} ${b} = ?`;
  const width = 220;
  const height = 64;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, 16 + Math.random() * 16);
    ctx.quadraticCurveTo(110, 10 + Math.random() * 44, width - 8, 34 + Math.random() * 18);
    ctx.stroke();

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(8, 36 + Math.random() * 18);
    ctx.quadraticCurveTo(110, 10 + Math.random() * 44, width - 8, 12 + Math.random() * 18);
    ctx.stroke();
    ctx.setLineDash([]);

    const chars = expr.split('');
    chars.forEach((ch, idx) => {
      const x = 26 + idx * 26 + (Math.random() * 4 - 2);
      const y = 39 + (Math.random() * 6 - 3);
      const angle = ((Math.random() * 18 - 9) * Math.PI) / 180;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = 'bold 25px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillStyle = idx % 2 === 0 ? '#0B1F3A' : '#1E56A0';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
  }

  return {
    mode: 'client',
    token: 'client-canvas',
    imageSrc: canvas.toDataURL('image/png'),
    expectedAnswer: String(result),
  };
}

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState<InquiryOption>('Auxiliar Administrativo');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');

  const [captcha, setCaptcha] = useState<CaptchaState | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    message: string;
    needsActivation: boolean;
    recipient: string;
    mailtoHref: string;
  } | null>(null);

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const res = await fetch('/api/captcha', { cache: 'no-store' });
      if (res.status === 404 || !res.ok) {
        setCaptcha(buildCanvasMathCaptcha());
        setCaptchaAnswer('');
        return;
      }
      const data = await res.json();
      if (typeof data.svg === 'string' && typeof data.token === 'string') {
        setCaptcha({
          mode: 'server',
          token: data.token,
          imageSrc: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(data.svg)}`,
        });
      } else {
        setCaptcha(buildCanvasMathCaptcha());
      }
      setCaptchaAnswer('');
    } catch {
      setCaptcha(buildCanvasMathCaptcha());
      setCaptchaAnswer('');
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  const buildMailtoHref = (
    recipient: string,
    payload: {
      name: string;
      email: string;
      phone: string;
      inquiryType: string;
      subject: string;
      message: string;
    }
  ) => {
    return `mailto:${recipient}?subject=${encodeURIComponent(
      `[Contacto Web] ${payload.inquiryType}${payload.subject ? ` - ${payload.subject}` : ''}`
    )}&body=${encodeURIComponent(
      `Nombre: ${payload.name}\nCorreo: ${payload.email}\nTeléfono: ${payload.phone || 'No indicado'}\n\n${payload.message}`
    )}`;
  };

  const sendDirectFromBrowser = async (payload: {
    name: string;
    email: string;
    phone: string;
    inquiryType: string;
    subject: string;
    message: string;
  }) => {
    const directRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(DEFAULT_RECIPIENT)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          phone: payload.phone || 'No especificado',
          motivo: payload.inquiryType,
          asunto: payload.subject,
          message: payload.message,
          _subject: `[Web CV Ainhoa Azkue] ${payload.inquiryType}: ${payload.subject}`,
          _replyto: payload.email,
          _template: 'table',
          _captcha: 'false',
        }),
      }
    );

    const directData = (await directRes.json().catch(() => ({}))) as {
      success?: string | boolean;
      message?: string;
    };

    const rawMsg = typeof directData.message === 'string' ? directData.message : '';
    const needsActivation = /activate\s*form|activation|confirm/i.test(rawMsg);
    const ok =
      directRes.ok &&
      (directData.success === true ||
        directData.success === 'true' ||
        directData.success === undefined);

    return { ok, rawMsg, needsActivation };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessInfo(null);

    if (!captcha) {
      setErrorMsg('Espera a que se cargue el código captcha e inténtalo de nuevo.');
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();
    const cleanAnswer = captchaAnswer.trim();

    if (cleanName.length < 2) {
      setErrorMsg('Por favor, indica tu nombre completo.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setErrorMsg('Por favor, introduce un correo electrónico válido.');
      return;
    }

    if (cleanSubject.length < 3) {
      setErrorMsg('Por favor, añade un asunto breve.');
      return;
    }

    if (cleanMessage.length < 10) {
      setErrorMsg('Escribe un mensaje de al menos 10 caracteres.');
      return;
    }

    if (!cleanAnswer) {
      setErrorMsg('Resuelve la operación del captcha para evitar spam.');
      return;
    }

    if (captcha.mode === 'client' && cleanAnswer !== captcha.expectedAnswer) {
      setErrorMsg('La respuesta del captcha no es correcta.');
      await loadCaptcha();
      return;
    }

    if (companyWebsite.trim().length > 0) {
      setErrorMsg('Solicitud rechazada por el filtro antispam.');
      return;
    }

    const savedMailtoHref = buildMailtoHref(DEFAULT_RECIPIENT, {
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      inquiryType,
      subject: cleanSubject,
      message: cleanMessage,
    });

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          inquiryType,
          subject: cleanSubject,
          message: cleanMessage,
          captchaToken: captcha.token,
          captchaAnswer: cleanAnswer,
          companyWebsite,
        }),
      });

      // Respaldo automático desde el navegador ante 404 o 5xx (p.ej. bloqueo Cloudflare a IP de servidor en la nube)
      if (res.status === 404 || res.status >= 500) {
        const direct = await sendDirectFromBrowser({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          inquiryType,
          subject: cleanSubject,
          message: cleanMessage,
        });

        if (!direct.ok) {
          setErrorMsg(
            direct.rawMsg ||
              `No se pudo completar el envío automático. Puedes escribir directamente a ${DEFAULT_RECIPIENT}.`
          );
          await loadCaptcha();
          return;
        }

        setSuccessInfo({
          message: direct.needsActivation
            ? `Mensaje registrado. Por ser la primera vez, revisa tu correo ${DEFAULT_RECIPIENT} (también spam) y pulsa "Activate Form" en el aviso de FormSubmit.`
            : `Tu mensaje ha sido enviado correctamente a ${DEFAULT_RECIPIENT}.`,
          needsActivation: direct.needsActivation,
          recipient: DEFAULT_RECIPIENT,
          mailtoHref: savedMailtoHref,
        });
        setName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
        await loadCaptcha();
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo enviar el mensaje. Revisa los datos.');
        await loadCaptcha();
        return;
      }

      const confirmedRecipient = data.recipient || DEFAULT_RECIPIENT;
      const needsActivation = Boolean(data.needsActivation);
      setSuccessInfo({
        message:
          data.message ||
          `Tu mensaje ha sido enviado correctamente a ${confirmedRecipient}.`,
        needsActivation,
        recipient: confirmedRecipient,
        mailtoHref: buildMailtoHref(confirmedRecipient, {
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          inquiryType,
          subject: cleanSubject,
          message: cleanMessage,
        }),
      });
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      await loadCaptcha();
    } catch {
      try {
        const direct = await sendDirectFromBrowser({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          inquiryType,
          subject: cleanSubject,
          message: cleanMessage,
        });

        if (direct.ok) {
          setSuccessInfo({
            message: direct.needsActivation
              ? `Mensaje registrado. Por ser la primera vez, revisa tu correo ${DEFAULT_RECIPIENT} (también spam) y pulsa "Activate Form" en el aviso de FormSubmit.`
              : `Tu mensaje ha sido enviado correctamente a ${DEFAULT_RECIPIENT}.`,
            needsActivation: direct.needsActivation,
            recipient: DEFAULT_RECIPIENT,
            mailtoHref: savedMailtoHref,
          });
          setName('');
          setEmail('');
          setPhone('');
          setSubject('');
          setMessage('');
          await loadCaptcha();
          return;
        }
      } catch {
        // fallback error handled below
      }
      setErrorMsg('Error de conexión al enviar el mensaje. Usa el botón de correo de respaldo.');
      await loadCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const fallbackMailtoCurrent = buildMailtoHref(DEFAULT_RECIPIENT, {
    name,
    email,
    phone,
    inquiryType,
    subject,
    message,
  });

  return (
    <section
      id="contacto"
      aria-labelledby="contacto-heading"
      className="relative bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2 pb-10 border-b border-slate-200" data-gsap-reveal>
          <p className="text-sm font-semibold text-[#1E56A0]">05. Contacto</p>
          <h2
            id="contacto-heading"
            className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]"
          >
            Contacto <span className="italic font-semibold text-[#1E56A0]">directo</span>
          </h2>
          <p className="text-base text-slate-600">
            Datos de contacto directos y formulario protegido contra spam para consultas sobre{' '}
            {PROFILE.headlineRole}.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Columna izquierda: Datos literales de contacto del currículum */}
          <aside
            aria-label="Datos personales de contacto"
            data-gsap-reveal
            className="lg:col-span-5 rounded-xl bg-[#0B1F3A] text-white p-6 sm:p-8 flex flex-col justify-between gap-8"
          >
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">Datos de contacto</h3>
                <p className="text-sm text-slate-300 italic">{PROFILE.fullName}</p>
              </div>

              <address className="not-italic space-y-5 text-sm sm:text-base">
                <div className="flex items-start gap-3.5">
                  <MapPin className="h-5 w-5 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">Dirección</p>
                    <p className="text-slate-300">
                      {PROFILE.postalCode} {PROFILE.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="h-5 w-5 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">Teléfono</p>
                    <a
                      href={`tel:${PROFILE.phoneHref}`}
                      className="text-slate-300 hover:text-white underline-offset-4 hover:underline tabular-nums"
                    >
                      {PROFILE.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="h-5 w-5 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold text-white">Correo electrónico</p>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="text-slate-300 hover:text-white underline-offset-4 hover:underline break-all"
                    >
                      {PROFILE.email}
                    </a>
                  </div>
                </div>
              </address>

              <div className="border-t border-white/15 pt-5 space-y-2 text-xs sm:text-sm text-slate-300">
                <p className="font-semibold text-white">Otros datos</p>
                <p>{PROFILE.otherDetails.join(' · ')}</p>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={PROFILE.cvPdfPath}
                download="CV_Ainhoa_Azkue_Odriozola.pdf"
                className="inline-flex w-full items-center justify-center gap-2 min-h-[44px] rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-100 transition-colors"
              >
                <FileDown className="h-4 w-4 text-[#1E56A0]" aria-hidden="true" />
                <span>Descargar CV (PDF)</span>
              </a>
            </div>
          </aside>

          {/* Columna derecha: Formulario con captcha canvas PNG y respaldo FormSubmit */}
          <div
            data-gsap-reveal
            className="lg:col-span-7 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8"
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div>
                <span className="block text-sm font-semibold text-[#0B1F3A] mb-2.5">
                  Motivo de contacto
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {INQUIRY_OPTIONS.map((option) => {
                    const active = inquiryType === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setInquiryType(option)}
                        aria-pressed={active}
                        className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-left text-xs sm:text-sm font-medium transition-colors ${
                          active
                            ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0B1F3A]'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sr-only" aria-hidden="true">
                <label htmlFor="company-website">Sitio web de empresa</label>
                <input
                  id="company-website"
                  name="companyWebsite"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                    Nombre y apellidos <span className="text-[#1E56A0]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre completo"
                    className="w-full min-h-[44px] rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E56A0] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                    Correo electrónico <span className="text-[#1E56A0]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nombre@correo.com"
                    className="w-full min-h-[44px] rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E56A0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-phone" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                    Teléfono <span className="text-xs font-normal text-slate-500 italic">(opcional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="600 000 000"
                    className="w-full min-h-[44px] rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E56A0] focus:outline-none tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                    Asunto <span className="text-[#1E56A0]">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    maxLength={120}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Asunto de la consulta"
                    className="w-full min-h-[44px] rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E56A0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-[#0B1F3A]">
                    Mensaje <span className="text-[#1E56A0]">*</span>
                  </label>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {message.length}/2500
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  maxLength={2500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escribe aquí tu mensaje..."
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E56A0] focus:outline-none resize-y"
                />
              </div>

              {/* Captcha antispam */}
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="captcha-answer" className="text-sm font-semibold text-[#0B1F3A]">
                    Verificación antispam (Captcha) <span className="text-[#1E56A0]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={loadCaptcha}
                    disabled={captchaLoading}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E56A0] hover:text-[#0B1F3A] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${captchaLoading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Generar otro</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="shrink-0 overflow-hidden rounded-md border border-slate-200 bg-[#F8FAFC] w-[220px] h-[64px] flex items-center justify-center">
                    {captcha?.imageSrc ? (
                      <img
                        src={captcha.imageSrc}
                        alt="Operación matemática de seguridad para verificar que no eres un bot"
                        width={220}
                        height={64}
                        className="block h-[64px] w-[220px]"
                      />
                    ) : (
                      <span className="text-xs text-slate-500">Cargando captcha...</span>
                    )}
                  </div>

                  <div className="flex-1">
                    <input
                      id="captcha-answer"
                      name="captchaAnswer"
                      type="text"
                      inputMode="numeric"
                      required
                      maxLength={12}
                      value={captchaAnswer}
                      onChange={(e) => setCaptchaAnswer(e.target.value)}
                      placeholder="Escribe el resultado numérico"
                      className="w-full min-h-[44px] rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E56A0] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 space-y-2"
                >
                  <p>{errorMsg}</p>
                  <p className="text-xs">
                    Respaldo directo:{' '}
                    <a
                      href={fallbackMailtoCurrent}
                      className="font-semibold underline underline-offset-2"
                    >
                      Enviar a {DEFAULT_RECIPIENT}
                    </a>
                  </p>
                </div>
              )}

              {successInfo && (
                <div
                  role="status"
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900 space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <p>{successInfo.message}</p>
                      {!successInfo.needsActivation && (
                        <p className="text-xs text-emerald-800">
                          Si es el primer envío realizado desde este dominio, revisa el correo{' '}
                          <strong>{successInfo.recipient}</strong> (también en spam) por si recibes
                          el enlace único de activación («Activate Form») de FormSubmit.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="pl-7">
                    <a
                      href={successInfo.mailtoHref}
                      className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Respaldo directo: {successInfo.recipient}</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <p className="text-xs text-slate-500 italic">
                  Protegido mediante captcha antispam.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={fallbackMailtoCurrent}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-medium text-[#0B1F3A] hover:border-[#0B1F3A] transition-colors whitespace-nowrap"
                  >
                    <Mail className="h-4 w-4 text-[#1E56A0]" aria-hidden="true" />
                    <span>{DEFAULT_RECIPIENT}</span>
                  </a>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-md bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E56A0] disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? 'Enviando mensaje...' : 'Enviar consulta'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
