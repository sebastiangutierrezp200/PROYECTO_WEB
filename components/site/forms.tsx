"use client";

import { T, useTranslation } from "@/components/site/language";
import { useState, useId, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { contactSchema, newsletterSchema } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import {
  Send,
  CheckCircle2,
  Sparkles,
  User,
  Mail,
  Phone,
  MessageSquare,
  Tag,
  Music,
  RotateCcw,
  Check,
  Radio,
  ArrowRight,
  ShieldCheck,
  Clock,
  Heart,
} from "lucide-react";

async function send(kind: string, data: unknown) {
  const response = await fetch("/api/forms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, ...(data as object) }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
}

const SUBJECT_CHIPS = [
  { id: "booking", label: "Contrataciones & Conciertos", icon: "🎤" },
  { id: "press", label: "Prensa & Entrevistas", icon: "📰" },
  { id: "collab", label: "Colaboración Musical", icon: "🎶" },
  { id: "fan", label: "Mensaje para Ley Mar", icon: "💌" },
];

interface SubmittedContact {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  sentAt: string;
}

export function ContactForm({
  success,
  available = true,
}: {
  success?: string;
  available?: boolean;
}) {
  const t = useTranslation();
  const [notice, setNotice] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState<SubmittedContact | null>(null);
  const [activeChip, setActiveChip] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const messageValue = watch("message") || "";
  const currentSubject = watch("subject") || "";

  const handleSelectChip = (chipLabel: string) => {
    setActiveChip(chipLabel);
    setValue("subject", chipLabel, { shouldValidate: true });
  };

  const handleResetForm = () => {
    setIsSuccess(false);
    setSubmittedData(null);
    setActiveChip(null);
    setNotice("");
    reset();
  };

  return (
    <div className="leymar-contact-console">
      {/* Dynamic Paper Plane Success Celebration Stage */}
      {isSuccess && submittedData ? (
        <div className="airplane-flight-stage" role="status" aria-live="polite">
          {/* Animated Sky / Flight Trail SVG */}
          <div className="flight-sky-wrapper" aria-hidden="true">
            <svg
              className="flight-trail-svg"
              viewBox="0 0 600 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="flightPathGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#fe2cfe" stopOpacity="0.1" />
                  <stop offset="40%" stopColor="#fe2cfe" stopOpacity="0.8" />
                  <stop offset="80%" stopColor="#06b6d4" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
                </linearGradient>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Dashed curved flight path */}
              <path
                d="M 30 180 Q 150 40, 310 110 T 540 50"
                stroke="url(#flightPathGrad)"
                strokeWidth="3"
                strokeDasharray="6 8"
                strokeLinecap="round"
                filter="url(#glow)"
                className="flight-path-line"
              />

              {/* Musical / Stardust particles along the trajectory */}
              <circle cx="160" cy="95" r="3" fill="#fe2cfe" className="sparkle-dot p1" />
              <circle cx="280" cy="115" r="4" fill="#06b6d4" className="sparkle-dot p2" />
              <circle cx="420" cy="75" r="3.5" fill="#f43f5e" className="sparkle-dot p3" />
              <circle cx="510" cy="58" r="5" fill="#ffffff" className="sparkle-dot p4" />
            </svg>

            {/* Realistic 3D Origami Paper Airplane */}
            <div className="flying-origami-plane">
              <svg
                viewBox="0 0 80 80"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="origami-plane-svg"
              >
                <defs>
                  <linearGradient id="wingRight" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#f3e8ff" />
                  </linearGradient>
                  <linearGradient id="wingCenter" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#e9d5ff" />
                    <stop offset="100%" stopColor="#c084fc" />
                  </linearGradient>
                  <linearGradient id="wingUnder" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fe2cfe" />
                    <stop offset="100%" stopColor="#7e22ce" />
                  </linearGradient>
                </defs>
                {/* Main top wing */}
                <path d="M72 10 L10 42 L34 50 L72 10 Z" fill="url(#wingRight)" />
                {/* Center fold keel */}
                <path d="M72 10 L34 50 L44 68 L72 10 Z" fill="url(#wingCenter)" />
                {/* Left under fold */}
                <path d="M34 50 L44 68 L36 60 L34 50 Z" fill="url(#wingUnder)" />
                {/* Glowing neon tip */}
                <circle cx="72" cy="10" r="3" fill="#fe2cfe" />
              </svg>
            </div>
          </div>

          {/* Celebration Card Content */}
          <div className="flight-success-content">
            <div className="flight-badge-row">
              <span className="flight-status-badge">
                <span className="flight-status-pulse" />
                <Sparkles size={14} className="badge-icon" />
                <T text="DESPEGUE CONFIRMADO · EN RUTA" />
              </span>
              <span className="flight-time-pill">
                <Clock size={12} /> {submittedData.sentAt}
              </span>
            </div>

            <h3 className="flight-title">
              <T text="¡Tu mensaje ya va volando hacia Ley Mar!" />
            </h3>

            <p className="flight-description">
              <T
                text={
                  success ||
                  "¡Mensaje recibido con éxito! La propuesta aterrizará directamente en la bandeja oficial de Ley Mar y su equipo de producción. Te responderemos a la mayor brevedad."
                }
              />
            </p>

            {/* Sent Ticket Confirmation Card */}
            <div className="flight-ticket-card">
              <div className="ticket-top-accent" />
              <div className="ticket-header">
                <div className="ticket-logo-mark">
                  <Music size={16} />
                  <span>LEY MAR · SATY PRODUCTIONS</span>
                </div>
                <div className="ticket-status-pill">
                  <CheckCircle2 size={13} />
                  <span>RECIBIDO</span>
                </div>
              </div>

              <div className="ticket-grid">
                <div className="ticket-cell">
                  <span className="ticket-label"><T text="Remitente" /></span>
                  <strong className="ticket-value">{submittedData.name}</strong>
                </div>
                <div className="ticket-cell">
                  <span className="ticket-label"><T text="Correo de respuesta" /></span>
                  <strong className="ticket-value highlight-cyan">{submittedData.email}</strong>
                </div>
                <div className="ticket-cell full-width">
                  <span className="ticket-label"><T text="Asunto acordado" /></span>
                  <strong className="ticket-value highlight-pink">{submittedData.subject}</strong>
                </div>
              </div>

              <div className="ticket-footer-note">
                <Heart size={14} className="heart-icon" />
                <span>
                  <T text="Gracias por apoyar la música y conectar con la Psicóloga de la Salsa." />
                </span>
              </div>
            </div>

            {/* Actions: Send another message & return to music */}
            <div className="flight-actions-row">
              <button
                type="button"
                onClick={handleResetForm}
                className="button-console-reset"
              >
                <RotateCcw size={15} />
                <T text="Enviar otro mensaje" />
              </button>

              <a href="/musica" className="button-console-music">
                <Music size={15} />
                <T text="Explorar discografía" />
                <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      ) : (
        /* The High-End Public Contact Form */
        <form
          className="public-form leymar-styled-form"
          onSubmit={handleSubmit(async (data) => {
            try {
              setNotice("");
              await send("contact", data);
              const now = new Date();
              const timeStr = now.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });
              setSubmittedData({
                name: data.name,
                email: data.email,
                phone: data.phone,
                subject: data.subject,
                message: data.message,
                sentAt: timeStr,
              });
              setIsSuccess(true);
            } catch (e) {
              setNotice((e as Error).message);
            }
          })}
        >
          {/* Top Console Status Ribbon */}
          <div className="console-ribbon">
            <div className="ribbon-live-status">
              <span className="live-pulse-dot" />
              <span className="live-status-text">
                <T text="Canal Oficial Directo" /> · <T text="Respuesta habitual < 24h" />
              </span>
            </div>
            <div className="ribbon-brand-badge">
              <ShieldCheck size={13} className="text-accent" />
              <span><T text="Comunicaciones Seguras" /></span>
            </div>
          </div>

          {/* Interactive Subject Quick-Chips */}
          <div className="console-quick-chips">
            <span className="chips-lead-label">
              <Sparkles size={13} />
              <T text="Selecciona un motivo o escribe tu asunto:" />
            </span>
            <div className="chips-cluster" role="group" aria-label="Motivo de contacto">
              {SUBJECT_CHIPS.map((chip) => {
                const isSelected =
                  activeChip === chip.label || currentSubject === chip.label;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => handleSelectChip(chip.label)}
                    className={`subject-chip-btn ${isSelected ? "is-active" : ""}`}
                    aria-pressed={isSelected}
                  >
                    <span className="chip-icon">{chip.icon}</span>
                    <span className="chip-text">{chip.label}</span>
                    {isSelected && <Check size={13} className="chip-check" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Form Fields Grid */}
          <div className="form-grid leymar-fields-grid">
            {/* Nombre */}
            <div className="field-group">
              <label className="field-label" htmlFor="contact-name">
                <User size={14} className="field-icon" />
                <T text="Nombre completo" />
                <span className="required-star">*</span>
              </label>
              <div className="input-with-glow">
                <Input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  placeholder={t("Ej. Carlos Mendoza")}
                  className={`console-input ${errors.name ? "has-error" : ""}`}
                  {...register("name")}
                />
              </div>
              {errors.name && (
                <small className="field-error-msg" role="alert">
                  {t(errors.name.message || "")}
                </small>
              )}
            </div>

            {/* Correo Electrónico */}
            <div className="field-group">
              <label className="field-label" htmlFor="contact-email">
                <Mail size={14} className="field-icon" />
                <T text="Correo electrónico" />
                <span className="required-star">*</span>
              </label>
              <div className="input-with-glow">
                <Input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  placeholder={t("tu@correo.com")}
                  className={`console-input ${errors.email ? "has-error" : ""}`}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <small className="field-error-msg" role="alert">
                  {t(errors.email.message || "")}
                </small>
              )}
            </div>

            {/* Teléfono / WhatsApp */}
            <div className="field-group">
              <label className="field-label" htmlFor="contact-phone">
                <Phone size={14} className="field-icon" />
                <T text="Teléfono / WhatsApp" />
                <span className="optional-tag"><T text="(opcional)" /></span>
              </label>
              <div className="input-with-glow">
                <Input
                  id="contact-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder={t("+57 300 123 4567")}
                  className={`console-input ${errors.phone ? "has-error" : ""}`}
                  {...register("phone")}
                />
              </div>
              {errors.phone && (
                <small className="field-error-msg" role="alert">
                  {t(errors.phone.message || "")}
                </small>
              )}
            </div>

            {/* Asunto */}
            <div className="field-group">
              <label className="field-label" htmlFor="contact-subject">
                <Tag size={14} className="field-icon" />
                <T text="Asunto del mensaje" />
                <span className="required-star">*</span>
              </label>
              <div className="input-with-glow">
                <Input
                  id="contact-subject"
                  type="text"
                  placeholder={t("Ej. Concierto en Cali / Entrevista de Radio")}
                  className={`console-input ${errors.subject ? "has-error" : ""}`}
                  {...register("subject")}
                />
              </div>
              {errors.subject && (
                <small className="field-error-msg" role="alert">
                  {t(errors.subject.message || "")}
                </small>
              )}
            </div>
          </div>

          {/* Mensaje Textarea */}
          <div className="field-group full-width-field">
            <div className="field-header-row">
              <label className="field-label" htmlFor="contact-message">
                <MessageSquare size={14} className="field-icon" />
                <T text="Tu mensaje o propuesta" />
                <span className="required-star">*</span>
              </label>
              <span className="char-counter">
                {messageValue.length} / 5000
              </span>
            </div>
            <div className="input-with-glow">
              <Textarea
                id="contact-message"
                rows={5}
                placeholder={t(
                  "Escribe aquí los detalles de tu evento, fecha estimada, ciudad o propuesta para Ley Mar...",
                )}
                className={`console-textarea ${errors.message ? "has-error" : ""}`}
                {...register("message")}
              />
            </div>
            {errors.message && (
              <small className="field-error-msg" role="alert">
                {t(errors.message.message || "")}
              </small>
            )}
          </div>

          {/* Honeypot field for bot protection */}
          <label className="honeypot" aria-hidden="true">
            <T text="Sitio web" />
            <Input tabIndex={-1} autoComplete="off" {...register("website")} />
          </label>

          {/* Stylized Consent Toggle */}
          <div className="consent-container">
            <label className="custom-consent-label">
              <input
                type="checkbox"
                className="custom-consent-checkbox"
                {...register("consent")}
              />
              <span className="custom-check-box" aria-hidden="true">
                <Check size={13} className="check-mark-icon" />
              </span>
              <span className="consent-text">
                <T text="Autorizo el tratamiento de mis datos de contacto para recibir respuesta a esta solicitud de acuerdo con las políticas de privacidad." />
              </span>
            </label>
            {errors.consent && (
              <small className="field-error-msg consent-error" role="alert">
                {t(errors.consent.message || "")}
              </small>
            )}
          </div>

          {/* Bottom Action Bar */}
          <div className="form-action-bar">
            <button
              type="submit"
              disabled={isSubmitting || !available}
              className={`button-leymar-launch ${isSubmitting ? "is-launching" : ""}`}
            >
              <span className="button-ambient-glow" />
              <span className="button-inner-content">
                {isSubmitting ? (
                  <>
                    <span className="launch-plane-revving">
                      <Send size={18} className="anim-launch-plane" />
                    </span>
                    <span><T text="LANZANDO MENSAJE AL VUELO…" /></span>
                  </>
                ) : (
                  <>
                    <Send size={18} className="send-icon-idle" />
                    <span><T text="ENVIAR MENSAJE" /></span>
                    <ArrowRight size={16} className="arrow-launch" />
                  </>
                )}
              </span>
            </button>

            {!available && (
              <p className="muted console-demo-hint">
                <T text="Formulario de demostración. El envío estará disponible al conectar Supabase." />
              </p>
            )}

            {notice && (
              <p role="alert" className="form-notice-error">
                {t(notice)}
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

export function NewsletterForm({
  success,
  available = true,
}: {
  success?: string;
  available?: boolean;
}) {
  const t = useTranslation();
  const [notice, setNotice] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof newsletterSchema>>({
    resolver: zodResolver(newsletterSchema),
  });

  return (
    <div className="leymar-newsletter-card">
      {isSuccess ? (
        <div className="newsletter-success-state" role="status">
          <div className="newsletter-badge">
            <CheckCircle2 size={24} className="text-accent" />
          </div>
          <h4><T text="¡Bienvenido a la Familia de Ley Mar!" /></h4>
          <p>
            <T
              text={
                success ||
                "Gracias por suscribirte. Te mantendremos al tanto de nuevos lanzamientos, fechas de gira y contenido exclusivo en tu correo:"
              }
            />{" "}
            <strong>{submittedEmail}</strong>
          </p>
          <button
            type="button"
            onClick={() => {
              setIsSuccess(false);
              reset();
            }}
            className="button-console-reset"
          >
            <RotateCcw size={13} />
            <T text="Registrar otro correo" />
          </button>
        </div>
      ) : (
        <form
          className="newsletter-form"
          onSubmit={handleSubmit(async (data) => {
            try {
              await send("newsletter", data);
              setSubmittedEmail(data.email);
              setIsSuccess(true);
              reset();
            } catch (e) {
              setNotice((e as Error).message);
            }
          })}
        >
          <div className="newsletter-input-wrap">
            <Mail size={16} className="newsletter-icon" />
            <Input
              type="email"
              autoComplete="email"
              placeholder={t("Escribe tu correo (ej. fan@gmail.com)")}
              className="newsletter-input"
              {...register("email")}
            />
            <Button disabled={isSubmitting || !available} className="newsletter-submit-btn">
              {isSubmitting ? (
                <T text="UNIRME…" />
              ) : (
                <>
                  <T text="UNIRME" />
                  <Send size={14} />
                </>
              )}
            </Button>
          </div>

          {errors.email && (
            <small role="alert" className="field-error-msg">
              {t(errors.email.message || "")}
            </small>
          )}

          <label className="honeypot" aria-hidden="true">
            <T text="Sitio web" />
            <Input tabIndex={-1} autoComplete="off" {...register("website")} />
          </label>

          <label className="custom-consent-label newsletter-consent">
            <input
              type="checkbox"
              className="custom-consent-checkbox"
              {...register("consent")}
            />
            <span className="custom-check-box" aria-hidden="true">
              <Check size={12} className="check-mark-icon" />
            </span>
            <span className="consent-text">
              <T text="Quiero recibir novedades musicales de Ley Mar y autorizo guardar mi correo." />
            </span>
          </label>

          {errors.consent && (
            <small role="alert" className="field-error-msg consent-error">
              {t(errors.consent.message || "")}
            </small>
          )}

          {!available && (
            <p className="muted console-demo-hint">
              <T text="Suscripción de demostración. Disponible al conectar Supabase." />
            </p>
          )}

          {notice && (
            <p role="status" className="form-notice-error">
              {t(notice)}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
