import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;
function App() {
  const [page, setPage] = useState("home");

  const [studentNumber, setStudentNumber] = useState("");
  const [password, setPassword] = useState("");

  const [user, setUser] = useState(null);
  const [ip, setIp] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // LOGIN
  // =====================================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!studentNumber.trim() || !password.trim()) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/student/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student_number: studentNumber.trim(),
          password: password,
        }),
      });

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      // =================================================
      // IP BLOQUÉE
      // =================================================

      if (response.status === 403) {
        setIp(data.ip || "");
        setError("");

        // Affiche la page blanche
        setPage("blocked");

        return;
      }

      // =================================================
      // ERREUR SERVEUR
      // =================================================

      if (response.status >= 500) {
        setError(
          data.message ||
            "Une erreur interne est survenue sur le serveur."
        );

        setPage("error");

        return;
      }

      // =================================================
      // AUTRE ERREUR
      // =================================================

      if (!response.ok) {
        setError(
          data.message ||
            "Numéro étudiant ou mot de passe incorrect."
        );

        return;
      }

      // =================================================
      // CONNEXION RÉUSSIE
      // =================================================

      setUser(data.user || null);
      setIp(data.ip || "");

      setError("");
      setPage("dashboard");
    } catch (err) {
      console.error("Erreur login :", err);

      setError(
        "Impossible de contacter le serveur. Vérifiez que le backend est démarré sur le port 5000."
      );

      setPage("error");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    setUser(null);
    setStudentNumber("");
    setPassword("");
    setIp("");
    setError("");
    setPage("home");
  };

  // =====================================================
  // HOME PAGE
  // =====================================================

  const HomePage = () => (
    <div className="page">
      <Navbar />

      <main className="hero">
        <div className="hero-left">
          <div className="badge">🎓 PORTAIL UNIVERSITAIRE</div>

          <h1>
            Votre avenir
            <br />
            <span>commence ici.</span>
          </h1>

          <p>
            Bienvenue sur le portail numérique de notre université.
            Accédez à votre espace étudiant, vos informations
            académiques et tous nos services.
          </p>

          <div className="buttons">
            <button
              className="primary-btn"
              onClick={() => {
                setError("");
                setPage("login");
              }}
            >
              Se connecter
              <span>→</span>
            </button>

            <button
              className="secondary-btn"
              onClick={() => {
                alert(
                  "Bienvenue sur le portail universitaire."
                );
              }}
            >
              Découvrir l'université
            </button>
          </div>

          <div className="stats">
            <div>
              <strong>15K+</strong>
              <span>Étudiants</span>
            </div>

            <div>
              <strong>50+</strong>
              <span>Programmes</span>
            </div>

            <div>
              <strong>98%</strong>
              <span>Réussite</span>
            </div>
          </div>
        </div>

        <div className="hero-right">
          <div className="scene">
            <div className="orb"></div>

            <div className="cube">
              <div className="face front">🎓</div>
              <div className="face back">U</div>
              <div className="face right">✦</div>
              <div className="face left">✧</div>
              <div className="face top">+</div>
              <div className="face bottom">•</div>
            </div>

            <div className="ring ring1"></div>
            <div className="ring ring2"></div>
            <div className="ring ring3"></div>
          </div>
        </div>
      </main>

      <footer>
        © 2026 University Portal — Tous droits réservés
      </footer>
    </div>
  );

  // =====================================================
  // LOGIN PAGE
  // =====================================================

  const LoginPage = () => (
    <div className="page">
      <Navbar />

      <div className="login-page">
        <div className="login-info">
          <div className="badge">🔐 ESPACE SÉCURISÉ</div>

          <h1>
            Bienvenue
            <br />
            <span>étudiant.</span>
          </h1>

          <p>
            Connectez-vous à votre espace personnel pour accéder
            à vos services universitaires.
          </p>

          <div className="login-3d">
            <div className="shield">🔒</div>
          </div>
        </div>

        <div className="login-card">
          <div className="login-logo">🎓</div>

          <h2>Connexion étudiant</h2>

          <p className="login-subtitle">
            Entrez vos informations pour continuer
          </p>

          <form onSubmit={handleLogin}>
            <label htmlFor="studentNumber">
              Numéro étudiant
            </label>

            <div className="input-box">
              <span>👤</span>

              <input
                id="studentNumber"
                type="text"
                placeholder="20260001"
                value={studentNumber}
                onChange={(e) =>
                  setStudentNumber(e.target.value)
                }
                autoComplete="username"
              />
            </div>

            <label htmlFor="password">
              Mot de passe
            </label>

            <div className="input-box">
              <span>🔒</span>

              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="error">
                ❌ {error}
              </div>
            )}

            <button
              className="login-button"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Connexion..."
                : "Se connecter →"}
            </button>
          </form>

          <button
            className="back-button"
            onClick={() => {
              setError("");
              setPage("home");
            }}
          >
            ← Retour à l'accueil
          </button>

          <div className="secure">
            🔒 Connexion sécurisée
          </div>
        </div>
      </div>

      <footer>
        © 2026 University Portal
      </footer>
    </div>
  );

  // =====================================================
  // DASHBOARD
  // =====================================================

  const DashboardPage = () => (
    <div className="page student-dashboard-page">
      <Navbar />

      <div className="dashboard-background">
        <div className="floating-shape shape-one"></div>
        <div className="floating-shape shape-two"></div>
        <div className="floating-shape shape-three"></div>
        <div className="grid-3d"></div>
      </div>

      <main className="student-dashboard">
        <section className="student-header">
          <div className="student-welcome">
            <div className="student-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <div className="badge">
                🎓 ESPACE ÉTUDIANT
              </div>

              <h1>
                Bonjour{" "}
                <span>
                  {user?.name || "Étudiant"}
                </span>{" "}
                👋
              </h1>

              <p>
                Bienvenue dans votre espace personnel.
                Retrouvez ici vos informations
                universitaires.
              </p>
            </div>
          </div>

          <button
            className="logout"
            onClick={handleLogout}
          >
            Déconnexion
          </button>
        </section>

        <section className="student-hero-card">
          <div className="student-hero-content">
            <div className="badge hero-badge">
              ✨ COMPTE ACTIF
            </div>

            <h2>
              Votre espace
              <br />
              <span>universitaire</span>
            </h2>

            <p>
              Vous êtes connecté à la plateforme
              universitaire. Vos informations et votre
              connexion sont actuellement sécurisées.
            </p>

            <div className="connection-status">
              <span className="status-dot"></span>
              Connexion sécurisée
            </div>
          </div>

          <div className="student-3d-scene">
            <div className="student-orb"></div>

            <div className="student-ring ring-a"></div>
            <div className="student-ring ring-b"></div>

            <div className="student-cube">
              <div className="student-face front-face">
                🎓
              </div>

              <div className="student-face back-face">
                U
              </div>

              <div className="student-face right-face">
                ✦
              </div>

              <div className="student-face left-face">
                ★
              </div>

              <div className="student-face top-face">
                +
              </div>

              <div className="student-face bottom-face">
                •
              </div>
            </div>
          </div>
        </section>

        <section className="student-cards">
          <div className="student-info-card">
            <div className="student-card-top">
              <div className="student-card-icon profile-icon">
                👤
              </div>

              <span className="card-number">
                01
              </span>
            </div>

            <h3>Mon profil</h3>

            <p className="student-name">
              {user?.name || "Nom non disponible"}
            </p>

            <p className="student-email">
              {user?.email || "Email non disponible"}
            </p>

            <div className="card-line"></div>

            <span className="card-label">
              Informations personnelles
            </span>
          </div>

          <div className="student-info-card">
            <div className="student-card-top">
              <div className="student-card-icon student-icon">
                🎓
              </div>

              <span className="card-number">
                02
              </span>
            </div>

            <h3>Numéro étudiant</h3>

            <p className="student-number-display">
              {user?.student_number ||
                studentNumber ||
                "Non disponible"}
            </p>

            <div className="card-line"></div>

            <span className="card-label">
              Identifiant universitaire
            </span>
          </div>

          <div className="student-info-card ip-card">
            <div className="student-card-top">
              <div className="student-card-icon ip-icon">
                🌐
              </div>

              <span className="card-number">
                03
              </span>
            </div>

            <h3>Votre connexion</h3>

            <div className="ip-display">
              <span className="ip-status"></span>
              {ip || "IP non disponible"}
            </div>

            <div className="allowed-box">
              ● ACCÈS AUTORISÉ
            </div>

            <div className="card-line"></div>

            <span className="card-label">
              Adresse IP détectée automatiquement
            </span>
          </div>
        </section>

        <section className="security-panel">
          <div className="security-icon">
            🛡️
          </div>

          <div className="security-text">
            <h3>
              Votre connexion est sécurisée
            </h3>

            <p>
              L'adresse IP de votre connexion est
              automatiquement détectée par le serveur
              lors de votre authentification.
            </p>
          </div>

          <div className="security-check">
            ✓
          </div>
        </section>
      </main>

      <footer>
        © 2026 University Portal — Espace étudiant
      </footer>
    </div>
  );

  // =====================================================
  // BLOCKED PAGE - PAGE BLANCHE
  // =====================================================

  const BlockedPage = () => {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          backgroundColor: "#ffffff",
          margin: 0,
          padding: 0,
          overflow: "hidden",
        }}
      ></div>
    );
  };

  // =====================================================
  // ERROR PAGE - 500
  // =====================================================

  const ErrorPage = () => (
    <div className="error-page">
      <div className="error-card">
        <div className="error-icon">
          ⚠️
        </div>

        <div className="error-code">
          500
        </div>

        <h1>Une erreur est survenue</h1>

        <p>
          Impossible de traiter votre demande pour le
          moment. Veuillez réessayer dans quelques
          instants.
        </p>

        {error && (
          <div className="error-details">
            {error}
          </div>
        )}

        <button
          className="error-home-button"
          onClick={() => {
            setError("");
            setIp("");
            setPage("home");
          }}
        >
          ← Retour à l'accueil
        </button>

        <button
          className="error-login-button"
          onClick={() => {
            setError("");
            setPage("login");
          }}
        >
          🔄 Réessayer
        </button>
      </div>
    </div>
  );

  // =====================================================
  // NAVBAR
  // =====================================================

  function Navbar() {
    return (
      <nav className="navbar">
        <div
          className="logo"
          onClick={() => setPage("home")}
        >
          <div className="logo-icon">
            U
          </div>

          <div>
            <strong>UNIVERSITY</strong>
            <small>STUDENT PORTAL</small>
          </div>
        </div>

        <div className="nav-links">
          <span
            onClick={() => setPage("home")}
          >
            Accueil
          </span>

          <span
            onClick={() =>
              alert("Portail universitaire")
            }
          >
            Université
          </span>

          <span
            onClick={() =>
              alert(
                "Contactez l'administration universitaire."
              )
            }
          >
            Contact
          </span>
        </div>
      </nav>
    );
  }

  // =====================================================
  // ROUTING
  // =====================================================

  if (page === "login") {
    return (
      <>
        <Style />
        <LoginPage />
      </>
    );
  }

  if (page === "dashboard") {
    return (
      <>
        <Style />
        <DashboardPage />
      </>
    );
  }

  // =====================================================
  // PAGE BLOQUÉE = BLANCHE
  // =====================================================

  if (page === "blocked") {
    return (
      <>
        <BlockedPage />
      </>
    );
  }

  if (page === "error") {
    return (
      <>
        <Style />
        <ErrorPage />
      </>
    );
  }

  return (
    <>
      <Style />
      <HomePage />
    </>
  );
}

