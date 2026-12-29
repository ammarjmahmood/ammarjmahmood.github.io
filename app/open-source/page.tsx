import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { A, Section, Shell } from '@/components/click/ui';

export const metadata: Metadata = {
    title: 'Open source - Ammar J Mahmood',
    description: 'Pull requests to Gazebo, Seeed Studio reBot, MuJoCo, Dimensional and other open source projects, plus projects of my own.',
};

type Pull = { number: number; what: string };
type Repo = { name: string; repo: string; about: string; page?: { href: string; label: string }; pulls: Pull[] };

const merged: Repo[] = [
    {
        name: 'Gazebo',
        repo: 'gazebosim/gz-sim',
        about: 'The robot simulator a lot of the robotics world runs on.',
        page: { href: '/projects/gazebo-gz-sim-contributions/', label: 'read about it' },
        pulls: [
            { number: 4381, what: 'Fixed the nightly docker build, which was failing because of a tool that no longer exists.' },
            { number: 4275, what: 'Simplified the imu and performer detector tests.' },
            { number: 4263, what: 'Simplified the altimeter test.' },
        ],
    },
    {
        name: 'Seeed Studio reBot',
        repo: 'Seeed-Projects/reBot-DevArm',
        about: 'An open source robot arm for developers.',
        page: { href: '/projects/rebot-devarm-teleoperation/', label: 'read about it' },
        pulls: [{ number: 94, what: 'Added my iPhone, HEBI and Quest teleoperation to the community contributions.' }],
    },
    {
        name: 'Dual Scorpion',
        repo: 'momoiorg-repository/dual_scorpion',
        about: 'A two arm robot based on the SO 101.',
        pulls: [{ number: 8, what: 'Added control of both arms from a Meta Quest headset, at home or over the internet.' }],
    },
];

const open: Repo[] = [
    {
        name: 'MuJoCo',
        repo: 'google-deepmind/mujoco',
        about: 'The physics simulator from Google DeepMind.',
        pulls: [
            { number: 4218, what: 'Stops bad mesh files from making it read memory it should not.' },
            { number: 4217, what: 'Fixes models that would not load when they include files from another folder.' },
            { number: 4216, what: 'Fixes box contacts that were missed or measured wrong near the edges.' },
        ],
    },
    {
        name: 'Dimensional',
        repo: 'dimensionalOS/can-motor-control',
        about: 'Motor control for their robotics platform.',
        pulls: [{ number: 3, what: 'Adds support for RobStride RS00 and RS06 motors in Rust, with Python bindings.' }],
    },
    {
        name: 'T3 Code',
        repo: 'pingdotgg/t3code',
        about: 'An open source app for running coding agents.',
        pulls: [{ number: 52108, what: 'Fixes a permission error on Linux when a tool is installed through Snap.' }],
    },
    {
        name: 'Yahboom depth camera',
        repo: 'YahboomTechnology/Nuwa-HP60C-Depth-Camera',
        about: 'A depth camera for robots.',
        pulls: [{ number: 2, what: 'Adds a ROS 2 setup guide for Linux and fixes for the problems I ran into.' }],
    },
];

const mine: { name: string; href: string; what: string }[] = [
    { name: 'CLICK', href: '/click/', what: 'Tool changer for robot arms, with the CAD, circuit boards and simulations.' },
    { name: 'TRACE', href: '/trace/', what: 'An adaptive grip, with the CAD to download.' },
    { name: 'reBot phone teleop', href: 'https://github.com/ammarjmahmood/rebot-phone-teleop', what: 'Drive a robot arm with your phone or a Quest.' },
    { name: 'Isaac Sim autosave', href: '/projects/isaacsim-autosave/', what: 'Saves your scene so a crash does not eat your work.' },
    { name: 'Open-tinyPod', href: '/projects/open-tinypod/', what: 'An Apple Watch case with an iPod style scroll wheel. Designed, not test printed yet.' },
    { name: 'AirTag wallet', href: '/projects/ridge-airtag-wallet-3dprint/', what: 'A slim wallet you can print yourself.' },
];

function Row({ title, children }: { title: ReactNode; children: ReactNode }) {
    return (
        <li className="border-t border-border py-6 first:border-t-0 first:pt-0">
            {title}
            {children}
        </li>
    );
}

function Repos({ list }: { list: Repo[] }) {
    return (
        <ul>
            {list.map((r) => (
                <Row
                    key={r.repo}
                    title={
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                            <h3 className="text-lg font-medium text-foreground">
                                <A href={`https://github.com/${r.repo}`}>{r.name}</A>
                            </h3>
                            {r.page && <span className="text-sm"><A href={r.page.href}>{r.page.label}</A></span>}
                        </div>
                    }
                >
                    <p className="text-sm text-muted-foreground">{r.about}</p>
                    <ul className="mt-3 space-y-2">
                        {r.pulls.map((p) => (
                            <li key={p.number} className="flex gap-4">
                                <span className="w-14 shrink-0 tabular-nums"><A href={`https://github.com/${r.repo}/pull/${p.number}`}>{p.number}</A></span>
                                <span>{p.what}</span>
                            </li>
                        ))}
                    </ul>
                </Row>
            ))}
        </ul>
    );
}

export default function OpenSourcePage() {
    return (
        <Shell>
            <div className="pt-8 md:pt-14">
                <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-none tracking-tight md:text-6xl">open source contributor</h1>
                <p className="mt-5 max-w-xl text-lg text-foreground/80">
                    i use a lot of open source robotics software. when something breaks or is missing, i try to fix it and send it back.
                </p>
            </div>

            <Section id="merged" title="merged">
                <Repos list={merged} />
            </Section>

            <Section id="open" title="in review">
                <p className="text-muted-foreground">Sent in, not merged yet.</p>
                <Repos list={open} />
            </Section>

            <Section id="mine" title="my own">
                <ul>
                    {mine.map((m) => (
                        <Row key={m.name} title={<h3 className="text-lg font-medium text-foreground"><A href={m.href}>{m.name}</A></h3>}>
                            <p className="text-sm text-muted-foreground">{m.what}</p>
                        </Row>
                    ))}
                </ul>
            </Section>
        </Shell>
    );
}
