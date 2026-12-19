import { api, errorMessage } from "../api";

const fetchMock = jest.fn();
globalThis.fetch = fetchMock as unknown as typeof fetch;

function reply(status: number, body: unknown) {
  fetchMock.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === undefined ? "" : JSON.stringify(body)),
  });
}

beforeEach(() => fetchMock.mockReset());

describe("errorMessage", () => {
  it("prefers the first validation issue", () => {
    const body = { error: "Invalid request body", issues: [{ path: "password", message: "Password is required" }] };
    expect(errorMessage(400, body)).toBe("Password is required");
  });

  it("uses plain string bodies as they are", () => {
    expect(errorMessage(400, "Senha antiga não confere")).toBe("Senha antiga não confere");
  });

  it("falls back to the error field, then to the status", () => {
    expect(errorMessage(404, { error: "Product not found" })).toBe("Product not found");
    expect(errorMessage(401, null)).toBe("Sessão expirada, entre de novo");
    expect(errorMessage(502, null)).toBe("Erro 502 no servidor");
  });
});

describe("api", () => {
  it("posts JSON to the shared route and returns the data", async () => {
    reply(200, { user: { id: 1, name: "leo" }, token: "jwt" });

    const result = await api.login({ name: "leo", password: "secret" });

    expect(result).toEqual({ ok: true, data: { user: { id: 1, name: "leo" }, token: "jwt" } });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/login$/);
    expect(JSON.parse(init.body)).toEqual({ name: "leo", password: "secret" });
    expect(init.headers.Authorization).toBeUndefined();
  });

  it("sends the token on staff routes", async () => {
    reply(200, "Dados foram atualizados com sucesso!");

    await api.update("jwt-token", { code: "LL-1", local: "Caxias do Sul" });

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer jwt-token");
  });

  it("turns error responses into a message", async () => {
    reply(404, { error: "Product not found" });

    const result = await api.searchProduct("jwt", { code: "nope" });

    expect(result).toEqual({ ok: false, status: 404, error: "Product not found" });
  });

  it("handles an empty 204 body", async () => {
    reply(204, undefined);
    expect(await api.registerPushToken({ token: "ExponentPushToken[x]" })).toEqual({ ok: true, data: null });
  });

  it("reports a network failure without throwing", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));

    const result = await api.rastreio({ code: "LL-1" });

    expect(result).toEqual({ ok: false, status: 0, error: "Sem conexão com o servidor" });
  });
});
