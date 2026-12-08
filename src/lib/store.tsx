import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface Settings {
  adblock: boolean;
  liquidGlass: boolean;
  storyPreview: boolean;
  messagePreview: boolean;
  copyComments: boolean;
  hdDownloads: boolean;
  reduceMotion: boolean;
}

const DEFAULTS: Settings = {
  adblock: true,
  liquidGlass: true,
  storyPreview: true,
  messagePreview: true,
  copyComments: true,
  hdDownloads: true,
  reduceMotion: false,
};

const STORAGE_KEY = "instagram-rip.settings.v1";

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return DEFAULTS;
  }
}

export type ToastTone = "good" | "info" | "warn";

export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface AppContextValue {
  settings: Settings;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  toasts: ToastItem[];
  toast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    const root = document.documentElement;
    root.dataset.glass = settings.liquidGlass ? "on" : "off";
    root.dataset.motion = settings.reduceMotion ? "reduced" : "full";
  }, [settings]);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const id = nextId.current;
      nextId.current += 1;
      setToasts((current) => [...current.slice(-2), { id, message, tone }]);
      window.setTimeout(() => dismissToast(id), 3200);
    },
    [dismissToast],
  );

  const setSetting = useCallback(
    <K extends keyof Settings>(key: K, value: Settings[K]) => {
      setSettings((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const value = useMemo<AppContextValue>(
    () => ({ settings, setSetting, toasts, toast, dismissToast }),
    [settings, setSetting, toasts, toast, dismissToast],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside <AppProvider>");
  return context;
}
