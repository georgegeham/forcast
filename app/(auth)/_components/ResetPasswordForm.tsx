"use client";
import z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client_auth";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";

const schema = z
  .object({
    password: z.string().min(8),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Passwords don't match",
    path: ["confirm"],
  });
type Schema = z.infer<typeof schema>;

const ResetPasswordForm = ({ token }: { token: string }) => {
  const router = useRouter();
  const form = useForm<Schema>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  const onSubmit = async ({ password }: Schema) => {
    const { error } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    if (error)
      return toast.error(
        error.message || "This link is invalid or expired. Request a new one.",
      );
    toast.success("Password updated. Sign in with your new password.");
    router.push("/signin");
  };

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        {(["password", "confirm"] as const).map((name) => (
          <Controller
            key={name}
            name={name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={name}>
                  {name === "password" ? "New password" : "Confirm password"}
                </FieldLabel>
                <Input
                  id={name}
                  type="password"
                  autoComplete="new-password"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        ))}
      </FieldGroup>
      <Button
        type="submit"
        className="w-full cursor-pointer"
        disabled={form.formState.isSubmitting}
      >
        <LoadingSwap isLoading={form.formState.isSubmitting}>
          Set new password
        </LoadingSwap>
      </Button>
      <Link
        href="/forgot-password"
        className="block text-center text-sm text-muted-foreground underline"
      >
        Need a new link?
      </Link>
    </form>
  );
};

export default ResetPasswordForm;
