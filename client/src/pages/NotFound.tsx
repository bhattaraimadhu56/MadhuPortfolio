import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";
import { useAppData } from "@/contexts/DataContext";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { global } = useAppData();
  const copy = global.notFoundPage || {};

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div
      className="flex min-h-screen w-full items-center justify-center"
      style={{ backgroundColor: "var(--color-bg)", color: "var(--color-text)" }}
    >
      <Card
        className="mx-4 w-full max-w-lg border shadow-lg backdrop-blur-sm"
        style={{
          backgroundColor: "var(--color-bg-secondary)",
          borderColor: "var(--color-border)",
          color: "var(--color-text)",
        }}
      >
        <CardContent className="pt-8 pb-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-red-100 rounded-full animate-pulse" />
              <AlertCircle className="relative h-16 w-16 text-red-500" />
            </div>
          </div>

          <h1
            className="mb-2 text-4xl font-bold"
            style={{ color: "var(--color-text)" }}
          >
            {copy.statusCode || "404"}
          </h1>

          <h2
            className="mb-4 text-xl font-semibold"
            style={{ color: "var(--color-text)" }}
          >
            {copy.title || "Page Not Found"}
          </h2>

          <p
            className="mb-8 whitespace-pre-line leading-relaxed"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {copy.message ||
              "Sorry, the page you are looking for doesn't exist.\nIt may have been moved or deleted."}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={handleGoHome}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <Home className="w-4 h-4 mr-2" />
              {copy.homeButtonLabel || "Go Home"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
