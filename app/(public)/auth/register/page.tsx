import { RegisterForm } from '../../../components/auth/RegisterForm';
import { redirectFromRecord } from '../../../lib/auth/redirect';

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <RegisterForm redirectTo={redirectFromRecord(await searchParams)} />;
}