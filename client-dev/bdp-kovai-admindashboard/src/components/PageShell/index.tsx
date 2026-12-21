import type { ReactNode } from "react";
import { Stack, Text, Row } from "@app/ui";
import AdminNavigation from "@app/components/AdminNavigation";
import AdminTopBar from "@app/components/AdminTopBar";

interface PageShellProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  testId?: string;
}

/** The admin layout every page uses: sidebar, top bar, then a page header and the content. */
export default function PageShell({ title, subtitle, actions, children, testId }: PageShellProps) {
  return (
    <div className="min-h-screen! bg-surface-elevated!" data-testid={testId}>
      <AdminNavigation />
      <AdminTopBar breadcrumbs={[title]} />
      <main className="md:ml-[200px]! mt-16! p-4! md:p-6!">
        <Stack className="gap-5!">
          <Row className="justify-between! items-end! gap-4! flex-wrap!">
            <div>
              <Text className="text-2xl! font-bold! text-content! font-display!">{title}</Text>
              {subtitle && <Text className="text-sm! text-content-secondary! mt-1!">{subtitle}</Text>}
            </div>
            {actions && <Row className="gap-2! items-center! flex-wrap!">{actions}</Row>}
          </Row>
          {children}
        </Stack>
      </main>
    </div>
  );
}
