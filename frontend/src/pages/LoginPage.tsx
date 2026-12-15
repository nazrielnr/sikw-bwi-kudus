import { useState } from "react"
import { Navigate, useLocation, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { BarChart3Icon, FileCheck2Icon, Loader2Icon, LockIcon, ShieldCheckIcon } from "lucide-react"
import { z } from "zod"
import { toast } from "sonner"
import { useAuth } from "@/auth/auth-context"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ApiClientError } from "@/services/api"

const loginSchema = z.object({
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)
  const [errorKey, setErrorKey] = useState(0)

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  const loginMutation = useMutation({
    mutationFn: (values: LoginForm) => login(values.email, values.password),
    onSuccess: () => {
      toast.success("Berhasil masuk")
      const from = (location.state as { from?: string } | null)?.from ?? "/"
      navigate(from, { replace: true })
    },
    onError: (err) => {
      const message =
        err instanceof ApiClientError ? err.message : "Terjadi kesalahan saat masuk"
      setError(message)
      setErrorKey((k) => k + 1)
    },
  })

  if (user) return <Navigate to="/" replace />

  const onSubmit = form.handleSubmit((values) => loginMutation.mutate(values))

  const features = [
    { icon: FileCheck2Icon, text: "Pencatatan penerimaan & pengeluaran dengan alur persetujuan" },
    { icon: BarChart3Icon, text: "Laporan keuangan sesuai standar akuntansi wakaf" },
    { icon: ShieldCheckIcon, text: "Jejak audit lengkap dan akses berbasis peran" },
  ]

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_75%)]" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-sidebar-primary/15 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <img src="/logo-waksya.png" alt="Logo WAKSYA.ID" className="size-12 rounded-xl bg-white p-1 shadow-sm ring-1 ring-black/5 object-contain" />
          <div className="flex flex-col gap-1">
            <span className="text-lg leading-none font-semibold tracking-tight text-sidebar-accent-foreground">
              WAKSYA<span className="text-[#ec8fa8]">.ID</span>
            </span>
            <span className="text-[10px] leading-none font-medium tracking-[0.2em] text-sidebar-foreground/55 uppercase">Wakaf Syariah Terintegrasi</span>
          </div>
        </div>
        <div className="relative flex max-w-md flex-col gap-8">
          <div className="gold-rule w-24" />
          <h2 className="font-heading text-4xl leading-[1.15] font-semibold tracking-tight text-sidebar-accent-foreground">
            Amanah dikelola,<br />
            <span className="bg-gradient-to-r from-[oklch(0.84_0.12_78)] to-[oklch(0.74_0.12_72)] bg-clip-text text-transparent">transparan dilaporkan.</span>
          </h2>
          <ul className="flex flex-col gap-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm text-sidebar-foreground/80">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent text-sidebar-primary ring-1 ring-sidebar-primary/25">
                  <Icon className="size-4" />
                </span>
                <span className="pt-1.5">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-sidebar-foreground/50">
          © WAKSYA.ID — Wakaf Tertata, Manfaat Mendunia!
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center bg-background bg-[radial-gradient(ellipse_at_top_right,oklch(from_var(--gold)_l_c_h/0.10),transparent_60%)] p-6">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-2">
            <img
              src="/logo-waksya-full.png"
              alt="WAKSYA.ID — Wakaf Syariah Terintegrasi"
              className="mb-2 h-16 w-fit rounded-xl bg-white object-contain px-3 py-2 lg:hidden"
            />
            <h1 className="font-heading text-3xl font-semibold tracking-tight">Selamat datang kembali</h1>
            <p className="text-sm text-muted-foreground">
              Masuk untuk mengelola keuangan dan aset wakaf.
            </p>
          </div>
          <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
            <Field
              data-invalid={form.formState.errors.email ? true : undefined}
              key={`email-${errorKey}`}
            >
              <FieldLabel>Email</FieldLabel>
              <FieldControl>
                <Input
                  type="email"
                  placeholder="nama@waksya.id"
                  autoComplete="email"
                  className="h-10"
                  {...form.register("email")}
                />
              </FieldControl>
              {form.formState.errors.email ? (
                <FieldError errors={[{ message: form.formState.errors.email.message }]} />
              ) : null}
            </Field>
            <Field data-invalid={form.formState.errors.password ? true : undefined}>
              <FieldLabel>Kata Sandi</FieldLabel>
              <FieldControl>
                <Input
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="h-10"
                  {...form.register("password")}
                />
              </FieldControl>
              {form.formState.errors.password ? (
                <FieldError errors={[{ message: form.formState.errors.password.message }]} />
              ) : null}
            </Field>
            {error ? (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" size="lg" disabled={loginMutation.isPending} className="w-full">
              {loginMutation.isPending ? (
                <Loader2Icon className="animate-spin" data-icon="inline-start" />
              ) : (
                <LockIcon data-icon="inline-start" />
              )}
              Masuk
            </Button>
          </form>
          <p className="text-center text-xs text-muted-foreground">
            Lupa kata sandi? Hubungi administrator sistem.
          </p>
        </div>
      </main>
    </div>
  )
}
