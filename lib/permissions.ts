import type { Role } from "@/types/cms";
export function can(role: Role, category = "content", action = "read") {
  if (role === "super_admin") return true;
  if (category === "users" || category === "settings") return false;
  if (role === "admin")
    return category !== "messages" || action === "read" || action === "update";
  return (
    (category === "content" && ["read", "create", "update"].includes(action)) ||
    (category === "media" && ["read", "create"].includes(action))
  );
}
