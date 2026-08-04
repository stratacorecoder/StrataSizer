import type { AuthFormValues } from '@/components/ui/login';
import { AuthFormSplitScreen } from '@/components/ui/login';

const AUTH_SESSION_KEY = 'stratasizer-auth-session';
const AUTH_PERSIST_KEY = 'stratasizer-auth-persist';

const VALID_USERNAME = 'admin';
const VALID_PASSWORD = 'admin123';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function isAuthenticated(): boolean {
  try {
    if (sessionStorage.getItem(AUTH_SESSION_KEY) === '1') return true;
    if (localStorage.getItem(AUTH_PERSIST_KEY) === '1') {
      sessionStorage.setItem(AUTH_SESSION_KEY, '1');
      return true;
    }
  } catch {
    /* private mode */
  }
  return false;
}

export function clearAuthSession(): void {
  try {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem(AUTH_PERSIST_KEY);
  } catch {
    /* ignore */
  }
}

interface LoginPageProps {
  onSuccess: () => void;
}

export function LoginPage({ onSuccess }: LoginPageProps) {
  const handleLogin = async (data: AuthFormValues) => {
    await sleep(600);

    const username = data.username.trim().toLowerCase();
    const password = data.password;

    if (username !== VALID_USERNAME || password !== VALID_PASSWORD) {
      throw new Error('Invalid username or password.');
    }

    try {
      sessionStorage.setItem(AUTH_SESSION_KEY, '1');
      if (data.rememberMe) {
        localStorage.setItem(AUTH_PERSIST_KEY, '1');
      } else {
        localStorage.removeItem(AUTH_PERSIST_KEY);
      }
    } catch {
      /* ignore storage failures */
    }
    onSuccess();
  };

  return (
    <AuthFormSplitScreen
      logo={
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-md flex items-center justify-center text-white shrink-0 font-display font-extrabold text-lg"
            style={{ background: 'linear-gradient(145deg, #ff8f3d, #d35400)' }}
            aria-hidden
          >
            S
          </div>
          <div>
            <p className="font-display text-xl font-extrabold tracking-tight leading-none">
              <span className="text-ink">Strata</span>
              <span className="text-sea">Sizer</span>
            </p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-sea mt-1.5 font-semibold">
              Stratacore EV Platform
            </p>
          </div>
        </div>
      }
      title="Welcome back"
      description="Sign in to open the Client Estimator V3 workspace."
      imageSrc="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=1600"
      imageAlt="Electric vehicle charging station at dusk"
      onSubmit={handleLogin}
      forgotPasswordHref="#"
      createAccountHref="#"
    />
  );
}
