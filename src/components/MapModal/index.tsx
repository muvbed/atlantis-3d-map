import {
    CloseButton,
    Dialog,
    DialogBackdrop,
    DialogPanel,
    DialogTitle,
    Transition,
} from '@headlessui/react';

import type { CardInfo } from '@/app/lib/types/types';

import MediaVariant from '@/components/MediaVariant';
import Close from '@/components/ui/Svg/Close';
import Button from '@/components/ui/Button';

import s from '@/components/MapModal/index.module.css';

import { useLanguage } from '@/hooks/useLanguage';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    info: CardInfo;
}

const ModalWindow = ({ open, onClose, info }: ModalProps) => {
    const { t } = useLanguage();

    return (
        <Transition show={open} appear>
            <Dialog onClose={onClose} className="relative z-400">
                <DialogBackdrop
                    transition
                    className="bg-neutral-1-opacity-50 fixed inset-0 duration-300 ease-out data-[closed]:opacity-0"
                />

                <div className="fixed inset-0 flex flex-col justify-end md:justify-start md:pt-[10vh] md:pb-[10vh]">
                    <DialogPanel
                        transition
                        className="mx-auto max-h-screen w-full overflow-auto pt-[90px] transition-opacity duration-300 ease-out data-[closed]:opacity-0 min-[1440px]:!max-w-[1360px] md:max-h-[80vh] md:max-w-[688px] md:pt-[0] xl:h-[738px] xl:max-w-[1200px] xl:overflow-hidden"
                    >
                        <div className="bg-gradient-3 relative flex flex-col xl:h-[100%] xl:flex-row">
                            <CloseButton
                                aria-label={t('Закрыть', 'Close')}
                                className="absolute top-[20px] right-[20px] z-[900] cursor-pointer md:top-[30px] md:right-[30px] xl:top-[40px] xl:right-[40px]"
                            >
                                <Close />
                            </CloseButton>
                            <div className="relative order-1 h-[250px] w-full flex-shrink-0 md:h-[400px] xl:order-0 xl:h-[auto] xl:w-[53%] 2xl:w-[58%]">
                                <MediaVariant mediaContent={info.media} />
                            </div>
                            <div className="w-full px-[20px] pt-[20px] pb-[40px] md:p-[40px] md:pr-[16px] xl:h-[100%]">
                                <div
                                    className={`pt-[74px] md:pt-[80px] xl:h-full xl:overflow-auto xl:pt-[100px] xl:pr-[40px] ${s.scrollbar}`}
                                >
                                    <DialogTitle
                                        as="h6"
                                        className="font-travels text-[32px]/[100%] tracking-[-3%] md:text-[48px]/[100%]"
                                    >
                                        {info.title_to_display}
                                    </DialogTitle>
                                    {info.description && (
                                        <p className="mt-[30px] text-[14px]/[130%] tracking-[-3%] md:text-[16px]/[130%]">
                                            {info.description}
                                        </p>
                                    )}
                                    {info.stats.length > 0 && (
                                        <div className="mt-[40px] grid grid-cols-1 gap-[30px] md:grid-cols-2 md:gap-x-[20px] md:gap-y-[30px]">
                                            {info.stats.map((param, index) => (
                                                <div key={index}>
                                                    <div className="font-backwards text-[32px]/[100%] tracking-[-4%]">
                                                        {param.main_text}
                                                    </div>
                                                    <div className="mt-[8px] text-[14px]/[130%] tracking-[-3%] opacity-50 md:mt-[12px] md:text-[16px]/[130%]">
                                                        {param.sub_text}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {info.address && (
                                        <p className="mt-[30px] text-[14px]/[130%] tracking-[-3%] md:mt-[40px] md:text-[16px]/[130%]">
                                            {info.address}
                                        </p>
                                    )}
                                    {info.extra_link && (
                                        <Button
                                            variant="white2"
                                            className="mt-[30px] xl:mt-[60px]"
                                            onClick={() =>
                                                window.open(
                                                    info.extra_link,
                                                    '_blank',
                                                    'noopener,noreferrer',
                                                )
                                            }
                                        >
                                            {t('Узнать больше', 'Learn more')}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </DialogPanel>
                </div>
            </Dialog>
        </Transition>
    );
};

export default ModalWindow;
