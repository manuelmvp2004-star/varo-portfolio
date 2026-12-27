import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import type { FormField as Field } from '@/types';
import styles from './FormField.module.scss';

interface FormFieldProps extends Omit<Field, 'label' | 'type'> {
    label: ReactNode;
    type?: Field['type'];
    autoComplete?: string;
    defaultValue?: string;
    maxLength?: number;
    pattern?: string;
    error?: string;
    className?: string;
}

export function FormField({
    name, label, type = 'text', options, placeholder, className, error, ...props
}: FormFieldProps) {
    const id = `field-${name}`;
    const feedback = { 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined };
    const common = { ...props, ...feedback, name, id, className: styles.input };
    const message = error && <p className={styles.message} id={`${id}-error`}>{error}</p>;

    if (type === 'checkbox') {
        return (
            <div>
                <label className={styles.agreement}>
                    <input type="checkbox" name={name} id={id} {...props} {...feedback} />
                    <span>{label}</span>
                </label>
                {message}
            </div>
        );
    }

    return (
        <div className={cn(styles.field, className)}>
            {type === 'select' ? (
                <>
                    <select {...common} defaultValue={props.defaultValue ?? ''}>
                        <option value="" disabled={props.required}>{props.required ? 'Selecciona una opción' : 'Sin especificar'}</option>
                        {options?.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                </>
            ) : type === 'textarea' ? (
                <textarea {...common} rows={3} placeholder={placeholder || ' '} />
            ) : (
                <input {...common} type={type} placeholder={placeholder || ' '} />
            )}
            <label className={styles.label} htmlFor={id}>{label}</label>
            {message}
        </div>
    );
}
