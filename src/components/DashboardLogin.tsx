import { login } from "@/app/dashboard/actions";

const MESSAGES: Record<string, string> = {
  bad: "Senha incorreta.",
  config: "DASHBOARD_PASSWORD não configurada no servidor.",
};

export function DashboardLogin({ error }: { error?: string }) {
  const message = error ? MESSAGES[error] : undefined;

  return (
    <main className="flex-1 w-full flex items-center justify-center px-4 py-16">
      <form
        action={login}
        className="w-full max-w-sm bg-surface border border-border rounded-2xl p-6 animate-in"
      >
        <span className="font-bold tracking-tight text-lg">
          Audaz<span className="text-accent">.</span>
        </span>
        <h1 className="text-xl font-bold mt-3 mb-1">Painel de respostas</h1>
        <p className="text-muted text-sm mb-6">
          Área restrita. Informe a senha para acessar as análises.
        </p>

        <label className="block text-sm font-medium mb-1.5" htmlFor="password">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoFocus
          required
          className="w-full bg-surface-2 border border-border rounded-xl px-4 py-2.5 outline-none focus:border-accent transition mb-4"
        />

        {message && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 mb-4">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="w-full bg-accent hover:bg-accent-soft text-white font-semibold px-5 py-3 rounded-xl transition"
        >
          Entrar
        </button>
      </form>
    </main>
  );
}
