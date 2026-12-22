import type { FC, ReactNode, ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

type ButtonVariant = 'white' | 'white2';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: ButtonVariant;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
    white: 'bg-white text-neutral-2 hover:bg-brand-1 hover:text-neutral-4',
    white2: 'bg-white text-neutral-2 hover:text-white hover:bg-[#1AC4E6]',
};

const Button: FC<ButtonProps> = ({
    children,
    className,
    variant = 'white',
    ...props
}) => (
    <button
        type="button"
        {...props}
        className={clsx(
            'cursor-pointer transition-colors focus:outline-none',
            'font-travels tracking-[-2%]',
            'h-[41px] rounded-full px-5 text-[14px]/[100%]',
            VARIANT_STYLES[variant],
            className,
        )}
    >
        {children}
    </button>
);

export default Button;
