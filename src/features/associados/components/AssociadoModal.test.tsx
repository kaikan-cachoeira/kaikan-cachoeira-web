import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AssociadoModal from "./AssociadoModal";

const { registerMock, useFormMock, controllerMock } = vi.hoisted(() => ({
  registerMock: vi.fn(),
  useFormMock: vi.fn(),
  controllerMock: vi.fn(),
}));

vi.mock("@/shared/components/Modal/Modal", () => ({
  default: ({ children, footer }: { children?: ReactNode; footer?: ReactNode }) => (
    <div>
      <div>{children}</div>
      <div>{footer}</div>
    </div>
  ),
}));

vi.mock("@/shared/components/Botao/Botao", () => ({
  default: ({ children }: { children?: ReactNode }) => <button>{children}</button>,
}));

vi.mock("@/shared/components/Formulario/Entrada", () => ({
  default: ({ id, label, required, error, ...props }: any) => (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        aria-label={label}
        required={required || undefined}
        data-required={required ? "true" : "false"}
        data-error={error ? "true" : "false"}
        {...props}
      />
    </label>
  ),
}));

vi.mock("@/shared/components/Formulario/Selecao", () => ({
  default: () => <div />,
}));

vi.mock("@/shared/components/Formulario/ControleSegmentado", () => ({
  default: () => <div />,
}));

vi.mock("@/shared/components/Toast/ToastProvider", () => ({
  useToast: () => ({ addToast: vi.fn() }),
}));

vi.mock("@/shared/api/erros", () => ({
  mensagemErro: () => "erro",
}));

vi.mock("@/shared/lib/formatacao", () => ({
  formatarTelefone: (value: string) => value,
}));

vi.mock("react-hook-form", () => ({
  Controller: (props: { name: string; render: (args: any) => unknown }) =>
    controllerMock(props),
  useForm: () => useFormMock(),
}));

vi.mock("../hooks/useAssociados", () => ({
  useAssociadoMutations: () => ({
    criarAssociado: { isPending: false, mutateAsync: vi.fn() },
    atualizarAssociado: { isPending: false, mutateAsync: vi.fn() },
  }),
  useTitularesQuery: () => ({ data: [], isLoading: false, isError: false }),
}));

describe("AssociadoModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    registerMock.mockImplementation((name: string, rules: any) => ({
      name,
      onChange: vi.fn(),
      onBlur: vi.fn(),
      ref: vi.fn(),
      "data-rules": rules,
    }));

    controllerMock.mockImplementation(
      ({ name, render }: { name: string; render: (args: any) => unknown }) =>
        render({
          field: {
            name,
            value: name === "tipo" ? "TITULAR" : "",
            onChange: vi.fn(),
            onBlur: vi.fn(),
            ref: vi.fn(),
          },
        }),
    );

    useFormMock.mockReturnValue({
      register: registerMock,
      handleSubmit: (handler: any) => handler,
      control: {},
      watch: (name: string) => (name === "tipo" ? "TITULAR" : ""),
      setValue: vi.fn(),
      formState: { errors: {} },
    });
  });

  it("permite salvar sem data de nascimento", () => {
    const html = renderToStaticMarkup(<AssociadoModal onClose={vi.fn()} />);

    const dataNascimentoRules = registerMock.mock.calls.find(
      ([name]) => name === "dataNascimento",
    )?.[1];

    expect(dataNascimentoRules?.required).toBeUndefined();
    expect(dataNascimentoRules?.validate?.("")).toBe(true);
    expect(dataNascimentoRules?.validate?.("2999-01-01")).toBe(
      "A data de nascimento não pode ser futura.",
    );
    expect(html).toContain('id="associado-data-nascimento"');
    expect(html).toContain('data-required="false"');
  });
});
