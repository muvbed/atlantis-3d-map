import type { FC } from 'react';
import { Checkbox, Field, Label } from '@headlessui/react';
import { useLanguage } from '@/hooks/useLanguage';
import {
    FIELD_OPTIONS,
    allFieldsActive,
    changeFields,
    type Field as MapField,
} from '@/views/NewMap/components/Map/Scene/fields';

const textStyle =
    'cursor-pointer font-sans text-xs text-white transition-colors hover:text-gray-200 md:text-sm';

export const CheckboxPanel: FC<{
    activeFields: MapField[];
    onFieldsChange: (fields: MapField[]) => void;
}> = ({ activeFields, onFieldsChange }) => {
    const { t } = useLanguage();

    return (
        <div
            className="absolute bottom-4 left-4 z-10 min-w-[179px] rounded-lg md:bottom-10 md:left-10 md:min-w-[232px]"
            style={{
                background: '#0717224D',
                backdropFilter: 'blur(15px)',
                padding: '20px',
            }}
        >
            <div className="flex flex-col">
                {FIELD_OPTIONS.map(option => {
                    const { field, color } = option;
                    const checked =
                        field === 'all'
                            ? allFieldsActive(activeFields)
                            : activeFields.includes(field);

                    return (
                        <Field
                            key={field}
                            className="flex items-center gap-2 py-1 md:py-1.5"
                        >
                            <Checkbox
                                checked={checked}
                                onChange={value =>
                                    onFieldsChange(
                                        changeFields(
                                            activeFields,
                                            field,
                                            value,
                                        ),
                                    )
                                }
                                className="relative flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border bg-transparent data-focus:outline-2 data-focus:outline-offset-2 data-focus:outline-white"
                                style={{ borderColor: color }}
                            >
                                {checked && (
                                    <span
                                        className="h-3 w-3 rounded-[2px]"
                                        style={{ backgroundColor: color }}
                                    />
                                )}
                            </Checkbox>
                            <Label className={textStyle}>
                                {t(option.label.ru, option.label.en)}
                            </Label>
                        </Field>
                    );
                })}
            </div>
        </div>
    );
};
