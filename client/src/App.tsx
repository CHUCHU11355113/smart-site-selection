import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { PWAUpdatePrompt, PWAInstallPrompt } from "./components/PWAUpdatePrompt";
import Home from "./pages/Home";
import Order from "./pages/Order";
import Mall from "./pages/Mall";
import Orders from "./pages/Orders";
import Profile from "./pages/Profile";
import Checkout from "./pages/Checkout";
import Addresses from "./pages/Addresses";
import OrderDetail from "./pages/OrderDetail";
import PaymentGateway from "./pages/PaymentGateway";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/order"} component={Order} />
      <Route path={"/mall"} component={Mall} />
      <Route path={"/orders"} component={Orders} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/checkout"} component={Checkout} />
      <Route path={"/addresses"} component={Addresses} />
      <Route path={"/orders/:id"} component={OrderDetail} />
      <Route path={"/payment/:orderId"} component={PaymentGateway} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <PWAUpdatePrompt />
          <PWAInstallPrompt />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
