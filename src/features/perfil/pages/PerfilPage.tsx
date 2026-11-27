import Botao from "@/shared/components/Botao/Botao";
import Card, { SecaoCard } from "@/shared/components/Card/Card";
import Entrada from "@/shared/components/Formulario/Entrada";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { usePerfil } from "../hooks/usePerfil";
import styles from "./PerfilPage.module.css";

export default function PerfilPage() {
  const {
    dados,
    iniciais,
    nomeAlterado,
    salvandoNome,
    camposNome,
    errosNome,
    enviarNome,
    handleCancelarNome,
    emailAlterado,
    salvandoEmail,
    camposEmail,
    errosEmail,
    enviarEmail,
    handleCancelarEmail,
    camposSenha,
    errosSenha,
    enviarSenha,
    senhaAlterada,
    salvandoSenha,
  } = usePerfil();

  return (
    <div className={styles.stack}>
      <PageHeader
        subtitle="Gerencie suas informações pessoais e os dados da sua conta."
      />

      <Card className={styles.banner} aria-label="Resumo do perfil">
        <span className={styles.avatarGrande} aria-hidden="true">
          {iniciais}
        </span>
        <div className={styles.bannerInfo}>
          <span className={styles.eyebrow}>
            <span className={styles.statusDot} aria-hidden="true" />
            Conta ativa
          </span>
          <h2 className={styles.nome}>{dados.nome}</h2>
          <p className={styles.email}>{dados.email}</p>
          <span className={styles.rolePill}>{dados.cargo}</span>
        </div>
      </Card>

      <SecaoCard
        title="Informações pessoais"
        subtitle="Seus dados básicos de identificação e contato."
      >
        <div className={styles.form}>
          <form onSubmit={enviarNome} noValidate>
            <div className={styles.campoEditavel}>
              <Entrada
                id="perfil-nome"
                label="Nome de usuário"
                autoComplete="name"
                required
                error={errosNome.nome?.message}
                {...camposNome.nome}
              />
              {nomeAlterado ? (
                <div className={styles.actions}>
                  <Botao
                    variant="secondary"
                    iconLeft="x"
                    type="button"
                    onClick={handleCancelarNome}
                  >
                    Cancelar
                  </Botao>
                  <Botao type="submit" iconLeft="check" loading={salvandoNome}>
                    Salvar nome
                  </Botao>
                </div>
              ) : null}
            </div>
          </form>

          <form onSubmit={enviarEmail} noValidate>
            <div className={styles.campoEditavel}>
              <Entrada
                id="perfil-email"
                label="E-mail"
                type="email"
                autoComplete="email"
                required
                error={errosEmail.email?.message}
                {...camposEmail.email}
              />
              {emailAlterado ? (
                <div className={styles.actions}>
                  <Botao
                    variant="secondary"
                    iconLeft="x"
                    type="button"
                    onClick={handleCancelarEmail}
                  >
                    Cancelar
                  </Botao>
                  <Botao type="submit" iconLeft="check" loading={salvandoEmail}>
                    Salvar e-mail
                  </Botao>
                </div>
              ) : null}
            </div>
          </form>
        </div>
      </SecaoCard>

      <form
        className={styles.form}
        onSubmit={enviarSenha}
        noValidate
      >
        <SecaoCard
          title="Alterar senha"
          subtitle="Informe a senha atual e escolha uma nova senha para a sua conta."
        >
          <div className={styles.campoEditavel}>
            <div className={styles.formGrid}>
              <Entrada
                id="perfil-senha-atual"
                label="Senha atual"
                type="password"
                autoComplete="current-password"
                required
                className={styles.fullWidth}
                error={errosSenha.senhaAtual?.message}
                {...camposSenha.senhaAtual}
              />
              <Entrada
                id="perfil-nova-senha"
                label="Nova senha"
                type="password"
                autoComplete="new-password"
                required
                hint="Use pelo menos 8 caracteres."
                error={errosSenha.novaSenha?.message}
                {...camposSenha.novaSenha}
              />
              <Entrada
                id="perfil-confirmar-senha"
                label="Confirmar nova senha"
                type="password"
                autoComplete="new-password"
                required
                error={errosSenha.confirmarSenha?.message}
                {...camposSenha.confirmarSenha}
              />
            </div>

            {senhaAlterada ? (
              <div className={styles.actions}>
                <Botao type="submit" iconLeft="check" loading={salvandoSenha}>
                  Salvar senha
                </Botao>
              </div>
            ) : null}
          </div>
        </SecaoCard>
      </form>
    </div>
  );
}
