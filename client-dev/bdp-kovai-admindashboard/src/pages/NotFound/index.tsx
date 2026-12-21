import { useNavigate } from "react-router";
import { Home, ArrowLeft, FileQuestion } from "lucide-react";
import { Stack, Row, Text, Button, Container } from "@app/ui";
import AppRoutes from "@app/routes/routes";

export default function NotFoundPage() {
  const navigate = useNavigate();
  const firstPath = AppRoutes.filter((x) => x.path && !x.to)
    ? AppRoutes.filter((x) => x.path && !x.to)?.[0].path
    : "";
  return (
    <main
      className="min-h-screen bg-gradient-to-b from-surface-base to-surface-elevated flex items-center justify-center p-4"
      data-testid="notfound-page"
    >
      <Container size="md">
        <Stack align="center" className="gap-12 py-12">
          {/* 404 Illustration */}
          <div className="relative animate-float">
            {/* Animated background circles */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-64 h-64 bg-brand/5 rounded-full animate-pulse-slow" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center delay-150">
              <div className="w-48 h-48 bg-accent/10 rounded-full animate-pulse-slow" />
            </div>

            {/* Icon */}
            <div className="relative flex items-center justify-center w-64 h-64">
              <div className="absolute inset-0 bg-gradient-to-br from-brand/20 to-accent/20 rounded-full blur-3xl" />
              <FileQuestion
                size={120}
                className="relative text-content-secondary stroke-[1.5] transition-transform hover:scale-110"
                strokeWidth={1.5}
              />
            </div>
          </div>

          {/* Content */}
          <Stack align="center" className="gap-6 text-center max-w-2xl">
            {/* 404 Number */}
            <div className="relative">
              <Text
                as="h1"
                className="text-8xl md:text-9xl font-bold bg-gradient-to-br from-brand via-brand-accent to-accent bg-clip-text text-transparent"
                data-testid="notfound-heading"
              >
                404
              </Text>
              <div className="absolute inset-0 blur-3xl opacity-30 bg-gradient-to-r from-brand to-accent" />
            </div>

            {/* Main Message */}
            <Stack align="center" className="gap-3">
              <Text variant="h2" className="text-3xl md:text-4xl font-bold">
                Page Not Found
              </Text>
              <Text variant="body" className="text-content-secondary text-lg max-w-md">
                The page you're looking for doesn't exist or has been moved. Let's get you back on
                track.
              </Text>
            </Stack>

            {/* Action Buttons */}
            <Row className="gap-4 flex-wrap justify-center mt-4">
              <Button
                variant="primary"
                size="lg"
                icon={Home}
                iconPosition="left"
                onClick={() => navigate(firstPath || "/")}
                data-testid="notfound-home-btn"
              >
                Go to Home
              </Button>

              <Button
                variant="outline"
                size="lg"
                icon={ArrowLeft}
                iconPosition="left"
                onClick={() => navigate(-1)}
                data-testid="notfound-back-btn"
              >
                Go Back
              </Button>
            </Row>
          </Stack>
        </Stack>
      </Container>
    </main>
  );
}
