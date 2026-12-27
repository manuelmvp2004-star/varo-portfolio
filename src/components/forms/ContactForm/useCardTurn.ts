import { useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';

const HALF_TURN = 180;
const FULL_TURN = HALF_TURN * 2;
const DRAG_THRESHOLD = 6;
const FLICK_SPEED = .65;
const FLICK_PAUSE = 80;

interface Grab {
    pointerId: number;
    startX: number;
    startAngle: number;
    degreesPerPixel: number;
    lastX: number;
    lastMoveAt: number;
    speed: number;
    moved: boolean;
}

function readAngle(rotor: HTMLDivElement, target: number) {
    const angle = Number.parseFloat(getComputedStyle(rotor).getPropertyValue('--varo-card-turn'));
    return Number.isFinite(angle) ? angle : target;
}

function dragAngle(grab: Grab, x: number) {
    return grab.startAngle + (x - grab.startX) * grab.degreesPerPixel;
}

export function useCardTurn(rotor: RefObject<HTMLDivElement | null>) {
    const grab = useRef<Grab | null>(null);
    const suppressClick = useRef(false);
    const [angle, setAngle] = useState(0);
    const [grabbing, setGrabbing] = useState(false);

    function start(event: PointerEvent<HTMLButtonElement>) {
        if (!event.isPrimary || event.button !== 0 || grab.current || !rotor.current) return;

        const startAngle = readAngle(rotor.current, angle);
        grab.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startAngle,
            degreesPerPixel: HALF_TURN / (event.currentTarget.offsetWidth * .7),
            lastX: event.clientX,
            lastMoveAt: event.timeStamp,
            speed: 0,
            moved: false,
        };
        suppressClick.current = false;
        event.currentTarget.setPointerCapture(event.pointerId);
        setGrabbing(true);
        setAngle(startAngle);
    }

    function move(event: PointerEvent<HTMLButtonElement>) {
        const active = grab.current;
        if (active?.pointerId !== event.pointerId || active.lastX === event.clientX) return;

        active.speed = (event.clientX - active.lastX) / Math.max(12, event.timeStamp - active.lastMoveAt);
        active.lastX = event.clientX;
        active.lastMoveAt = event.timeStamp;
        active.moved ||= Math.abs(event.clientX - active.startX) >= DRAG_THRESHOLD;
        if (active.moved) setAngle(dragAngle(active, event.clientX));
    }

    function finish(event: PointerEvent<HTMLButtonElement>) {
        const active = grab.current;
        if (active?.pointerId !== event.pointerId) return;

        if (event.type === 'pointerup') move(event);
        grab.current = null;
        setGrabbing(false);
        suppressClick.current = active.moved;

        const releasedAngle = active.moved ? dragAngle(active, active.lastX) : active.startAngle;
        const flick = event.type === 'pointerup' && Math.abs(active.lastX - active.startX) >= 20
            && Math.abs(active.speed) >= FLICK_SPEED
            && event.timeStamp - active.lastMoveAt < FLICK_PAUSE
            && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
        if (!flick) {
            setAngle(Math.round(releasedAngle / HALF_TURN) * HALF_TURN);
            return;
        }

        const direction = Math.sign(active.speed);
        // A quick release carries the card to the next face in the same direction.
        const nextFace = Math.ceil((direction * releasedAngle - 8) / HALF_TURN);
        setAngle(direction * nextFace * HALF_TURN);
    }

    function click(event: MouseEvent<HTMLButtonElement>) {
        if (event.detail && suppressClick.current) {
            suppressClick.current = false;
            return;
        }
        const bounds = event.currentTarget.getBoundingClientRect();
        const direction = event.detail === 0 || event.clientX <= bounds.left + bounds.width / 2 ? 1 : -1;
        setAngle(current => (Math.round(current / HALF_TURN) + direction) * HALF_TURN);
    }

    async function faceFront() {
        const element = rotor.current;
        if (!element) return;

        const currentAngle = readAngle(element, angle);
        const front = Math.round(currentAngle / FULL_TURN) * FULL_TURN;
        grab.current = null;
        // Commit the new target before reading the CSS transition the envelope depends on.
        flushSync(() => {
            setGrabbing(false);
            setAngle(front);
        });
        await Promise.allSettled(element.getAnimations().map(animation => animation.finished));
    }

    const position = ((angle % FULL_TURN) + FULL_TURN) % FULL_TURN;
    return { angle, grabbing, back: position >= 90 && position < 270, start, move, finish, click, faceFront };
}
