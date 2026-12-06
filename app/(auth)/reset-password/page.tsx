import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import ResetPasswordForm from "../_components/ResetPasswordForm";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) => {
  const { token } = await searchParams;
  return (
    <Card className="mt-2 w-100">
      <CardHeader>
        <CardTitle>Reset password</CardTitle>
        <CardDescription>Choose a new password</CardDescription>
      </CardHeader>
      <CardContent>
        {token ? (
          <ResetPasswordForm token={token} />
        ) : (
          <p className="text-sm text-muted-foreground">
            This link is missing its token.{" "}
            <Link href="/forgot-password" className="underline">
              Request a new one
            </Link>
            .
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default page;
