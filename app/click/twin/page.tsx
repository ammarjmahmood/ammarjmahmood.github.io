import type { Metadata } from 'next';
import { A, Buttons, Clip, FILES, Points, Section, Shell, Shot, Steps, Table, Title, Wide } from '@/components/click/ui';
import { BeltChart } from '@/components/click/belt-chart';
import { ClickViewer } from '@/components/click/viewer';

export const metadata: Metadata = {
    title: 'CLICK Twin, two tools on one wrist - Ammar J Mahmood',
    description: 'A robot head that carries two tools and flips between them in under a second, for picking mixed parts off a moving conveyor.',
    openGraph: { images: ['https://ammarjmahmood.me/click/twin.webp'] },
};

export default function TwinPage() {
    return (
        <Shell>
            <Title name="CLICK Twin" line="Two tools on one wrist. Flips between them in under a second." status="Ammar J Mahmood, December 2026. Designed and simulated, not built yet." />
            <Buttons
                items={[
                    { label: 'CLICK', href: '/click/' },
                    { label: 'Take it apart', href: '#apart' },
                    { label: 'On a conveyor', href: '#belt' },
                    { label: 'Design files', href: FILES, out: true },
                ]}
            />

            <div className="mt-10">
                <Wide>
                    <Clip name="twin_turn" alt="CLICK Twin turning so the gripper and the screwdriver trade places" />
                </Wide>
            </div>

            <div className="mt-8 space-y-5 text-base leading-7 text-foreground/85">
                <p>
                    <A href="/click/">CLICK</A> swaps tools at a stand, which takes about 5 seconds. That is fine for a batch of parts. It is too slow when every part on the belt is different.
                </p>
                <p>
                    Twin skips the stand. It holds both tools the whole time, one pointing down and one pointing out to the side. Half a turn and they trade places.
                </p>
            </div>

            <Section title="how it turns">
                <p>
                    The head spins on a line tilted at 45 degrees. That one angle does all the work. After half a turn, whatever was pointing sideways points straight down, in exactly the same spot under the wrist.
                    The robot doesn&apos;t need to know a different tool position, only a different tool length.
                </p>
                <Steps
                    items={[
                        'The steel pin pulls out.',
                        'The motor turns the head half a turn in 0.8 seconds, while the arm is already moving to the next part.',
                        'The pin drops back in and holds the head still. The motor doesn’t have to hold anything.',
                    ]}
                />
                <Wide>
                    <Shot name="twin" alt="CLICK Twin with a finger gripper pointing down and a suction gripper pointing sideways" note="Fingers for boxes, suction for flat things. The cameras are on the part that doesn’t turn, so they always look at whichever tool is pointing down." />
                </Wide>
            </Section>

            <Section id="belt" title="on a conveyor">
                <BeltChart view="rate" />
                <p>
                    Same belt as on the CLICK page, with parts in random order and 3 in 10 needing the second tool. Twin keeps up with 30 parts a minute and misses almost nothing.
                    A single fixed tool can only ever get the 7 in 10 it was made for.
                </p>
                <p>
                    Past about 34 a minute the arm itself is the limit, not the tool change.
                </p>
                <Wide>
                    <Shot name="twin_belt" alt="CLICK Twin over a conveyor belt with two kinds of parts" />
                </Wide>
            </Section>

            <Section id="apart" title="take it apart">
                <Wide>
                    <ClickViewer start="twin" only />
                </Wide>
                <Shot name="twin_apart" alt="Exploded view of CLICK Twin" />
            </Section>

            <Section title="specs">
                <Table
                    head={['', 'CLICK Twin']}
                    rows={[
                        ['Made for', 'Cobots that can carry 10 kg or more'],
                        ['Bolts to', 'ISO 9409 flange, 4 M6 screws, 50 mm circle'],
                        ['Weight', 'About 3.4 kg before the tools, cameras included'],
                        ['Turn', 'Half a turn in 0.8 seconds, always there and back so the cable never winds up'],
                        ['Cameras', 'Depth and mono, fixed to the housing. They see 98 percent or more of the space between the fingers'],
                        ['Turning motor', '1.3 Nm needed with a 1.8 kg tool on one side and 0.8 kg on the other'],
                        ['Smallest gap while turning', '1.1 mm between the head and everything that stays still'],
                        ['Boards', 'Two of the same CLICK robot boards. One runs the turning motor, the other runs the pin'],
                        ['Tools', 'The same tool plates as CLICK L, bolted on instead of locked'],
                    ]}
                />
                <p>
                    My first version of the housing crashed into its own corners halfway through the turn. The sweep check caught it, so the bottom of the housing is now cut to a cone.
                </p>
            </Section>

            <Section title="which one">
                <Table
                    head={['', 'CLICK', 'CLICK Twin']}
                    rows={[
                        ['Number of tools', 'As many as fit on the stand', '2'],
                        ['Time to change', 'About 5 seconds', '0.8 seconds, mostly hidden in the move'],
                        ['Weight', '1.7 kg', '3.4 kg'],
                        ['Best for', 'Batches, or jobs with many steps', 'Mixed parts on a moving belt'],
                    ]}
                />
            </Section>

            <Section title="not proven yet">
                <Points
                    items={[
                        'Not built. The numbers are from CAD and simulation.',
                        'The cable inside the head has to bend every turn. I have left room for it but have not picked the exact cable.',
                        'It is heavy, so it is too much for the reBot, the SO 101 or a UR5e with real tools on it.',
                        'The tool on the side sticks out while the arm works, so it needs clear space around it.',
                        'I have not checked how much the pin and bearings flex with a heavy tool.',
                    ]}
                />
            </Section>
        </Shell>
    );
}
