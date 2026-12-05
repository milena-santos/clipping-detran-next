import { AccountPasswordForm } from "@/components/account-password-form";
import { AccountProfileForm } from "@/components/account-profile-form";

export default function ContaPage() {
  return (
    <div className="max-w-6xl space-y-5">
      <header className="space-y-1">
        <h1 className="font-display text-3xl text-text">Conta</h1>
        <p className="text-sm text-text-muted">
          Dados do operador. A entrega do clipping se configura no Agendamento.
        </p>
      </header>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <AccountProfileForm />
        <AccountPasswordForm />
      </div>
    </div>
  );
}
