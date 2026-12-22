import type { ReactNode } from 'react';
import clsx from 'clsx';

interface NoticeProps {
    role: 'status' | 'alert';
    className: string;
    action: string;
    onAction: () => void;
    children: ReactNode;
}

const Notice = ({
    role,
    className,
    action,
    onAction,
    children,
}: NoticeProps) => (
    <div
        role={role}
        className={clsx(
            'z-50 rounded-lg bg-white p-3 text-sm text-black shadow',
            className,
        )}
    >
        <p>{children}</p>
        <button
            type="button"
            className="mt-1 cursor-pointer underline"
            onClick={onAction}
        >
            {action}
        </button>
    </div>
);

export default Notice;
