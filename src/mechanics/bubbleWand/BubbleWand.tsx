import { useEffect, useId, useRef, useState } from 'react';
import { selectBigCount } from 'src/mechanics/counter/counterSlice';
import { useAppSelector } from 'src/store/store';
import { blowsPerDip } from './upgrades';
import styles from './BubbleWand.module.css';

type Props = {
  blowing: boolean;
  onStart: (x: number, y: number) => boolean;
  onMove: (x: number, y: number, vx: number, vy: number) => void;
  onRelease: (vx: number, vy: number) => void;
  onCancel: () => void;
  onReadyFilm: (point: { x: number; y: number } | null) => void;
};
// Match the 108px-tall SVG and its -12deg tilt: the cap is the pointer grip.
const GRIP_DISTANCE = (100 - 29) * 108 / 130;
const WAND_TILT = 12 * Math.PI / 180;
function ringAtGrip(x: number, y: number) {
  return { x: x - Math.sin(WAND_TILT) * GRIP_DISTANCE, y: y - Math.cos(WAND_TILT) * GRIP_DISTANCE };
}
/** The wand that comes in the bottle: the cap is the handle. Friends bring one with ridges that hold more juice. */
function Wand({ ridged = false }: { ridged?: boolean }) {
  const [plastic, shade, light] = ridged ? ['#ffb13d', '#d9772b', '#ffe3a1'] : ['#ff6fa5', '#c93f80', '#ffc0d8'];
  return (
    <svg viewBox="0 0 60 130" aria-hidden="true">
      <path d="M30 51V92" stroke={shade} strokeWidth="7" strokeLinecap="round"/>
      <path d="M29 51V92" stroke={plastic} strokeWidth="4.5" strokeLinecap="round"/>
      <path d="M28 54V90" stroke={light} strokeWidth="1.4" strokeLinecap="round"/>
      {ridged && <circle cx="30" cy="29" r="25" fill="none" stroke={shade} strokeWidth="5" strokeDasharray="3.4 3.14"/>}
      <circle cx="30" cy="29" r="22.5" fill="none" stroke={shade} strokeWidth="6"/>
      <circle cx="29.6" cy="28.4" r="22.5" fill="none" stroke={plastic} strokeWidth="4"/>
      <path d="M11 20a21 21 0 0 1 14-13" fill="none" stroke={light} strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M14 92h32l3 26q0 5-5 5H16q-5 0-5-5Z" fill={plastic}/>
      <path d="M36 92h10l3 26q0 5-5 5h-9Z" fill={shade} opacity=".75"/>
      <path d="M18.5 97 17 119M24 97l-.6 22M30 97v22M36 97l.6 22M41.5 97 43 119" stroke={shade} strokeWidth="1.7" strokeLinecap="round"/>
      <path d="M15.5 95 13.6 117" stroke={light} strokeWidth="2" strokeLinecap="round"/>
      <ellipse cx="30" cy="92" rx="16" ry="3.6" fill={light}/>
    </svg>
  );
}
function Bottle({ open, ridged }: { open: boolean; ridged: boolean }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 150" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-side`} x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#2f9fc4"/><stop offset=".3" stopColor="#7fe0ee"/><stop offset=".65" stopColor="#3cb4d2"/><stop offset="1" stopColor="#1e6f9c"/>
        </linearGradient>
      </defs>
      <ellipse cx="52" cy="144" rx="42" ry="5" fill="#1c0b22" opacity=".45"/>
      <path d="M34 30h32v13q0 5 7 9 13 7 13 21v62q0 10-10 10H24q-10 0-10-10V73q0-14 13-21 7-4 7-9Z" fill={`url(#${id}-side)`}/>
      <path d="M34 36h32v7q0 5 7 9 9 5 12 13H15q3-8 12-13 7-4 7-9Z" fill="#dff9ff" opacity=".28"/>
      <path d="M33 33h34M33 38h34" stroke="#1e6f9c" strokeWidth="1.6" opacity=".6"/>
      {open ? <><ellipse cx="50" cy="30" rx="16" ry="4.5" fill="#bdf3fa"/><ellipse cx="50" cy="30.6" rx="12.5" ry="3" fill="#175a80"/></>
        : <g>
          <path d="M31 8h38l2 24q0 3-3 3H32q-3 0-3-3Z" fill={ridged ? '#ffb13d' : '#ff6fa5'}/>
          <path d="M58 8h11l2 24q0 3-3 3H57Z" fill={ridged ? '#d9772b' : '#c93f80'} opacity=".7"/>
          <path d="M37 13v18M43.5 13v18M50 13v18M56.5 13v18M63 13v18" stroke={ridged ? '#d9772b' : '#c93f80'} strokeWidth="1.8" strokeLinecap="round"/>
          <ellipse cx="50" cy="8.5" rx="19" ry="4" fill={ridged ? '#ffe3a1' : '#ffc0d8'}/>
        </g>}
      <path d="M14 82h72v42H14Z" fill="#ffe45c"/>
      <path d="M68 82h18v42H64Z" fill="#e8a63a" opacity=".55"/>
      <circle cx="28" cy="95" r="7" fill="#7fe0ee" stroke="#fff" strokeWidth="1.6"/><circle cx="77" cy="117" r="5" fill="#ff9ac0" stroke="#fff" strokeWidth="1.6"/><circle cx="70" cy="93" r="3.5" fill="#7fe0ee" stroke="#fff" strokeWidth="1.2"/>
      <text x="49" y="111" textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="'Trebuchet MS', sans-serif" fill="#c22f6f" transform="rotate(-5 49 107)">bubbles</text>
      <path d="M21 70q1-8 8-12M20 129v6" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".8"/>
    </svg>
  );
}
export function BubbleWand({ blowing, onStart, onMove, onRelease, onCancel, onReadyFilm }: Props) {
  const [equipped, setEquipped] = useState(false);
  const [blows, setBlows] = useState(0);
  const loaded = blows > 0;
  const perDip = useAppSelector((state) => blowsPerDip(selectBigCount(state)));
  const ridged = perDip > 1;
  const [gift, setGift] = useState(false);
  const dip = () => setBlows(perDip);
  const cursor = useRef<HTMLDivElement>(null);
  const juice = useRef<HTMLButtonElement>(null);
  const active = useRef(false);
  const pointer = useRef<number | null>(null);
  const point = useRef({ x: 0, y: 0, time: 0, vx: 0, vy: 0 });
  const dipped = useRef(false);
  const position = (x: number, y: number, visible = true) => {
    if (!cursor.current) return;
    const ring = ringAtGrip(x, y);
    cursor.current.style.transform = `translate3d(${ring.x - 25}px,${ring.y - 24}px,0) rotate(-12deg)`;
    cursor.current.style.opacity = visible ? '1' : '0';
    onReadyFilm(loaded && visible && !active.current ? ring : null);
  };
  const startAtGrip = (x: number, y: number) => {
    const ring = ringAtGrip(x, y);
    point.current = { x, y, time: performance.now(), vx: 0, vy: 0 };
    position(x, y);
    return onStart(ring.x, ring.y);
  };
  useEffect(() => {
    if (!blowing) { active.current = false; pointer.current = null; }
  }, [blowing]);
  // Runs after the reset above, so a wand with juice left shows its film again right away.
  useEffect(() => {
    if (equipped && point.current.time) position(point.current.x, point.current.y);
    else onReadyFilm(null);
  }, [equipped, loaded, blowing, onReadyFilm]);
  useEffect(() => { if (ridged) setGift(true); }, [ridged]);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (!equipped || (pointer.current !== null && event.pointerId !== pointer.current)) return;
      const target = event.target instanceof Element ? event.target : null;
      const now = performance.now(), dt = Math.max(16, now - point.current.time) / 1000;
      const vx = (event.clientX - point.current.x) / dt, vy = (event.clientY - point.current.y) / dt;
      point.current = { x: event.clientX, y: event.clientY, time: now, vx, vy };
      position(event.clientX, event.clientY, active.current || !target?.closest('button:not([data-juice]), input, select, summary'));
      const rect = juice.current?.getBoundingClientRect();
      const ring = ringAtGrip(event.clientX, event.clientY);
      const inside = !!rect && ring.x >= rect.left && ring.x <= rect.right && ring.y >= rect.top && ring.y <= rect.bottom;
      if (inside && !dipped.current && !active.current) dip();
      dipped.current = inside;
      if (active.current) { event.preventDefault(); onMove(ring.x, ring.y, vx, vy); }
    };
    const down = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!equipped || !loaded || active.current || event.button !== 0 || !target?.closest('[data-bubble-stage]') || target.closest('button, input, select, summary, [data-wand-ui]')) return;
      event.preventDefault();
      if (!startAtGrip(event.clientX, event.clientY)) return;
      setBlows((left) => left - 1); active.current = true; pointer.current = event.pointerId;
      point.current = { x: event.clientX, y: event.clientY, time: performance.now(), vx: 0, vy: 0 };
      position(event.clientX, event.clientY);
    };
    const up = (event: PointerEvent) => {
      if (!active.current || pointer.current !== event.pointerId) return;
      const moving = performance.now() - point.current.time < 120;
      onRelease(moving ? point.current.vx : 0, moving ? point.current.vy : 0);
      active.current = false; pointer.current = null;
    };
    const cancel = () => { if (active.current) onCancel(); active.current = false; pointer.current = null; };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { cancel(); setEquipped(false); } };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('blur', cancel);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('blur', cancel); window.removeEventListener('keydown', key);
    };
  }, [equipped, loaded, perDip, onStart, onMove, onRelease, onCancel, onReadyFilm]);
  return <>
    {equipped && <div className={styles.cursor} ref={cursor} data-loaded={loaded} data-blowing={blowing} aria-hidden="true"><Wand ridged={ridged} /></div>}
    <div className={styles.station} data-wand-ui>
      <button ref={juice} data-juice className={styles.bottle} disabled={blowing}
        onClick={() => { setEquipped(true); dip(); }} aria-label={equipped ? 'Dip wand in the bubble bottle' : 'Take the wand out of the bubble bottle'}>
        <Bottle open={equipped} ridged={ridged} />
      </button>
      {equipped && <button className={styles.putBack} onClick={() => { if (blowing) onRelease(0, 0); setEquipped(false); setBlows(0); }}>Put wand back</button>}
    </div>
    {gift && <div className={styles.gift} data-wand-ui role="status">
      <Wand ridged />
      <p><b>Your friends noticed you really love blowing bubbles.</b> They got you a better wand. One dip lasts five blows.</p>
      <button onClick={() => setGift(false)}>Hell yeah</button>
    </div>}
    <div className={styles.hint} aria-live="polite">{!equipped ? 'Grab the bubble bottle' : blowing ? 'Keep blowing… or sweep to release' : loaded ? `Hold anywhere to blow${ridged ? ` · ${blows} left` : ''}` : 'Dip your wand back in the bottle'}
      {equipped && <button disabled={!loaded && !blowing} onPointerDown={event => {
        if (!loaded || !startAtGrip(window.innerWidth / 2, window.innerHeight * .65)) return;
        event.currentTarget.setPointerCapture(event.pointerId); active.current = true; pointer.current = event.pointerId; setBlows((left) => left - 1);
      }} onKeyDown={event => {
        if (![' ', 'Enter'].includes(event.key) || event.repeat || !loaded) return;
        event.preventDefault(); if (startAtGrip(window.innerWidth / 2, window.innerHeight * .65)) { setBlows((left) => left - 1); active.current = true; pointer.current = -1; }
      }} onKeyUp={event => { if ([' ', 'Enter'].includes(event.key) && pointer.current === -1) { event.preventDefault(); onRelease(0, 0); active.current = false; pointer.current = null; } }}>Hold to blow</button>}
    </div>
  </>;
}
