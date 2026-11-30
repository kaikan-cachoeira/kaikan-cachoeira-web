import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import BarraPesquisa from "@/shared/components/BarraPesquisa/BarraPesquisa";
import PainelFiltros from "@/shared/components/Filtros/PainelFiltros";
import Selecao from "@/shared/components/Formulario/Selecao";
import Entrada from "@/shared/components/Formulario/Entrada";
import Botao from "@/shared/components/Botao/Botao";
import Etiqueta from "@/shared/components/Etiqueta/Etiqueta";
import Icone from "@/shared/components/Icone/Icone";
import Paginacao from "@/shared/components/Paginacao/Paginacao";
import ConfirmacaoDialog from "@/shared/components/ConfirmacaoDialog/ConfirmacaoDialog";
import {
  Tabela,
  Cabecalho,
  Corpo,
  Linha,
  CelulaCabecalho,
  Celula,
} from "@/shared/components/Tabela/Tabela";
import {
  EstadoVazio,
  EstadoErro,
  EstadoCarregando,
} from "@/shared/components/Estado/Estado";
import {
  formatarMoeda,
  formatarTelefone,
  iniciais,
  pluralizar,
} from "@/shared/lib/formatacao";
import { useToast } from "@/shared/components/Toast/ToastProvider";
import { mensagemErro } from "@/shared/api/erros";
import type { Associado, StatusAnuidade, TipoAssociado } from "../models";
import { calcularIdade, formatarDataNascimento } from "../utils/idade";
import { useAssociadosPagina } from "../hooks/useAssociadosPagina";
import { useAssociadoMutations } from "../hooks/useAssociados";
import { useGerarAnuidadeMutation } from "../hooks/useAnuidades";
import AssociadoModal from "../components/AssociadoModal";
import AnuidadesModal from "../components/AnuidadesModal";
import ConfiguracaoAnuidadeModal from "../components/ConfiguracaoAnuidadeModal";
import PagamentoModal from "../components/PagamentoModal";
import HistoricoPagamentosModal from "../components/HistoricoPagamentosModal";
import styles from "./AssociadosPage.module.css";

const OPCOES_TIPO = [
  { value: "TITULAR", label: "Titular" },
  { value: "DEPENDENTE", label: "Dependente" },
];

const OPCOES_STATUS = [
  { value: "PAGO", label: "Pago" },
  { value: "PENDENTE", label: "Pendente" },
  { value: "ISENTO", label: "Isento" },
];

const STATUS_ANUIDADE: Record<
  StatusAnuidade,
  { label: string; variant: string }
> = {
  PAGO: { label: "Pago", variant: "success" },
  PENDENTE: { label: "Pendente", variant: "warning" },
  ISENTO: { label: "Isento", variant: "muted" },
};

function tipoAssociado(tipo: TipoAssociado): string {
  return tipo === "TITULAR" ? "Titular" : "Dependente";
}

