(function () {
  const SUPABASE_URL = "https://rtdbcnkaejzziuadahdh.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_HR3fr8dFZakKiumjOkxucA_EYybs-Tl";
  const DOMINIO_INTERNO = "@daviluan.local";

  const overlay = document.createElement("div");
  overlay.id = "bloqueio-auth-agencia";
  overlay.style.cssText =
    "position:fixed;inset:0;background:#0f172a;color:#f8fafc;display:flex;align-items:center;justify-content:center;z-index:999999;font-family:system-ui,-apple-system,sans-serif;padding:16px;";

  overlay.innerHTML = `
    <div style="background:#1e293b;border:1px solid #334155;padding:28px 24px;border-radius:14px;width:100%;max-width:360px;box-shadow:0 20px 40px rgba(0,0,0,0.45);">
      <div style="text-align:center;margin-bottom:18px;">
        <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#38bdf8;font-weight:700;">Davi e Luan Viagens e Turismo</div>
        <h2 style="margin:6px 0 4px;font-size:20px;">Acesso Restrito</h2>
        <p style="margin:0;font-size:13px;color:#94a3b8;">Entre com seu usuário e senha da agência</p>
      </div>

      <form id="form-login-agencia" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:4px;">Usuário</label>
          <input id="login-usuario" type="text" autocomplete="username" required placeholder="Ex: vitoria"
            style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:14px;box-sizing:border-box;" />
        </div>

        <div>
          <label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:4px;">Senha</label>
          <input id="login-senha" type="password" autocomplete="current-password" required placeholder="••••••••"
            style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:14px;box-sizing:border-box;" />
        </div>

        <button id="btn-login-agencia" type="submit"
          style="margin-top:4px;width:100%;padding:11px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:600;font-size:14px;cursor:pointer;">
          Entrar no Sistema
        </button>

        <p id="login-erro" style="margin:2px 0 0;color:#f87171;font-size:13px;text-align:center;display:none;"></p>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  const scriptSdk = document.createElement("script");
  scriptSdk.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  scriptSdk.onload = iniciarAuth;
  document.head.appendChild(scriptSdk);

  async function iniciarAuth() {
    const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
window.supabaseAgencia = sb;
    const { data: sessaoData } = await sb.auth.getSession();
    if (sessaoData && sessaoData.session) {
      liberarPainel(sb, sessaoData.session.user);
      return;
    }

    const form = document.getElementById("form-login-agencia");
    const inputUsuario = document.getElementById("login-usuario");
    const inputSenha = document.getElementById("login-senha");
    const btn = document.getElementById("btn-login-agencia");
    const erro = document.getElementById("login-erro");

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      erro.style.display = "none";
      btn.disabled = true;
      btn.textContent = "Verificando...";

      let usuarioDigitado = inputUsuario.value.trim().toLowerCase();
      const emailLogin = usuarioDigitado.includes("@")
        ? usuarioDigitado
        : usuarioDigitado + DOMINIO_INTERNO;

      const { data, error } = await sb.auth.signInWithPassword({
        email: emailLogin,
        password: inputSenha.value
      });

      btn.disabled = false;
      btn.textContent = "Entrar no Sistema";

      if (error || !data.session) {
        erro.textContent = "Usuário ou senha inválidos.";
        erro.style.display = "block";
        return;
      }

      liberarPainel(sb, data.user);
    });
  }

  function liberarPainel(sb, user) {
    overlay.remove();
if (typeof window.syncFromSupabase === "function") {
      window.syncFromSupabase(true);
    }
    const btnSair = document.createElement("button");
    const nome = (user.email || "").split("@")[0];
    btnSair.textContent = "Sair (" + nome + ")";
    btnSair.style.cssText =
      "position:fixed;bottom:12px;left:12px;z-index:9999;background:#1e293b;color:#e2e8f0;border:1px solid #475569;padding:6px 12px;border-radius:8px;font-size:12px;cursor:pointer;opacity:0.85;";
    btnSair.onclick = async function () {
      await sb.auth.signOut();
      location.reload();
    };
    document.body.appendChild(btnSair);
  }
})();
