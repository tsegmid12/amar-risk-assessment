
import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { NavLink, useParams, useLocation } from "react-router-dom";
import { ShieldCheck, ChevronRight } from "lucide-react";

import logo from "../../assets/logo.svg";
import fb from "../../assets/fb.png";
import ig from "../../assets/ig.png";

const navItems = [
  { label: "Даатгалын санал", path: "insurance-offer" },
  { label: "Эрсдэлийн үнэлгээ", path: "riskAssesment" },
  { label: "Нэмэлт үйлчилгээ", path: "additional" },
  { label: "Бүх даатгал", path: "insurances" },
];

function Navbar() {
  const { id } = useParams();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [indicator, setIndicator] = useState({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const navRef = useRef(null);

  const getPath = (path) => `/${id}/${path}`;

  // Sliding active indicator
  useLayoutEffect(() => {
    const container = navRef.current;

    if (!container) return;

    const updateIndicator = () => {
      const activeLink = container.querySelector(
        'a[aria-current="page"]'
      );

      if (!activeLink || container.offsetWidth === 0) {
        setIndicator((prev) => ({
          ...prev,
          opacity: 0,
        }));
        return;
      }

      const parentRect = container.getBoundingClientRect();
      const activeRect = activeLink.getBoundingClientRect();

      setIndicator({
        left: activeRect.left - parentRect.left,
        width: activeRect.width,
        opacity: 1,
      });
    };

    updateIndicator();

    const observer = new ResizeObserver(updateIndicator);
    observer.observe(container);

    container.querySelectorAll("a").forEach((link) => {
      observer.observe(link);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  // Scroll shadow
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menu when route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Close menu with Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () =>
      window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header
      className={`
        sticky top-0 z-50 w-full
        border-b border-slate-200/70
        bg-white/90 backdrop-blur-xl
        transition-all duration-300
        ${
          scrolled
            ? "shadow-[0_8px_30px_rgba(15,23,42,0.08)]"
            : "shadow-none"
        }
      `}
    >
      <nav
        aria-label="Үндсэн цэс"
        className="mx-auto max-w-7xl"
      >
        <div
          className={`
            flex items-center justify-between gap-4
            px-4 sm:px-6 lg:px-8
            transition-all duration-300
            ${scrolled ? "h-[66px]" : "h-[78px]"}
          `}
        >
          {/* LOGO */}
          <NavLink
            to={getPath("insurance-offer")}
            onClick={() => setMenuOpen(false)}
            aria-label="AMAR нүүр хуудас"
            className="group shrink-0"
          >
            <img
              src={logo}
              alt="AMAR"
              className="
                h-9 w-auto object-contain sm:h-10
                transition-transform duration-300
                group-hover:scale-105
                group-active:scale-95
              "
            />
          </NavLink>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden flex-1 justify-center lg:flex">
            <ul
              ref={navRef}
              className="
                relative isolate flex items-center gap-1
                rounded-2xl border border-slate-200/70
                bg-slate-100/70 p-1.5
              "
            >
              {/* ANIMATED ACTIVE BACKGROUND */}
              <div
                aria-hidden="true"
                className="
                  pointer-events-none absolute -z-10
                  top-1.5 bottom-1.5 rounded-xl
                  bg-gradient-to-br
                  from-[#f12c39] to-[#d90d20]
                  shadow-[0_4px_12px_rgba(227,25,39,0.25)]
                  transition-[transform,width,opacity]
                  duration-500
                  ease-[cubic-bezier(0.22,1,0.36,1)]
                  motion-reduce:transition-none
                "
                style={{
                  left: 0,
                  transform: `translateX(${indicator.left}px)`,
                  width: `${indicator.width}px`,
                  opacity: indicator.opacity,
                }}
              />

              {navItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={getPath(item.path)}
                    className={({ isActive }) => `
                      relative block whitespace-nowrap
                      rounded-xl px-4 py-3
                      text-[13px] font-semibold
                      transition-all duration-300
                      active:scale-95
                      ${
                        isActive
                          ? "text-white"
                          : "text-slate-600 hover:text-[#e31927]"
                      }
                    `}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* DESKTOP SOCIAL LINKS */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <SocialLinks />
          </div>

          {/* ANIMATED HAMBURGER */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Цэс хаах" : "Цэс нээх"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className={`
              relative flex h-11 w-11 shrink-0
              items-center justify-center rounded-xl border
              transition-all duration-300
              active:scale-90 lg:hidden
              ${
                menuOpen
                  ? "border-red-100 bg-red-50"
                  : "border-slate-200 bg-slate-50 hover:bg-red-50"
              }
            `}
          >
            <div className="relative h-5 w-5">
              <span
                className={`
                  absolute left-0 top-[3px]
                  h-[2px] w-5 rounded-full
                  transition-all duration-300
                  ${
                    menuOpen
                      ? "translate-y-[6px] rotate-45 bg-red-600"
                      : "bg-slate-700"
                  }
                `}
              />

              <span
                className={`
                  absolute left-0 top-[9px]
                  h-[2px] w-5 rounded-full bg-slate-700
                  transition-all duration-300
                  ${
                    menuOpen
                      ? "scale-x-0 opacity-0"
                      : "scale-x-100 opacity-100"
                  }
                `}
              />

              <span
                className={`
                  absolute left-0 top-[15px]
                  h-[2px] w-5 rounded-full
                  transition-all duration-300
                  ${
                    menuOpen
                      ? "-translate-y-[6px] -rotate-45 bg-red-600"
                      : "bg-slate-700"
                  }
                `}
              />
            </div>
          </button>
        </div>

        {/* MOBILE NAVIGATION */}
        <div
          id="mobile-navigation"
          inert={!menuOpen}
          aria-hidden={!menuOpen}
          className={`
            grid overflow-hidden
            transition-[grid-template-rows,opacity]
            duration-500
            ease-[cubic-bezier(0.22,1,0.36,1)]
            motion-reduce:transition-none lg:hidden
            ${
              menuOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            }
          `}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="border-t border-slate-100 px-4 pb-5 pt-4 sm:px-6">

              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Үндсэн цэс
              </p>

              <ul className="space-y-2">
                {navItems.map((item, index) => (
                  <li
                    key={item.path}
                    style={{
                      transitionDelay: menuOpen
                        ? `${index * 60}ms`
                        : "0ms",
                    }}
                    className={`
                      transition-all duration-300
                      motion-reduce:transition-none
                      ${
                        menuOpen
                          ? "translate-x-0 opacity-100"
                          : "-translate-x-5 opacity-0"
                      }
                    `}
                  >
                    <NavLink
                      to={getPath(item.path)}
                      onClick={() => setMenuOpen(false)}
                      tabIndex={menuOpen ? 0 : -1}
                      className={({ isActive }) => `
                        group relative flex items-center
                        justify-between overflow-hidden
                        rounded-xl border px-4 py-4
                        text-sm font-semibold
                        transition-all duration-300
                        active:scale-[0.98]
                        ${
                          isActive
                            ? "border-red-100 bg-red-50 text-[#e31927]"
                            : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-red-600"
                        }
                      `}
                    >
                      {({ isActive }) => (
                        <>
                          {/* ACTIVE LEFT BORDER */}
                          <span
                            className={`
                              absolute bottom-3 left-0 top-3
                              w-[3px] rounded-r-full bg-[#e31927]
                              transition-all duration-300
                              ${
                                isActive
                                  ? "scale-y-100 opacity-100"
                                  : "scale-y-0 opacity-0"
                              }
                            `}
                          />

                          <span className="flex items-center gap-3">
                            <span
                              className={`
                                h-2 w-2 rounded-full
                                transition-colors duration-300
                                ${
                                  isActive
                                    ? "bg-[#e31927]"
                                    : "bg-slate-300"
                                }
                              `}
                            />

                            {item.label}
                          </span>

                          <ChevronRight
                            size={17}
                            className="
                              transition-transform duration-300
                              group-hover:translate-x-1
                            "
                          />
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>

              {/* MOBILE FOOTER */}
              <div
                className={`
                  mt-5 flex items-center justify-between
                  border-t border-slate-100 pt-5
                  transition-all duration-500
                  ${
                    menuOpen
                      ? "translate-y-0 opacity-100 delay-200"
                      : "translate-y-3 opacity-0"
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex h-10 w-10 items-center
                      justify-center rounded-xl
                      bg-red-50 text-[#e31927]
                    "
                  >
                    <ShieldCheck size={21} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      AMAR даатгал
                    </p>

                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Таны итгэлт хамгаалалт
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <SocialLinks />
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

function SocialLinks() {
  return (
    <>
      <SocialLink
        href="https://www.instagram.com/amarinsurance"
        src={ig}
        alt="Instagram"
      />

      <SocialLink
        href="https://www.facebook.com/amarinsurance"
        src={fb}
        alt="Facebook"
      />
    </>
  );
}

function SocialLink({ href, src, alt }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={alt}
      className="
        group relative flex h-10 w-10
        items-center justify-center overflow-hidden
        rounded-xl border border-slate-200 bg-white
        transition-all duration-300
        hover:-translate-y-1
        hover:border-red-200
        hover:bg-red-50
        hover:shadow-[0_4px_12px_rgba(227,25,39,0.12)]
        active:scale-90
      "
    >
      <img
        src={src}
        alt=""
        className="
          h-[18px] w-[18px] object-contain
          transition-transform duration-300
          group-hover:scale-110
        "
      />
    </a>
  );
}

export default Navbar;
