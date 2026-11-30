import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { comporChave, queryKeys } from "@/shared/query/keys";
import type {
  GerarAnuidadePayload,
  RegistrarPagamentoPayload,
  SalvarConfiguracaoAnuidadePayload,
} from "../models";
import {
  atualizarConfiguracaoAnuidade,
  criarConfiguracaoAnuidade,
  excluirConfiguracaoAnuidade,
  excluirPagamentoAnuidade,
  gerarAnuidadeAssociado,
  isentarAnuidade,
  listarPagamentosAnuidade,
  listarConfiguracoesAnuidade,
  registrarPagamentoAnuidade,
  revogarIsencaoAnuidade,
} from "../services/anuidades";

export function useConfiguracoesAnuidadeQuery() {
  return useQuery({
    queryKey: comporChave(queryKeys.anuidades, "configuracoes"),
    queryFn: listarConfiguracoesAnuidade,
  });
}

export function usePagamentosAnuidadeQuery(
  associadoId: number | null,
  confAnuidadeId: number | undefined,
) {
  return useQuery({
    queryKey: comporChave(
      queryKeys.anuidades,
      "pagamentos",
      associadoId,
      confAnuidadeId,
    ),
    queryFn: () => {
      if (associadoId === null || confAnuidadeId === undefined) {
        throw new Error("Informe o associado e a configuração da anuidade para consultar pagamentos.");
      }
      return listarPagamentosAnuidade(associadoId, confAnuidadeId);
    },
    enabled: associadoId !== null && confAnuidadeId !== undefined,
  });
}

export function useGerarAnuidadeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GerarAnuidadePayload) =>
      gerarAnuidadeAssociado(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.anuidades });
      queryClient.invalidateQueries({ queryKey: queryKeys.associados });
    },
  });
}

export function useConfiguracaoAnuidadeMutations() {
  const queryClient = useQueryClient();

  function invalidarConsultas() {
    queryClient.invalidateQueries({ queryKey: queryKeys.anuidades });
    queryClient.invalidateQueries({ queryKey: queryKeys.associados });
  }

  const criar = useMutation({
    mutationFn: (payload: SalvarConfiguracaoAnuidadePayload) =>
      criarConfiguracaoAnuidade(payload),
    onSuccess: invalidarConsultas,
  });

  const atualizar = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: SalvarConfiguracaoAnuidadePayload;
    }) => atualizarConfiguracaoAnuidade(id, payload),
    onSuccess: invalidarConsultas,
  });

  const excluir = useMutation({
    mutationFn: (id: number) => excluirConfiguracaoAnuidade(id),
    onSuccess: invalidarConsultas,
  });

  return {
    criarConfiguracao: criar,
    atualizarConfiguracao: atualizar,
    excluirConfiguracao: excluir,
  };
}

export function usePagamentoAnuidadeMutations() {
  const queryClient = useQueryClient();

  function invalidarConsultas() {
    queryClient.invalidateQueries({ queryKey: queryKeys.anuidades });
    queryClient.invalidateQueries({ queryKey: queryKeys.associados });
  }

  const registrarPagamento = useMutation({
    mutationFn: (payload: RegistrarPagamentoPayload) =>
      registrarPagamentoAnuidade(payload),
    onSuccess: invalidarConsultas,
  });

  const excluirPagamento = useMutation({
    mutationFn: (
        {
          associadoId,
          pagamentoId
        }: {
          associadoId: number,
          pagamentoId: number
        }
    ) => excluirPagamentoAnuidade(associadoId, pagamentoId),
    onSuccess: invalidarConsultas,
  });

  const isentar = useMutation({
    mutationFn: (anuidadeId: number) => isentarAnuidade(anuidadeId),
    onSuccess: invalidarConsultas,
  });

  const revogarIsencao = useMutation({
    mutationFn: (anuidadeId: number) => revogarIsencaoAnuidade(anuidadeId),
    onSuccess: invalidarConsultas,
  });

  return {
    registrarPagamento,
    excluirPagamento,
    isentarAnuidade: isentar,
    revogarIsencao,
  };
}
