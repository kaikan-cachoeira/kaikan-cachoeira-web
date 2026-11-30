import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AssociadosPage from "./AssociadosPage";
import { useAssociadosPagina } from "../hooks/useAssociadosPagina";
import { useAssociadoMutations } from "../hooks/useAssociados";
import { useGerarAnuidadeMutation } from "../hooks/useAnuidades";
import { useToast } from "@/shared/components/Toast/ToastProvider";

vi.mock("../hooks/useAssociadosPagina", () => ({
  useAssociadosPagina: vi.fn(),
}));

vi.mock("../hooks/useAssociados", () => ({
  useAssociadoMutations: vi.fn(),
}));

vi.mock("../hooks/useAnuidades", () => ({
  useGerarAnuidadeMutation: vi.fn(),
}));

vi.mock("@/shared/components/Toast/ToastProvider", () => ({
  useToast: vi.fn(),
}));

const associadoComDataNula = {
  id: 7,
  nome: "Takeshi Mori",
  numeroContato: "(11) 91234-5607",
  dataNascimento: null,
  tipo: "TITULAR",
  titularId: null,
  titularNome: null,
  anuidade: null,
};

beforeEach(() => {
  vi.clearAllMocks();

  vi.mocked(useToast).mockReturnValue({ addToast: vi.fn() } as never);
  vi.mocked(useGerarAnuidadeMutation).mockReturnValue({
    mutateAsync: vi.fn(),
    isPending: false,
    variables: undefined,
  } as never);
  vi.mocked(useAssociadoMutations).mockReturnValue({
    excluirAssociado: {
      mutateAsync: vi.fn(),
      isPending: false,
      variables: undefined,
    },
  } as never);
  vi.mocked(useAssociadosPagina).mockReturnValue({
    searchDraft: "",
    setSearchDraft: vi.fn(),
    setPage: vi.fn(),
    filtersOpen: false,
    setFiltersOpen: vi.fn(),
    anoEscolhido: undefined,
    setAnoEscolhido: vi.fn(),
    tipo: undefined,
    setTipo: vi.fn(),
    status: undefined,
    setStatus: vi.fn(),
    idadeMin: "",
    setIdadeMin: vi.fn(),
    idadeMax: "",
    setIdadeMax: vi.fn(),
    associadosQuery: {
      data: {
        items: [associadoComDataNula],
        page: 1,
        pageSize: 10,
        total: 1,
        totalPages: 1,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    },
    configuracoesQuery: {
      data: [{ id: 1, ano: 2026, valor: 150 }],
      isSuccess: true,
      isError: false,
    },
    configuracaoSelecionada: { id: 1, ano: 2026, valor: 150 },
    opcoesAno: [{ value: "2026", label: "2026" }],
    modalAssociado: null,
    abrirCriar: vi.fn(),
    abrirEditar: vi.fn(),
    fecharModal: vi.fn(),
    fluxoAnuidades: null,
    abrirAnuidades: vi.fn(),
    criarConfiguracao: vi.fn(),
    editarConfiguracao: vi.fn(),
    voltarParaListaAnuidades: vi.fn(),
    fecharAnuidades: vi.fn(),
    fluxoPagamentos: null,
    abrirHistoricoPagamentos: vi.fn(),
    abrirPagamento: vi.fn(),
    abrirPagamentoDoHistorico: vi.fn(),
    fecharFluxoPagamentos: vi.fn(),
    configuracaoCriada: vi.fn(),
    configuracaoExcluida: vi.fn(),
    runSearch: vi.fn(),
    clearFilters: vi.fn(),
    clearAll: vi.fn(),
    hasFilters: false,
  } as never);
});

describe("AssociadosPage", () => {
  it("não quebra quando um associado vem sem data de nascimento", () => {
    const html = renderToStaticMarkup(<AssociadosPage />);

    expect(html).toContain("Data de nascimento não informada");
    expect(html).toContain("Idade não informada");
  });
});
