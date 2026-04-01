

export type Locale = 'es' | 'en-US' | 'en-GB' | 'pt-PT' | 'pt-BR' | 'it' | 'de' | 'fr' | 'he';

const translations = {
    es: {
        title: "Iniciar Sesión",
        description: "Introduce tus credenciales para acceder.",
        usernameLabel: "Usuario",
        usernamePlaceholder: "Ej: admin",
        passwordLabel: "Contraseña",
        loginButton: "Acceder",
        loginSuccessTitle: "Inicio de Sesión Correcto",
        loginSuccessDescription: (name: string) => `Bienvenido, ${name}.`,
        loginErrorTitle: "Error de Autenticación",
        loginErrorDescription: "Usuario o contraseña incorrectos. Por favor, inténtalo de nuevo.",
        connectionErrorTitle: "Error de Conexión",
        connectionErrorDescription: "No se pudo conectar con el servidor de autenticación."
    },
    'en-US': {
        title: "Login",
        description: "Enter your credentials to access.",
        usernameLabel: "Username",
        usernamePlaceholder: "E.g.: admin",
        passwordLabel: "Password",
        loginButton: "Login",
        loginSuccessTitle: "Login Successful",
        loginSuccessDescription: (name: string) => `Welcome, ${name}.`,
        loginErrorTitle: "Authentication Error",
        loginErrorDescription: "Incorrect username or password. Please, try again.",
        connectionErrorTitle: "Connection Error",
        connectionErrorDescription: "Could not connect to the authentication server."
    },
    'en-GB': {
        title: "Sign In",
        description: "Enter your credentials to access your account.",
        usernameLabel: "Username",
        usernamePlaceholder: "E.g.: admin",
        passwordLabel: "Password",
        loginButton: "Sign In",
        loginSuccessTitle: "Login Successful",
        loginSuccessDescription: (name: string) => `Welcome, ${name}.`,
        loginErrorTitle: "Authentication Error",
        loginErrorDescription: "Incorrect username or password. Please, try again.",
        connectionErrorTitle: "Connection Error",
        connectionErrorDescription: "Could not connect to the authentication server."
    },
    'pt-PT': {
        title: "Iniciar Sessão",
        description: "Introduza as suas credenciais para aceder.",
        usernameLabel: "Utilizador",
        usernamePlaceholder: "Ex: admin",
        passwordLabel: "Palavra-passe",
        loginButton: "Aceder",
        loginSuccessTitle: "Sessão Iniciada com Sucesso",
        loginSuccessDescription: (name: string) => `Bem-vindo, ${name}.`,
        loginErrorTitle: "Erro de Autenticação",
        loginErrorDescription: "Nome de utilizador ou palavra-passe incorretos. Por favor, tente novamente.",
        connectionErrorTitle: "Erro de Conexão",
        connectionErrorDescription: "Não foi possível conectar ao servidor de autenticação."
    },
     'pt-BR': {
        title: "Entrar",
        description: "Insira suas credenciais para acessar.",
        usernameLabel: "Usuário",
        usernamePlaceholder: "Ex: admin",
        passwordLabel: "Senha",
        loginButton: "Entrar",
        loginSuccessTitle: "Login bem-sucedido",
        loginSuccessDescription: (name: string) => `Bem-vindo, ${name}.`,
        loginErrorTitle: "Erro de Autenticação",
        loginErrorDescription: "Nome de usuário ou senha incorretos. Por favor, tente novamente.",
        connectionErrorTitle: "Erro de Conexão",
        connectionErrorDescription: "Não foi possível conectar ao servidor de autenticação."
    },
    it: {
        title: "Accesso",
        description: "Inserisci le tue credenziali per accedere.",
        usernameLabel: "Utente",
        usernamePlaceholder: "Es: admin",
        passwordLabel: "Password",
        loginButton: "Accedi",
        loginSuccessTitle: "Accesso Riuscito",
        loginSuccessDescription: (name: string) => `Benvenuto, ${name}.`,
        loginErrorTitle: "Errore di Autenticazione",
        loginErrorDescription: "Nome utente o password non corretti. Per favore, riprova.",
        connectionErrorTitle: "Errore di Connessione",
        connectionErrorDescription: "Impossibile connettersi al server di autenticazione."
    },
    de: {
        title: "Anmelden",
        description: "Geben Sie Ihre Anmeldeinformationen ein.",
        usernameLabel: "Benutzername",
        usernamePlaceholder: "Z.B.: admin",
        passwordLabel: "Passwort",
        loginButton: "Anmelden",
        loginSuccessTitle: "Anmeldung erfolgreich",
        loginSuccessDescription: (name: string) => `Willkommen, ${name}.`,
        loginErrorTitle: "Authentifizierungsfehler",
        loginErrorDescription: "Falscher Benutzername oder Passwort. Bitte versuchen Sie es erneut.",
        connectionErrorTitle: "Verbindungsfehler",
        connectionErrorDescription: "Verbindung zum Authentifizierungsserver konnte nicht hergestellt werden."
    },
    fr: {
        title: "Connexion",
        description: "Entrez vos identifiants pour vous connecter.",
        usernameLabel: "Nom d'utilisateur",
        usernamePlaceholder: "Ex: admin",
        passwordLabel: "Mot de passe",
        loginButton: "Se connecter",
        loginSuccessTitle: "Connexion réussie",
        loginSuccessDescription: (name: string) => `Bienvenue, ${name}.`,
        loginErrorTitle: "Erreur d'authentification",
        loginErrorDescription: "Nom d'utilisateur ou mot de passe incorrect. Veuillez réessayer.",
        connectionErrorTitle: "Erreur de connexion",
        connectionErrorDescription: "Impossible de se connecter au serveur d'authentification."
    },
    he: {
        title: "כניסה",
        description: "הזן את האישורים שלך כדי לגשת.",
        usernameLabel: "שם משתמש",
        usernamePlaceholder: "לדוגמה: admin",
        passwordLabel: "סיסמה",
        loginButton: "כניסה",
        loginSuccessTitle: "הכניסה הצליחה",
        loginSuccessDescription: (name: string) => `ברוך הבא, ${name}.`,
        loginErrorTitle: "שגיאת אימות",
        loginErrorDescription: "שם משתמש או סיסמה שגויים. אנא נסה שוב.",
        connectionErrorTitle: "שגיאת חיבור",
        connectionErrorDescription: "לא ניתן להתחבר לשרת האימות."
    }
};

export const getTranslations = (locale: Locale) => translations[locale] || translations['en-US'];
