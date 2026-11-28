// Contrato provisório: o backend ainda não implementa estes endpoints.
import api from "@/shared/api/cliente";
import type {
  AnuidadeAssociado,
  AlterarIsencaoPayload,
  ConfiguracaoAnuidade,
  HistoricoPagamentos,
  PagamentoAnuidade,
  RegistrarPagamentoPayload,
  SalvarConfiguracaoAnuidadePayload,
} from "../models";

interface ConfiguracaoAnuidadeApi {
  id: number;
  ano: number;
  valor: number;
}

function paraConfiguracaoAnuidade(
  configuracao: ConfiguracaoAnuidadeApi,
): ConfiguracaoAnuidade {
  return {
    id: configuracao.id,
    ano: configuracao.ano,
    valor: configuracao.valor,
  };
}

export async function listarConfiguracoesAnuidade(): Promise<
  ConfiguracaoAnuidade[]
> {
  const { data } = await api.get<ConfiguracaoAnuidadeApi[]>(
    "/config-anuidades",
  );
  return data
    .map(paraConfiguracaoAnuidade)
    .sort((a, b) => b.ano - a.ano);
}

export async function criarConfiguracaoAnuidade(
  payload: SalvarConfiguracaoAnuidadePayload,
): Promise<ConfiguracaoAnuidade> {
  const { data } = await api.post<ConfiguracaoAnuidadeApi>(
    "/config-anuidades",
    payload,
  );
  return paraConfiguracaoAnuidade(data);
}

export async function atualizarConfiguracaoAnuidade(
  id: number,
  payload: SalvarConfiguracaoAnuidadePayload,
): Promise<ConfiguracaoAnuidade> {
  const { data } = await api.put<ConfiguracaoAnuidadeApi>(
    `/config-anuidades/${id}`,
    payload,
  );
  return paraConfiguracaoAnuidade(data);
}

export async function excluirConfiguracaoAnuidade(id: number): Promise<void> {
  await api.delete(`/config-anuidades/${id}`);
}

export async function listarPagamentosAnuidade(
  associadoId: number,
  confAnuidadeId: number,
): Promise<HistoricoPagamentos> {
  const { data } = await api.get<HistoricoPagamentos>(
    `/associados/${associadoId}/pagamentos`,
    {
      params: {
        confAnuidadeId: confAnuidadeId
      }
    },
  );
  return data;
}

export async function registrarPagamentoAnuidade(
  payload: RegistrarPagamentoPayload,
): Promise<PagamentoAnuidade> {
  const { data } = await api.post<PagamentoAnuidade>(
     `/associados/${payload.associadoId}/pagamentos`,
      {
        confAnuidadeId: payload.configuracaoId,
        valor: payload.valor
      },
  );
  return data;
}

export async function excluirPagamentoAnuidade(associadoId: number, pagamentoId: number): Promise<void> {
  await api.delete(`/associados/${associadoId}/pagamentos/${pagamentoId}`);
}

export async function alterarIsencaoAnuidade(
  payload: AlterarIsencaoPayload,
): Promise<AnuidadeAssociado> {
  const { data } = await api.put<AnuidadeAssociado>(
    `/associados/${payload.associadoId}/anuidades/${payload.configuracaoId}/isencao`,
    { isento: payload.isento },
  );
  return data;
}
