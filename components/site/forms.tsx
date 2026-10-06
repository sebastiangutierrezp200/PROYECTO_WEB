"use client";
import { T, useTranslation } from "@/components/site/language";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { contactSchema, newsletterSchema } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
async function send(kind: string, data: unknown) {
  const response = await fetch("/api/forms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, ...(data as object) }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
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
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
  });
  return (
    <form
      className="public-form"
      onSubmit={handleSubmit(async (data) => {
        try {
          await send("contact", data);
          setNotice(success || "Gracias. Tu mensaje ha sido recibido.");
          reset();
        } catch (e) {
          setNotice((e as Error).message);
        }
      })}
    >
      <div className="form-grid">
        {[
          ["name", "Nombre", "text"],
          ["email", "Correo electrónico", "email"],
          ["phone", "Teléfono (opcional)", "tel"],
          ["subject", "Asunto", "text"],
        ].map(([key, label, type]) => (
          <label key={key}>
            {t(label)}
            <Input
              type={type}
              autoComplete={
                key === "name"
                  ? "name"
                  : key === "email"
                    ? "email"
                    : key === "phone"
                      ? "tel"
                      : "off"
              }
              {...register(key as "name")}
            />
            {errors[key as "name"] && (
              <small role="alert">
                {t(errors[key as "name"]?.message || "")}
              </small>
            )}
          </label>
        ))}
      </div>
      <label>
        <T text={"Mensaje"} />
        <Textarea rows={5} {...register("message")} />
        {errors.message && (
          <small role="alert">{t(errors.message.message || "")}</small>
        )}
      </label>
      <label className="honeypot" aria-hidden="true">
        <T text={"Sitio web"} />
        <Input tabIndex={-1} autoComplete="off" {...register("website")} />
      </label>
      <label className="check-label">
        <input type="checkbox" {...register("consent")} />
        <T
          text={"Autorizo el uso de estos datos para responder a mi solicitud."}
        />
      </label>
      {errors.consent && (
        <small role="alert">{t(errors.consent.message || "")}</small>
      )}
      <Button disabled={isSubmitting || !available}>
        {t(isSubmitting ? "ENVIANDO…" : "ENVIAR MENSAJE")}
      </Button>
      {!available && (
        <p className="muted">
          <T
            text={
              "Formulario de demostración. El envío estará disponible al conectar Supabase."
            }
          />
        </p>
      )}
      <p role="status" className="form-notice">
        {t(notice)}
      </p>
    </form>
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
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof newsletterSchema>>({
    resolver: zodResolver(newsletterSchema),
  });
  return (
    <form
      className="newsletter-form"
      onSubmit={handleSubmit(async (data) => {
        try {
          await send("newsletter", data);
          setNotice(success || "Gracias. Hemos registrado tu solicitud.");
          reset();
        } catch (e) {
          setNotice((e as Error).message);
        }
      })}
    >
      <label>
        <T text={"Tu correo electrónico"} />
        <Input
          type="email"
          autoComplete="email"
          placeholder={t("tu@correo.com")}
          {...register("email")}
        />
      </label>
      {errors.email && (
        <small role="alert">{t(errors.email.message || "")}</small>
      )}
      <label className="honeypot" aria-hidden="true">
        <T text={"Sitio web"} />
        <Input tabIndex={-1} autoComplete="off" {...register("website")} />
      </label>
      <label className="check-label">
        <input type="checkbox" {...register("consent")} />
        <T
          text={
            "Quiero recibir novedades y autorizo guardar mi correo. Podré solicitar mi baja desde Contacto."
          }
        />
      </label>
      {errors.consent && (
        <small role="alert">{t(errors.consent.message || "")}</small>
      )}
      <Button disabled={isSubmitting || !available}>
        {t(isSubmitting ? "ENVIANDO…" : "SUSCRIBIRME")}
      </Button>
      {!available && (
        <p className="muted">
          <T
            text={
              "Suscripción de demostración. Disponible al conectar Supabase."
            }
          />
        </p>
      )}
      <p role="status">{t(notice)}</p>
    </form>
  );
}