export default function AssociadosPage() {
  const {
    searchDraft,
    setSearchDraft,
    setPage,
    filtersOpen,
    setFiltersOpen,
    anoEscolhido,
    setAnoEscolhido,
    tipo,
    setTipo,
    status,
    setStatus,
    idadeMin,
    setIdadeMin,
    idadeMax,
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
    hasFilters,
  } = useAssociadosPagina();

  const { addToast } = useToast();
  const gerarAnuidade = useGerarAnuidadeMutation();
  const { excluirAssociado } = useAssociadoMutations();
  const [associadoParaExcluir, setAssociadoParaExcluir] =
    useState<Associado | null>(null);
  const [actionsMenu, setActionsMenu] = useState<{
    associado: Associado;
    top: number;
    left: number;
  } | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuAssociadoRef = useRef<Associado | null>(null);

  const { data, isLoading, isError, refetch } = associadosQuery;

  async function confirmarExclusao() {
    if (!associadoParaExcluir) return;

    try {
      await excluirAssociado.mutateAsync(associadoParaExcluir.id);
      addToast("Associado excluído.");
      setAssociadoParaExcluir(null);
    } catch (error) {
      addToast(
        mensagemErro(error, "Não foi possível excluir o associado."),
        "error",
      );
    }
  }

  async function gerarAnuidadeDoAssociado(associado: Associado) {
    if (!configuracaoSelecionada) return;

    try {
      await gerarAnuidade.mutateAsync({
        associadoId: associado.id,
        confAnuidadeId: configuracaoSelecionada.id,
        valor: configuracaoSelecionada.valor,
      });
      addToast("Anuidade gerada.");
    } catch (error) {
      addToast(
        mensagemErro(error, "Não foi possível gerar a anuidade."),
        "error",
      );
    }
  }

  function alterarAno(valor: string) {
    const anoSelecionado = Number(valor);
    setAnoEscolhido(
      valor && Number.isInteger(anoSelecionado) ? anoSelecionado : undefined,
    );
  }

  function alterarTipo(valor: string) {
    setTipo(
      valor === "TITULAR" || valor === "DEPENDENTE"
        ? valor
        : undefined,
    );
  }

  function alterarStatus(valor: string) {
    setStatus(
      valor === "PAGO" || valor === "PENDENTE" || valor === "ISENTO"
        ? valor
        : undefined,
    );
  }

  function closeActionsMenu(returnFocus = false) {
    setActionsMenu(null);
    menuAssociadoRef.current = null;
    if (returnFocus) triggerRef.current?.focus();
  }

  function toggleActionsMenu(
    associado: Associado,
    trigger: HTMLButtonElement,
  ) {
    if (actionsMenu?.associado.id === associado.id) {
      closeActionsMenu();
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const width = 280;
    const height = associado.tipo === "TITULAR" && configuracaoSelecionada ? 192 : 96;
    const left = Math.max(
      8,
      Math.min(rect.right - width, window.innerWidth - width - 8),
    );
    let top = rect.bottom + 4;
    if (top + height > window.innerHeight - 8) {
      top = Math.max(8, rect.top - height - 4);
    }

    triggerRef.current = trigger;
    menuAssociadoRef.current = associado;
    setActionsMenu({ associado, top, left });
  }

  const activeMenuAssociadoId = actionsMenu?.associado.id;

  useEffect(() => {
    if (!activeMenuAssociadoId) return undefined;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        closeActionsMenu();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeActionsMenu(true);
      }
    }

    function updatePosition() {
      const associado = menuAssociadoRef.current;
      const trigger = triggerRef.current;
      if (!associado || !trigger) return;

      const rect = trigger.getBoundingClientRect();
      const width = 280;
      const height = associado.tipo === "TITULAR" && configuracaoSelecionada ? 192 : 96;
      const left = Math.max(
        8,
        Math.min(rect.right - width, window.innerWidth - width - 8),
      );
      let top = rect.bottom + 4;
      if (top + height > window.innerHeight - 8) {
        top = Math.max(8, rect.top - height - 4);
      }

      setActionsMenu({ associado, top, left });
    }

    const focusFrame = window.requestAnimationFrame(() => {
      menuRef.current
        ?.querySelector<HTMLButtonElement>("[role='menuitem']")
        ?.focus();
    });

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [activeMenuAssociadoId, configuracaoSelecionada]);

  return (
    <div className={styles.stack}>
      <PageHeader
        subtitle="Cadastre associados e acompanhe o pagamento das anuidades"
        actions={
          <>
            <Botao
              variant="secondary"
              iconLeft="calendar"
              onClick={abrirAnuidades}
            >
              Ver anuidades
            </Botao>
            <Botao iconLeft="plus" onClick={abrirCriar}>
              Registrar associado
            </Botao>
          </>
        }
      />

      <BarraPesquisa
        value={searchDraft}
        onChange={setSearchDraft}
        onSubmit={runSearch}
        placeholder="Pesquisar associado ou titular..."
        filtersOpen={filtersOpen}
        onToggleFilters={() => setFiltersOpen((current) => !current)}
      />

      {filtersOpen ? (
        <PainelFiltros onClear={clearFilters} columns={4}>
          <Entrada
            label="Idade mínima"
            type="number"
            min={0}
            step={1}
            value={idadeMin}
            onChange={(event) => setIdadeMin(event.target.value)}
          />
          <Entrada
            label="Idade máxima"
            type="number"
            min={0}
            step={1}
            value={idadeMax}
            onChange={(event) => setIdadeMax(event.target.value)}
          />
          <Selecao
            label="Tipo"
            options={OPCOES_TIPO}
            placeholder="Todos"
            value={tipo ?? ""}
            onChange={(event) => alterarTipo(event.target.value)}
          />
          <Selecao
            label="Status da anuidade"
            options={OPCOES_STATUS}
            placeholder="Todos"
            value={status ?? ""}
            onChange={(event) => alterarStatus(event.target.value)}
          />
        </PainelFiltros>
      ) : null}

      {configuracoesQuery.isLoading || isLoading ? (
        <EstadoCarregando message="Carregando associados..." />
      ) : isError ? (
        <EstadoErro
          message="Não foi possível carregar os associados."
          onRetry={refetch}
        />
      ) : data ? (
        <>
          <div className={styles.summary}>
            <span>
              <strong>{data.total}</strong>{" "}
              {pluralizar("associado", data.total)}{" "}
              {pluralizar("encontrado", data.total)}
            </span>
            {opcoesAno.length ? (
              <Selecao
                className={styles.yearSelect}
                label="Ano da anuidade"
                aria-label="Ano da anuidade"
                options={opcoesAno}
                value={String(anoEscolhido ?? opcoesAno[0]?.value ?? "")}
                onChange={(event) => alterarAno(event.target.value)}
              />
            ) : null}
          </div>

          {data.items.length ? (
            <>
              <div className={styles.tabelaContainer}>
                <Tabela caption="Associados" className={styles.tabela}>
                  <Cabecalho>
                    <Linha>
                      <CelulaCabecalho>Associado</CelulaCabecalho>
                      <CelulaCabecalho className={styles.hideContact}>
                        Contato
                      </CelulaCabecalho>
                      <CelulaCabecalho className={styles.hideAge}>
                        Idade
                      </CelulaCabecalho>
                      <CelulaCabecalho className={styles.hideType}>
                        Tipo
                      </CelulaCabecalho>
                      <CelulaCabecalho>Anuidade</CelulaCabecalho>
                      <CelulaCabecalho numeric>Valor / pago</CelulaCabecalho>
                      <CelulaCabecalho className={styles.actionsCell}>
                        Ações
                      </CelulaCabecalho>
                    </Linha>
                  </Cabecalho>
                  <Corpo>
                    {data.items.map((associado) => {
                      const anuidade = associado.anuidade;
                      const statusAnuidade = anuidade
                        ? STATUS_ANUIDADE[anuidade.status]
                        : null;
                      const dataNascimento = associado.dataNascimento ?? "";
                      const idade = dataNascimento
                        ? calcularIdade(dataNascimento)
                        : null;
                      const dataNascimentoFormatada = dataNascimento
                        ? formatarDataNascimento(dataNascimento)
                        : "Não informada";
                      const tipo = tipoAssociado(associado.tipo);

                      return (
                        <Linha key={associado.id}>
                          <Celula>
                            <div className={styles.associateCell}>
                              <span className={styles.avatar} aria-hidden="true">
                                {iniciais(associado.nome)}
                              </span>
                              <span className={styles.associateDetails}>
                                <span className={styles.memberName}>
                                  {associado.nome}
                                </span>
                                {associado.tipo === "DEPENDENTE" ? (
                                  <span className={styles.secondary}>
                                    Dependente de{" "}
                                    {associado.titularNome || "titular não informado"}
                                  </span>
                                ) : null}
                              </span>
                              <span className={styles.infoCompacta}>
                                <span className={styles.infoCompactaSemIdade}>
                                  {tipo} ·{" "}
                                  <span className={styles.phone}>
                                    {formatarTelefone(associado.numeroContato)}
                                  </span>
                                </span>
                                <span className={styles.infoCompactaComIdade}>
                                  {tipo} ·{" "}
                                  <span className={styles.ageValue}>
                                    {idade === null
                                      ? "N/A"
                                      : `${idade} anos`}
                                  </span>{" "}
                                  ·{" "}
                                  <span className={styles.phone}>
                                    {formatarTelefone(associado.numeroContato)}
                                  </span>
                                </span>
                              </span>
                            </div>
                          </Celula>
                          <Celula className={`${styles.hideContact} ${styles.contactCell}`}>
                            {formatarTelefone(associado.numeroContato)}
                          </Celula>
                          <Celula className={`${styles.hideAge} ${styles.ageCell}`}>
                            <span>
                              {idade === null
                                ? "N/A"
                                : `${idade} anos`}
                            </span>
                            <span className={styles.secondary}>
                              {dataNascimentoFormatada}
                            </span>
                          </Celula>
                          <Celula className={styles.hideType}>
                            <Etiqueta variant="neutral">{tipo}</Etiqueta>
                          </Celula>
                          <Celula>
                            <span className={styles.mobileLabel}>Anuidade</span>
                            {associado.tipo === "DEPENDENTE" ? (
                              <Etiqueta
                                variant="muted"
                                className={styles.annualTag}
                              >
                                Incluído no titular
                              </Etiqueta>
                            ) : statusAnuidade ? (
                              <Etiqueta variant={statusAnuidade.variant}>
                                {statusAnuidade.label}
                              </Etiqueta>
                            ) : (
                              <Etiqueta variant="muted">Sem anuidade</Etiqueta>
                            )}
                          </Celula>
                          <Celula numeric className={styles.valueCell}>
                            <span className={styles.mobileLabel}>Valor / pago</span>
                            {anuidade ? (
                              <>
                                <span className={styles.money}>
                                  {formatarMoeda(anuidade.valor)}
                                </span>
                                <span className={styles.secondary}>
                                  <span className={styles.money}>
                                    {formatarMoeda(anuidade.totalPago)}
                                  </span>{" "}
                                  recebido
                                </span>
                              </>
                            ) : (
                              "—"
                            )}
                          </Celula>
                          <Celula className={styles.actionsCell}>
                            <button
                              type="button"
                              className={styles.moreButton}
                              id={`menu-trigger-associado-${associado.id}`}
                              aria-label={`Mais opções de ${associado.nome}`}
                              aria-haspopup="menu"
                              aria-expanded={actionsMenu?.associado.id === associado.id}
                              aria-controls={
                                actionsMenu?.associado.id === associado.id
                                  ? `menu-associado-${associado.id}`
                                  : undefined
                              }
                              onClick={(event) =>
                                toggleActionsMenu(associado, event.currentTarget)
                              }
                            >
                              <Icone name="more-vertical" size={20} />
                            </button>
                          </Celula>
                        </Linha>
                      );
                    })}
                  </Corpo>
                </Tabela>
              </div>
              <Paginacao
                page={data.page}
                totalPages={data.totalPages}
                onPageChange={setPage}
              />
            </>
          ) : (
            <EstadoVazio
              title={
                hasFilters
                  ? "Nenhum associado encontrado."
                  : "Nenhum associado registrado."
              }
              icon="users"
              action={
                hasFilters ? (
                  <Botao variant="secondary" onClick={clearAll}>
                    Limpar filtros
                  </Botao>
                ) : (
                  <Botao iconLeft="plus" onClick={abrirCriar}>
                    Registrar associado
                  </Botao>
                )
              }
            />
          )}
        </>
      ) : (
        <EstadoCarregando message="Carregando associados..." />
      )}
      {modalAssociado ? (
        <AssociadoModal
          associado={
            modalAssociado.modo === "editar"
              ? modalAssociado.associado
              : undefined
          }
          onClose={fecharModal}
        />
      ) : null}
      {fluxoAnuidades?.tela === "lista" ? (
        <AnuidadesModal
          onClose={fecharAnuidades}
          onCriar={criarConfiguracao}
          onEditar={editarConfiguracao}
          onConfiguracaoExcluida={configuracaoExcluida}
        />
      ) : null}
      {fluxoAnuidades?.tela === "criar" ? (
        <ConfiguracaoAnuidadeModal
          onClose={voltarParaListaAnuidades}
          onCreated={configuracaoCriada}
        />
      ) : null}
      {fluxoAnuidades?.tela === "editar" ? (
        <ConfiguracaoAnuidadeModal
          configuracao={fluxoAnuidades.configuracao}
          onClose={voltarParaListaAnuidades}
        />
      ) : null}
      {fluxoPagamentos?.tela === "historico" && configuracaoSelecionada ? (
        <HistoricoPagamentosModal
          associado={fluxoPagamentos.associado}
          ano={configuracaoSelecionada.ano}
          confAnuidadeId={configuracaoSelecionada.id}
          onRegistrarPagamento={abrirPagamentoDoHistorico}
          onClose={fecharFluxoPagamentos}
        />
      ) : null}
      {fluxoPagamentos?.tela === "pagar" && configuracaoSelecionada ? (
        <PagamentoModal
          associado={fluxoPagamentos.associado}
          configuracao={configuracaoSelecionada}
          onClose={fecharFluxoPagamentos}
        />
      ) : null}
      {associadoParaExcluir ? (
        <ConfirmacaoDialog
          title="Excluir associado"
          message={
            `As anuidades de ${associadoParaExcluir.nome} também serão excluídas. Esta ação não pode ser desfeita.`
          }
          confirmLabel="Excluir associado"
          destructive
          loading={excluirAssociado.isPending}
          onConfirm={confirmarExclusao}
          onCancel={() => {
            if (!excluirAssociado.isPending) setAssociadoParaExcluir(null);
          }}
        />
      ) : null}

      {actionsMenu
        ? createPortal(
            <div
              ref={menuRef}
              id={`menu-associado-${actionsMenu.associado.id}`}
              className={styles.actionsMenu}
              role="menu"
              aria-labelledby={`menu-trigger-associado-${actionsMenu.associado.id}`}
              style={{ top: actionsMenu.top, left: actionsMenu.left }}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  abrirEditar(actionsMenu.associado);
                  closeActionsMenu();
                }}
              >
                <Icone name="edit" size={32} />
                Editar associado
              </button>
              {actionsMenu.associado.tipo === "TITULAR" ? (
                actionsMenu.associado.anuidade ? (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        abrirHistoricoPagamentos(actionsMenu.associado);
                        closeActionsMenu();
                      }}
                    >
                      <Icone name="ticket" size={32} />
                      Ver pagamentos
                    </button>
                    {actionsMenu.associado.anuidade.status === "PENDENTE" ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          abrirPagamento(actionsMenu.associado);
                          closeActionsMenu();
                        }}
                      >
                        <Icone name="cash" size={32} />
                        Pagar anuidade
                      </button>
                    ) : null}
                  </>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!configuracaoSelecionada || gerarAnuidade.isPending}
                    onClick={() => {
                      void gerarAnuidadeDoAssociado(actionsMenu.associado);
                      closeActionsMenu();
                    }}
                  >
                    <Icone name="circle-plus" size={32} />
                    Gerar anuidade
                  </button>
                )
              ) : null}
              <button
                type="button"
                role="menuitem"
                className={styles.dangerMenuItem}
                onClick={() => {
                  setAssociadoParaExcluir(actionsMenu.associado);
                  closeActionsMenu();
                }}
              >
                <Icone name="trash" size={32} />
                Excluir associado
              </button>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
