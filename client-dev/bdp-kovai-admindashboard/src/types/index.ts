import type { FormikProps } from "formik";
import type {
  ButtonHTMLAttributes,
  ChangeEventHandler,
  InputHTMLAttributes,
  SelectHTMLAttributes,
} from "react";
import type { Location, NavigateFunction } from "react-router";

// Re-export component types
export * from "./app-components";

// Other types

export interface TextInputProps
  extends InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  id: string;
  value: string | undefined;
  label?: string;
  placeholder?: string;
  multiline?: boolean;
  error?: string | boolean;
  className?: string;
  inputClassName?: string;
  onChange: ChangeEventHandler<any>;
}

export interface SelectInputProps extends SelectHTMLAttributes<any> {
  className?: string | undefined;
  data: any[];
  labelKey?: string;
  valueKey?: string;
  value: string | undefined;
  placeholder?: string;
  onChange: ChangeEventHandler<any>;
  id: string;
  label?: string;
  error?: any | boolean | undefined;
}

export interface RadioInputProps extends InputHTMLAttributes<HTMLInputElement> {
  className?: string | undefined;
  id: string;
  label: string;
  textProps?: any;
}

export interface SearchInputProps extends TextInputProps {
  minClearValue?: number;
  onClear?: () => void;
  onEnter?: (e: any) => void;
}

export interface IAppHistory {
  current: Location;
  previous: Location;
  previousPath: string;
  currentPath: string;
  canGoBack: boolean;
}
export interface IAppContext {
  history: any;
  count: number;
  canGoBack: boolean;
  goBack: () => void;
  goHome: () => void;
  isLogin: boolean;
  showLogin: () => void;
  verifyClicks: (e: any) => void;
}

export interface PageProps extends IAppContext {
  location: Location;
  navigate: NavigateFunction;
}

export type EmptyCB = () => void;
export type ParamsCB<T extends (...args: any) => any = any> = (...args: Parameters<T>) => void;
export type ParamsCBType<T extends (...args: any) => any = any> = (...args: Parameters<T>) => void;

export const EmptyCB = () => {};
export const ParamsCB = (e?: any) => {
  e;
};

export interface AnyObject<T = any> {
  [key: string]: T;
}

declare global {
  interface Window {
    MSStream: any;
    clipboardData: any;
  }
  interface CredentialRequestOptions {
    otp: OTPOptions;
  }

  interface OTPOptions {
    transport: string[];
    signal?: any;
  }

  interface Credential {
    code?: any;
  }
}

export interface AnalyticsEventData extends AnyObject {
  category: string;
  action: string;
  label?: string;
  value?: number;
  nonInteraction?: boolean;
  transport?: "beacon" | "xhr" | "image";
}

interface AppStepperDataProps {
  label: string;
}

export interface AppStepperProps extends InputHTMLAttributes<any> {
  className?: string | undefined;
  wrapperClassName?: string | undefined;
  inputClassName?: string | undefined;
  children: React.ReactNode;
  initialStep?: number;
  onStepChange?: (step: number) => void;
  onFinalStepCompleted?: () => void;
  stepCircleContainerClassName?: string;
  stepContainerClassName?: string;
  contentClassName?: string;
  footerClassName?: string;
  backButtonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  nextButtonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  backButtonText?: string;
  nextButtonText?: string;
  disableStepIndicators?: boolean;
  data?: Array<AppStepperDataProps>;
  renderStepIndicator?: (props: {
    step: number;
    currentStep: number;
    onStepClick: (step: number) => void;
  }) => React.ReactNode;
}

export interface AppMdEditorType
  extends React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement> {
  className?: string | undefined;
  value?: string;
  onChangeText?: ParamsCB;
  onAsk?: ParamsCB;
  disabled?: boolean;
  placeholder?: string | undefined;
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
}

export interface IOption {
  value: string;
  label: string;
  [key: string]: any;
}

export interface CustomSelectProps {
  form: FormikProps<any>;
  value?: any;
  id: string;
  label?: string;
  className?: string;
  wrapperName?: string;
  onBlur?: (e: React.FocusEvent<any>) => void;
  options: IOption[];
  isMulti?: boolean;
  placeholder?: string;
  isClearable?: boolean;
  isDisabled?: boolean;
  isLoading?: boolean;
}

export interface FormValues {
  [key: string]: any;
}
