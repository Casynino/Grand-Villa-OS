import { redirect } from "next/navigation";

/** Short address staff can type: grandvilla.test/login */
export default function LoginShortcut() {
  redirect("/staff/login");
}
