'use client';

import { useState } from 'react';
import type React from 'react';
import Image from "next/image"
import { Mail } from "lucide-react"
import {
  LinkedinIcon,
  GithubIcon,
  YoutubeIcon,
  GoogleScholarIcon,
} from "@/components/icons"
import { ThemeToggle } from "@/components/theme-provider"
import { ProjectFilter } from "@/components/project-filter"
import { ProjectCard } from "@/components/project-card"
import { PhotoGallery } from "@/components/photo-gallery"
import { HeroChip } from "@/components/hero-chip"
import { NetworkBackground } from "@/components/network-background"
import { projects, type ProjectType } from "@/lib/projects-data"

const headingClass = "font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl"

const socials = [
  { label: 'GitHub', href: 'https://github.com/ammarjmahmood', Icon: GithubIcon },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ammarjmahmood', Icon: LinkedinIcon },
  { label: 'YouTube', href: 'https://www.youtube.com/@amarssbarr', Icon: YoutubeIcon },
  {
    label: 'Google Scholar',
    href: 'https://scholar.google.ca/citations?hl=en&view_op=list_works&gmla=AElLoL0Zc3-XITwkgGIZE8qJeANWCDQpaxe4eteBsJsZfXYXfghHXxDsXyqprvxWkSFF767PaiEOtaBaDT1XkKMROAZb&user=glPhta8AAAAJ',
    Icon: GoogleScholarIcon,
  },
]

const upNext = { show: false, role: 'engineering', company: 'tesla', when: 'Jan to Apr 2027, incoming' }

const experience = [
  ...(upNext.show ? [{ org: upNext.company, role: upNext.role, when: upNext.when }] : []),
  { org: 'Autodesk', role: 'AI Lab Intern', when: 'Jan to Sep 2026' },
  { org: 'Kiwi Charge', role: 'Founding Engineer, sensors, perception, robotics and self driving', when: 'Nov 2024 to present' },
  { org: 'ELIXER Labs', role: 'Robotics Research Lead', when: '' },
]

const papers = [
  {
    title: 'ARRC: Advanced Reasoning Robot Control',
    href: 'https://arxiv.org/abs/2510.05547',
  },
  {
    title: 'Robust Visual Embodiment: How Robots Discover Their Bodies in Real Environments',
    href: 'https://arxiv.org/pdf/2510.03677',
  },
]

