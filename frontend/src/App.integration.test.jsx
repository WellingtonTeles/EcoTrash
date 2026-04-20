import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { useAppStore } from "./store/app-store";

const categoriesPayload = {
  data: [
    { id: 5, slug: "eletronicos", name: "Eletronicos", colorHex: "#651FFF", iconEmoji: "💻" },
    { id: 6, slug: "oleo", name: "Oleo de cozinha", colorHex: "#FF6D00", iconEmoji: "🍳" },
    { id: 3, slug: "papelao", name: "Papelao", colorHex: "#FFAB00", iconEmoji: "📦" },
    { id: 4, slug: "pilhas", name: "Pilhas e baterias", colorHex: "#D50000", iconEmoji: "🔋" },
    { id: 1, slug: "plastico", name: "Plastico", colorHex: "#00C853", iconEmoji: "♻️" },
    { id: 7, slug: "texteis", name: "Roupas e texteis", colorHex: "#2962FF", iconEmoji: "👕" },
    { id: 2, slug: "vidro", name: "Vidro", colorHex: "#00B8D4", iconEmoji: "🍾" },
  ],
  meta: { total: 7, durationMs: 12 },
};

const pointsPayload = {
  data: [
    {
      id: 10,
      name: "ReciclaTech Centro",
      address: "Rua das Flores, 123 - Sao Paulo",
      openingHours: "Seg-Sex 08:00-18:00",
    },
  ],
  meta: { total: 1, durationMs: 8 },
};

describe("Fluxo de telas EcoTrash", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.pushState({}, "", "/");
    window.localStorage.clear();
    useAppStore.setState({
      categories: [],
      categoriesLoading: false,
      categoriesError: null,
      pointsByCategory: {},
      pointsLoadingByCategory: {},
      pointsErrorByCategory: {},
      selectedCategorySlug: null,
      selectedPointId: null,
      selectedPointByCategory: {},
    });
  });

  it("carrega categorias e percorre fluxo ate resumo", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const endpoint = String(url);
      if (endpoint.includes("/api/categories")) {
        return new Response(JSON.stringify(categoriesPayload), { status: 200 });
      }
      if (endpoint.includes("/api/points")) {
        return new Response(JSON.stringify(pointsPayload), { status: 200 });
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    render(<App />);

    await screen.findByRole("link", { name: /ver categorias/i });
    await userEvent.click(screen.getByRole("link", { name: /ver categorias/i }));
    await screen.findByText(/Selecione uma categoria/i);

    await userEvent.click(screen.getByRole("link", { name: /eletronicos/i }));
    await screen.findByText("ReciclaTech Centro");

    await userEvent.click(screen.getByRole("button", { name: /selecionar/i }));

    await waitFor(() => {
      expect(screen.getByText(/Resumo da selecao/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Rua das Flores, 123/)).toBeInTheDocument();
  });

  it("mostra erro de conexao ao falhar categorias", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new Error("Falha de conexao com banco remoto")
    );
    render(<App />);
    await screen.findByRole("link", { name: /ver categorias/i });
    await userEvent.click(screen.getByRole("link", { name: /ver categorias/i }));

    await waitFor(() => {
      expect(screen.getByText(/Falha ao carregar categorias/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/tentar novamente/i)).toBeInTheDocument();
  });
});