// =====================================================
// STYLE
// =====================================================

function Style() {
  return (
    <style>{`
      * {
        box-sizing: border-box;
      }

      html,
      body,
      #root {
        margin: 0;
        padding: 0;
        width: 100%;
        min-height: 100%;
        font-family: Arial, sans-serif;
      }

      body {
        background: #f5f7fb;
      }

      button {
        font-family: inherit;
      }

      .page {
        min-height: 100vh;
        background: #f8fafc;
        color: #172033;
      }

      .navbar {
        height: 75px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 7%;
        background: white;
        border-bottom: 1px solid #e5e7eb;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 12px;
        cursor: pointer;
      }

      .logo-icon {
        width: 42px;
        height: 42px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
        background: #111827;
        color: white;
        font-weight: bold;
        font-size: 20px;
      }

      .logo strong,
      .logo small {
        display: block;
      }

      .logo strong {
        font-size: 15px;
      }

      .logo small {
        color: #64748b;
        font-size: 9px;
        letter-spacing: 2px;
      }

      .nav-links {
        display: flex;
        gap: 30px;
      }

      .nav-links span {
        cursor: pointer;
        color: #475569;
      }

      .hero {
        min-height: calc(100vh - 140px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 70px 8%;
      }

      .hero-left {
        max-width: 600px;
      }

      .badge {
        display: inline-block;
        padding: 8px 14px;
        border-radius: 30px;
        background: #eef2ff;
        color: #4f46e5;
        font-size: 12px;
        font-weight: bold;
      }

      .hero h1,
      .login-info h1 {
        font-size: 60px;
        line-height: 1.05;
        margin: 25px 0;
      }

      .hero h1 span,
      .login-info h1 span,
      .student-hero-content h2 span {
        color: #4f46e5;
      }

      .hero p,
      .login-info p {
        color: #64748b;
        font-size: 18px;
        line-height: 1.7;
      }

      .buttons {
        display: flex;
        gap: 15px;
        margin-top: 30px;
      }

      .primary-btn,
      .secondary-btn,
      .login-button,
      .logout,
      .error-home-button,
      .error-login-button,
      .back-button {
        border: none;
        cursor: pointer;
        border-radius: 12px;
        padding: 14px 22px;
        font-size: 15px;
      }

      .primary-btn,
      .login-button {
        background: #4f46e5;
        color: white;
      }

      .secondary-btn {
        background: white;
        border: 1px solid #dbe1ea;
      }

      .stats {
        display: flex;
        gap: 50px;
        margin-top: 50px;
      }

      .stats strong,
      .stats span {
        display: block;
      }

      .stats strong {
        font-size: 25px;
      }

      .stats span {
        color: #64748b;
        margin-top: 5px;
      }

      .hero-right {
        width: 400px;
        height: 400px;
      }

      .scene {
        width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .orb {
        width: 220px;
        height: 220px;
        border-radius: 50%;
        background: linear-gradient(135deg, #6366f1, #a855f7);
        filter: blur(3px);
        opacity: .8;
      }

      .cube {
        position: absolute;
        width: 100px;
        height: 100px;
        transform: rotate(25deg);
      }

      .face {
        position: absolute;
        width: 100px;
        height: 100px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255,255,255,.75);
        border: 1px solid white;
        font-size: 35px;
      }

      .ring {
        position: absolute;
        border: 2px solid rgba(79,70,229,.3);
        border-radius: 50%;
      }

      .ring1 {
        width: 300px;
        height: 100px;
        transform: rotate(25deg);
      }

      .ring2 {
        width: 320px;
        height: 120px;
        transform: rotate(-25deg);
      }

      .ring3 {
        width: 350px;
        height: 140px;
      }

      footer {
        text-align: center;
        padding: 25px;
        color: #64748b;
        font-size: 13px;
      }

      .login-page {
        min-height: calc(100vh - 125px);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 80px;
        padding: 50px;
      }

      .login-info {
        max-width: 500px;
      }

      .login-card {
        width: 430px;
        padding: 40px;
        background: white;
        border-radius: 24px;
        box-shadow: 0 20px 60px rgba(15,23,42,.1);
      }

      .login-logo {
        font-size: 45px;
        margin-bottom: 10px;
      }

      .login-card h2 {
        margin-bottom: 8px;
      }

      .login-subtitle {
        color: #64748b;
        margin-bottom: 30px;
      }

      .login-card label {
        display: block;
        margin: 18px 0 8px;
        font-weight: bold;
      }

      .input-box {
        display: flex;
        align-items: center;
        gap: 10px;
        border: 1px solid #dbe1ea;
        border-radius: 12px;
        padding: 0 14px;
      }

      .input-box input {
        width: 100%;
        padding: 15px 5px;
        border: none;
        outline: none;
        font-size: 15px;
      }

      .login-button {
        width: 100%;
        margin-top: 25px;
      }

      .back-button {
        background: transparent;
        color: #4f46e5;
        margin-top: 15px;
      }

      .secure {
        text-align: center;
        margin-top: 15px;
        color: #64748b;
        font-size: 13px;
      }

      .error {
        margin-top: 15px;
        padding: 12px;
        border-radius: 10px;
        background: #fee2e2;
        color: #b91c1c;
      }

      .student-dashboard {
        padding: 50px 8%;
      }

      .student-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .student-welcome {
        display: flex;
        align-items: center;
        gap: 20px;
      }

      .student-avatar {
        width: 65px;
        height: 65px;
        border-radius: 50%;
        background: #4f46e5;
        color: white;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 25px;
        font-weight: bold;
      }

      .student-welcome h1 {
        margin: 10px 0;
      }

      .student-welcome p {
        color: #64748b;
      }

      .logout {
        background: #111827;
        color: white;
      }

      .student-hero-card {
        margin-top: 40px;
        padding: 45px;
        border-radius: 25px;
        background: linear-gradient(135deg, #eef2ff, #f5f3ff);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .student-hero-content {
        max-width: 600px;
      }

      .student-hero-content h2 {
        font-size: 45px;
        margin: 20px 0;
      }

      .student-hero-content p {
        color: #64748b;
        line-height: 1.7;
      }

      .connection-status {
        margin-top: 20px;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .status-dot,
      .ip-status {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #22c55e;
        display: inline-block;
      }

      .student-3d-scene {
        width: 300px;
        height: 250px;
        position: relative;
      }

      .student-orb {
        position: absolute;
        width: 180px;
        height: 180px;
        border-radius: 50%;
        background: #6366f1;
        opacity: .7;
        top: 35px;
        left: 60px;
      }

      .student-cube {
        position: absolute;
        width: 90px;
        height: 90px;
        top: 80px;
        left: 105px;
      }

      .student-face {
        position: absolute;
        width: 90px;
        height: 90px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: white;
        border-radius: 12px;
        font-size: 30px;
      }

      .student-ring {
        position: absolute;
        border: 2px solid rgba(79,70,229,.3);
        border-radius: 50%;
        width: 280px;
        height: 100px;
        top: 80px;
        left: 10px;
      }

      .ring-b {
        transform: rotate(45deg);
      }

      .student-cards {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
        margin-top: 30px;
      }

      .student-info-card {
        background: white;
        border-radius: 20px;
        padding: 25px;
        box-shadow: 0 10px 30px rgba(15,23,42,.06);
      }

      .student-card-top {
        display: flex;
        justify-content: space-between;
      }

      .student-card-icon {
        font-size: 28px;
      }

      .card-number {
        color: #94a3b8;
        font-weight: bold;
      }

      .student-info-card h3 {
        margin-top: 25px;
      }

      .student-name {
        font-weight: bold;
        font-size: 18px;
      }

      .student-email,
      .student-number-display {
        color: #64748b;
      }

      .card-line {
        height: 1px;
        background: #e5e7eb;
        margin: 20px 0;
      }

      .card-label {
        font-size: 12px;
        color: #64748b;
      }

      .ip-display {
        margin-top: 15px;
        display: flex;
        gap: 8px;
        align-items: center;
        font-weight: bold;
      }

      .allowed-box {
        margin-top: 15px;
        color: #16a34a;
        font-size: 13px;
        font-weight: bold;
      }

      .security-panel {
        margin-top: 25px;
        padding: 25px;
        background: white;
        border-radius: 20px;
        display: flex;
        align-items: center;
        gap: 20px;
      }

      .security-icon {
        font-size: 35px;
      }

      .security-text {
        flex: 1;
      }

      .security-text h3 {
        margin: 0 0 8px;
      }

      .security-text p {
        margin: 0;
        color: #64748b;
      }

      .security-check {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #dcfce7;
        color: #16a34a;
        font-weight: bold;
      }

      .error-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #f8fafc;
      }

      .error-card {
        width: 500px;
        padding: 50px;
        background: white;
        text-align: center;
        border-radius: 25px;
        box-shadow: 0 20px 50px rgba(15,23,42,.1);
      }

      .error-icon {
        font-size: 50px;
      }

      .error-code {
        font-size: 70px;
        font-weight: bold;
        color: #ef4444;
      }

      .error-card p {
        color: #64748b;
        line-height: 1.6;
      }

      .error-details {
        padding: 12px;
        background: #fee2e2;
        color: #b91c1c;
        border-radius: 10px;
        margin: 20px 0;
      }

      .error-home-button {
        background: #111827;
        color: white;
      }

      .error-login-button {
        background: #4f46e5;
        color: white;
        margin-left: 10px;
      }

      @media (max-width: 900px) {
        .hero,
        .login-page {
          flex-direction: column;
        }

        .student-cards {
          grid-template-columns: 1fr;
        }

        .student-hero-card {
          flex-direction: column;
          text-align: center;
        }

        .student-header {
          flex-direction: column;
          gap: 20px;
        }

        .hero h1,
        .login-info h1 {
          font-size: 42px;
        }
      }
    `}</style>
  );
}

export default App;