export default function HomePage() {
  const [activeFilter, setActiveFilter] = useState<ProjectType>('All');

  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter(project => project.type.includes(activeFilter));

  return (
    <div className="min-h-screen">
      <NetworkBackground />
      <div className="mx-auto max-w-5xl px-5 pb-24 md:px-8">
        <header className="flex items-center justify-between py-6">
          <ThemeToggle />
          <nav aria-label="Page sections" className="flex items-center gap-5 text-sm text-muted-foreground">
            <a href="#life" className="transition-colors hover:text-foreground">life</a>
            <a href="#projects" className="transition-colors hover:text-foreground">projects</a>
            <a href="/open-source/" className="transition-colors hover:text-foreground">open source</a>
            <a href="#more" className="transition-colors hover:text-foreground">more</a>
          </nav>
        </header>

        <section className="relative max-w-4xl pt-6 md:pt-16">
          <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 -z-10 h-80 w-80 rounded-full bg-foreground/10 blur-3xl md:h-[28rem] md:w-[28rem]" />
          <div aria-hidden="true" className="pointer-events-none absolute -top-10 right-0 -z-10 h-72 w-72 rounded-full bg-foreground/10 blur-3xl md:h-[26rem] md:w-[26rem]" />
          <div aria-hidden="true" className="pointer-events-none absolute top-72 left-1/3 -z-10 h-64 w-64 rounded-full bg-foreground/[0.07] blur-3xl" />

          <div className="flex flex-col-reverse items-start gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="fade-up mb-3 text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground" style={{ '--d': '0ms' } as React.CSSProperties}>
                robotics, space and flight
              </p>
              <h1 className="fade-up font-[family-name:var(--font-display)] text-5xl font-bold leading-[0.95] tracking-tight md:text-6xl" style={{ '--d': '100ms' } as React.CSSProperties}>
                ammar j
                <br />
                <span className="bg-gradient-to-r from-foreground via-foreground/70 to-foreground/40 bg-clip-text text-transparent">mahmood</span>
              </h1>
            </div>
            <div className="fade-up relative shrink-0" style={{ '--d': '200ms' } as React.CSSProperties}>
              <div aria-hidden="true" className="ring-spin absolute -inset-1.5 rounded-full bg-[conic-gradient(from_0deg,var(--foreground),transparent_35%,var(--foreground)_65%,transparent)] blur-[3px]" />
              <Image
                src="/professional-headshot.webp"
                alt="Ammar J Mahmood"
                width={176}
                height={176}
                className="relative h-28 w-28 rounded-full border-4 border-background object-cover object-top md:h-36 md:w-36 dark:hidden"
                priority
              />
              <Image
                src="/profile-spacesuit.webp"
                alt="Ammar J Mahmood in an IVA spacesuit"
                width={176}
                height={176}
                className="relative hidden h-28 w-28 rounded-full border-4 border-background object-cover md:h-36 md:w-36 dark:block"
                priority
              />
            </div>
          </div>

          <p className="fade-up mt-8 text-lg md:mt-10 md:text-xl" style={{ '--d': '300ms' } as React.CSSProperties}>
            mechatronics engineer
          </p>

          <ul className="mt-8 space-y-3 text-[15px] leading-7 md:space-y-4 md:text-[17px] md:leading-8">
            {[
              <>
                currently → founding engineer @{' '}
                <HeroChip tone="emerald" href="/projects/kiwi-charge/">kiwi charge</HeroChip>
                {' '}on sensors, perception, robotics and self driving for nacs, ccs and wireless charging, deploying across north america
              </>,
              upNext.show && (
                <>
                  next → {upNext.role} @ <HeroChip tone="rose">{upNext.company}</HeroChip>
                </>
              ),
              <>
                previously → lead robotics research @ <HeroChip tone="amber">elixer labs</HeroChip>, ai @{' '}
                <HeroChip tone="sky" href="/projects/autodesk-internship/">autodesk</HeroChip>
              </>,
              <>
                beyond →{' '}
                <HeroChip tone="violet" href="/beyond-engineering/">astronaut scientist training</HeroChip>,{' '}
                <HeroChip tone="violet" href="/beyond-engineering/">pilot</HeroChip>,{' '}
                <HeroChip tone="violet" href="/beyond-engineering/">scuba diving</HeroChip>
              </>,
              <>
                wins → <HeroChip tone="amber">$15k+ in hackathon prizes</HeroChip> across 25+ hackathons, inventor on a{' '}
                <HeroChip>patent</HeroChip>
              </>,
              <>
                free time → a{' '}
                <HeroChip tone="emerald" href="/projects/purpose-robotics/">semi humanoid</HeroChip>, sims in{' '}
                <HeroChip>isaac sim</HeroChip>, <HeroChip>mujoco</HeroChip> and{' '}
                <HeroChip>gazebo</HeroChip>
              </>,
              <>
                open source contributor → prs to{' '}
                <HeroChip tone="sky" href="/projects/gazebo-gz-sim-contributions/">gazebo</HeroChip>,{' '}
                <HeroChip tone="sky" href="/projects/rebot-devarm-teleoperation/">seeed studio</HeroChip>,{' '}
                <HeroChip tone="sky" href="/open-source/#open">mujoco</HeroChip>,{' '}
                <HeroChip tone="sky" href="/open-source/#open">dimensional</HeroChip> and{' '}
                <HeroChip href="/open-source/">see all</HeroChip>
              </>,
            ].filter(Boolean).map((item, i) => (
              <li key={i} className="flex gap-3">
                <span aria-hidden="true" className="mt-[0.85em] h-2 w-2 shrink-0 rounded-full bg-foreground/60" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex items-center gap-5 text-muted-foreground">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="transition-colors hover:text-foreground"
              >
                <Icon className="h-7 w-7" />
              </a>
            ))}
            <a
              href="mailto:ammarjmahmood@gmail.com"
              aria-label="Email"
              className="transition-colors hover:text-foreground"
            >
              <Mail className="h-7 w-7" />
            </a>
          </div>
        </section>

        <section id="about" className="max-w-2xl scroll-mt-8 pt-24 md:pt-32">
          <h2 className={`${headingClass} mb-8`}>about</h2>
          <div className="space-y-5 text-base leading-8 text-foreground/80 md:text-lg md:leading-9">
            <p>
              at 13, i was building <HeroChip tone="sky" wrap>websites for local businesses</HeroChip>,{' '}
              <HeroChip tone="orange">cardboard robots</HeroChip> and{' '}
              <HeroChip tone="emerald">lego robotics</HeroChip>.
            </p>
            <p>
              at 15, i was building <HeroChip tone="emerald">home servers</HeroChip>,{' '}
              <HeroChip tone="amber">modding linux kernels</HeroChip> and{' '}
              <HeroChip tone="orange" wrap>repairing phones and computers</HeroChip>.
            </p>
            <p>
              at 17, i was{' '}
              <HeroChip tone="sky" href="/beyond-engineering/" wrap>flying planes</HeroChip> and{' '}
              <HeroChip tone="emerald" wrap>getting a flying scholarship</HeroChip>.
            </p>
            <p>
              now i build robots that work in the real world.
            </p>
          </div>
        </section>

        <section id="life" className="scroll-mt-8 pt-24 md:pt-32">
          <PhotoGallery />
        </section>

        <section className="pt-24 md:pt-32">
          <h2 id="projects" className={`${headingClass} mb-8 scroll-mt-8`}>projects</h2>
          <ProjectFilter activeFilter={activeFilter} onFilterChange={setActiveFilter} />
          <div className="grid gap-4 md:grid-cols-2">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>

        <section id="more" className="max-w-3xl scroll-mt-8 pt-24 md:pt-32">
          <h2 className={`${headingClass} mb-8`}>more</h2>

          <div className="space-y-10">
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">experience</h3>
              <ul className="space-y-2">
                {experience.map((item) => (
                  <li key={item.org} className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span>
                      <span className="font-medium">{item.org}</span>
                      <span className="text-muted-foreground"> · {item.role}</span>
                    </span>
                    {item.when && <span className="text-sm text-muted-foreground">{item.when}</span>}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">papers</h3>
              <ul className="space-y-2">
                {papers.map((paper) => (
                  <li key={paper.href}>
                    <a
                      href={paper.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                    >
                      {paper.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <a
                href="https://drive.google.com/drive/folders/16xlTKYRTrhAqe2WoXbv4He_-s8YwiVaI?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 transition-colors hover:text-foreground"
              >
                resume
              </a>
              <a href="/open-source/" className="underline underline-offset-4 transition-colors hover:text-foreground">
                open source
              </a>
              <a href="/blog/" className="underline underline-offset-4 transition-colors hover:text-foreground">
                blog and tutorials
              </a>
              <a href="/beyond-engineering/" className="underline underline-offset-4 transition-colors hover:text-foreground">
                beyond engineering
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
