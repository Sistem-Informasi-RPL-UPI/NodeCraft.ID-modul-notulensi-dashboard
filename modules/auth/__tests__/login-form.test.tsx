import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { AppError } from "@/lib/http";
import { LoginForm } from "../components/login-form";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockMutateAsync = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("../hooks/use-auth", () => ({
  useLogin: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
}));

function renderLoginForm() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <LoginForm />
    </QueryClientProvider>,
  );
}

describe("LoginForm UI Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("merender input Email/NIP, Kata sandi, tombol toggle visibilitas, dan tombol Masuk", () => {
    renderLoginForm();

    expect(screen.getByLabelText("Email UPI atau NIP")).toBeInTheDocument();
    expect(screen.getByLabelText("Kata sandi")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tampilkan kata sandi" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Masuk" })).toBeInTheDocument();
  });

  it("dapat mengubah visibilitas kata sandi saat tombol mata diklik", () => {
    renderLoginForm();

    const passwordInput = screen.getByLabelText(
      "Kata sandi",
    ) as HTMLInputElement;
    expect(passwordInput.type).toBe("password");

    const toggleBtn = screen.getByRole("button", {
      name: "Tampilkan kata sandi",
    });
    fireEvent.click(toggleBtn);

    expect(passwordInput.type).toBe("text");
    expect(
      screen.getByRole("button", { name: "Sembunyikan kata sandi" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("menampilkan pesan validasi saat form dikirim kosong", async () => {
    renderLoginForm();

    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));

    await waitFor(() => {
      expect(
        screen.getByText("Email atau NIP wajib diisi (minimal 3 karakter)."),
      ).toBeInTheDocument();
      expect(
        screen.getByText("Kata sandi wajib diisi (minimal 6 karakter)."),
      ).toBeInTheDocument();
    });
    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it("mengirim kredensial valid dan mengarahkan ke dashboard", async () => {
    mockMutateAsync.mockResolvedValueOnce({
      user: {
        id: "u1",
        nip: "198204152008121002",
        namaLengkap: "Dr. Iqbal Al-Farisi, M.Kom.",
        email: "iqbal@upi.edu",
        role: "Kaprodi",
      },
      redirectTo: "/dashboard",
    });

    renderLoginForm();

    fireEvent.change(screen.getByLabelText("Email UPI atau NIP"), {
      target: { value: "iqbal@upi.edu" },
    });
    fireEvent.change(screen.getByLabelText("Kata sandi"), {
      target: { value: "RplCibiru2026!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        identifier: "iqbal@upi.edu",
        password: "RplCibiru2026!",
      });
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("menampilkan alert error saat kredensial ditolak server (AppError)", async () => {
    mockMutateAsync.mockRejectedValueOnce(
      new AppError(
        "UNAUTHORIZED",
        "Email/NIP atau kata sandi tidak sesuai.",
        401,
      ),
    );

    renderLoginForm();

    fireEvent.change(screen.getByLabelText("Email UPI atau NIP"), {
      target: { value: "iqbal@upi.edu" },
    });
    fireEvent.change(screen.getByLabelText("Kata sandi"), {
      target: { value: "SalahPassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));

    await waitFor(() => {
      expect(
        screen.getByText("Email/NIP atau kata sandi tidak sesuai."),
      ).toBeInTheDocument();
    });
  });
});
