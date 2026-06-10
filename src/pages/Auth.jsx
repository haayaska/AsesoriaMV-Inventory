import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

// Imágenes del panel derecho (rotan automáticamente).
// Reemplaza estos archivos en public/ por las fotos reales del negocio.
const SLIDES = ['/auth-1.svg', '/auth-2.svg', '/auth-3.svg'];

// Traduce los errores de Supabase a mensajes claros en español.
function mensajeError(error) {
  const msg = error?.message ?? '';
  if (/invalid login credentials/i.test(msg)) {
    return 'Email o contraseña incorrectos.';
  }
  if (/email not confirmed/i.test(msg)) {
    return 'Debes confirmar tu email antes de iniciar sesión. Revisa tu correo.';
  }
  if (/user already registered/i.test(msg)) {
    return 'Ya existe una cuenta con este email. Inicia sesión.';
  }
  if (/password should be at least/i.test(msg)) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (/unable to validate email|invalid email/i.test(msg)) {
    return 'El email no es válido.';
  }
  if (/rate limit|too many/i.test(msg)) {
    return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
  }
  return msg || 'Ocurrió un error. Inténtalo de nuevo.';
}

export default function Auth() {
  const { session, loading: authLoading, signIn, signUp } = useAuth();

  const [tab, setTab] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [slide, setSlide] = useState(0);

  // Rota las imágenes del panel derecho cada 5 segundos.
  useEffect(() => {
    const id = setInterval(() => {
      setSlide((s) => (s + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  // Si ya hay sesión activa, redirige al Dashboard.
  if (session) {
    return <Navigate to="/" replace />;
  }

  // Mientras se resuelve la sesión inicial, no mostramos el formulario.
  if (authLoading) {
    return <p className="auth-loading">Cargando…</p>;
  }

  const cambiarTab = (nuevoTab) => {
    setTab(nuevoTab);
    setError('');
    setInfo('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email || !password) {
      setError('Completa el email y la contraseña.');
      return;
    }

    setSubmitting(true);
    try {
      if (tab === 'signin') {
        const { error: signInError } = await signIn(email, password);
        if (signInError) {
          setError(mensajeError(signInError));
        }
        // Con éxito, el cambio de sesión redirige automáticamente.
      } else {
        const { data, error: signUpError } = await signUp(email, password);
        if (signUpError) {
          setError(mensajeError(signUpError));
        } else if (!data.session) {
          // Sin sesión inmediata: Supabase requiere confirmación por email.
          setInfo('Cuenta creada. Revisa tu correo para confirmar tu cuenta.');
        }
      }
    } catch {
      setError('No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      {/* Columna izquierda: login centrado */}
      <div className="auth-panel">
        <section className="auth-card">
          <img
            className="auth-logo"
            src="/logo.png"
            alt="MV Asesorías"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />

          <div className="auth-tabs">
            <button
              type="button"
              className={tab === 'signin' ? 'active' : ''}
              onClick={() => cambiarTab('signin')}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              className={tab === 'signup' ? 'active' : ''}
              onClick={() => cambiarTab('signup')}
            >
              Crear cuenta
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="tu@correo.cl"
                required
              />
            </label>

            <label>
              Contraseña
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  tab === 'signin' ? 'current-password' : 'new-password'
                }
                placeholder="Mínimo 6 caracteres"
                required
              />
            </label>

            {error && <p className="auth-error">{error}</p>}
            {info && <p className="auth-info">{info}</p>}

            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting
                ? 'Procesando…'
                : tab === 'signin'
                  ? 'Iniciar sesión'
                  : 'Crear cuenta'}
            </button>
          </form>
        </section>
      </div>

      {/* Columna derecha: fotos que rotan (oculta en móvil) */}
      <aside className="auth-hero" aria-hidden="true">
        {SLIDES.map((src, i) => (
          <div
            key={src}
            className={`auth-hero-slide ${i === slide ? 'active' : ''}`}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
        <div className="auth-hero-dots">
          {SLIDES.map((src, i) => (
            <span key={src} className={i === slide ? 'active' : ''} />
          ))}
        </div>
      </aside>
    </div>
  );
}
