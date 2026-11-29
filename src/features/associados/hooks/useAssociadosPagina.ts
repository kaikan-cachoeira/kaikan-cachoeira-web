import { useMemo, useState } from "react";
import { useConfiguracoesAnuidadeQuery } from "./useAnuidades";
import { useAssociadosQuery } from "./useAssociados";
import type {
  Associado,
  ConfiguracaoAnuidade,
  ParametrosAssociados,
  StatusAnuidade,
  TipoAssociado,
} from "../models";

type EstadoModalAssociado =
  | { modo: "criar" }
  | { modo: "editar"; associado: Associado }
  | null;

type FluxoAnuidades =
  | { tela: "lista" }
  | { tela: "criar" }
  | { tela: "editar"; configuracao: ConfiguracaoAnuidade }
  | null;

type FluxoPagamentos =
  | { tela: "historico"; associado: Associado }
  | { tela: "pagar"; associado: Associado }
  | null;

function idadeNumerica(valor: string): number | undefined {
  if (!valor.trim()) return undefined;
  const idade = Number(valor);
  return Number.isInteger(idade) && idade >= 0 ? idade : undefined;
}

export function useAssociadosPagina() {
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [anoEscolhidoDraftState, setAnoEscolhidoDraftState] = useState<
    number | undefined
  >(undefined);
  const [tipoDraftState, setTipoDraftState] = useState<TipoAssociado>();
  const [statusDraftState, setStatusDraftState] = useState<StatusAnuidade>();
  const [idadeMinDraftState, setIdadeMinDraftState] = useState("");
  const [idadeMaxDraftState, setIdadeMaxDraftState] = useState("");
  const [anoEscolhidoState, setAnoEscolhidoState] = useState<
    number | undefined
  >(undefined);
  const [tipoState, setTipoState] = useState<TipoAssociado>();
  const [statusState, setStatusState] = useState<StatusAnuidade>();
  const [idadeMinState, setIdadeMinState] = useState("");
  const [idadeMaxState, setIdadeMaxState] = useState("");
  const [modalAssociado, setModalAssociado] =
    useState<EstadoModalAssociado>(null);
  const [fluxoAnuidades, setFluxoAnuidades] =
    useState<FluxoAnuidades>(null);
  const [fluxoPagamentos, setFluxoPagamentos] =
    useState<FluxoPagamentos>(null);

  const configuracoesQuery = useConfiguracoesAnuidadeQuery();
  const ano = anoEscolhidoState ?? configuracoesQuery.data?.[0]?.ano;
  const configuracaoSelecionada = configuracoesQuery.data?.find(
    (configuracao) => configuracao.ano === ano,
  );

  const params = useMemo<ParametrosAssociados>(
    () => ({
      search,
      page,
      pageSize: 10,
      ano,
      tipo: tipoState,
      status: statusState,
      idadeMin: idadeNumerica(idadeMinState),
      idadeMax: idadeNumerica(idadeMaxState),
    }),
    [
      search,
      page,
      ano,
      tipoState,
      statusState,
      idadeMinState,
      idadeMaxState,
    ],
  );

  const associadosQuery = useAssociadosQuery(params, {
    enabled: configuracoesQuery.isSuccess || configuracoesQuery.isError,
  });

  const opcoesAno = (configuracoesQuery.data ?? []).map((configuracao) => ({
    value: String(configuracao.ano),
    label: String(configuracao.ano),
  }));
  const quantidadeFiltrosAtivos = [
    Boolean(search),
    anoEscolhidoState !== undefined,
    tipoState !== undefined,
    statusState !== undefined,
    idadeNumerica(idadeMinState) !== undefined,
    idadeNumerica(idadeMaxState) !== undefined,
  ].filter(Boolean).length;

  function runSearch() {
    setSearch(searchDraft.trim());
    setAnoEscolhidoState(anoEscolhidoDraftState);
    setTipoState(tipoDraftState);
    setStatusState(statusDraftState);
    setIdadeMinState(idadeMinDraftState);
    setIdadeMaxState(idadeMaxDraftState);
    setPage(1);
  }

  function clearFilters() {
    setAnoEscolhidoDraftState(undefined);
    setTipoDraftState(undefined);
    setStatusDraftState(undefined);
    setIdadeMinDraftState("");
    setIdadeMaxDraftState("");

    setAnoEscolhidoState(undefined);
    setTipoState(undefined);
    setStatusState(undefined);
    setIdadeMinState("");
    setIdadeMaxState("");
    setPage(1);
  }

  function clearAll() {
    clearFilters();
    setSearchDraft("");
  }

  function setAnoEscolhido(anoEscolhido: number | undefined) {
    setAnoEscolhidoDraftState(anoEscolhido);
  }

  function setTipo(tipo: TipoAssociado | undefined) {
    setTipoDraftState(tipo);
  }

  function setStatus(status: StatusAnuidade | undefined) {
    setStatusDraftState(status);
  }

  function setIdadeMin(idade: string) {
    setIdadeMinDraftState(idade);
  }

  function setIdadeMax(idade: string) {
    setIdadeMaxDraftState(idade);
  }

  function abrirCriar() {
    setModalAssociado({ modo: "criar" });
  }

  function abrirEditar(associado: Associado) {
    setModalAssociado({ modo: "editar", associado });
  }

  function fecharModal() {
    setModalAssociado(null);
  }

  function abrirAnuidades() {
    setFluxoAnuidades({ tela: "lista" });
  }

  function criarConfiguracao() {
    setFluxoAnuidades({ tela: "criar" });
  }

  function editarConfiguracao(configuracao: ConfiguracaoAnuidade) {
    setFluxoAnuidades({ tela: "editar", configuracao });
  }

  function voltarParaListaAnuidades() {
    setFluxoAnuidades({ tela: "lista" });
  }

  function fecharAnuidades() {
    setFluxoAnuidades(null);
  }

  function abrirHistoricoPagamentos(associado: Associado) {
    setFluxoPagamentos({ tela: "historico", associado });
  }

  function abrirPagamento(associado: Associado) {
    setFluxoPagamentos({ tela: "pagar", associado });
  }

  function abrirPagamentoDoHistorico() {
    if (fluxoPagamentos?.tela === "historico") {
      setFluxoPagamentos({
        tela: "pagar",
        associado: fluxoPagamentos.associado,
      });
    }
  }

  function fecharFluxoPagamentos() {
    setFluxoPagamentos(null);
  }

  function configuracaoCriada(configuracao: ConfiguracaoAnuidade) {
    setAnoEscolhido(configuracao.ano);
  }

  function configuracaoExcluida(anoExcluido: number) {
    if (
      anoEscolhidoState === anoExcluido ||
      anoEscolhidoDraftState === anoExcluido
    ) {
      setAnoEscolhido(undefined);
    }
  }

  return {
    searchDraft,
    setSearchDraft,
    search,
    page,
    setPage,
    filtersOpen,
    setFiltersOpen,
    anoEscolhido: anoEscolhidoDraftState,
    setAnoEscolhido,
    ano,
    tipo: tipoDraftState,
    setTipo,
    status: statusDraftState,
    setStatus,
    idadeMin: idadeMinDraftState,
    setIdadeMin,
    idadeMax: idadeMaxDraftState,
    setIdadeMax,
    associadosQuery,
    configuracoesQuery,
    configuracaoSelecionada,
    opcoesAno,
    modalAssociado,
    abrirCriar,
    abrirEditar,
    fecharModal,
    fluxoAnuidades,
    abrirAnuidades,
    criarConfiguracao,
    editarConfiguracao,
    voltarParaListaAnuidades,
    fecharAnuidades,
    fluxoPagamentos,
    abrirHistoricoPagamentos,
    abrirPagamento,
    abrirPagamentoDoHistorico,
    fecharFluxoPagamentos,
    configuracaoCriada,
    configuracaoExcluida,
    runSearch,
    clearFilters,
    clearAll,
    hasFilters: quantidadeFiltrosAtivos > 0,
    quantidadeFiltrosAtivos,
  };
}
