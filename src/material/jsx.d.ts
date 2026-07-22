/**
 * React JSX types for Material Web custom elements.
 * @see https://github.com/material-components/material-web
 */
import type { DOMAttributes, DetailedHTMLProps, HTMLAttributes, ReactNode } from 'react';

type MdBaseProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  children?: ReactNode;
  class?: string;
  slot?: string;
};

type MdButtonProps = MdBaseProps & {
  disabled?: boolean;
  href?: string;
  type?: 'button' | 'submit' | 'reset' | string;
  value?: string;
  name?: string;
  'trailing-icon'?: boolean;
  'has-icon'?: boolean;
  'soft-disabled'?: boolean;
};

type MdIconButtonProps = MdBaseProps & {
  disabled?: boolean;
  href?: string;
  type?: 'button' | 'submit' | 'reset' | string;
  toggle?: boolean;
  selected?: boolean;
  'soft-disabled'?: boolean;
};

type MdTextFieldProps = MdBaseProps & {
  label?: string;
  value?: string;
  type?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  'error-text'?: string;
  'supporting-text'?: string;
  placeholder?: string;
  autocomplete?: string;
  rows?: number;
  'prefix-text'?: string;
  'suffix-text'?: string;
  'trailing-icon'?: boolean;
  readOnly?: boolean;
  readonly?: boolean;
  onInput?: DOMAttributes<HTMLElement>['onInput'];
  onChange?: DOMAttributes<HTMLElement>['onChange'];
  onKeyDown?: DOMAttributes<HTMLElement>['onKeyDown'];
};

type MdTabsProps = MdBaseProps & {
  activeTabIndex?: number;
  onChange?: (event: Event) => void;
};

type MdTabProps = MdBaseProps & {
  active?: boolean;
  disabled?: boolean;
  'inline-icon'?: boolean;
};

type MdListItemProps = MdBaseProps & {
  href?: string;
  type?: string;
  disabled?: boolean;
  selected?: boolean;
};

type MdSwitchProps = MdBaseProps & {
  selected?: boolean;
  disabled?: boolean;
  icons?: boolean;
  'show-only-selected-icon'?: boolean;
  onChange?: (event: Event) => void;
};

type MdProgressProps = MdBaseProps & {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  'four-color'?: boolean;
};

type MdFabProps = MdBaseProps & {
  variant?: 'surface' | 'primary' | 'secondary' | 'tertiary' | string;
  size?: 'small' | 'medium' | 'large' | string;
  label?: string;
  lowered?: boolean;
  href?: string;
};

type MdDialogProps = MdBaseProps & {
  open?: boolean;
  type?: string;
  'return-value'?: string;
  onClose?: (event: Event) => void;
  onCancel?: (event: Event) => void;
};

type MdSelectProps = MdBaseProps & {
  label?: string;
  value?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  'error-text'?: string;
  'supporting-text'?: string;
  onChange?: (event: Event) => void;
};

type MdSelectOptionProps = MdBaseProps & {
  value?: string;
  disabled?: boolean;
  selected?: boolean;
};

type MdChipProps = MdBaseProps & {
  label?: string;
  disabled?: boolean;
  elevated?: boolean;
  selected?: boolean;
  removable?: boolean;
  href?: string;
};

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'md-filled-button': MdButtonProps;
      'md-filled-tonal-button': MdButtonProps;
      'md-outlined-button': MdButtonProps;
      'md-text-button': MdButtonProps;
      'md-elevated-button': MdButtonProps;
      'md-icon-button': MdIconButtonProps;
      'md-filled-icon-button': MdIconButtonProps;
      'md-filled-tonal-icon-button': MdIconButtonProps;
      'md-outlined-icon-button': MdIconButtonProps;
      'md-filled-text-field': MdTextFieldProps;
      'md-outlined-text-field': MdTextFieldProps;
      'md-checkbox': MdBaseProps & { checked?: boolean; disabled?: boolean; indeterminate?: boolean };
      'md-switch': MdSwitchProps;
      'md-radio': MdBaseProps & { name?: string; value?: string; checked?: boolean; disabled?: boolean };
      'md-tabs': MdTabsProps;
      'md-primary-tab': MdTabProps;
      'md-secondary-tab': MdTabProps;
      'md-list': MdBaseProps;
      'md-list-item': MdListItemProps;
      'md-divider': MdBaseProps & { inset?: boolean; 'inset-start'?: boolean; 'inset-end'?: boolean };
      'md-dialog': MdDialogProps;
      'md-menu': MdBaseProps & { open?: boolean; 'anchor'?: string; positioning?: string };
      'md-menu-item': MdBaseProps & { href?: string; disabled?: boolean };
      'md-circular-progress': MdProgressProps;
      'md-linear-progress': MdProgressProps;
      'md-fab': MdFabProps;
      'md-chip-set': MdBaseProps;
      'md-assist-chip': MdChipProps;
      'md-filter-chip': MdChipProps;
      'md-input-chip': MdChipProps;
      'md-suggestion-chip': MdChipProps;
      'md-icon': MdBaseProps;
      'md-elevation': MdBaseProps;
      'md-ripple': MdBaseProps;
      'md-outlined-select': MdSelectProps;
      'md-filled-select': MdSelectProps;
      'md-select-option': MdSelectOptionProps;
      'md-navigation-drawer': MdBaseProps & { opened?: boolean; pivot?: string };
      'md-navigation-drawer-modal': MdBaseProps & { opened?: boolean; pivot?: string };
      'md-elevated-card': MdBaseProps;
      'md-filled-card': MdBaseProps;
      'md-outlined-card': MdBaseProps;
    }
  }
}

export {};
