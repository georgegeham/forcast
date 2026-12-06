"use client";
import z from "zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client_auth";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";

const schema = z.object({ email: z.email().min(1) });
type Schema = z.infer<typeof schema>;

const ForgotPasswordForm = () => {
  const [sent, setSent] = useState(false);
  const form = useForm<Schema>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async ({ email }: Schema) => {
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });
    if (error) return toast.error(error.message || "Something went wrong");
    setSent(true);
  };

  // same message whether the account exists or not, so emails can't be probed
  if (sent)
    return (
      <p className="text-sm text-muted-foreground">
        If an account exists for that email, a reset link is on its way. Check
        your inbox.
      </p>
    );

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <Controller
        name="email"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              {...field}
              aria-invalid={fieldState.invalid}
              placeholder="Enter your email"
            />
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Button
        type="submit"
        className="w-full cursor-pointer"
        disabled={form.formState.isSubmitting}
      >
        <LoadingSwap isLoading={form.formState.isSubmitting}>
          Send reset link
        </LoadingSwap>
      </Button>
    </form>
  );
};

export default ForgotPasswordForm;
