import type { Metadata } from 'next';
import { A, Buttons, Clip, FILES, Points, Section, Shell, Shot, Steps, Table, Title, Wide } from '@/components/click/ui';
import { BeltChart } from '@/components/click/belt-chart';
import { ClickViewer } from '@/components/click/viewer';
import { PinMap } from '@/components/click/pin-map';

export const metadata: Metadata = {
    title: 'CLICK, a tool changer for robot arms - Ammar J Mahmood',
    description: 'Automatic tool changer that lets robot arms swap grippers and screwdrivers, with cameras that always stay on. Three sizes, from the SO 101 up to cobots, with real CAD, circuit boards and simulations.',
    openGraph: { images: ['https://ammarjmahmood.me/click/hero.webp'] },
};

export default function ClickPage() {
    return (
        <Shell>
            <Title
                name="CLICK"
                line="Automatic tool changer that lets robot arms swap grippers and screwdrivers, with cameras that always stay on."
                status="Ammar J Mahmood, December 2026. Designed and simulated, not built yet."
            />
            <Buttons
                items={[
                    { label: 'Take it apart', href: '#apart' },
                    { label: 'Pins and power', href: '#power' },
                    { label: 'CLICK Twin', href: '/click/twin/' },
                    { label: 'Design files', href: FILES, out: true },
                ]}
            />

            <div className="mt-10">
                <Wide>
                    <Shot name="hero" alt="The arm half of CLICK with its cameras, above a suction gripper, a finger gripper and a screwdriver" />
                </Wide>
            </div>

            <div className="mt-8 space-y-5 text-base leading-7 text-foreground/85">
                <p>
                    A robot arm is usually stuck with one hand. If it has a gripper it can pick things up, but it can&apos;t drive a screw or lift a flat sheet.
                    Changing the tool means someone walks over with a hex key.
                </p>
                <p>
                    CLICK fixes that. One half stays on the arm, the other half goes on every tool. The arm drives to a stand, drops off what it is holding and picks up the next tool.
                    Power and data connect at the same time, so the tool just works.
                </p>
                <p>
                    The cameras live on the arm half and point at the fingertips. Every tool gets them, and the gripper never works blind.
                </p>
            </div>

            <Section title="same idea, three sizes">
                <p>
                    A tiny desk arm and a cobot don&apos;t need the same lock, so there are three sizes. Each one bolts straight to the wrist of the arm it is made for.
                </p>
                <Wide>
                    <Shot name="sizes" alt="CLICK S, M, L and Twin next to each other at the same scale" note="S, M, L and Twin at the same scale." />
                </Wide>
                <Table
                    head={['', 'S', 'M', 'L']}
                    rows={[
                        ['Made for', 'SO 101 and SO 100', 'Seeed Studio reBot B601', 'Cobots like the UR5e'],
                        ['Bolts to', '4 M3 screws, 14 mm circle', 'M3 screws, 27 mm circle', 'ISO 9409 flange, 4 M6 screws, 50 mm circle'],
                        ['How it locks', 'Twist, using the arm’s own wrist', '6 steel balls, small motor', '6 steel balls, small motor'],
                        ['Pins', '6', '16', '16'],
                        ['Power', 'Same as the arm’s servos', '24 V, 3.9 A', '24 V, 3.9 A'],
                        ['Data', 'Servo bus', 'CAN, fast line, sensor line', 'CAN, fast line, sensor line'],
                        ['Cameras', 'One small camera', 'Depth and mono', 'Depth and mono'],
                        ['Weight on the arm', '40 g', '0.63 kg', '1.26 kg'],
                        ['Weight on each tool', '30 g', '0.23 kg', '0.48 kg'],
                        ['Made from', '3D printed', '3D printed with steel lock parts', 'Aluminium with steel lock parts'],
                    ]}
                />
                <p className="text-sm text-muted-foreground">
                    Weights come from the CAD and include the cameras, but not the cables. M takes about 0.9 kg out of the 1.5 kg the reBot B601 DM can lift, so tools for it have to be light.
                </p>
            </Section>

            <Section title="on real arms">
                <Clip name="swap_so101" alt="An SO 101 arm twisting off a small gripper and picking up a small screwdriver" note="S on the SO 101. No extra motor. The stand holds the tool still and the wrist turns 40 degrees." />
                <Clip name="swap_rebot" alt="A Seeed Studio reBot arm swapping a gripper for a screwdriver at a stand" note="M on the Seeed Studio reBot B601 DM. The RS version of that arm runs on 48 V, so there CLICK needs its own 24 V supply." />
                <Clip name="swap_ur5e" alt="A UR5e arm next to a conveyor swapping a gripper for a screwdriver at a stand" note="L on a UR5e beside a conveyor. Dropping one tool and locking the next takes about 5 seconds." />
                <p>
                    These are not just drawn. Each arm is the maker&apos;s own model running in MuJoCo, and the arm really has to reach every point with the tool facing down.
                    Joint loads below come from the same runs.
                </p>
            </Section>

            <Section title="the hands">
                <Table
                    head={['Tool', 'What it uses', 'How it talks']}
                    rows={[
                        ['Finger gripper', '24 V', 'CAN for open, close and force'],
                        ['Suction gripper', '24 V, with its own small vacuum pump', 'CAN, or the fast line to grab at an exact moment'],
                        ['Screwdriver', '24 V', 'CAN for speed and torque'],
                        ['Your own', 'Any of the above', 'Bolt it to the tool plate and plug into one 8 pin connector'],
                    ]}
                />
                <p>
                    Every tool plate has a chip with its own serial number. When a tool locks on, the arm reads the number and knows what it is holding.
                </p>
            </Section>

            <Section id="eyes" title="the eyes">
                <Wide>
                    <Shot name="eyes" alt="CLICK L holding a block with a gripper, with lines showing where the two cameras look" note="Two cameras next to each other, both looking between the fingers." />
                </Wide>
                <p>
                    A camera by itself can&apos;t pick anything up, and a gripper by itself can&apos;t see. So the cameras are not a tool you swap. They are bolted to the arm half and see every tool do its job.
                </p>
                <Table
                    head={['Camera', 'What it is for', 'Size used']}
                    rows={[
                        ['Depth', 'Finding a part and how far away it is, like in a bin or on a table', 'About the size of a RealSense D405'],
                        ['Mono', 'Sharp black and white pictures of parts moving on a belt, and reading codes', '29 mm cube with a small lens'],
                    ]}
                />
                <p>
                    I checked the view with the real shapes. On L and M the depth camera sees 95 percent of the space between the fingers and the mono camera sees all of it. On every arm I ran the full swap and the cameras never touch the arm.
                </p>
                <p>
                    This also keeps the hard part out of the pins. A depth camera needs USB 3, which is too fast for spring pins, so its cable runs up the arm and never gets unplugged.
                </p>
            </Section>

            <Section id="lock" title="how it locks">
                <Clip name="lock" alt="Cutaway of the lock. The steel plunger drops, the orange balls move in and the arm half lifts off the tool" note="Cut in half. The balls are painted orange so you can see them. In real life they are plain steel." />
                <Steps
                    items={[
                        'The nose on the arm half goes into the ring on the tool half.',
                        'A spring pushes a steel plunger up behind six balls.',
                        'The balls get pushed out into a groove in the ring. Now the tool can’t come off.',
                        'To let go, a small motor pushes the plunger down 7 mm. The balls fall back in and the arm lifts away.',
                    ]}
                />
                <p>
                    If the power goes out, nothing moves. The plunger has a shallow taper, so pulling on the tool can&apos;t push it back. The spring only keeps it snug.
                </p>
                <p>
                    Two steel pins line the halves up and take the twist, so the screwdriver doesn&apos;t load the balls.
                </p>
                <Wide>
                    <Shot name="faces" alt="The two faces that meet: the tool face with a ring and gold pads, and the arm face with a nose, balls and spring pins" note="The two faces that meet. Tool on the left, arm on the right." />
                </Wide>
            </Section>

            <Section id="power" title="pins and power">
                <PinMap />
                <Table
                    head={['Pins', 'Name', 'Job']}
                    rows={[
                        ['3, 4, 11, 12', '24 V', 'Power for the tool, shared by four pins'],
                        ['2, 5, 10, 13, 15', 'Ground', 'Return path'],
                        ['6, 14', 'CAN H and CAN L', 'Commands and status'],
                        ['7', 'Fast', 'Trigger line straight from the conveyor or photo eye to the tool. The mono camera uses the same trigger'],
                        ['9', 'Sensor', 'A switch or sensor on the tool, straight to the robot input'],
                        ['8', 'Tool ID', 'Serial number chip'],
                        ['1, 16', 'Loop', 'Proves the tool is fully on'],
                    ]}
                />
                <p>
                    The main trick is the loop. Pins 1 and 16 are 0.6 mm shorter than the rest, so they touch last and let go first. The 24 V switch only turns on when that loop is closed.
                    It is wired in hardware, so a software bug can&apos;t put power on open pins. If a tool ever comes off early, the loop opens and the power is cut before the 24 V pins let go.
                </p>
                <p>
                    Power then ramps up over 5 ms. Without that, the capacitor on the tool would pull hundreds of amps for a moment, which can burn the gold off the pins.
                </p>
                <Table
                    head={['Power path', '']}
                    rows={[
                        ['Input', '24 V from the robot, 5 A fuse, surge clamp'],
                        ['Switch', 'TPS26631 with a hard limit at 3.9 A, about 93 W'],
                        ['Turns on between', '18 V and 30 V'],
                        ['Pins', 'Rated 2 A each and 1 million presses, four carry the 24 V'],
                        ['Lock motor', 'DRV8871 driver, limited to 2.1 A'],
                        ['Brain', 'Seeed Studio XIAO ESP32 S3 in a socket'],
                    ]}
                />
            </Section>

            <Section id="boards" title="the boards">
                <Wide>
                    <Shot name="boards" alt="Render of the robot board and both sides of the tool board" note="Robot board at the back, then the top and bottom of the tool board." />
                </Wide>
                <p>
                    There are four boards. M and L share a robot board and a tool board, both 84 by 36 mm with four copper layers. S has two round ones, about the size of a coin.
                    All four pass the KiCad rule check with zero errors, and the boards match the circuit on every net.
                </p>
                <ul className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                    {[
                        ['Robot board schematic', '/click/robot_board.pdf'],
                        ['Tool board schematic', '/click/tool_board.pdf'],
                        ['S robot board schematic', '/click/mini_robot_board.pdf'],
                        ['S tool board schematic', '/click/mini_tool_board.pdf'],
                    ].map(([label, href]) => <li key={href}><A href={href}>{label}</A></li>)}
                    <li><A href={`${FILES}/pcb`}>KiCad files, gerbers and parts lists</A></li>
                </ul>
            </Section>

            <Section id="apart" title="take it apart">
                <Wide>
                    <ClickViewer />
                </Wide>
            </Section>

            <Section id="belt" title="on a conveyor">
                <p>
                    A swap takes about 5 seconds. On a moving belt that is a long time, so I simulated a belt with two kinds of parts, where 3 in 10 need the second tool.
                </p>
                <BeltChart view="batch" />
                <p>
                    If parts come in groups, CLICK is great. With 25 of the same part in a row it picks 98 percent of them.
                    If every part is random it spends all its time swapping and does worse than an arm with one fixed tool.
                </p>
                <p>
                    So for sorted parts use CLICK, and for mixed parts use <A href="/click/twin/">CLICK Twin</A>, which carries two tools and flips between them in under a second.
                </p>
                <p>
                    The fast pin matters here too. A belt at 0.5 m per second moves 10 mm in the time a Wi Fi message takes. Over CAN it moves about 0.5 mm. On the fast pin it moves 0.015 mm.
                </p>
                <p className="text-sm text-muted-foreground">
                    Simulated for 30 minutes at a time, 8 runs per point, belt at 0.15 m per second, 0.8 m of reach, 1.6 seconds per pick. The message delays are typical values I assumed, not measured.
                </p>
            </Section>

            <Section title="what the numbers say">
                <Table
                    head={['Check', 'Result', 'Room to spare']}
                    rows={[
                        ['L lock, 2.4 kg tool, hard stop at 1.5 g', '156 N on the balls', '12 times before a ball dents the steel. 4 times if only two balls touch'],
                        ['M lock, 0.6 kg tool, stop at 1 g', '30 N on the balls', '37 times'],
                        ['Screwdriver at 5 Nm on L', '69 N on each steel pin', 'Barely loaded'],
                        ['Busiest power pin at 3.9 A', '1.96 A in 99 of 100 cases', 'Rated for 2 A, 2.2 A at worst'],
                        ['UR5e, busiest joint in a swap', '37 percent of its limit', 'With a 2.4 kg tool'],
                        ['reBot, busiest joint in a swap', '39 percent of its limit', 'With a 0.6 kg tool'],
                        ['SO 101, busiest joint in a swap', '22 percent of its limit', 'With a 110 g tool'],
                        ['Lock motor', '15 to 22 mNm to let go', '0.9 seconds at 700 rpm'],
                    ]}
                />
                <p>
                    The simulations changed the design. The first power limit was 4.5 A, and the pin check showed one pin could go past its rating, so I dropped it to 3.9 A.
                    M was also far too heavy at first, so it went from metal to printed parts. The first camera spot could only see about 75 percent of the space between the fingers, so I moved the cameras lower and further out.
                </p>
                <p>
                    I also checked every part against every other part, locked and unlocked. Nothing hits anything except the balls, which press lightly into the ring on purpose.
                </p>
            </Section>

            <Section title="putting it together">
                <Clip name="build" alt="All the parts of CLICK L coming together into one unit" />
                <Steps
                    items={[
                        'Put the six balls into the nose from the inside. The holes are a bit smaller on the outside, so they can’t fall out.',
                        'Drop in the spring and then the plunger, which holds the balls in place.',
                        'Thread the brass nut onto the motor screw, then slide the motor and its mount in from the top.',
                        'Screw the robot board into its pocket, put the pin cover on and plug in the motor.',
                        'Bolt the round plate to the arm, then the body to the plate.',
                        'Bolt the camera bracket to the side and run the camera cables up the arm.',
                        'On the tool side, bolt in the steel ring, screw in the tool board and bolt on your tool.',
                    ]}
                />
                <Shot name="mini" alt="CLICK S, one closed with a gripper and one open to show the twist lock" note="S is simpler. Two printed halves, two round boards and two small balls that click when it is home." />
            </Section>

            <Section title="not proven yet">
                <Points
                    items={[
                        'Nothing here has been built. Every number is from CAD, a data sheet or a simulation.',
                        'The strength numbers need a hardened steel ring and plunger. Soft steel would dent much sooner.',
                        'I still have to test the power switch pins and the current reading on a real board.',
                        'The printed M body has not been checked for bending.',
                        'On S the servo power is live while the pins touch. Stop the servos before a swap.',
                        'The tools in the pictures are simple stand ins to show size and shape. They are not finished designs.',
                        'The camera weights and sizes are close guesses for common parts. The cameras still need to be aimed and calibrated on a real arm.',
                        'I have not checked it against any safety standard for working next to people.',
                    ]}
                />
            </Section>

            <Section title="files and credits">
                <p>
                    CAD is written in Python with build123d. The boards are KiCad, the arms run in MuJoCo and the pictures are Blender.
                    It is all in <A href={FILES}>one folder on GitHub</A>, including the STEP files, gerbers, parts lists and every simulation script.
                </p>
                <p>
                    Arm models: <A href="https://github.com/TheRobotStudio/SO-ARM100">SO 101 by The Robot Studio</A>, <A href="https://github.com/Seeed-Projects/reBot-DevArm">reBot by Seeed Studio</A>, and
                    the <A href="https://github.com/google-deepmind/mujoco_menagerie">UR5e from MuJoCo Menagerie</A>. They are only used in the pictures and simulations, and none of their files are copied here.
                </p>
                <p>
                    The way this page is laid out was inspired by <A href="https://olga.hronk.ca/">OLGA</A>.
                </p>
            </Section>
        </Shell>
    );
}
