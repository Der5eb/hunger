import { createHashRouter, RouterProvider, Outlet, Navigate } from "react-router-dom";
import { RecipesProvider } from "./context/RecipesContext";
import Navigation from "./components/Navigation";
import RecipeSheet from "./components/RecipeSheet";
import Toast from "./components/Toast";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import FavoritesPage from "./pages/FavoritesPage";
import SetPasswordPage from "./pages/SetPasswordPage";
import { useFocusOnNavigation } from "./lib/focus";
import "./App.css";

function Shell() {
  useFocusOnNavigation()
  return (
    <RecipesProvider>
      <div className="app-layout">
        <Navigation />
        <main className="app-main">
          <Outlet />
        </main>
      </div>
      <RecipeSheet />
      <Toast />
    </RecipesProvider>
  )
}

// Diese Form des Routers beherrscht Übergänge zwischen Seiten (viewTransition an den Links).
const router = createHashRouter([{
  element: <Shell />,
  children: [
    { path: "/", element: <HomePage /> },
    { path: "/login", element: <LoginPage /> },
    { path: "/rezept/:slug", element: <RecipeDetailPage /> },
    { path: "/favoriten", element: <FavoritesPage /> },
    { path: "/passwort-setzen", element: <SetPasswordPage /> },
    { path: "*", element: <Navigate to="/" replace /> },
  ],
}]);

// Beim Zurückwischen animiert das Handy selbst, dann entfällt unser Übergang.
window.addEventListener("popstate", (e) => {
  document.documentElement.classList.toggle("native-transition", !!e.hasUAVisualTransition);
});
window.addEventListener("click", () => document.documentElement.classList.remove("native-transition"), true);

function App() {
  return <RouterProvider router={router} />
}

export default App;
