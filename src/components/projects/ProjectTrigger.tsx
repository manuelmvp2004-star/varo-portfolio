'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HeaderBar } from '@/components/layout/Header/HomeHeader';
import { type ProjectId, stories, projectOrder } from './projectStories';
import { ProjectScene } from './ProjectScene';
import { ProjectComparison } from './ProjectComparison';
import styles from './ProjectTrigger.module.scss';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap = (index: number, size: number) => (index + size) % size;

export function ProjectTrigger({ id, title }: { id: ProjectId; title: string }) {
    const [source, setSource] = useState<HTMLButtonElement | null>(null);
    return (
        <>
            <button type="button" className={styles.trigger} aria-haspopup="dialog"
                aria-label={'Abrir proyecto · ' + title} onClick={event => setSource(event.currentTarget)} />
            {source && createPortal(<ProjectDetail initial={id} source={source} dismiss={() => setSource(null)} />, document.body)}
        </>
    );
}

function ProjectDetail({ initial, source, dismiss }: {
    initial: ProjectId;
    source: HTMLButtonElement;
    dismiss: () => void;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const scroll = useRef<HTMLDivElement>(null);
    const [onImage, setOnImage] = useState(true);
    const [id, setId] = useState(initial);
    const [active, setActive] = useState<number | null>(null);
    const index = projectOrder.indexOf(id);
    const next = projectOrder[wrap(index + 1, projectOrder.length)];
    const project = stories[id];

    useLayoutEffect(() => {
        const panel = dialog.current!;
        const rect = source.parentElement?.querySelector('img')?.getBoundingClientRect();
        panel.showModal();
        let animation: Animation | undefined;
        if (rect?.width && !reduced()) {
            const inset = [rect.top, innerWidth - rect.right, innerHeight - rect.bottom, rect.left]
                .map(n => Math.max(0, n) + 'px').join(' ');
            animation = panel.animate(
                [{ clipPath: 'inset(' + inset + ')' }, { clipPath: 'inset(0px)' }],
                { duration: 720, easing: 'cubic-bezier(.16,.76,.25,1)' }
            );
        }
        return () => {
            animation?.cancel();
            panel.close();
            if (source.isConnected) source.focus({ preventScroll: true });
        };
    }, [source]);

    useLayoutEffect(() => {
        const area = scroll.current!;
        area.scrollTo({ top: 0, behavior: 'instant' });
        area.focus({ preventScroll: true });
    }, [id]);

    function select(item: ProjectId) {
        setActive(null);
        setId(item);
    }

    function step(direction: number) {
        if (active !== null) setActive(wrap(active + direction, stories[id].points.length));
        else select(projectOrder[wrap(index + direction, projectOrder.length)]);
    }

    function jump(compare: boolean) {
        const area = scroll.current!;
        const target = compare ? area.querySelector<HTMLInputElement>('input[type="range"]') : area;
        (target ?? area).focus({ preventScroll: true });
        area.scrollTo({ top: compare ? area.firstElementChild!.clientHeight : 0, behavior: reduced() ? 'instant' : 'smooth' });
    }

    return (
        <dialog ref={dialog} className={styles.dialog} aria-label={'Proyecto · ' + project.title}
            data-lenis-prevent onCancel={event => {
                if (event.target !== event.currentTarget) return;
                event.preventDefault();
                if (active !== null) setActive(null);
                else dismiss();
            }}
            onKeyDown={event => {
                if (!(event.target instanceof Element) || event.target.closest('dialog') !== event.currentTarget ||
                    event.target instanceof HTMLInputElement || event.metaKey || event.altKey || event.ctrlKey) return;
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                    event.preventDefault();
                    step(event.key === 'ArrowRight' ? 1 : -1);
                }
            }}>
            <HeaderBar surface={onImage ? 'dark' : 'light'} onReturnToProjects={dismiss} />
            <div ref={scroll} className={styles.scroll} tabIndex={-1} aria-label={project.title} role="region"
                onScroll={event => {
                    const el = event.currentTarget;
                    setOnImage(el.scrollTop < el.firstElementChild!.clientHeight - 36);
                }}>
                <ProjectScene key={id} id={id} active={active} inspect={setActive} select={select}
                    step={step} compare={() => jump(true)} dismiss={dismiss} />
                <ProjectComparison key={'compare-' + id} id={id} next={next} onNext={() => select(next)}
                    onReturn={() => { setActive(null); jump(false); }} />
            </div>
        </dialog>
    );
}
