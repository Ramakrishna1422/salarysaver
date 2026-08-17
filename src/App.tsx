import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const queryClient = new QueryClient();
const INSTALL_PROMPT_KEY = "salary-saver-install-prompt-shown";
const INSTALL_AVAILABLE_EVENT = "salary-saver-install-available";
const INSTALL_REQUEST_EVENT = "salary-saver-install-request";

declare global {
  interface Window {
    salarySaverInstallPrompt?: BeforeInstallPromptEvent;
  }
}

const App = () => {
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean(
        (window.navigator as Navigator & { standalone?: boolean }).standalone,
      );

    if (isStandalone) {
      return;
    }

    const hasSeenPrompt = localStorage.getItem(INSTALL_PROMPT_KEY) === "true";
    if (hasSeenPrompt) {
      return;
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      window.salarySaverInstallPrompt = promptEvent;
      setInstallPromptEvent(promptEvent);
      setShowInstallPrompt(true);
      window.dispatchEvent(new Event(INSTALL_AVAILABLE_EVENT));
    };

    const handleAppInstalled = () => {
      localStorage.setItem(INSTALL_PROMPT_KEY, "true");
      window.salarySaverInstallPrompt = undefined;
      setInstallPromptEvent(null);
      setShowInstallPrompt(false);
    };

    const handleInstallRequest = () => {
      const promptEvent = window.salarySaverInstallPrompt;
      if (!promptEvent) return;

      setInstallPromptEvent(promptEvent);
      setShowInstallPrompt(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener(INSTALL_REQUEST_EVENT, handleInstallRequest);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener(INSTALL_REQUEST_EVENT, handleInstallRequest);
    };
  }, []);

  const handleInstall = async () => {
    const promptEvent = installPromptEvent ?? window.salarySaverInstallPrompt;
    if (!promptEvent) {
      setShowInstallPrompt(false);
      return;
    }

    await promptEvent.prompt();
    localStorage.setItem(INSTALL_PROMPT_KEY, "true");
    window.salarySaverInstallPrompt = undefined;
    setInstallPromptEvent(null);
    setShowInstallPrompt(false);
  };

  const handleDismiss = () => {
    localStorage.setItem(INSTALL_PROMPT_KEY, "true");
    setShowInstallPrompt(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>

        <Dialog open={showInstallPrompt} onOpenChange={setShowInstallPrompt}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Install Salary Saver</DialogTitle>
              <DialogDescription>
                Add Salary Saver to your home screen for faster access and a
                full-screen experience.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:gap-2">
              <Button variant="outline" onClick={handleDismiss}>
                Maybe later
              </Button>
              <Button onClick={handleInstall}>Install app</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
