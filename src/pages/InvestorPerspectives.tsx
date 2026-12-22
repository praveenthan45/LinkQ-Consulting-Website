import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { samplePortfolio } from '../content/investor-showcase';

interface FeaturedInvestor {
  slug: string;
  name: string;
  industry: string;
}

const founderScenarios = samplePortfolio.flatMap((group) =>
  group.ventures.map((venture) => ({ ...venture, sector: group.title })),
);

function animateRail(viewport: HTMLDivElement, speed: number) {
  const track = viewport.firstElementChild;
  const firstGroup = track?.children[0];
  const repeatedGroup = track?.children[1];
  if (!(firstGroup instanceof HTMLElement) || !(repeatedGroup instanceof HTMLElement)) {
    return () => undefined;
  }

  let distance = repeatedGroup.offsetLeft - firstGroup.offsetLeft;
  let position = viewport.scrollLeft;
  let previousTime: number | undefined;
  let frame: number;

  function tick(time: number) {
    if (previousTime !== undefined && distance > 0) {
      const elapsed = Math.min(time - previousTime, 50);
      position = ((position + (elapsed * speed) / 1000) % distance + distance) % distance;
      viewport.scrollLeft = position;
    }
    previousTime = time;
    frame = requestAnimationFrame(tick);
  }

  const resize = new ResizeObserver(() => {
    distance = repeatedGroup.offsetLeft - firstGroup.offsetLeft;
    position = viewport.scrollLeft;
  });
  resize.observe(firstGroup);
  frame = requestAnimationFrame(tick);

  return () => {
    resize.disconnect();
    cancelAnimationFrame(frame);
  };
}

export function InvestorPerspectives({ investors }: { investors: FeaturedInvestor[] }) {
  const section = useRef<HTMLElement>(null);
  const investorRail = useRef<HTMLDivElement>(null);
  const founderRail = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [touchControlled, setTouchControlled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const target = section.current;
    const upper = investorRail.current;
    const lower = founderRail.current;
    if (!target || !upper || !lower || touchControlled || reducedMotion || hovered || focused) return;

    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        stop?.();
        stop = undefined;
      } else if (!stop) {
        const stopUpper = animateRail(upper, 38);
        const stopLower = animateRail(lower, -30);
        stop = () => {
          stopUpper();
          stopLower();
        };
      }
    });
    observer.observe(target);
    return () => {
      observer.disconnect();
      stop?.();
    };
  }, [touchControlled, reducedMotion, hovered, focused]);

  return (
    <section ref={section} className="investor-perspectives section" aria-labelledby="investor-perspectives">
      <div className="container">
        <div className="investor-sample-heading">
          <h2 id="investor-perspectives">Investors &amp; founders</h2>
          <p>Revisit the featured investors and explore illustrative milestones for founders approaching their next funding round.</p>
        </div>
        <div
          className="investor-rails"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setHovered(true);
          }}
          onPointerLeave={() => setHovered(false)}
          onPointerDown={(event) => {
            if (event.pointerType === 'touch') setTouchControlled(true);
          }}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
        >
          <div className="investor-rail investor-name-rail" ref={investorRail}>
            <div className="investor-rail-track">
              {[false, true].map((duplicate) => (
                <ul className="investor-rail-group" key={String(duplicate)} aria-label="Featured investors" aria-hidden={duplicate || undefined}>
                  {investors.map((investor) => (
                    <li key={investor.slug}>
                      <a className="investor-name-card" href={`#${investor.slug}`} tabIndex={duplicate ? -1 : undefined}>
                        <img src={`/images/investors/${investor.slug}.webp`} alt="" width="42" height="42" loading="lazy" />
                        <span>
                          <strong>{investor.name}</strong>
                          <span>{investor.industry}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
          <div
            className="investor-rail investor-founder-rail"
            ref={founderRail}
            role="region"
            aria-label="Illustrative founder milestones"
            tabIndex={0}
          >
            <div className="investor-rail-track">
              {[false, true].map((duplicate) => (
                <ul className="investor-rail-group" key={String(duplicate)} aria-hidden={duplicate || undefined}>
                  {founderScenarios.map((scenario) => (
                    <li className="investor-founder-card" key={scenario.name}>
                      <div className="investor-founder-card-top">
                        <span>{scenario.round}</span>
                        <span>{scenario.sector}</span>
                      </div>
                      <p>{scenario.milestone}</p>
                      <div className="investor-sample-identity">
                        <span className="investor-sample-monogram" aria-hidden="true">{scenario.initials}</span>
                        <div>
                          <h3>{scenario.name}</h3>
                          <p>{scenario.location} · {scenario.status}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
