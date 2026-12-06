"use client";

import {
  ArrowLeft,
  Edit3,
  LogOut,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/layout";
import {
  Button,
  Card,
  ConfirmDialog,
  Input,
  ModalForm,
  Select,
  alertToast,
} from "@/components/ui";
import { ROLE_METADATA, ROLES, type UserRole } from "@/config/roles";
import { AppError, apiFetch, getErrorMessage } from "@/lib/http";
import { useDebounce } from "@/lib/use-debounce";
import { getGreetingName } from "@/lib/utils";
import type { UserAdminItem } from "../types";

export interface UsersManagerProps {
  namaLengkap: string;
  role: UserRole;
  currentUserId: string;
  initialUsers: UserAdminItem[];
}

interface FormState {
  nip: string;
  namaLengkap: string;
  email: string;
  role: UserRole;
  pangkatGolongan: string;
  jabatan: string;
  password: string;
}

const EMPTY_FORM: FormState = {
  nip: "",
  namaLengkap: "",
  email: "",
  role: "Dosen",
  pangkatGolongan: "",
  jabatan: "",
  password: "",
};

// Kolom `nip` juga menyimpan NIM untuk mahasiswa; hanya labelnya yang beda.
const idLabel = (role: UserRole) => (role === "Mahasiswa" ? "NIM" : "NIP");

const ROLE_OPTIONS = ROLES.map((r) => ({
  value: r,
  label: ROLE_METADATA[r].label,
}));

export function UsersManager({
  namaLengkap,
  role,
  currentUserId,
  initialUsers,
}: UsersManagerProps) {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const debouncedSearch = useDebounce(search, 250);

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editing, setEditing] = useState<UserAdminItem | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [toDelete, setToDelete] = useState<UserAdminItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return users.filter(
      (u) =>
        (!roleFilter || u.role === roleFilter) &&
        (!q ||
          u.namaLengkap.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.nip.toLowerCase().includes(q)),
    );
  }, [users, debouncedSearch, roleFilter]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setModalMode("create");
  }

  function openEdit(user: UserAdminItem) {
    setEditing(user);
    setForm({
      nip: user.nip,
      namaLengkap: user.namaLengkap,
      email: user.email,
      role: user.role,
      pangkatGolongan: user.pangkatGolongan ?? "",
      jabatan: user.jabatan ?? "",
      password: "",
    });
    setFieldErrors({});
    setModalMode("edit");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFieldErrors({});
    setIsSubmitting(true);
    const isMahasiswa = form.role === "Mahasiswa";
    const body = JSON.stringify({
      nip: form.nip,
      namaLengkap: form.namaLengkap,
      email: form.email,
      role: form.role,
      pangkatGolongan: isMahasiswa ? "" : form.pangkatGolongan,
      jabatan: isMahasiswa ? "" : form.jabatan,
      password: form.password,
    });

    try {
      if (modalMode === "create") {
        const res = await apiFetch<{ data: UserAdminItem }>("/api/users", {
          method: "POST",
          body,
        });
        setUsers((prev) => [res.data, ...prev]);
        alertToast.success(`User "${res.data.namaLengkap}" ditambahkan.`);
      } else if (editing) {
        const res = await apiFetch<{ data: UserAdminItem }>(
          `/api/users/${editing.id}`,
          { method: "PATCH", body },
        );
        setUsers((prev) =>
          prev.map((u) => (u.id === res.data.id ? res.data : u)),
        );
        alertToast.success(`User "${res.data.namaLengkap}" diperbarui.`);
      }
      setModalMode(null);
    } catch (err) {
      if (err instanceof AppError && err.fields) setFieldErrors(err.fields);
      alertToast.error(getErrorMessage(err, "Gagal menyimpan user."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await apiFetch(`/api/users/${toDelete.id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u.id !== toDelete.id));
      alertToast.success(`User "${toDelete.namaLengkap}" dihapus.`);
      setToDelete(null);
    } catch (err) {
      alertToast.error(getErrorMessage(err, "Gagal menghapus user."));
    } finally {
      setIsDeleting(false);
    }
  }

  const linkClass =
    "inline-flex h-10 items-center gap-2 rounded-full border border-border-soft bg-card px-4 text-body-sm font-medium text-ink hover:bg-primary-50";

  return (
    <div className="min-h-screen bg-surface px-4 py-5 sm:px-7 sm:py-6">
      <div className="mx-auto max-w-[1100px] space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <div>
              <p className="font-heading text-h5 font-bold leading-tight text-ink">
                Halo, {getGreetingName(namaLengkap)}!
              </p>
              <p className="text-body-sm text-ink-muted">
                {ROLE_METADATA[role].label}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/menu" className={linkClass}>
              <ArrowLeft className="h-4 w-4" />
              Menu
            </Link>
            <Link href="/logout" className={linkClass}>
              <LogOut className="h-4 w-4" />
              Keluar
            </Link>
          </div>
        </header>

        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-h4 font-bold text-ink">
              Manajemen User
            </h1>
            <p className="text-body-sm text-ink-muted">
              Tambah, ubah, dan hapus akun beserta role-nya. Total{" "}
              {users.length} user.
            </p>
          </div>
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openCreate}
          >
            User Baru
          </Button>
        </section>

        <section className="flex flex-wrap items-end gap-3">
          <div className="w-full max-w-sm">
            <Input
              name="search"
              placeholder="Cari nama, email, NIP, atau NIM..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4 text-ink-muted" />}
            />
          </div>
          <Select
            aria-label="Filter role"
            value={roleFilter}
            onValueChange={setRoleFilter}
            placeholder="Semua role"
            options={[{ value: "", label: "Semua role" }, ...ROLE_OPTIONS]}
          />
        </section>

        {filtered.length === 0 ? (
          <Card className="p-8 text-center">
            <Users className="mx-auto h-8 w-8 text-brand" />
            <p className="mt-3 font-heading text-h6 font-bold text-ink">
              {users.length === 0 ? "Belum ada user" : "Tidak ada hasil"}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filtered.map((user) => (
              <Card
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 p-5"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-h6 font-bold text-ink">
                      {user.namaLengkap}
                    </h2>
                    <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-caption font-medium text-brand">
                      {ROLE_METADATA[user.role].label}
                    </span>
                    {user.id === currentUserId && (
                      <span className="rounded-full border border-border-soft px-2.5 py-0.5 text-caption text-ink-muted">
                        Anda
                      </span>
                    )}
                  </div>
                  <p className="break-all text-caption text-ink-muted">
                    {user.email} · {idLabel(user.role)} {user.nip}
                    {user.jabatan ? ` · ${user.jabatan}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                    onClick={() => openEdit(user)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                    disabled={user.id === currentUserId}
                    onClick={() => setToDelete(user)}
                  >
                    Hapus
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ModalForm
        isOpen={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === "create" ? "User Baru" : "Edit User"}
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="ghost"
              onClick={() => setModalMode(null)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              form="user-form"
              variant="primary"
              isLoading={isSubmitting}
            >
              Simpan
            </Button>
          </div>
        }
      >
        <form
          id="user-form"
          onSubmit={handleSubmit}
          className="space-y-4"
          noValidate
        >
          <Input
            name="namaLengkap"
            label="Nama Lengkap"
            value={form.namaLengkap}
            onChange={(e) => setField("namaLengkap", e.target.value)}
            error={fieldErrors.namaLengkap}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              name="nip"
              label={idLabel(form.role)}
              value={form.nip}
              onChange={(e) => setField("nip", e.target.value)}
              error={fieldErrors.nip}
              required
            />
            <Input
              name="email"
              type="email"
              label="Email"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              error={fieldErrors.email}
              required
            />
          </div>
          <Select
            name="role"
            label="Role"
            value={form.role}
            onValueChange={(v) => setField("role", v as UserRole)}
            options={ROLE_OPTIONS}
            disabled={editing?.id === currentUserId}
            helperText={
              editing?.id === currentUserId
                ? "Role akun sendiri tidak dapat diubah."
                : undefined
            }
            error={fieldErrors.role}
            required
          />
          {form.role !== "Mahasiswa" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                name="pangkatGolongan"
                label="Pangkat/Golongan (opsional)"
                value={form.pangkatGolongan}
                onChange={(e) => setField("pangkatGolongan", e.target.value)}
                error={fieldErrors.pangkatGolongan}
              />
              <Input
                name="jabatan"
                label="Jabatan (opsional)"
                value={form.jabatan}
                onChange={(e) => setField("jabatan", e.target.value)}
                error={fieldErrors.jabatan}
              />
            </div>
          )}
          <Input
            name="password"
            type="password"
            autoComplete="new-password"
            label={modalMode === "create" ? "Kata Sandi" : "Kata Sandi Baru"}
            helperText={
              modalMode === "edit"
                ? "Kosongkan jika tidak ingin mengganti."
                : "Minimal 8 karakter."
            }
            value={form.password}
            onChange={(e) => setField("password", e.target.value)}
            error={fieldErrors.password}
            required={modalMode === "create"}
          />
        </form>
      </ModalForm>

      <ConfirmDialog
        isOpen={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        title="Hapus user?"
        description={
          <>
            Akun <strong>{toDelete?.namaLengkap}</strong> akan dihapus permanen
            dan tidak dapat dikembalikan. User yang sudah punya data tiket,
            rapat, atau notulensi tidak dapat dihapus.
          </>
        }
        confirmLabel="Hapus"
        confirmIcon={<Trash2 className="h-4 w-4" />}
        isLoading={isDeleting}
      />
    </div>
  );
}
