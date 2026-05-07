export type AppAlertButtonStyle = 'default' | 'cancel' | 'destructive';

export type AppAlertButton = {
  text: string;
  style?: AppAlertButtonStyle;
  onPress?: () => void | Promise<void>;
};

export type AppAlertOptions = {
  title?: string;
  message?: string;
  buttons?: AppAlertButton[];
  dismissible?: boolean;
};

export type AppAlertState = {
  visible: boolean;
  title?: string;
  message?: string;
  buttons: AppAlertButton[];
  dismissible: boolean;
};

const defaultState: AppAlertState = {
  visible: false,
  title: undefined,
  message: undefined,
  buttons: [],
  dismissible: true,
};

let current: AppAlertState = { ...defaultState };
const listeners = new Set<(state: AppAlertState) => void>();

function emit() {
  for (const cb of listeners) cb(current);
}

export function subscribeAppAlert(listener: (state: AppAlertState) => void) {
  listeners.add(listener);
  listener(current);
  return () => {
    listeners.delete(listener);
  };
}

export function showAppAlert(options: AppAlertOptions) {
  current = {
    visible: true,
    title: options.title,
    message: options.message,
    buttons: options.buttons ?? [],
    dismissible: options.dismissible ?? true,
  };
  emit();
}

export function hideAppAlert() {
  current = { ...defaultState };
  emit();
}
