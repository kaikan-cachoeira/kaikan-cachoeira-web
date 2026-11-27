import { useEffect, useRef, useState } from "react";
import type { SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form";
import { type Usuario, useAutenticacao } from "@/features/auth";
import { mensagemErro } from "@/shared/api/erros";
import { useToast } from "@/shared/components/Toast/ToastProvider";
import {
  alterarSenha,
  atualizarEmailUsuario,
  atualizarNomeUsuario,
  obterPerfil,
} from "../services/perfil";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface NomeForm {
  nome: string;
}

interface EmailForm {
  email: string;
}

interface SenhaForm {
  senhaAtual: string;
  novaSenha: string;
  confirmarSenha: string;
}

function obterIniciais(nome: string) {
  return (
    (nome || "U")
      .split(" ")
      .filter(Boolean)
      .map((parte) => parte[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}

export function usePerfil() {
  const { usuario, atualizarUsuario } = useAutenticacao();
  const { addToast } = useToast();

  const dadosIniciais: Usuario = {
    nome: usuario?.nome ?? "Nome de usuário não encontrado",
    email: usuario?.email ?? "E-mail não encontrado",
    cargo: usuario?.cargo ?? "Cargo não encontrado",
    permissoes: usuario?.permissoes ?? [],
  };

  const [dados, setDados] = useState<Usuario>(dadosIniciais);
  const versaoPerfilLocal = useRef(0);
  const [salvandoNome, setSalvandoNome] = useState(false);
  const [salvandoEmail, setSalvandoEmail] = useState(false);
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  const {
    register: registerNome,
    handleSubmit: handleSubmitNome,
    reset: resetNome,
    formState: { errors: errosNome, isDirty: nomeAlterado },
  } = useForm<NomeForm>({
    mode: "onTouched",
    defaultValues: { nome: dadosIniciais.nome },
  });

  const {
    register: registerEmail,
    handleSubmit: handleSubmitEmail,
    reset: resetEmail,
    formState: { errors: errosEmail, isDirty: emailAlterado },
  } = useForm<EmailForm>({
    mode: "onTouched",
    defaultValues: { email: dadosIniciais.email },
  });

  const {
    register: registerSenha,
    handleSubmit: handleSubmitSenha,
    reset: resetSenha,
    getValues: getSenhaValues,
    formState: { errors: errosSenha, dirtyFields: camposSenhaAlterados },
  } = useForm<SenhaForm>({
    mode: "onTouched",
    defaultValues: {
      senhaAtual: "",
      novaSenha: "",
      confirmarSenha: "",
    },
  });

  useEffect(() => {
    let ativo = true;
    const versaoInicial = versaoPerfilLocal.current;

    async function carregarPerfil() {
      try {
        const perfil = await obterPerfil();
        if (!ativo || versaoPerfilLocal.current !== versaoInicial) return;

        setDados(perfil);
        resetNome({ nome: perfil.nome });
        resetEmail({ email: perfil.email });
        atualizarUsuario(perfil);
      } catch (error) {
        if (!ativo) return;

        addToast(
          mensagemErro(error, "Não foi possível carregar seu perfil."),
          "error",
        );
      }
    }

    void carregarPerfil();

    return () => {
      ativo = false;
    };
  }, [addToast, atualizarUsuario, resetEmail, resetNome]);

  function handleCancelarNome() {
    resetNome({ nome: dados.nome });
  }

  function handleCancelarEmail() {
    resetEmail({ email: dados.email });
  }

  const onSubmitNome: SubmitHandler<NomeForm> = async (values) => {
    try {
      setSalvandoNome(true);
      await atualizarNomeUsuario({ nome: values.nome });
      versaoPerfilLocal.current += 1;
      setDados((atual) => ({ ...atual, nome: values.nome }));
      atualizarUsuario({ nome: values.nome });
      resetNome({ nome: values.nome });
      addToast("Seu nome foi atualizado com sucesso.");
    } catch (error) {
      addToast(
        mensagemErro(error, "Não foi possível atualizar o nome."),
        "error",
      );
    } finally {
      setSalvandoNome(false);
    }
  };

  const onSubmitEmail: SubmitHandler<EmailForm> = async (values) => {
    try {
      setSalvandoEmail(true);
      await atualizarEmailUsuario({ email: values.email });
      // setDados((atual) => ({ ...atual, email: values.email }));
      resetEmail({ email: values.email });
      addToast("Foi enviado um e-mail de confirmação ao novo e-mail.");
    } catch (error) {
      addToast(
        mensagemErro(error, "Não foi possível atualizar o e-mail."),
        "error",
      );
    } finally {
      setSalvandoEmail(false);
    }
  };

  const onSubmitSenha: SubmitHandler<SenhaForm> = async (values) => {
    try {
      setSalvandoSenha(true);
      await alterarSenha({
        senhaAtual: values.senhaAtual,
        novaSenha: values.novaSenha,
      });
      resetSenha();
      addToast("Sua senha foi alterada com sucesso.");
    } catch (error) {
      addToast(
        mensagemErro(error, "Não foi possível alterar a senha."),
        "error",
      );
    } finally {
      setSalvandoSenha(false);
    }
  };

  const camposNome = {
    nome: registerNome("nome", {
      required: "Informe o nome de usuário.",
    }),
  };

  const camposEmail = {
    email: registerEmail("email", {
      required: "Informe o e-mail.",
      pattern: {
        value: EMAIL_REGEX,
        message: "Informe um e-mail válido.",
      },
    }),
  };

  const camposSenha = {
    senhaAtual: registerSenha("senhaAtual", {
      required: "Informe a senha atual.",
    }),
    novaSenha: registerSenha("novaSenha", {
      required: "Informe a nova senha.",
      minLength: {
        value: 8,
        message: "A nova senha deve ter pelo menos 8 caracteres.",
      },
    }),
    confirmarSenha: registerSenha("confirmarSenha", {
      required: "Confirme a nova senha.",
      validate: (value) =>
        value === getSenhaValues("novaSenha") || "As senhas não coincidem.",
    }),
  };

  return {
    dados,
    iniciais: obterIniciais(dados.nome),
    nomeAlterado,
    salvandoNome,
    camposNome,
    errosNome,
    enviarNome: handleSubmitNome(onSubmitNome),
    handleCancelarNome,
    emailAlterado,
    salvandoEmail,
    camposEmail,
    errosEmail,
    enviarEmail: handleSubmitEmail(onSubmitEmail),
    handleCancelarEmail,
    camposSenha,
    errosSenha,
    enviarSenha: handleSubmitSenha(onSubmitSenha),
    senhaAlterada: Boolean(camposSenhaAlterados.novaSenha),
    salvandoSenha,
  };
}
