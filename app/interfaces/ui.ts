export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface AppButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  block?: boolean
  to?: string
}

export interface AppInputProps {
  modelValue?: string | number
  label?: string
  type?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  error?: string
  id?: string
  autocomplete?: string
}

export interface AppSelectOption {
  label: string
  value: string | number
}

export interface AppSelectProps {
  modelValue?: string | number | null
  label?: string
  options: AppSelectOption[]
  disabled?: boolean
  error?: string
  id?: string
}

export interface AppBadgeProps {
  tone?: 'neutral' | 'accent' | 'success' | 'danger'
}

export interface AppPaginationProps {
  page: number
  totalPages: number
  disabled?: boolean
}

export interface AppRatingProps {
  value: number
  count?: number
  size?: 'sm' | 'md'
  showValue?: boolean
}

export interface AppEmptyStateProps {
  title: string
  description?: string
}

export interface AppSkeletonProps {
  className?: string
}

export interface AppDialogProps {
  modelValue: boolean
  title?: string
  size?: 'sm' | 'md' | 'lg'
}

export interface AppDrawerProps {
  modelValue: boolean
  title?: string
  side?: 'start' | 'end'
}
