import { forwardRef, type SelectHTMLAttributes } from 'react'
import styles from './Select.module.css'

/** Native <select>: keeps keyboard, mobile pickers and screen readers for free. */
export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className = '', children, ...rest }, ref) {
  const classes = [styles.select, className].filter(Boolean).join(' ')
  return (
    <select ref={ref} className={classes} {...rest}>
      {children}
    </select>
  )
})
