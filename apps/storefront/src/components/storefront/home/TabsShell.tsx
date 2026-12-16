'use client';

/**
 * Accessible tabs (WAI-ARIA tabs pattern, automatic activation) with a sliding indicator.
 * Panels are server-rendered children; inactive panels are `hidden`, so switching replays the
 * product cards' CSS entrance.
 */
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';

export type TabMeta = { id: string; label: string; count: number };

export function TabsShell({ name, tabs, panels }: { name: string; tabs: TabMeta[]; panels: ReactNode[] }) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const update = () => {
      const button = buttons.current[active];
      if (button) setIndicator({ x: button.offsetLeft, w: button.offsetWidth });
    };
    update();
    const observer = new ResizeObserver(update);
    if (list.current) observer.observe(list.current);
    return () => observer.disconnect();
  }, [active]);

  const choose = (index: number) => {
    setActive(index);
    buttons.current[index]?.focus();
    buttons.current[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    choose((keys[event.key] + tabs.length) % tabs.length);
  };

  return <div className="tabs" data-tabs={name}>
    <div ref={list} className="tabs-list" role="tablist" aria-label={name} onKeyDown={onKeyDown}>
      {tabs.map((tab, index) => <button key={tab.id} ref={(node) => { buttons.current[index] = node; }} type="button" role="tab" id={`${name}-tab-${tab.id}`} aria-controls={`${name}-panel-${tab.id}`} aria-selected={index === active} tabIndex={index === active ? 0 : -1} className="tabs-tab" onClick={() => setActive(index)}>
        {tab.label}<span className="tabs-count" aria-hidden="true">{tab.count}</span>
      </button>)}
      {indicator && <span className="tabs-indicator" aria-hidden="true" style={{ '--x': `${indicator.x}px`, '--w': `${indicator.w}px` } as CSSProperties} />}
    </div>
    {tabs.map((tab, index) => <div key={tab.id} role="tabpanel" id={`${name}-panel-${tab.id}`} aria-labelledby={`${name}-tab-${tab.id}`} hidden={index !== active} className="tabs-panel" tabIndex={0}>
      {panels[index]}
    </div>)}
  </div>;
}
