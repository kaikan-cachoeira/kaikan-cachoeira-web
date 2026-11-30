## O que foi feito

A tela de associados agora trata registros sem `dataNascimento` sem quebrar a renderização.
Quando o campo não estiver preenchido, a interface exibe mensagens explícitas de ausência de informação.

## Por quê

O associado de id 7 estava vindo com `dataNascimento = null`, o que causava erro ao chamar `split()` no utilitário de idade e deixava a página em branco.

## Como testar

1. Acessar a tela de associados.
2. Validar que o registro sem data de nascimento não quebra a página.
3. Confirmar que a tela exibe `Idade não informada` e `Data de nascimento não informada`.

## Pontos de atenção para o revisor

Verificar se o texto exibido para data ausente está adequado para a UX esperada.

## Checklist

- [x] O título da PR segue o padrão de commits (`feat:`, `fix:`, `docs:`, etc.)
- [x] Testei as alterações localmente
- [ ] Atualizei a documentação relevante (se aplicável)
- [x] Não deixei código comentado, `console.log`/`System.out.println` de debug, etc.
