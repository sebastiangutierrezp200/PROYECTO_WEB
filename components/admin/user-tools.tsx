"use client";
import { useState } from "react";
import { inviteUser, setPassword } from "@/lib/actions/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
export function InviteUser() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const router = useRouter();
  return (
    <section className="admin-card">
      <Button variant="outline" onClick={() => setOpen(!open)}>
        {open ? "Cerrar formulario" : "Invitar usuario"}
      </Button>
      {open && (
        <form
          className="login-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            setBusy(true);
            const data = Object.fromEntries(new FormData(form));
            const result = await inviteUser(data);
            setBusy(false);
            setNotice(
              result.ok
                ? "Invitación enviada por correo."
                : result.error || "No se pudo invitar.",
            );
            if (result.ok) {
              form.reset();
              router.refresh();
            }
          }}
        >
          <div className="form-grid">
            <label>
              Nombre
              <Input name="display_name" minLength={2} required />
            </label>
            <label>
              Correo
              <Input name="email" type="email" required />
            </label>
            <label>
              Rol
              <select name="role" className="input">
                <option value="editor">Editor</option>
                <option value="admin">Administrador</option>
                <option value="super_admin">Superadministrador</option>
              </select>
            </label>
          </div>
          <Button disabled={busy}>
            {busy ? "Enviando…" : "Enviar invitación"}
          </Button>
        </form>
      )}
      <p role="status">{notice}</p>
    </section>
  );
}
export function PasswordForm() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const router = useRouter();
  return (
    <form
      className="admin-card login-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        if (form.get("password") !== form.get("confirm")) {
          setNotice("Las contraseñas no coinciden.");
          return;
        }
        setBusy(true);
        const result = await setPassword(String(form.get("password")));
        setBusy(false);
        if (result.ok) router.push("/admin");
        else setNotice(result.error || "No se pudo guardar.");
      }}
    >
      <h1>Configura tu contraseña</h1>
      <label>
        Nueva contraseña
        <Input
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={12}
          required
        />
      </label>
      <label>
        Repite la contraseña
        <Input
          type="password"
          name="confirm"
          autoComplete="new-password"
          minLength={12}
          required
        />
      </label>
      <Button disabled={busy}>
        {busy ? "Guardando…" : "Guardar contraseña"}
      </Button>
      <p role="status">{notice}</p>
    </form>
  );
}
