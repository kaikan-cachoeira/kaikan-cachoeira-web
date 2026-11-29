export function calcularIdade(
  dataNascimento: string,
  hoje = new Date(),
): number {
  const [anoNascimento, mesNascimento, diaNascimento] = dataNascimento
    .split("-")
    .map(Number);
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth() + 1;
  const diaAtual = hoje.getDate();
  const aniversarioAindaNaoOcorreu =
    mesAtual < mesNascimento ||
    (mesAtual === mesNascimento && diaAtual < diaNascimento);

  return (
    anoAtual -
    anoNascimento -
    (aniversarioAindaNaoOcorreu ? 1 : 0)
  );
}

function formatarDataISO(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function subtrairAnos(data: Date, anos: number): Date {
  const ano = data.getFullYear() - anos;
  const mes = data.getMonth();
  const ultimoDiaDoMes = new Date(ano, mes + 1, 0).getDate();
  const dia = Math.min(data.getDate(), ultimoDiaDoMes);
  return new Date(ano, mes, dia);
}

export function dataNascimentoMinima(
  idadeMaxima: number,
  hoje = new Date(),
): string {
  const data = subtrairAnos(hoje, idadeMaxima + 1);
  data.setDate(data.getDate() + 1);
  return formatarDataISO(data);
}

export function dataNascimentoMaxima(
  idadeMinima: number,
  hoje = new Date(),
): string {
  return formatarDataISO(subtrairAnos(hoje, idadeMinima));
}

export function formatarDataNascimento(dataNascimento: string): string {
  const [ano, mes, dia] = dataNascimento.split("-");
  return `${dia.padStart(2, "0")}/${mes.padStart(2, "0")}/${ano}`;
}
