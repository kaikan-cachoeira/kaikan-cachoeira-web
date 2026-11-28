import api from "@/shared/api/cliente";
import type { Usuario } from "@/features/auth";

export interface AtualizarNomePerfilPayload {
    nome: string;
}

export interface AtualizarEmailPerfilPayload {
    email: string;
}

export interface AlterarSenhaPayload {
    senhaAtual: string;
    novaSenha: string;
}

interface UsuarioApi {
    nome: string;
    email: string;
    cargo: string;
    permissoes: string[];
}

function paraUsuario(data: UsuarioApi): Usuario {
    return {
        nome: data.nome,
        email: data.email,
        cargo: data.cargo,
        permissoes: data.permissoes ?? [],
    };
}

export async function obterPerfil(): Promise<Usuario> {
    const { data } = await api.get<UsuarioApi>("/auth/me");
    return paraUsuario(data);
}

export async function atualizarNomeUsuario(
    payload: AtualizarNomePerfilPayload,
): Promise<void> {
    await api.patch<UsuarioApi>("/auth/me", payload);
}

export async function atualizarEmailUsuario(
    payload: AtualizarEmailPerfilPayload,
): Promise<void> {
    await api.post<UsuarioApi>("/auth/troca-email", payload);
}

export async function alterarSenha(
    payload: AlterarSenhaPayload,
): Promise<void> {
    await api.patch("/auth/troca-senha", payload);
}