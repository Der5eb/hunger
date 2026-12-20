import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { RecipesProvider } from "./context/RecipesContext";
import Navigation from "./components/Navigation";
import RecipeSheet from "./components/RecipeSheet";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import FavoritesPage from "./pages/FavoritesPage";
import SetPasswordPage from "./pages/SetPasswordPage";
import "./App.css";

function App() {
  return (
    <HashRouter>
      <RecipesProvider>
        <div className="app-layout">
          <Navigation />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/rezept/:slug" element={<RecipeDetailPage />} />
              <Route path="/favoriten" element={<FavoritesPage />} />
              <Route path="/passwort-setzen" element={<SetPasswordPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
        <RecipeSheet />
      </RecipesProvider>
    </HashRouter>
  )
}

export default App;
