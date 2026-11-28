import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { mensagemErro } from "@/shared/api/erros";
import Botao from "@/shared/components/Botao/Botao";
import Icone from "@/shared/components/Icone/Icone";
import { redefinirEmail } from "../services/autenticacao";
import styles from "./AuthPages.module.css";

type StatusTrocaEmail = "idle" | "success" | "error";

export default function RedefinicaoEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? undefined;
  const [status, setStatus] = useState<StatusTrocaEmail>("idle");
  const [serverError, setServerError] = useState("");
  const [confirmando, setConfirmando] = useState(false);

  async function handleConfirmarTrocaEmail() {
    setServerError("");
    setStatus("idle");
    try {
      setConfirmando(true);
      await redefinirEmail({ token });
      setStatus("success");
    } catch (error) {
      setServerError(
        mensagemErro(error, "Não foi possível confirmar a troca de e-mail."),
      );
      setStatus("error");
    } finally {
      setConfirmando(false);
    }
  }

  return (
    <div className={styles.panel}>
      <Link to="/login" className={styles.backLink}>
        <Icone name="arrow-left" size={18} />
        Voltar para o login
      </Link>

      {status === "success" ? (
        <>
          <div className={styles.successIcon} aria-hidden="true">
            <Icone name="check-circle" size={32} />
          </div>
          <header className={styles.header}>
            <h1 className={styles.title}>E-mail alterado com sucesso</h1>
            <p className={styles.subtitle}>
              Sua troca de e-mail foi confirmada. Você já pode voltar ao login.
            </p>
          </header>

          <Botao
            type="button"
            className={styles.submit}
            onClick={() => navigate("/login")}
          >
            Voltar para o login
          </Botao>
        </>
      ) : (
        <>
          <header className={styles.header}>
            <h1 className={styles.title}>Redefinição de e-mail</h1>
            <p className={styles.subtitle}>
              Clique no botão abaixo para confirmar a troca de e-mail da sua
              conta.
            </p>
          </header>

          {serverError ? (
            <p className={styles.serverError} role="alert">
              <Icone name="alert-circle" size={18} />
              {serverError}
            </p>
          ) : null}

          <Botao
            type="button"
            loading={confirmando}
            className={styles.submit}
            onClick={handleConfirmarTrocaEmail}
          >
            Confirmar troca de e-mail
          </Botao>
        </>
      )}
    </div>
  );
}
