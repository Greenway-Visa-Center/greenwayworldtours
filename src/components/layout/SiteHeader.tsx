"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { NAV_LINKS, pad2, whatsappHref } from "@/lib/site";
import { EASE, reducedMotion } from "@/lib/motion/core";
import { Logo } from "./Logo";
import { CtaGlyph } from "@/components/ui/Cta";
import { Icon } from "@/components/ui/Icon";
import { FestiveAnnouncement, FestiveHeaderDecor } from "@/components/festive/FestiveHeader";

/**
 * Floating pill navigation. Transparent over dark heroes, frosted glass once
 * scrolled. Below 1100px it collapses to a full-screen menu that opens with a
 * circular reveal from the menu button.
 */
export function SiteHeader({ whatsapp, phoneDisplay }: { whatsapp: string; phoneDisplay: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback(() => {
    const m = menuRef.current;
    document.body.style.overflow = "";
    if (m && !reducedMotion()) {
      m.animate([{ clipPath: "circle(150% at 92% 5%)" }, { clipPath: "circle(0% at 92% 5%)" }], {
        duration: 500,
        easing: "cubic-bezier(.7,0,.3,1)",
        fill: "forwards",
      }).onfinish = () => setOpen(false);
    } else setOpen(false);
    buttonRef.current?.focus();
  }, []);

  // Close the menu on navigation (adjusting state during render, per React docs).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Open animation, focus management, Escape to close, focus trap.
  useEffect(() => {
    if (!open) return;
    const m = menuRef.current;
    if (!m) return;
    document.body.style.overflow = "hidden";
    m.querySelector<HTMLElement>("button")?.focus();
    if (!reducedMotion()) {
      m.animate([{ clipPath: "circle(0% at 92% 5%)" }, { clipPath: "circle(150% at 92% 5%)" }], { duration: 800, easing: EASE });
      m.querySelectorAll<HTMLElement>("[data-mi]").forEach((el, i) =>
        el.animate([{ opacity: 0, translate: "0 30px" }, { opacity: 1, translate: "0 0" }], {
          duration: 700,
          delay: 180 + i * 60,
          easing: EASE,
          fill: "backwards",
        }),
      );
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const f = Array.from(m.querySelectorAll<HTMLElement>("a[href],button"));
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));
  const sc = scrolled;

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-50 transition-[padding] duration-500"
        style={{ padding: sc ? "10px clamp(10px,2vw,24px)" : "18px clamp(12px,3vw,40px)", transitionTimingFunction: EASE }}
      >
        <nav
          aria-label="Primary"
          className="relative mx-auto flex max-w-[1360px] items-center gap-3 rounded-full border py-2 pl-3 pr-2 min-[400px]:gap-5 min-[400px]:pl-[18px] transition-[background,box-shadow,border-color,color] duration-500"
          style={{
            background: sc ? "rgba(247,247,242,.72)" : "rgba(247,247,242,0)",
            backdropFilter: sc ? "blur(18px) saturate(1.4)" : "none",
            WebkitBackdropFilter: sc ? "blur(18px) saturate(1.4)" : "none",
            borderColor: sc ? "rgba(23,53,45,.1)" : "rgba(247,247,242,.22)",
            boxShadow: sc ? "0 10px 30px rgba(11,26,21,.12)" : "none",
            color: sc ? "#17352D" : "#F7F7F2",
          }}
        >
          <Logo />
          <ul className="ml-[18px] hidden list-none gap-1 p-0 min-[1100px]:flex">
            {NAV_LINKS.map((l) => {
              const cur = isCurrent(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={cur ? "page" : undefined}
                    className={`block rounded-full px-3.5 py-2.5 text-sm font-semibold transition hover:bg-lime/15 hover:opacity-100 ${cur ? "opacity-100" : "opacity-[.78]"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex-1" />
          <Link
            href="/plan-your-trip"
            data-route="CMB → YOUR TRIP"
            data-magnetic
            className="cta hidden h-[46px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-lime pl-[22px] pr-5 text-sm font-bold text-forest min-[360px]:inline-flex"
          >
            <span className="max-[699px]:hidden">Plan Your Trip</span>
            <span className="min-[700px]:hidden">Plan</span>
            <CtaGlyph />
          </Link>
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="site-menu"
            className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full border border-current/25 min-[1100px]:hidden"
          >
            <Icon name="menu" className="text-[22px]" />
          </button>
          <FestiveHeaderDecor />
        </nav>
        <FestiveAnnouncement />
      </header>

      {open && (
        <div
          id="site-menu"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] flex flex-col overflow-auto bg-[radial-gradient(120%_80%_at_80%_0%,#1F4537,#0B1A15_70%)] px-6 pb-8 pt-5 text-ivory"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium leading-none tracking-[.24em] text-lime">GW · MENU · CMB</span>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="grid h-[46px] w-[46px] place-items-center rounded-full border border-ivory/25"
            >
              <Icon name="close" className="text-[22px]" />
            </button>
          </div>
          <svg aria-hidden="true" viewBox="0 0 400 120" className="mb-1 mt-[18px] w-full overflow-visible">
            <path d="M0 110 C 120 110, 200 30, 400 10" fill="none" stroke="#B7DF62" strokeWidth="1.4" strokeDasharray="4 7" opacity=".7" />
            <circle cx="0" cy="110" r="4" fill="#F2A541" />
          </svg>
          <ul className="flex list-none flex-col gap-1 p-0">
            {NAV_LINKS.map((l, i) => (
              <li key={l.href} data-mi>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 border-b border-ivory/10 py-2.5 text-ivory"
                >
                  <span className="font-mono text-[11px] font-medium text-lime">{pad2(i + 1)}</span>
                  <span className="font-serif text-[44px] leading-none">{l.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div data-mi className="mt-auto flex flex-col gap-3 pt-7">
            <Link href="/plan-your-trip" className="flex h-14 items-center justify-center gap-2.5 rounded-full bg-lime font-bold text-forest">
              Plan Your Trip
            </Link>
            <a
              href={whatsappHref(whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 items-center justify-center gap-2.5 rounded-full border border-ivory/30 font-semibold text-ivory"
            >
              WhatsApp · {phoneDisplay}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
