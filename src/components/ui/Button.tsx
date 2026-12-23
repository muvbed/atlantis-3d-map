import type { ComponentProps } from 'react';
import clsx from 'clsx';

const VARIANT_STYLES = {
    white: 'bg-white text-neutral-2 hover:bg-brand-1 hover:text-neutral-4',
    white2: 'bg-white text-neutral-2 hover:text-white hover:bg-[#1AC4E6]',
};

interface ButtonProps extends ComponentProps<'button'> {
    variant?: keyof typeof VARIANT_STYLES;
}

const Button = ({ className, variant = 'white', ...props }: ButtonProps) => (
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
    />
);

export default Button;
