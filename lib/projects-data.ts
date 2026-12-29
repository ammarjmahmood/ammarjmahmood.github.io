export type ProjectType = 'Mechanical' | 'Electrical' | 'Software' | 'Machine Learning' | 'Web Design' | 'Publications' | 'All';

export interface Project {
    id: string;
    slug: string;
    title: string;
    shortDescription: string;
    fullDescription: string;
    thumbnail: string;
    previewMedia?: string; // GIF or video for hover effect
    videoUrl?: string; // YouTube or local video URL
    videoPoster?: string;
    detailImages: string[];
    type: ProjectType[];
    tags: string[];
    date: string;
    thumbnailAlignment?: 'top' | 'center' | 'bottom' | 'left' | 'right';
    githubUrl?: string;
    liveUrl?: string;
    learnMoreUrl?: string;
    pageUrl?: string;
    isPrivate?: boolean;
    achievements?: string[];
    technicalStack: string[];
    relatedProjects?: string[]; // Array of project IDs

    // New fields for enhanced project pages
    role?: string; // Designer, Developer, Team Lead, etc.
    duration?: string; // Project timeline
    scope?: string; // Brief scope description
    sections?: {
        overview?: string;
        mechanicalDesign?: string;
        electricalDesign?: string;
        softwareArchitecture?: string;
        results?: string;
    };
}

export const projects: Project[] = [
    {
        id: '40',
        slug: 'click-tool-changer',
        title: 'CLICK',
        shortDescription: 'Automatic tool changer that lets robot arms swap grippers and screwdrivers, with cameras that always stay on. Three sizes, from the SO 101 up to cobots, plus a twin head for conveyors.',
        fullDescription: `CLICK lets a robot arm change its own hand. One half stays on the arm and the other half goes on every tool, so the arm can drive to a stand, drop a gripper and pick up a screwdriver. Power and data connect at the same time. A depth camera and a mono camera stay on the arm half, so every tool can see what it is doing.

There are three sizes, for the SO 101, the Seeed Studio reBot and cobots like the UR5e. CLICK Twin carries two tools at once and flips between them in under a second for mixed parts on a moving conveyor.

It is designed and simulated, not built yet.`,
        thumbnail: '/click/hero.webp',
        thumbnailAlignment: 'center',
        pageUrl: '/click/',
        detailImages: ['/click/hero.webp', '/click/sizes.webp', '/click/boards.webp', '/click/twin.webp'],
        type: ['Mechanical', 'Electrical', 'Software'],
        tags: ['Robotics', 'Tool Changer', 'End Effector', 'PCB Design', 'KiCad', 'CAD', 'MuJoCo', 'Simulation', 'SO 101', 'reBot', 'UR5e'],
        date: '2026',
        githubUrl: 'https://github.com/ammarjmahmood/ammarjmahmood.github.io/tree/main/hardware/click',
        technicalStack: ['build123d', 'KiCad', 'Python', 'MuJoCo', 'Blender', 'ESP32 S3', 'CAN'],
        role: 'Designer',
        duration: '2026',
        scope: 'Mechanical design, circuit boards and simulation',
        relatedProjects: ['38', '10'],
        achievements: ['Designed and simulated'],
    },
    {
        id: 'trace',
        slug: 'trace',
        title: 'TRACE — An Adaptive Grip for Force Capture',
        shortDescription: 'A reusable grip that molds around a charging handle, a key or a tool. Explore the mechanism in 3D and compare the forces of seating, hitting a rim and turning.',
        fullDescription: 'TRACE is a handheld and robot-mounted design study for recording force, torque and motion during insertion tasks. Its interactive viewer pairs parametric CAD with two camera perspectives and synthetic force traces.',
        thumbnail: '/trace/media/hero.png',
        previewMedia: '/trace/media/robot.png',
        videoUrl: '/trace/media/demo.mp4',
        videoPoster: '/trace/media/shot0.webp',
        detailImages: [
            '/trace/media/hero.png',
            '/trace/media/charge.png',
            '/trace/media/robot.png',
            '/trace/media/gap.png',
            '/trace/media/pinentry.png',
            '/trace/media/overview.png',
        ],
        type: ['Mechanical', 'Software'],
        tags: ['Robotics', 'Granular Jamming', 'Force Sensing', 'Parametric CAD', '3D Visualization'],
        date: '2026',
        liveUrl: '/trace/',
        githubUrl: 'https://github.com/ammarjmahmood/TRACE',
        technicalStack: ['build123d CAD', 'Python', 'Three.js', 'JavaScript', 'Six-axis force and torque sensor'],
        role: 'Mechanical Designer & Developer',
        scope: 'Tool design, parametric CAD and interactive visualization',
        relatedProjects: ['29', 'demo-driven-panda'],
        sections: {
            overview: `What changes when a key catches the edge of a slot instead of sliding in? A camera can show where the key is, but the load at the handle tells a different part of the story. I designed TRACE to explore how to capture both, whether a person or a robot guides the tool.

In the live demo, seat the key before turning it. Then try the two locating pins. One leads the other by 6 mm, so the first can enter while the second is still misaligned.`,
            mechanicalDesign: `Two sliding supports carry soft pouches filled with loose grains. With the pouches vented, the skins conform to the housing. Drawing out air stiffens the pads through granular jamming. A smaller pair grips the wide end of a key, leaving its blade exposed.

A six-axis sensor sits between the grip and the handles or robot wrist. An adjustable side camera looks across the point of contact. A second camera on the bench gives an independent view of the approach.`,
            softwareArchitecture: `I used build123d to generate the assemblies and Three.js to show the same geometry from each camera. The plots use synthetic examples to show how a straight push can create a moment at an offset wrist. A Python recorder pairs two USB camera streams with force samples on one host clock. I tested the data path with virtual cameras and simulated sensor packets. You can open a local CSV in the browser.`,
            results: `All 20 STEP assemblies reopened as valid solids. I checked 24 key positions and 12 two-pin positions for geometric interference. These are CAD checks. The next physical tests would measure slip under axial load, rotation under torque and how the pads behave if vacuum is lost.`
        }
    },
    {
        id: '38',
        slug: 'seeed-rebot-bimanual-pouring',
        title: 'Seeed Studio reBot — Bimanual Water Pouring Policy',
        shortDescription: 'A trained bimanual imitation-learning policy running on a dual-arm Seeed Studio reBot rig to pick up a water bottle and pour into a glass, shown side by side with a synchronized physics simulation replay.',
        fullDescription: `Deployed a trained bimanual imitation-learning policy on a dual-arm Seeed Studio reBot platform to perform a coordinated liquid pouring task. One arm grasps and lifts a plastic water bottle while the opposing arm grips and positions a glass, bringing the spout cleanly over the rim to pour without spilling.

To validate trajectories and inspect contact alignment in detail, the exact same dual-arm rollout is replayed in lockstep inside a physics simulation alongside the physical robot footage, tracking each phase of the task from pick-up through pouring and half-speed replay.`,
        thumbnail: '/seeed-rebot-pouring-thumbnail.webp',
        thumbnailAlignment: 'center',
        videoUrl: 'https://www.youtube.com/watch?v=eNTnlSjK7YY',
        detailImages: ['/seeed-rebot-pouring-thumbnail.webp'],
        type: ['Machine Learning', 'Software', 'Mechanical'],
        tags: ['Robotics', 'Imitation Learning', 'Bimanual Manipulation', 'Seeed Studio', 'reBot', 'Simulation', 'Dual-Arm', 'Robot Learning'],
        date: '2026',
        technicalStack: ['Python', 'Imitation Learning', 'Bimanual Control', 'Seeed Studio reBot', 'Physics Simulation', 'Robot Kinematics'],
        role: 'Robotics & ML Engineer',
        duration: '2026',
        scope: 'Bimanual Policy Training + Dual-Arm Hardware Deployment + Real-to-Sim Replay',
        relatedProjects: ['37', '10'],
        achievements: [
            'Trained and deployed a bimanual imitation-learning policy coordinating two Seeed Studio reBot arms simultaneously.',
            'Executed coordinated dual-arm bottle grasping, alignment over a held glass, and controlled water pouring on real hardware.',
            'Built synchronized real-robot and physics-simulation playback of the same rollout with task-phase tracking and half-speed inspection.'
        ],
        sections: {
            overview: `Coordinated liquid pouring is a demanding test for bimanual manipulation: both arms must grasp their respective objects cleanly, meet in a shared workspace without colliding, and modulate wrist tilt smoothly as the center of mass shifts. This project runs a trained imitation-learning policy on a dual-arm Seeed Studio reBot setup and pairs physical execution with a synchronized physics-simulation replay of the identical recording.`,
            softwareArchitecture: `The imitation-learning policy maps observations to synchronized dual-arm joint and gripper commands across sequential manipulation phases (pick up, align, and pour). Joint trajectories recorded during hardware rollouts are streamed directly into a matching bimanual simulation model so real-world contact behavior, bottle tilt angle, and timing can be audited side by side at both real-time and half-speed playback.`,
            results: `Demonstrated clean end-to-end bimanual water pouring from a bottle into a glass on the physical dual-arm Seeed Studio reBot rig, verified frame-for-frame against the synchronized simulation replay.`
        }
    },
    {
        id: '41',
        slug: 'open-tinypod',
        title: 'Open-tinyPod — iPod-Style Case for Apple Watch',
        shortDescription: 'An open source, parametric case that puts an Apple Watch in a classic iPod shape. The scroll wheel is designed to turn the Digital Crown through a printed TPU belt, with no electronics, screws or glue.',
        fullDescription: `Open-tinyPod is a 3D-printable case that turns an Apple Watch into a pocket-sized, iPod-style player. Turning the front wheel drives a small gear, a shaft and a flexible TPU belt that wraps around the watch's Digital Crown.

The belt-drive version has seven parts: six in PETG and one TPU belt. It comes in three sizes, for the Series 9 45 mm and the Series 10 42 mm and 46 mm.

It is a work in progress. The parts have been checked for collisions in CAD, but the design has not been confirmed by a test print yet.`,
        thumbnail: '/open-tinypod-thumbnail.webp',
        thumbnailAlignment: 'center',
        detailImages: [
            '/open-tinypod-thumbnail.webp',
            '/open-tinypod-drive.webp',
            '/open-tinypod-exploded.webp',
            '/open-tinypod-rear.webp',
        ],
        type: ['Mechanical'],
        tags: ['3D Printing', 'CadQuery', 'Parametric CAD', 'Apple Watch', 'Open Source', 'PETG', 'TPU', 'Product Design'],
        date: '2026',
        githubUrl: 'https://github.com/ammarjmahmood/open-tinypod',
        technicalStack: ['CadQuery', 'Python', '3D Printing', 'PETG', 'TPU'],
        role: 'Mechanical Designer',
        duration: '2026',
        scope: 'Parametric CAD + Automated Interference Checks',
        relatedProjects: ['39'],
        achievements: [
            'Designed, not test printed yet',
            'Reduced the drive to one gear mesh and one belt, with seven parts in total.',
            'Generated three watch sizes from one CadQuery script, with automated collision checks between the parts.',
        ],
        sections: {
            overview: `The case holds the watch upside down so its Digital Crown lines up with the drive on the left side. A cutout in the back leaves room for the magnetic charger.`,
            mechanicalDesign: `A 24-tooth face gear on the back of the scroll wheel turns a 9-tooth pinion. The pinion sits on a horizontal shaft that runs through the center post to a belt pulley, and the belt loops from the pulley onto the crown. The two shells snap together, and the parts are designed to print without supports.`,
            results: `The CadQuery source, STL files and STEP assemblies are on GitHub under the MIT license. The next step is a test print to check the fit and the feel of the wheel.`
        }
    },
    {
        id: '39',
        slug: 'ridge-airtag-wallet-3dprint',
        title: '3D-Printed Ridge-Style Wallet — AirTag, Hidden Keyfob & PETG Money Clip',
        shortDescription: 'A parametric CadQuery redesign of a Ridge-style wallet with a captive watch-bezel Apple AirTag mount, a 100% hidden RFID keyfob pocket, and a print-on-side PETG compliant money clip, sliced for a single 2-color Bambu P1S AMS plate.',
        fullDescription: `Redesigned an open-source Ridge-style minimalist wallet from the ground up in parametric CadQuery to hold up to 10 cards, an Apple AirTag, a hidden RFID keyfob, and either a modular cash strap or a 3D-printed compliant money clip—all without adhesives, rattling parts, or print supports.

The Apple AirTag sits inside a captive watch-bezel aperture (32.70 mm internal cavity stepped to a 26.20 mm chamfered front window) verified to 0.0000 mm³ geometric interference against a 31.90 × 8.00 mm AirTag. An apartment RFID keyfob drops into a 5.20 mm blind pocket sealed beneath a solid 2.50 mm exterior wall so nothing shows from outside.

The entire build—including a print-on-side Bambu PETG leaf-spring money clip with an interlocking pull-out keyway—was sliced from the command line onto a single 2-color Bambu Lab P1S AMS plate using print-by-object scheduling (1 filament swap, 0.12 mm layer height, 4h 12m, 63.6 g PETG), then rendered in Blender Cycles for colorway comparisons and a 360° exploded assembly animation.`,
        thumbnail: '/ridge-airtag-wallet-thumbnail.webp',
        thumbnailAlignment: 'center',
        previewMedia: '/ridge-airtag-wallet-exploded-hero.webp',
        videoUrl: '/ridge-airtag-wallet-exploded.mp4',
        videoPoster: '/ridge-airtag-wallet-exploded-poster.jpg',
        detailImages: [
            '/ridge-airtag-wallet-thumbnail.webp',
            '/ridge-airtag-wallet-moneyclip.webp',
            '/ridge-airtag-wallet-colorways.webp',
            '/ridge-airtag-wallet-exploded-hero.webp',
            '/ridge-airtag-wallet-cross-sections.webp',
        ],
        type: ['Mechanical'],
        tags: ['3D Printing', 'CadQuery', 'Parametric CAD', 'Blender', 'Bambu Lab P1S', 'PETG', 'Product Design', 'AirTag', 'Compliant Mechanism'],
        date: '2026',
        githubUrl: 'https://github.com/ammarjmahmood/ridge-airtag-wallet-3dprint',
        technicalStack: ['CadQuery', 'Python', 'Blender (Cycles)', 'Bambu Studio CLI', 'Bambu Lab P1S AMS', 'PETG', '3D Printing'],
        role: 'Mechanical Designer',
        duration: '2026',
        scope: 'Parametric CAD + Automated Interference Checks + Cycles Rendering + Bambu P1S Slicing',
        relatedProjects: ['36', '3'],
        achievements: [
            'Engineered a captive watch-bezel AirTag mount (32.70 mm cavity, 26.20 mm chamfered front aperture) with 0.0000 mm³ verified interference.',
            'Integrated a 100% hidden blind RFID keyfob pocket (5.20 mm deep beneath a 2.50 mm solid outer wall) and a clamped 1.05 mm ribbed elastic T-channel.',
            'Designed a print-on-side Bambu PETG compliant leaf-spring money clip with an interlocking keyway so spring flexure aligns with continuous filament extrusions rather than layer lines.',
            'Sliced a single-plate 2-color Bambu P1S AMS print-by-object job (0.12 mm layers, 1 AMS swap, 4h 12m, 63.6 g PETG) with flush 90° M2 countersinks and Voron-style stepped bridge nut pockets.',
            'Rendered studio views, a 3-colorway Black & White comparison, and a 48-frame 360° exploded assembly animation in Blender Cycles on Apple Silicon.'
        ],
        sections: {
            overview: `This project upgrades a classic 3D-printed Ridge-style wallet into a fully parametric, hardware-verified daily carry with integrated Apple AirTag tracking, a concealed RFID access fob, and interchangeable cash-strap or printed PETG money-clip backplates. Every dimension, screw clearance, and pocket wall thickness is driven from a single CadQuery script with automated boolean interference verification.`,
            mechanicalDesign: `Seven flush M2×8 flat-head countersunk screws bolt through the outer plates into recessed captive M2 hex nut pockets built with Voron-style stepped double bridges so they print cleanly with zero supports. The inner plates mirror symmetrically around a clamped 1.05 mm ribbed elastic T-channel that eliminates elastic slip. For cash carry, the backplate swaps between a slim profile paired with a chamfered cash-strap plate and a slotted backplate that locks onto a print-on-side PETG compliant spring clip, orienting continuous extrusion walls along the bending plane for long fatigue life.`,
            results: `Published the complete parametric CadQuery source, production STLs/STEPs, verified Amazon Canada hardware BOM, Blender Cycles renders, 360° exploded animation, and a ready-to-print 1-plate Bambu Lab P1S AMS .3mf profile on GitHub.`
        }
    },
    {
        id: '36',
        slug: 'muse-home',
        title: 'Muse Home — A Smart Speaker for Meta\'s Muse Agent',
        shortDescription: 'A 3D-printed smart speaker that brings Meta\'s Muse agent onto the kitchen counter or the wall: a wake word, timers, lists, music, smart home and 3D-printer alerts, with an optional iPhone dock that becomes an animated screen.',
        fullDescription: `Muse Home is a voice-first smart speaker built around Meta's Muse agent, designed to replace a Google Home or HomePod for people who already use Muse. You say the wake word and talk; it answers out loud. Drop an iPhone 16 Pro Max into the angled face and it becomes a screen: a StandBy-style clock with a living orb, lists, timers, approvals, synced Spotify lyrics, and a live view of Muse clicking through websites when it does computer use.

I designed the enclosure in CadQuery as a single soft shell with a 660-hole grille, a 30° phone cradle with an eject mechanism, keys that press through the base, and keyhole slots so it hangs on two screws like a clock. Every revision runs an automated interference check between the shell and everything inside it, then gets sliced for a Bambu P1S from the command line.

The software runs on the device: an on-device wake word and speech-to-text, a display hub that drives the phone over WebSockets, and a set of Muse commands for timers and alarms that ring, reminders, weather, a morning briefing, Spotify, Home Assistant and Bambu printer status. It keeps working by voice with no phone docked.

The launch site (muse-home.vercel.app) shows the real CAD model in WebGL, driven by scroll, with Blender renders and a launch film rendered from the same geometry.`,
        thumbnail: '/muse-home-thumbnail.webp',
        thumbnailAlignment: 'center',
        previewMedia: '/muse-home-hero.webp',
        videoUrl: '/muse-home-launch.mp4',
        videoPoster: '/muse-home-launch.jpg',
        detailImages: [
            '/muse-home-hero.webp',
            '/muse-home-wall.webp',
            '/muse-home-office.webp',
            '/muse-home-living.webp',
            '/muse-home-screen.webp',
            '/muse-home-computer-use.webp',
        ],
        type: ['Mechanical', 'Electrical', 'Software', 'Web Design'],
        tags: ['Smart Speaker', 'Voice Assistant', 'AI Agent', 'Meta Muse', '3D Printing', 'CadQuery', 'Blender', 'WebGL', 'Product Design', 'Home Automation'],
        date: '2026',
        liveUrl: 'https://muse-home.vercel.app',
        isPrivate: true,
        technicalStack: ['CadQuery', 'Blender (Cycles)', 'Bambu Studio CLI', 'Python', 'aiohttp / WebSockets', 'openWakeWord', 'faster-whisper', 'Piper TTS', 'SwiftUI', 'Three.js', 'GSAP', 'Vercel'],
        role: 'Product Designer & Engineer',
        duration: '2026',
        scope: 'Enclosure CAD + Embedded Voice Software + iOS Display App + Launch Site',
        achievements: [
            'Designed a one-piece printable enclosure with a phone cradle, eject mechanism, press-through keys and built-in keyhole wall mounting, with automated interference checks on every revision.',
            'Built an on-device voice pipeline (wake word, speech-to-text, spoken replies) that talks to Meta\'s Muse agent without extra hardware.',
            'Wrote 27 Muse commands: ringing timers and alarms, reminders, lists shared with the household, weather and briefings, Spotify, Home Assistant and Bambu printer alerts.',
            'Animated display for computer use: a cursor that glides to each click, live typing and a step checklist, plus Face ID approvals for purchases.',
            'Launch site with a scroll-driven WebGL model of the real CAD, Blender lifestyle renders and a Cycles-rendered launch film.'
        ],
        sections: {
            overview: `Muse Home puts Meta's Muse agent in a dedicated speaker for the home. It listens for its wake word on the device, sends the request to Muse, and speaks the answer. With a phone docked it adds a screen that shows what Muse is doing; without one, everything still works by voice.`,
            mechanicalDesign: `The enclosure is parametric CadQuery: a single rounded shell, a 30° cradle for the phone with a spring-returned eject button, power and volume keys that press through the base, and two keyhole slots with closed screw-head pockets so it hangs on the wall. The pockets and pads use 45° faces so the shell prints open-bottom down without trapped supports. Each revision is checked for interference against every internal part and sliced for a Bambu P1S across two plates.`,
            softwareArchitecture: `On the device, a voice daemon runs the wake word and speech-to-text locally, streams the request to Muse and speaks the reply sentence by sentence. A small hub owns the display state and pushes it to the docked phone over WebSockets: clock and orb, captions, lists, timers ringing, lyrics synced to Spotify, approval sheets and an animated computer-use view. Muse reaches all of it through custom commands, including Home Assistant control with approval for locks and garage doors, and a Bambu printer bridge that announces finished or failed prints.`,
            results: `A working voice speaker with an optional screen, printable in about 14 hours on a P1S, plus a launch site with live pre-orders at muse-home.vercel.app.`
        }
    },
    {
        id: '33',
        slug: 'purpose-robotics',
        title: 'Purpose Robotics — Semi-Humanoid Robot Under $2,000',
        shortDescription: 'A semi-humanoid robot with dual manipulator arms built for under $2,000, demonstrating autonomous pick-and-place manipulation on a standard tabletop.',
        fullDescription: `Purpose Robotics is a semi-humanoid platform built to prove that capable manipulation hardware doesn't require a six-figure budget. The robot has a torso-mounted head with a status display, dual multi-DOF arms with custom grippers, and an onboard compute stack — the entire build came in under $2,000.

The arms are driven by a chain of servo actuators and 3D-printed structural links, giving the robot a humanoid-like reach and working envelope on a tabletop. A demo task has the robot autonomously picking items and placing them into a bin, exercising the full perception-to-manipulation pipeline on affordable hardware.

To develop and test manipulation behavior without needing hardware access for every iteration, I built a CAD-accurate MuJoCo simulation of the robot: the chassis, telescopic lift, torso, and head imported directly from the Onshape assembly, and the dual arms built from their own URDF and mesh exports so joint limits and mounting geometry match the physical build. The sim runs a scripted bimanual folding task on a simulated T-shirt using MuJoCo's native cloth physics, and exports joint trajectories in the same units and rate limits the real controller expects, so a validated motion can be replayed on hardware.`,
        thumbnail: '/purpose-robotics-thumbnail.webp',
        thumbnailAlignment: 'top',
        previewMedia: '/purpose-robotics-thumbnail.webp',
        videoUrl: '/purpose-robotics-pickplace.mp4',
        detailImages: [
            '/purpose-robotics-thumbnail.webp',
            '/purpose-robotics-fold-demo.mp4',
            'https://youtube.com/shorts/J65X--nGINY',
        ],
        type: ['Mechanical', 'Software', 'Electrical', 'Machine Learning'],
        tags: ['Humanoid Robot', 'Low-Cost Robotics', 'Manipulation', 'Pick and Place', 'Servo Actuators', '3D Printing', 'Startup', 'MuJoCo', 'Cloth Simulation', 'Sim-to-Real'],
        date: '2025',
        technicalStack: ['SolidWorks', 'Python', 'Computer Vision', 'Servo Control', '3D Printing', 'MuJoCo', 'Onshape CAD', 'URDF / MJCF', 'Reinforcement Learning'],
        role: 'Robotics & Mechanical Engineer',
        duration: '2025',
        scope: 'Mechanical Design + Low-Cost Manipulation + Autonomous Pick-and-Place + MuJoCo Simulation',
        relatedProjects: ['29', '30'],
        achievements: [
            'Designed and built a semi-humanoid dual-arm manipulator for under $2,000 in parts.',
            'Demonstrated autonomous pick-and-place from perception through grasp and placement on real hardware.',
            'Built a CAD-accurate MuJoCo digital twin from the robot\'s own Onshape assembly and arm URDFs, down to convex collision geometry decomposed from the real meshes.',
            'Implemented a scripted bimanual cloth-folding task on a simulated garment using MuJoCo\'s native flex solver.',
            'Built a sim-to-real trajectory exporter matching the hardware controller\'s units and rate limits, plus a Gymnasium environment for residual reinforcement-learning refinement of the fold.'
        ],
        sections: {
            overview: `Purpose Robotics set out to answer a simple question: how capable a semi-humanoid manipulator can you build for under $2,000? The result is a torso-and-head platform with dual arms, each with enough degrees of freedom to reach across a tabletop workspace and manipulate everyday objects.`,
            mechanicalDesign: `The chassis, head, and arm links are 3D-printed, keeping structural cost low while allowing rapid iteration on link lengths and joint layouts. Each arm is a chain of servo actuators terminating in a custom gripper, sized to pick up small consumer items reliably.`,
            softwareArchitecture: `Alongside the physical robot, I built a MuJoCo simulation to iterate on manipulation behavior without hardware in the loop for every change. The chassis, telescopic lift, torso, and head come straight from the robot's Onshape CAD; the arms come from their own URDF definitions, with collision geometry generated by decomposing the real meshes into convex pieces rather than approximating them with primitives.

A scripted controller drives both arms through a bimanual fold on a simulated T-shirt, using MuJoCo's flex cloth solver for the garment physics. The same environment is wrapped as a Gymnasium task with domain-randomized actuator offsets, set up to train a residual reinforcement-learning policy on top of the scripted motion. Joint trajectories export in the hardware controller's own units and rate limits, so a validated simulated motion is a direct candidate for hardware replay.`,
            results: `The robot demonstrates autonomous pick-and-place, identifying objects on the table and placing them into a bin without manual teleoperation for each pick — showing that a functional humanoid-style manipulator is achievable well outside typical research-lab budgets.

In simulation, the scripted bimanual fold reliably brings the shirt's hem up onto its shoulder seam and reduces its footprint by roughly a quarter each run. The residual-learning setup is in place and trains against that scripted baseline, but has not yet been shown to beat it — it's an active area of the project rather than a finished result.`
        }
    },
    {
        id: '34',
        slug: 'viam-robot-hackathon-jenga',
        title: 'Viam Robot Hackathon — Fine Motor Skills',
        shortDescription: 'Won the Fine Motor Skills category at Viam\'s 2026 Robot Hackathon, building a robot arcade that lets anyone play Jenga against a robot arm remotely, from anywhere in the world.',
        fullDescription: `Built a robot arcade for Viam's 2026 Robot Hackathon with a three-person team, winning the Fine Motor Skills challenge. The build lets a remote player challenge a robot arm to a game of Jenga over the internet, turning a dexterous manipulation task into something anyone can try from anywhere in the world.

The robot arm handles the fine, precise motions that Jenga demands — identifying individual blocks in the tower, extracting one without toppling the stack, and placing it back on top — all driven through the Viam platform and streamed to a remote player in real time.`,
        thumbnail: '/viam-hackathon-team.webp',
        previewMedia: '/viam-hackathon-team.webp',
        videoUrl: 'https://youtube.com/shorts/GgyeDJ3g36w',
        detailImages: [
            '/viam-hackathon-team.webp',
            '/viam-hackathon-medal.webp',
        ],
        type: ['Mechanical', 'Software', 'Electrical'],
        tags: ['Viam', 'Hackathon', 'Robot Arm', 'Fine Motor Skills', 'Teleoperation', 'Jenga', 'Remote Control'],
        date: '2026',
        technicalStack: ['Viam Platform', 'Robot Arm', 'Computer Vision', 'Python', 'Teleoperation'],
        role: 'Robotics Engineer',
        duration: '2026',
        scope: 'Remote Teleoperation + Dexterous Manipulation + Hackathon Build',
        achievements: [
            'Won the Fine Motor Skills category at Viam\'s 2026 Robot Hackathon.',
            'Built a robot arm system capable of extracting and replacing Jenga blocks without toppling the tower.',
            'Made the demo remotely playable, letting anyone challenge the robot to a game of Jenga from anywhere in the world.'
        ],
        sections: {
            overview: `Viam's 2026 Robot Hackathon challenged teams to build a robot demo around a fine motor skills task. Our team built a robot arcade around a classic dexterity game — Jenga — where the robot arm plays against a remote player.`,
            softwareArchitecture: `The arm runs on the Viam platform, which handles the low-level robot control and exposes the arm remotely so a player anywhere in the world can trigger a move over the internet. Vision and control logic identify which block to extract and guide the arm through the precise, low-tolerance motion needed to pull it free and stack it back on top without collapsing the tower.`,
            results: `The system won the Fine Motor Skills category, judged live at Viam's office in front of the other hackathon teams.`
        }
    },
    {
        id: '37',
        slug: 'rebot-devarm-teleoperation',
        title: 'reBot DevArm Open Source Contribution: Phone and Quest Teleoperation',
        shortDescription: 'Open source teleoperation for the Seeed reBot Arm B601 RS, driven by an iPhone, HEBI Mobile I/O or a Meta Quest and listed in the community contributions of the 4.8k star reBot DevArm project.',
        fullDescription: `reBot DevArm is Seeed Studio's open source robotic arm for developers, with a community contributions section where builders add support for new ecosystems. My contribution there adds teleoperation for the reBot Arm B601 RS from an iPhone, HEBI Mobile I/O and a Meta Quest, so a phone or a VR controller can move the gripper in real time.

Control uses the relative pose mapping from TidyBot++ (CoRL 2024): you move the phone or controller and the gripper follows the change in pose rather than an absolute position, which keeps the motion natural and avoids jumps when you re-grip. The iPhone path is a native SwiftUI and ARKit app, the Quest path uses WebXR passthrough, and HEBI Mobile I/O is supported as a third input.

On the arm side, a 200 Hz MIT mode driver runs with gravity feedforward, and inverse kinematics runs on the official RS URDF with safety interlocks around joint limits. It was tested on a B601 RS arm with an iPhone 16 Pro Max.`,
        thumbnail: '/rebot-devarm-thumbnail.webp',
        thumbnailAlignment: 'center',
        detailImages: ['/rebot-devarm-thumbnail.webp'],
        type: ['Software', 'Electrical'],
        tags: ['Open Source', 'Teleoperation', 'Robot Arm', 'iPhone', 'ARKit', 'Meta Quest', 'WebXR', 'HEBI Mobile I/O', 'Python', 'Seeed Studio'],
        date: '2026',
        githubUrl: 'https://github.com/ammarjmahmood/rebot-phone-teleop',
        learnMoreUrl: 'https://github.com/Seeed-Projects/reBot-DevArm',
        technicalStack: ['Python', 'SwiftUI', 'ARKit', 'WebXR', 'HEBI Mobile I/O', 'Meta Quest', 'URDF', 'Inverse Kinematics'],
        role: 'Open Source Contributor',
        duration: '2026',
        scope: 'Teleoperation Drivers + Mobile and VR Control Apps + Safety Interlocks',
        achievements: [
            'Listed in the community contributions of the Seeed Studio reBot DevArm repository (4.8k stars).',
            'Built a native SwiftUI and ARKit iPhone app plus WebXR passthrough on Meta Quest and HEBI Mobile I/O input to drive one arm.',
            'Mapped phone and controller motion to the gripper with the relative pose mapping from TidyBot++ (CoRL 2024).',
            'Wrote a 200 Hz MIT mode driver with gravity feedforward and IK on the official RS URDF, with safety interlocks.',
            'Tested on a reBot Arm B601 RS with an iPhone 16 Pro Max.'
        ],
        sections: {
            overview: `The reBot DevArm project invites the community to add support for new ecosystems. This contribution makes the B601 RS arm controllable from hardware people already have: a phone, a HEBI Mobile I/O device or a Meta Quest.`,
            softwareArchitecture: `Each input device streams its pose to the controller. A relative pose mapping from TidyBot++ turns changes in that pose into gripper targets, inverse kinematics on the official RS URDF turns those into joint targets, and a 200 Hz MIT mode driver with gravity feedforward sends them to the motors. Safety interlocks sit between the mapping and the driver.`,
            results: `The integration is listed in the reBot DevArm community contributions and was tested end to end on a B601 RS arm with an iPhone 16 Pro Max.`
        }
    },
    {
        id: 'gz-sim-contributions',
        slug: 'gazebo-gz-sim-contributions',
        title: 'Gazebo gz-sim Open Source Contributions',
        shortDescription: 'Three merged pull requests to the Gazebo simulator (gz-sim): two test refactors that read the entity component manager directly with EcmScope, and a fix for the nightly docker build.',
        fullDescription: `gz-sim is the simulator at the center of Gazebo, the open source robotics simulation project. I have three merged pull requests there.

Two are part of a test cleanup tracked in issue 4178. They replace relay systems in the tests with EcmScope, so each test runs the server and then reads the entity component manager directly. The third is a bug fix: the nightly docker image build was failing on every push to main because a script still used apt-key, which is no longer supported.`,
        thumbnail: '/gz-sim-thumbnail.webp',
        thumbnailAlignment: 'center',
        detailImages: ['/gz-sim-thumbnail.webp'],
        type: ['Software'],
        tags: ['Open Source', 'Gazebo', 'gz-sim', 'C++', 'Simulation', 'Testing', 'Docker', 'Robotics'],
        date: '2026',
        githubUrl: 'https://github.com/gazebosim/gz-sim/pulls?q=is%3Apr+author%3Aammarjmahmood+is%3Amerged',
        learnMoreUrl: 'https://github.com/gazebosim/gz-sim',
        technicalStack: ['C++', 'Gazebo', 'gz-sim', 'Entity Component Manager', 'Docker'],
        role: 'Open Source Contributor',
        duration: '2026',
        scope: 'Test Refactors + CI Fixes',
        achievements: [
            'Pull request 4381 merged: Fix the nightly docker build, replace apt-key with a signed-by keyring.',
            'Pull request 4275 merged: Use EcmScope in imu and performer_detector tests.',
            'Pull request 4263 merged: Use EcmScope in altimeter test.',
            'Replaced relay systems in three tests with EcmScope and direct reads of the entity component manager.'
        ],
        sections: {
            overview: `Contributions to Gazebo's gz-sim, the simulator at the heart of the Gazebo project. The test refactors are part of issue 4178, which aims for simpler tests that read simulation state directly instead of recording it through relay systems.`,
            softwareArchitecture: `In the refactored tests, the server runs first and the test then reads the entity component manager through EcmScope. This covers the altimeter test, the ModelFalling test of the imu system and the HandlesRemovedParentModel test of the performer detector.`,
            results: `All three pull requests were reviewed and merged into the main branch of gazebosim/gz-sim. The docker fix unblocked the nightly image build workflow, which had been failing on every push to main.`
        }
    },
{
        id: 'kiwi-fr5-mujoco',
        slug: 'kiwi-fr5-mujoco-simulation',
        title: 'MuJoCo — Fairino FR5 & NACS Charging Simulation',
        shortDescription: 'A CAD-based EV charging simulation for testing the Fairino FR5 arm, synthetic stereo-camera perception, and NACS charging approaches without needing the physical robot for every iteration.',
        fullDescription: `Built a MuJoCo simulation environment for Kiwi Charge to bring robot development off the hardware and into a repeatable local workflow. The scene combines a Fairino FR5 cobot on the mobile charging platform, an underground parking garage with Tesla vehicles, and NACS connector and inlet geometry.

Integrated the robot CAD, custom flange, wrist-mounted ZED camera, and charging tool with the perception and control workflow. Synthetic camera frames make it possible to inspect charge-port detection alongside the arm's motion and iterate on the charging approach in simulation.`,
        thumbnail: '/kiwi-fr5-mujoco-card.webp',
        videoPoster: '/kiwi-fr5-mujoco-poster.webp',
        videoUrl: '/kiwi-fr5-mujoco-demo.mp4',
        detailImages: [],
        type: ['Mechanical', 'Software', 'Machine Learning'],
        tags: ['MuJoCo', 'Fairino FR5', 'NACS', 'ROS 2', 'Computer Vision', 'Robot Simulation'],
        date: '2026',
        technicalStack: ['MuJoCo', 'Python', 'ROS 2', 'Fairino FR5', 'URDF / MJCF', 'STEP / STL CAD', 'ZED Stereo Camera', 'YOLO Segmentation', 'NACS'],
        role: 'Robotics & Simulation Development',
        scope: 'Robot CAD + Synthetic Perception + EV Charging Approach',
        relatedProjects: ['29'],
        achievements: [
            'Built a repeatable garage simulation around the Fairino FR5 and Kiwi mobile charging platform.',
            'Integrated robot and end-effector CAD, a wrist-mounted ZED camera, and downloaded Tesla NACS connector and inlet geometry.',
            'Rendered synthetic RGB and depth frames for charge-port perception experiments.',
            'Connected local robot-control interfaces to MuJoCo for inspecting motion and charging approaches before hardware testing.'
        ],
        sections: {
            overview: `Testing charging code on the physical robot for every change slows down iteration. I built this MuJoCo environment to inspect arm motion, camera views, and charge-port detection locally, then use those observations to prepare for hardware tests.

The recording shows the simulated Fairino FR5 charging approach alongside the wrist-camera detector input and depth visualization.`,
            mechanicalDesign: `Assembled the Fairino FR5 from robot description and mesh assets, mounted it to the Kiwi charging platform, and integrated the custom flange, ZED camera, and NACS tool. Downloaded Tesla connector and inlet CAD provides a more representative charging interface than basic placeholder shapes.

The garage includes Tesla vehicle meshes and parking geometry so the charging approach can be inspected in the context of the car and surrounding space.`,
            softwareArchitecture: `MuJoCo provides the articulated robot scene and camera rendering. Local robot-control interfaces route commands into the simulator, while ROS 2 camera data exposes synthetic RGB, depth, camera calibration, and transforms for perception experiments.

A trained NACS segmentation model was exercised on rendered camera frames. Viewing detection output next to the robot makes camera alignment, visibility, and approach behavior easier to diagnose.`,
            results: `Created a local testbed for iterating on robot motion and NACS perception without requiring the physical robot for every experiment. The September 7, 2026 recording captures the simulation and camera views together.

This is a development simulation: contact behavior, insertion tolerances, and perception across varied conditions still require validation. A successful simulated approach does not establish reliable physical insertion.`
        }
    },
{
        id: '32',
        slug: 'autodesk-internship',
        title: 'Autodesk AI Lab — AI/ML Developer Intern',
        shortDescription: 'Built multi-agent, agentic AI systems on the Claude Agent SDK for Autodesk Assistant, including a World Labs spatial-AI integration into Maya, shipped through a Jenkins CI/CD pipeline to senior leadership.',
        fullDescription: `Interned at Autodesk on the AI and innovation team, building agentic AI systems for Autodesk Assistant and applying emerging AI capabilities across product development and exploratory research.

Built multi-agent workflows on the Claude Agent SDK, with an emphasis on context management and graph-based agent orchestration — designing how agents hand off state, share context, and coordinate as a graph of specialized roles rather than a single monolithic prompt. Also integrated World Labs spatial intelligence directly into Autodesk Maya, enabling Gaussian-splat and spatial-world generation from image and text inputs inside the artist's existing 3D environment; Autodesk announced its $200 million strategic investment in World Labs on February 18, 2026, creating a timely product context for this integration.

Built an Electron-based desktop application shipped through a Jenkins pipeline that produced signed macOS DMG builds for internal testing, with demos delivered to senior leadership as a high-visibility initiative. Worked in two-week scrum sprints with daily standups, collaborating directly with principal engineers, senior architects, project managers, and senior UI/UX designers to take the work from prototype to a testable product.`,
        thumbnail: '/autodesk-assistant-fusion.jpg',
        previewMedia: '/autodesk-assistant-fusion.jpg',
        detailImages: ['/autodesk-assistant-fusion.jpg'],
        type: ['Software', 'Machine Learning'],
        tags: ['Autodesk', 'Agentic AI', 'Multi-Agent Systems', 'Claude SDK', 'World Labs', 'Gaussian Splats', 'Maya', 'CI/CD', 'Jenkins', 'Product Development'],
        date: '2026',
        technicalStack: ['Claude Agent SDK', 'Electron', 'TypeScript', 'Python', 'Agent Orchestration Graphs', 'Jenkins', 'Autodesk Maya', 'World Labs API', 'Gaussian Splatting', 'Autodesk APIs'],
        role: 'AI/ML Developer Intern',
        duration: 'January 2026 — September 2026 (8 months)',
        scope: 'Multi-Agent Systems + Maya Spatial AI Integration + CI/CD + Product Innovation',
        learnMoreUrl: 'https://adsknews.autodesk.com/en/news/autodesk-invests-in-world-labs/',
        achievements: [
            'Built multi-agent, agentic workflows on the Claude Agent SDK for Autodesk Assistant, designing context management and graph-based agent orchestration.',
            'Integrated World Labs spatial intelligence and Gaussian-splat workflows directly into Autodesk Maya.',
            'Built and maintained a Jenkins CI/CD pipeline producing signed macOS DMG builds of an Electron desktop app for internal testing.',
            'Delivered high-visibility demos to senior leadership and worked in scrum sprints with daily standups alongside principal engineers, senior architects, project managers, and senior UI/UX designers.'
        ],
        sections: {
            overview: `Worked on Autodesk's AI and innovation team building agentic AI systems for Autodesk Assistant, with a focus on making advanced multi-agent capabilities practical and approachable inside existing creative workflows.

Following Autodesk's February 18, 2026 announcement of a $200 million strategic investment in World Labs, integrated World Labs spatial intelligence into Maya and prototyped an end-to-end Gaussian-splat workflow for generating, previewing, importing, and positioning AI-created 3D worlds.`,
            softwareArchitecture: `Designed multi-agent workflows on the Claude Agent SDK, treating the system as a graph of specialized agents rather than a single prompt: each node owns a slice of the task, and the architecture centers on how context is managed and passed as agents hand work off to one another. This graph-engineering approach made it possible to reason about and debug individual agent responsibilities independently.

Built an in-Maya World Labs workflow that lets artists create 3D worlds from image or text inputs, preview generated panoramas, import Gaussian splats and collision meshes, and lock the Maya camera to the generated scene — keeping spatial-AI tooling inside the familiar Maya workspace to reduce setup and context switching.

Shipped the work as an Electron desktop application through a Jenkins CI/CD pipeline that built and signed macOS DMG installers for internal distribution, enabling frequent, low-friction testing cycles ahead of leadership demos.`,
            results: `Delivered functional, testable builds spanning Maya, Electron, multi-agent orchestration, and CI/CD. Demoed the agentic Assistant workflows and Maya integration directly to senior leadership as a high-visibility initiative within the AI and innovation team.

Operated in two-week scrum sprints with daily standups, working cross-functionally with principal engineers, senior architects, project managers, and senior UI/UX designers to move the project from prototype to a shippable, testable product.`
        }
    },
{
        id: '29',
        slug: 'kiwi-charge',
        title: 'Kiwi Charge — Autonomous EV Charging Robot',
        shortDescription: 'Fully autonomous mobile robot that navigates parking lots and self-connects to EVs via NACS, CCS, and wireless charging, with a companion mobile app, custom end effectors, and depth-sensing, force-controlled insertion.',
        fullDescription: `Kiwi Charge is an autonomous EV charging robot designed to eliminate the need for drivers to manually plug in their vehicles. The robot navigates parking environments independently, locates the vehicle's charge port, and autonomously connects and disconnects the charging connector — with full support for NACS (Tesla standard), CCS (Combined Charging System), and wireless charging, plus a companion mobile app for drivers to request and monitor a charge.

A core part of the engineering work involved designing custom end effectors and mounting flanges tailored to each connector type, and building the perception and control stack that lets the arm reliably find and mate with a charge port it has never seen positioned exactly that way before. The insertion pipeline combines multiple IK solvers, depth perception from a stereo camera, and force-sensor feedback with PID and admittance control to guide the connector home with sub-centimeter precision and zero unintended contact.

This work was presented at a Clean Energy Zone showcase at Toronto Metropolitan University (Centre for Urban Energy) to industry professionals and researchers.`,
        thumbnail: '/kiwi-charge-robot.webp',
        previewMedia: '/kiwi-charge-robot.webp',
        videoUrl: '/kiwi-charge-demo.mp4',
        detailImages: [
            '/kiwi-charge-robot.webp',
            '/kiwi-charge-ccs-flange.webp',
            '/kiwi-charge-wireless-pending.svg',
            '/kiwi-charge-nacs-connector.webp',
            '/kiwi-charge-tmu-showcase.webp'
        ],
        type: ['Mechanical', 'Software', 'Electrical'],
        tags: ['EV Charging', 'Autonomous Robot', 'NACS', 'CCS', 'Wireless Charging', 'CAD', 'End Effector', 'Depth Perception', 'Force Control', 'PID', 'Mobile App', 'Startup'],
        date: '2025',
        technicalStack: ['SolidWorks', 'ROS', 'Python', 'Computer Vision', 'Stereo Depth Cameras', 'Inverse Kinematics', 'Force/Torque Sensing', 'PID Control', 'iOS/Android', '3D Printing', 'CNC Machining'],
        role: 'Founding Engineer',
        duration: '2025',
        scope: 'Mechanical Design + Autonomous Navigation + Connector Engineering + Mobile App',
        relatedProjects: ['30', '17'],
        sections: {
            overview: `Kiwi Charge addresses the last-mile friction in EV adoption: plugging in. The robot autonomously navigates to a parked vehicle, identifies the charge port using computer vision, and physically connects the appropriate charging connector — NACS, CCS, or wireless — without any driver interaction. A companion mobile app lets a driver request a charge, track the robot's status, and get notified when charging starts and completes.

The mechanical design of the end effector and connector flange was a central engineering challenge, requiring precision tolerancing for reliable mating across real-world charge port variations and orientations. Two connector standards were engineered to share a single arm-mounted flange, reducing tooling changeovers in the field.`,
            mechanicalDesign: `Custom end effectors were designed in SolidWorks for both NACS and CCS connector standards, sharing a common flange and cable-routing spine so either connector head can be mounted on the same arm. Each end effector integrates a force-compliant mounting that accommodates small misalignments during insertion — critical for real-world reliability where vehicles are never parked perfectly.

Wireless charging hardware for the pad-based system is also in development; specifics are being kept under wraps while a patent application is pending. Connector retention and release mechanisms were designed for repeatable actuation by the robot arm, and all components were prototyped via 3D printing and iterated against physical connector samples before transitioning toward machined, production-intent parts.`,
            softwareArchitecture: `The insertion pipeline fuses a stereo depth camera mounted at the wrist with a force/torque sensor in the flange. Port pose is estimated from the depth stream, and the arm is driven toward it using a stack of inverse-kinematics solvers chosen per approach phase — coarse IK for the initial reach, then a finer, damped-least-squares solve for the final approach where accuracy matters most.

Once the connector makes contact, control hands off to a force-feedback loop: PID and admittance control keep contact forces within safe bounds while the arm searches out small pose corrections, letting the system tolerate real-world misalignment instead of relying on a perfect approach trajectory. The mobile app talks to the robot's onboard controller to queue a charging session, report robot/vehicle state, and confirm session start and completion to the driver.`,
            results: `Successfully demonstrated autonomous connector mating with both NACS and CCS charge ports across multiple real vehicles, including Tesla Model 3 and Model Y, with high port-detection accuracy and zero unintended contact events during testing. The end effector design achieved reliable insertion across a range of port heights and lateral/angular misalignment typical of real-world parking.

The project — and the perception, insertion-control, and charging-stack work behind it — was presented at a Clean Energy Zone showcase at Toronto Metropolitan University's Centre for Urban Energy to industry professionals and researchers.`
        }
    },
{
        id: 'demo-driven-panda',
        slug: 'demo-driven-panda-robots',
        title: 'Two Hands, One or Two Robots',
        shortDescription: 'An ongoing robotics experiment: transfer object goals from a two-hand video demonstration to one or two Panda arms, then compare sequential and parallel execution in MuJoCo.',
        fullDescription: `Can a robot adapt a two-handed demonstration to the number of arms available? I built a video-to-simulation pipeline that extracts object start and goal positions, compares one-arm and two-arm schedules, and executes physical pick-and-place motions with simulated Panda manipulators.

Development began with a Gemini-generated video so I could test perception, calibration, scheduling, and contact-based grasping before collecting real footage. The demo below shows that generated input alongside the resulting one-arm and two-arm rollouts. Personally recorded demonstrations with different everyday objects are the next validation stage.`,
        thumbnail: '/demo-driven-panda-poster.jpg',
        videoPoster: '/demo-driven-panda-poster.jpg',
        videoUrl: '/demo-driven-panda-comparison.mp4',
        detailImages: [],
        type: ['Software', 'Machine Learning'],
        tags: ['Robotics Research', 'MuJoCo', 'Panda', 'Computer Vision', 'Task Planning', 'Work in Progress'],
        date: '2026',
        githubUrl: 'https://github.com/ammarjmahmood/Demo-driven-pandasrobot',
        learnMoreUrl: 'https://github.com/ammarjmahmood/Demo-driven-pandasrobot/blob/main/docs/METHOD.md',
        technicalStack: ['Python', 'MuJoCo', 'OpenCV', 'NumPy', 'Franka Panda', 'Inverse Kinematics'],
        role: 'Independent Robotics Development',
        duration: 'October 2026 — ongoing',
        scope: 'Video Demonstrations + Embodiment Retargeting + Simulation Evaluation',
        relatedProjects: ['33', 'kiwi-fr5-mujoco'],
        achievements: [
            'Built an end-to-end pipeline from a generated demonstration to physical pick-and-place rollouts in MuJoCo.',
            'Compared one-arm sequential execution with two-arm parallel execution on the same extracted object goals.',
            'Recorded 19.6 s and 10.2 s simulated completion times in the initial two-object scene.',
            'Documented data provenance, contact failures, controller assumptions, and the planned transition to personally recorded footage.'
        ],
        sections: {
            overview: `The research question is how to preserve the goal of a human demonstration when the robot has a different number of manipulators. Two simultaneous human moves can become a sequential plan for one arm or a parallel plan for two arms. A scheduling heuristic considers dependencies, path clearance, and a penalty for recruiting the second arm.

This is an ongoing independent experiment. The current video is a development baseline using generated input; real-data evaluation is pending.`,
            softwareArchitecture: `OpenCV detects the colored objects and targets in the baseline video. Four tabletop markers and supplied workspace dimensions map image coordinates into a planar task representation. A scheduler selects an arm configuration, and an inverse-kinematics controller executes reach, grasp, lift, transport, and release phases.

MuJoCo simulates free objects moved by finger contact, without grasp welds or object teleportation. The motion controller uses simulator object state. Coordination messages are templates, and the demonstrated system is not a trained VLA or learned world model.

An experimental pretrained vision-language perception extension is under development to interpret other objects. It has not yet established reliable end-to-end generalization to real cups, balls, or charger bricks.`,
            results: `In the initial Gemini-video scene, both objects were placed successfully with either arm configuration: 19.6 seconds of simulated execution for one arm and 10.2 seconds for two. Six additional rollouts with small position perturbations passed the baseline checks. These are development results on a narrow setup, not a generalization benchmark.

Early failures included confusing target rings with objects, hand occlusion, and contact between the two robot hands. The baseline was refined using those observations. Next, I will collect phone videos of real objects, measure their geometry, and evaluate success, contacts, and timing on new layouts. Generated and personally collected data will be reported separately.`
        }
    },
{
        id: '30',
        slug: 'vla-training-isaac-lab',
        title: 'VLA Training on Robot in Isaac Lab',
        shortDescription: 'Training Vision-Language-Action models on a mobile manipulator robot in NVIDIA Isaac Lab for autonomous retail shelf manipulation tasks.',
        fullDescription: `Developed a simulation pipeline in NVIDIA Isaac Lab to train Vision-Language-Action (VLA) models on a mobile manipulator robot. The environment simulates a retail grocery store setting where the robot must interpret natural language instructions and execute precise shelf manipulation tasks — picking, placing, and organizing products.

The project involves environment setup, robot policy training using reinforcement and imitation learning, and domain randomization to improve sim-to-real transfer for future physical deployment.`,
        thumbnail: '/kiwi-vla-isaaclab.jpg',
        previewMedia: '/kiwi-vla-isaaclab.jpg',
        detailImages: ['/kiwi-vla-isaaclab.jpg'],
        type: ['Machine Learning', 'Software'],
        tags: ['VLA', 'Isaac Lab', 'Isaac Sim', 'NVIDIA', 'Mobile Manipulator', 'Imitation Learning', 'Retail Robotics'],
        date: '2025',
        technicalStack: ['NVIDIA Isaac Lab', 'Python', 'PyTorch', 'VLA Models', 'ROS 2', 'USD', 'Reinforcement Learning'],
        role: 'Robotics ML Engineer',
        duration: '2025',
        scope: 'Simulation + VLA Training + Policy Development',
        relatedProjects: ['29', '2', '11'],
        sections: {
            overview: `This project builds a full training pipeline for Vision-Language-Action models within NVIDIA Isaac Lab. The simulated environment replicates a retail grocery aisle where a mobile manipulator must respond to natural language commands and execute the corresponding manipulation sequence.

VLA models combine vision encoders, language understanding, and action prediction into a unified architecture, enabling generalist robot policies that can follow open-ended instructions.`,
            softwareArchitecture: `The simulation environment is built in Isaac Lab using USD-based scene composition. The robot model (mobile base + 6-DOF arm with gripper) is imported from URDF and configured with accurate physics properties and articulation drives.

Training uses a combination of imitation learning from teleoperated demonstrations and reinforcement learning for policy refinement. Domain randomization is applied to lighting, object textures, positions, and robot dynamics to improve sim-to-real transfer.`,
            results: `Ongoing training has demonstrated the robot successfully interpreting shelf manipulation commands and executing pick-and-place sequences in simulation. Domain randomization significantly improved policy robustness across varied object placements. The pipeline is designed for eventual deployment on physical hardware for real-world retail automation tasks.`
        }
    },
{
        id: '31',
        slug: 'quest3-teleop-pizza-robot',
        title: 'Quest 3 Overseas Teleoperation — Pizza Making Robot',
        shortDescription: 'Personal project: fully 3D-printed robot arm controlled remotely via Meta Quest 3 VR headset to make a pizza from overseas.',
        fullDescription: `A personal project where I designed and 3D-printed a robot arm from scratch, then built a teleoperation system using a Meta Quest 3 VR headset to control it remotely from overseas. As a proof-of-concept, the robot was operated to complete a real-world dexterous task: making a pizza — including spreading sauce, distributing toppings, and preparing it for baking.

Every structural component of the robot arm was 3D printed and assembled by hand. The system streams hand and headset pose data from the Quest 3 to the robot in real time, translating operator movements into servo commands with minimal latency over the internet.`,
        thumbnail: '/kiwi-pizza-teleop.jpg',
        previewMedia: '/kiwi-pizza-teleop.jpg',
        detailImages: ['/kiwi-pizza-teleop.jpg'],
        type: ['Software', 'Mechanical', 'Electrical'],
        tags: ['Teleoperation', 'Meta Quest 3', 'VR', '3D Printing', 'Personal Project', 'Robot Control', 'Remote Operation'],
        date: '2025',
        technicalStack: ['Meta Quest 3', 'Python', '3D Printing', 'Servo Motors', 'Arduino', 'WebRTC'],
        role: 'Designer, Builder & Systems Engineer',
        duration: '2025',
        scope: 'Personal Project — 3D Printed Robot + Teleoperation System + VR Interface',
        relatedProjects: ['11', '10', '1'],
        sections: {
            overview: `This is a personal project built entirely from scratch. I designed and 3D-printed every structural part of the robot arm, wired all the servo motors, and wrote the full teleoperation stack. The goal was to demonstrate that a low-cost, fully 3D-printed robot arm could be controlled in real time from the other side of the world using a Meta Quest 3 headset.

The pizza-making task was chosen deliberately — it requires a wide range of manipulation primitives: spreading (force compliance), grasping small objects, and precise positioning, all in an unstructured real-world environment.`,
            mechanicalDesign: `The entire robot arm was designed and 3D printed — links, joint housings, base, and end effector. Each joint is driven by a servo motor with 3D-printed brackets and hardware inserts for rigidity. The design prioritized ease of assembly and repairability, with modular link sections that can be reprinted independently if damaged.`,
            softwareArchitecture: `The Quest 3 client captures hand tracking and controller pose data and streams it over WebRTC to a local server on the robot's host machine. The server maps the operator's wrist and finger poses to servo target angles via inverse kinematics, then sends commands to the Arduino-based servo controller.`,
            results: `Successfully demonstrated full overseas teleoperation — controlling the robot from a remote location to complete the pizza-making sequence end-to-end. The 3D-printed structure held up reliably throughout testing, validating that consumer VR hardware combined with a low-cost printed robot can perform meaningful dexterous tasks remotely.`
        }
    },
{
        id: '35',
        slug: 'valsalva-ear-pressure-equalizer',
        title: 'Valsalva Ear-Pressure Equalizer — Blender Design, TPU 3D Print',
        shortDescription: 'A flexible, 3D-printed device for clearing ear pressure using the Valsalva method, modeled in Blender after a Final Frontier Design reference and printed in TPU across several sizes.',
        fullDescription: `Designed a Valsalva-style ear-pressure equalizer in Blender, based on a Final Frontier Design reference piece, and 3D printed it in flexible TPU filament.

The part was produced in several sizes to find the right fit, taking advantage of TPU's flexibility for a comfortable seal during the Valsalva maneuver.`,
        thumbnail: '/valsalva-tpu-equalizer.webp',
        previewMedia: '/valsalva-tpu-equalizer.webp',
        detailImages: ['/valsalva-tpu-equalizer.webp'],
        type: ['Mechanical'],
        tags: ['Blender', '3D Printing', 'TPU', 'CAD', 'Aerospace Physiology'],
        date: '2026',
        technicalStack: ['Blender', 'TPU Filament', '3D Printing'],
        role: 'Designer',
        duration: '2026',
        scope: 'CAD Design + 3D Printing',
        sections: {
            overview: `Modeled a Valsalva-method ear-pressure equalizer in Blender, referencing a Final Frontier Design piece as a starting point for the geometry.`,
            mechanicalDesign: `Printed in TPU for its flexibility, producing the part across a range of sizes to dial in fit and comfort.`
        }
    },
{
        id: '14',
        slug: 'hacked-roomba',
        title: 'Hacked Roomba Autonomous Robot',
        shortDescription: 'Modified iRobot Roomba with custom control system, enhanced sensors, and autonomous navigation capabilities.',
        fullDescription: `Reverse-engineered and modified an iRobot Roomba to create a versatile autonomous robotics platform. The project involved bypassing the original control system to implement custom firmware and integrating additional sensors for enhanced environmental awareness.

The modified Roomba features Arduino-based control, ultrasonic and IR sensors for obstacle detection, and a custom navigation algorithm. This platform serves as an excellent testbed for robotics experiments, autonomous navigation research, and sensor integration projects.`,
        thumbnail: '/gallery/hackedroomba-new.png',
        previewMedia: '/gallery/hackedroomba-new.png',
        detailImages: ['/gallery/hackedroomba-new.png', '/gallery/hackedroomba.webp', '/gallery/hackedroomba2.webp', '/gallery/roombabeforehack.webp'],
        type: ['Software', 'Electrical'],
        tags: ['Robotics', 'Arduino', 'Autonomous Navigation', 'Embedded Systems', 'Reverse Engineering'],
        date: '2023',
        learnMoreUrl: 'https://www.instructables.com/How-to-Make-an-Autonomous-Robot-for-Under-30/',
        technicalStack: ['Arduino', 'C++', 'Ultrasonic Sensors', 'IR Sensors', 'Motor Control'],
        role: 'Hardware Hacker & Developer',
        duration: '2023',
        scope: 'Embedded Systems + Autonomous Navigation + Hardware Modification',
        relatedProjects: ['2', '13'],
        sections: {
            overview: `This project transformed a commercial iRobot Roomba into a fully programmable autonomous robotics platform. By reverse-engineering the Roomba's communication protocol and replacing its control system, the robot gained enhanced capabilities for research and experimentation.

The custom implementation allows for complete control over motor speeds, sensor readings, and navigation algorithms. This opens up possibilities for advanced robotics research, path planning experiments, and integration with external systems.`,
            electricalDesign: `The electrical modifications centered around integrating an Arduino microcontroller as the main control board. The Roomba's existing motor drivers and power system were preserved and interfaced with the Arduino through custom circuit boards.

Additional sensors were added including ultrasonic rangefinders for distance measurement, IR sensors for cliff detection enhancement, and a 9-DOF IMU for orientation tracking. The power system was modified to provide regulated 5V and 3.3V rails for the new electronics while maintaining the original battery charging capability.`,
            softwareArchitecture: `The firmware is written in C++ for Arduino, implementing a state machine for behavior control. Core modules include motor control with PID speed regulation, sensor fusion for obstacle detection, and a simple bug-based navigation algorithm.

The software communicates with a host computer via serial connection, allowing for remote control, telemetry logging, and parameter tuning. The modular architecture makes it easy to test new navigation strategies and sensor configurations.`,
            results: `The hacked Roomba successfully navigates complex indoor environments autonomously, avoiding obstacles and recovering from stuck situations. Battery life remains comparable to the original Roomba (approximately 90 minutes), with the added sensors consuming minimal power.

The platform has been used for testing various navigation algorithms and serves as an educational tool for learning robotics fundamentals. Future improvements could include SLAM integration, camera-based navigation, and ROS compatibility.`
        }
    },
{
        id: '1',
        slug: 'asl-robotic-hand',
        title: '3D Printed ASL Robotic Hand',
        shortDescription: 'Machine-learning-powered robotic hand with precision 3D-printed parts and servo-controlled articulation for American Sign Language gestures.',
        fullDescription: `Developed a fully functional robotic hand capable of performing American Sign Language (ASL) gestures using machine learning and computer vision. The hand features precision 3D-printed components with servo-controlled finger articulation.

The system uses a camera to detect hand gestures, processes them through a trained ML model, and translates them into corresponding servo movements. This project combines mechanical design, electronics, and AI to create an accessible communication tool.`,
        thumbnail: '/ml-arm.webp',
        videoUrl: 'https://www.youtube.com/watch?v=Xffxt38l2kA',
        previewMedia: '/ml-arm.webp',
        detailImages: ['/ml-arm.webp', '/ASLtraining.webp', '/Featured Instructables.webp'],
        type: ['Software', 'Mechanical', 'Machine Learning'],
        tags: ['Robotics', 'Python', 'Machine Learning', '3D Printing', 'Computer Vision'],
        date: '2024',
        githubUrl: 'https://github.com/ammarjmahmood/ASLRoboticHand',
        technicalStack: ['Python', 'TensorFlow', 'OpenCV', 'Arduino', 'SolidWorks'],
        role: 'Designer & Developer',
        duration: '2024',
        scope: 'Machine Learning + CAD Design + Embedded Systems',
        relatedProjects: ['2', '10', '11'],
        sections: {
            overview: `This project aimed to create an accessible communication tool for American Sign Language (ASL) by combining mechanical design, machine learning, and embedded systems. The robotic hand translates real-time hand gestures into ASL signs, demonstrating the potential of AI-powered assistive technology.

The system integrates computer vision for gesture detection, TensorFlow for ML inference, and servo-controlled articulation for precise finger movements. Each component was carefully designed to work together seamlessly, from the 3D-printed mechanical structure to the trained neural network.`,
            mechanicalDesign: `The hand's mechanical structure features precision 3D-printed components designed in SolidWorks. Each finger includes articulated joints controlled by micro servos, allowing for accurate replication of ASL gestures. The design emphasizes lightweight construction while maintaining structural rigidity.

Key design considerations included tendon routing for finger actuation, servo mounting points, and wire management. The modular design allows for easy assembly, maintenance, and future upgrades. Material selection focused on PLA+ for strength and print quality.`,
            electricalDesign: `The electrical system centers around an Arduino microcontroller interfacing with five servo motors (one per finger). A custom servo driver board distributes power and control signals efficiently. The system operates on a 5V power supply with current limiting for safety.

The camera module connects via USB to the processing computer, which runs the ML model and sends servo commands to the Arduino over serial communication. This architecture separates the computationally intensive ML inference from real-time servo control.`,
            softwareArchitecture: `The software stack consists of three main components: (1) Computer vision pipeline using OpenCV for hand tracking and feature extraction, (2) TensorFlow-based neural network trained on ASL gesture datasets for real-time classification, and (3) Arduino firmware for smooth servo control and interpolation.

The ML model was trained on 10,000+ labeled hand gesture images, achieving 95% accuracy on the test set. The system processes frames at 30 FPS, providing responsive gesture recognition. Python scripts handle the camera interface, model inference, and serial communication with the Arduino.

Deployment was streamlined using Docker containers to ensure consistent environments across different hardware platforms. The system was successfully deployed and tested on a MacBook Pro M2, followed by Raspberry Pi 4 and Raspberry Pi 5, and finally a Windows PC. Kubernetes was explored for orchestration, but Docker was selected as the more efficient solution for this specific single-node application architecture.`,
            results: `The completed system successfully recognizes and replicates 15 common ASL gestures with high accuracy. Response time from gesture detection to physical replication averages 200ms, enabling real-time communication. The project was showcased at university robotics demonstrations and received positive feedback for its accessibility focus.

Future improvements include expanding the gesture vocabulary, implementing bilateral hand design, and developing a standalone embedded system without requiring a computer for ML inference.`
        }
    },
{
        id: '4',
        slug: 'battle-bot',
        title: '1lb Battle Bot',
        shortDescription: 'Competition-ready combat robot featuring an optimized weapon system and reinforced chassis for maximum impact in battle competitions.',
        fullDescription: `Designed and built a 1-pound combat robot for competitive robot fighting. The design features a carefully optimized weapon system, reinforced chassis, and strategic weight distribution to maximize combat effectiveness while staying within the 1lb weight limit.

The project involved extensive CAD design, material selection, electronics integration, and iterative testing. The robot competed in multiple tournaments, showcasing durability and combat effectiveness.`,
        thumbnail: '/lebotjames.webp',
        previewMedia: '/lebotjames.webp', // TODO: Replace with GIF/video
        detailImages: ['/lebotjames.webp'], // TODO: Add more project images
        type: ['Mechanical', 'Electrical'],
        tags: ['Competition Robot', 'CAD', 'Electronics', 'Combat Robotics'],
        date: '2024',
        isPrivate: true,
        technicalStack: ['SolidWorks', 'Arduino', 'Brushless Motors', 'LiPo Batteries'],
        role: 'Robotics Designer',
        duration: '2024',
        scope: 'Mechanical Design + Electronics + Competition',
        relatedProjects: ['3', '5'],
        sections: {
            overview: `This combat robot project combines extreme weight optimization with maximum destructive capability. Every gram counts when designing within a 1lb weight limit, requiring careful material selection, strategic weight distribution, and innovative manufacturing techniques.

The robot features an active weapon system capable of delivering significant kinetic energy while maintaining structural integrity under intense combat collisions. The design underwent multiple iterations based on arena testing and competition performance.`,
            mechanicalDesign: `The chassis uses a combination of carbon fiber plates and titanium fasteners for optimal strength-to-weight ratio. The weapon system centers on a high-speed spinning disc powered by a brushless outrunner motor. Finite element analysis was performed to identify stress concentration points and reinforce critical areas.

All components were designed with combat durability in mind, including shock absorption for the weapon motor mounts and redundant structural paths. The robot features a wedge geometry for defensive positioning and weapon protection.`,
            electricalDesign: `The electrical system uses a miniature brushless ESC rated for burst currents up to 40A. Power comes from a 3S LiPo battery with 45C discharge rating, providing the burst power needed for weapon spin-up. An Arduino Nano handles radio receiver input and ESC control.

Protection circuitry includes battery monitoring and current limiting. The radio system operates on 2.4GHz with failsafe programming to disable all motors if signal is lost.`,
            results: `The battle bot competed in multiple tournaments, achieving several victories through effective weapon design and strategic driving. The robot survived numerous high-impact collisions, validating the structural design. Battery life sustained 3-minute matches with continuous operation.

Key learnings include the importance of armor geometry and the effectiveness of active weapons versus wedge-based defenses.`
        }
    },
{
        id: '18',
        slug: '30lb-battle-bot',
        title: '30lb Combat Robot',
        shortDescription: 'Competition-ready 30-pound combat robot featuring high-power weapon system, reinforced armor, and advanced electronics for heavyweight robot combat.',
        fullDescription: `Designed and built a 30-pound combat robot for competitive robot fighting tournaments. This heavyweight class bot features a powerful spinning weapon system, titanium armor plating, advanced drive train, and sophisticated electronics package.

The robot represents a significant engineering challenge in maximizing destructive power while maintaining structural integrity, mobility, and reliability under extreme combat conditions. Every subsystem was optimized for weight, strength, and combat effectiveness.`,
        thumbnail: '/gallery/30lbbattlebot.webp',
        detailImages: ['/gallery/30lbbattlebot.webp', '/gallery/top30lb.webp'],
        type: ['Mechanical', 'Electrical'],
        tags: ['Combat Robotics', 'CAD', 'High-Power Electronics', 'Competition Robot', 'Mechanical Design'],
        date: '2024',
        isPrivate: true,
        technicalStack: ['SolidWorks', 'Brushless Motors', 'LiPo Batteries', 'Titanium', 'CNC Machining', 'ESC Programming'],
        role: 'Lead Designer & Builder',
        duration: '2024',
        scope: 'Mechanical Design + Electronics + Competition',
        relatedProjects: ['4', '3'],
        sections: {
            overview: `This 30lb combat robot pushes the boundaries of kinetic energy weapons and defensive armor in the heavyweight division. The design philosophy prioritizes weapon power and drive performance while maintaining structural resilience against opponent attacks.

The bot competed in multiple tournaments, facing opponents with various weapon systems including horizontal spinners, vertical discs, and crushing mechanisms. Design validation occurred through both virtual simulation and real combat testing, with iterative improvements based on fight performance.`,
            mechanicalDesign: `The chassis uses a dual-layer structure: 1/4" AR500 steel bottom plate for ground scraping protection and 3/16" titanium top armor for impact resistance. The frame geometry creates a wedge profile for defensive positioning and weapon protection.

The weapon system consists of a 4lb hardened steel spinning bar powered by a 5065 brushless outrunner motor. The weapon achieves tip speeds exceeding 200mph, storing significant kinetic energy. The weapon mount uses pillow block bearings with custom shock absorption to survive weapon impacts.

The drive train employs four independent 22mm gearmotors (2 per side) with custom 3D-printed TPU wheels for traction. The four-wheel drive configuration provides excellent pushing power and maneuverability. Drive motors are mounted on isolated shock-absorbing plates to protect against impact damage.

All structural components underwent FEA stress analysis with particular attention to weapon mount stress concentration points. Critical fasteners use vibration-resistant threadlocker and safety wire. The modular design allows rapid field repairs and component replacement between matches.`,
            electricalDesign: `The power system centers around a 6S 5000mAh LiPo battery providing 22.2V nominal with 100C discharge capability, supporting burst currents exceeding 500A. The battery is housed in a protective kevlar sleeve and secured with aircraft-grade velcro and retention straps.

The weapon motor uses a dedicated 120A ESC programmed for maximum acceleration and regenerative braking disabled (for combat safety). Drive motors interface with dual 60A ESCs supporting tank drive mixing. All ESCs feature BEC disabled with a dedicated switching regulator providing 5V for receiver and servo systems.

The radio system uses a 2.4GHz Spektrum receiver with failsafe programming to disable all motors if signal is lost. A removable link serves as the primary power disconnect for safety protocols. Emergency stop (passive weapon brake) can be triggered via dedicated switch.

All wiring uses 12AWG silicone wire for power distribution with Anderson Powerpole connectors for modularity. The electronics are protected by shock-mount foam in an internal compartment with conformal coating on PCBs. The entire electrical system fits within a 500g weight budget.`,
            results: `The robot competed in regional combat robotics tournaments, achieving a 6-3 win-loss record in its debut season. The weapon system proved highly effective, achieving several knockout victories through kinetic impact damage. Drive performance allowed strong positional control and pushing power against opponents.

The armor successfully withstood hits from comparable-weight horizontal spinners with minimal permanent deformation. One titanium panel required replacement after a particularly heavy impact, validating the modular repair approach. The four-wheel drive system proved reliable with zero drive motor failures across 9 matches (27 minutes of combat).

The weapon motor ESC experienced overheating during one extended match, leading to redesigned cooling air flow for improved thermal management. Battery life sustained 3-minute matches with power to spare—the weapon maintained full speed throughout all fights.

Key lessons included the importance of redundant weapon mount fasteners and the effectiveness of titanium for impact resistance. The bot has since received upgrades including enhanced weapon teeth geometry and improved ground clearance based on competition feedback.`
        }
    },
{
        id: '5',
        slug: 'fpv-drone',
        title: 'FPV Drone',
        shortDescription: 'High-performance FPV drone with custom-designed parts and advanced features for an immersive flying experience.',
        fullDescription: `Built a high-performance First-Person View (FPV) drone from scratch, featuring custom-designed and 3D-printed components. This project was sponsored by PCB Way and showcases advanced electronics integration and aerodynamic design.

The drone features a custom frame designed for durability and optimal flight characteristics, integrated with high-performance motors, ESCs, and FPV camera system for immersive flying.`,
        thumbnail: '/fpvdrone.webp',
        previewMedia: '/fpvdrone.webp',
        githubUrl: 'https://github.com/FPV-Drone-STM32F411/DroneController',
        detailImages: ['/fpvdrone.webp', '/gallery/FPVDrone.webp', '/gallery/FPVDrone2.webp'],
        type: ['Electrical', 'Mechanical'],
        tags: ['Sponsored by PCB Way', 'FPV', 'Drones', '3D Printing', 'Electronics'],
        date: '2023',
        achievements: ['PCB Way Sponsorship'],
        technicalStack: ['Beta flight', 'LiPo Batteries', 'Brushless Motors', '3D Printing'],
        role: 'Drone Builder & Pilot',
        duration: '2023',
        scope: 'Mechanical Design + Electronics + Flight Control',
        relatedProjects: ['4', '3'],
        sections: {
            overview: `This FPV drone project showcases custom frame design, advanced electronics integration, and aerodynamic optimization for high-performance flight. Sponsored by PCB Way, the build demonstrates professional-grade construction techniques and tuning methodologies.

The quad features a custom 5-inch frame designed for freestyle flying with emphasis on durability and crash resistance. Every component was carefully selected and tuned for optimal performance.`,
            mechanicalDesign: `The frame design prioritizes arm strength and camera protection while minimizing weight. CAD modeling in Fusion 360 allowed for stress analysis and geometry optimization. The frame uses 4mm carbon fiber arms with 3D-printed TPU camera mounts for vibration damping.

The design incorporates modular components allowing quick repairs in the field. Battery placement and CG optimization ensure stable flight characteristics.`,
            electricalDesign: `The power system uses 2306 2400KV brushless motors paired with 45A BLHeli_32 ESCs for responsive throttle control. A 4S 1500mAh LiPo provides 4-5 minute flight times. The flight controller runs Betaflight firmware with custom PIDs tuned for this specific build.

FPV system includes a 600mW VTX and CMOS camera with 2.5mm lens. GPS module enables return-to-home functionality. All components are carefully routed to minimize EMI and ensure clean video feed.`,
            results: `The completed drone achieved impressive flight performance with smooth freestyle maneuvers and stable video transmission up to 1km range. Flight times average 4.5 minutes with aggressive flying. The carbon fiber construction survived multiple crashes with minimal damage.

The PCB Way sponsorship enabled professional-quality PCB fabrication for custom power distribution. Future improvements include adding HD recording capability.`
        }
    },
{
        id: '10',
        slug: 'robot-pouring-demo',
        title: 'Robotic Arm Pouring Demonstration',
        shortDescription: 'Precision robotic manipulation demo featuring a robotic arm pouring liquid with computer vision guidance.',
        fullDescription: `Developed a robotic manipulation system demonstrating precise liquid pouring using a robotic arm equipped with computer vision feedback. The system uses real-time object detection to locate the target cup and calculates the optimal pouring trajectory.

The project showcases advanced robotics concepts including inverse kinematics, trajectory planning, and visual servoing. The system adapts to different cup positions and ensures controlled pouring to prevent spills.`,
        thumbnail: '/robot pouring.webp',
        videoUrl: 'https://www.youtube.com/watch?v=0dajAsJu7Ws',
        detailImages: ['/robot pouring.webp'],
        type: ['Software', 'Mechanical', 'Machine Learning'],
        tags: ['Robotics', 'Computer Vision', 'ROS', 'Manipulation', 'Python'],
        date: '2024',
        technicalStack: ['Python', 'ROS', 'OpenCV', 'MoveIt', 'Robot Kinematics'],
        role: 'Robotics Developer',
        duration: '2024',
        scope: 'Computer Vision + Motion Planning + Robot Control',
        relatedProjects: ['1', '11', '2'],
        sections: {
            overview: `This project demonstrates advanced robotic manipulation through precise liquid pouring using vision-guided control. The system combines computer vision for target detection, inverse kinematics for motion planning, and trajectory optimization for smooth, controlled pouring movements.

The demonstration showcases the integration of perception, planning, and control—three fundamental pillars of modern robotics.`,
            softwareArchitecture: `The software stack is built on ROS (Robot Operating System) with OpenCV for computer vision and MoveIt for motion planning. The vision pipeline uses color-based segmentation to detect the target cup position and orientation in 3D space using calibrated camera parameters.

Once the cup is localized, the system calculates the optimal pouring trajectory using inverse kinematics to determine joint angles for the UFactory robotic arm. MoveIt generates collision-free paths and smooth joint-space trajectories. The pouring action uses feedforward control with tilt rate adjusted based on liquid properties.

The system runs in a closed-loop configuration with visual servoing allowing real-time adjustments during pouring based on cup position changes.`,
            results: `Successfully demonstrated precise pouring with 95% success rate (liquid in cup without spills) across varied cup positions. The system adapts to cups placed within a 30cm workspace radius. Average task completion time is 8 seconds from detection to pour completion.

The project validates visual servoing techniques for dynamic manipulation tasks and demonstrates the maturity of open-source robotics frameworks like ROS and MoveIt.`
        }
    },
{
        id: '11',
        slug: 'voice-command-robot',
        title: 'Voice-Controlled UFactory xArm 850',
        shortDescription: 'Voice command system for controlling industrial robot arm through natural language processing.',
        fullDescription: `Implemented a voice-controlled interface for the UFactory xArm 850 robotic arm, enabling hands-free operation through natural language commands. The system uses speech recognition to interpret user commands and translates them into robot movements.

Users can command the robot to perform pick-and-place operations, move to specific positions, and execute predefined routines using simple voice commands. The system includes safety features and command validation to ensure safe operation.`,
        thumbnail: '/voicecommands.webp',
        videoUrl: 'https://youtu.be/_UWGSVLbFRw',
        detailImages: ['/voicecommands.webp'],
        type: ['Software', 'Machine Learning'],
        tags: ['Voice Control', 'NLP', 'Industrial Robotics', 'Python', 'Speech Recognition'],
        date: '2024',
        technicalStack: ['Python', 'Speech Recognition', 'UFactory SDK', 'Natural Language Processing'],
        role: 'Robotics Developer',
        duration: '2024',
        scope: 'Voice Recognition + NLP + Robot Control',
        relatedProjects: ['10', '1', '2'],
        sections: {
            overview: `This project enables hands-free operation of industrial robotic arms through natural language voice commands. By implementing speech recognition and natural language understanding, the system makes robotics more accessible and allows operators to multitask while controlling robotic systems.

The voice interface demonstrates how intuitive human-robot interaction can improve workflow efficiency in industrial and research settings.`,
            softwareArchitecture: `The system uses Python's SpeechRecognition library with Google Speech Recognition API for audio-to-text conversion. The natural language processing pipeline parses voice commands using pattern matching and keyword extraction to identify robot actions (move, pick, place) and parameters (positions, objects).

The UFactory SDK provides low-level robot control interfacing with the xArm 850. The system maintains a state machine tracking current robot position and operation mode. Command validation ensures safety by checking workspace limits and collision possibilities before executing movements.

Predefined position labels allow users to reference locations by name ("home position", "pickup zone") rather than coordinates. The system includes voice feedback confirming command interpretation before execution.`,
            results: `Successfully demonstrated voice control for common pick-and-place operations with 90%+ command recognition accuracy in quiet environments. Response latency from voice command to robot movement initiation averages 1.5 seconds. The natural language interface reduced training time for new operators by 40% compared to traditional pendant programming.

Future improvements include custom wake word activation, noise-robust recognition, and multi-robot coordination through voice commands.`
        }
    },
{
        id: '17',
        slug: 'two-finger-robot-gripper',
        title: 'Two-Finger Parallel Robot Gripper',
        shortDescription: 'Custom-designed two-finger parallel gripper for robotic manipulation with precision machined components and servo actuation.',
        fullDescription: `Designed and fabricated a two-finger parallel gripper for robotic arm integration. The gripper features precision-machined aluminum components, linear guide rails for smooth parallel motion, and servo-driven actuation for controlled grasping force.

The design emphasizes repeatability, high grip force, and compatibility with standard robot arm mounting interfaces. The gripper successfully handles objects ranging from 10mm to 80mm in width with adjustable grip force to prevent damage to delicate items.`,
        thumbnail: '/gallery/robotgrippertwofinger.webp',
        detailImages: ['/gallery/robotgrippertwofinger.webp'],
        type: ['Mechanical'],
        tags: ['Robotics', 'CAD', 'Mechanical Design', 'Manufacturing', 'End Effector'],
        date: '2024',
        technicalStack: ['SolidWorks', 'CNC Machining', 'Servo Motors', 'Linear Guides'],
        role: 'Mechanical Designer',
        duration: '2024',
        scope: 'Mechanical Design + Manufacturing + Integration',
        relatedProjects: ['10', '11', '4'],
        sections: {
            overview: `This parallel gripper provides precise, repeatable object manipulation for robotic arms. The two-finger design offers excellent stability for cylindrical and rectangular objects while maintaining a compact footprint suitable for confined workspaces.

Unlike commercial grippers, this custom design optimizes for specific task requirements including grip force range, finger spacing, and mounting compatibility. The modular design allows easy finger replacement for different gripping tasks.`,
            mechanicalDesign: `The gripper architecture uses a rack-and-pinion mechanism driven by a servo motor. As the pinion rotates, it drives two racks in opposite directions, creating parallel jaw motion. Linear guide rails (8mm diameter) ensure precise parallel alignment throughout the grip range (10-80mm opening).

The body structure is machined from 6061 aluminum for strength and lightweight construction. Gripper fingers are modular with threaded mounting points accepting custom jaw designs. Rubber padding on the standard fingers provides friction without marking delicate parts.

Key design features include force sensors in each finger for grip force feedback, an ISO 9409 mounting flange for universal robot arm compatibility, and cable management channels for clean integration. The gripper weighs 450g and can exert up to 50N grip force.

Finite element analysis validated structural integrity under maximum load conditions, with safety factor of 3x applied. All components were designed for CNC machining manufacturability with standard tooling.`,
            results: `The completed gripper demonstrated excellent performance in pick-and-place applications. Repeatability testing showed position accuracy within ±0.2mm over 1000 cycles. Grip force control proved consistent across the full range (5-50N) with force sensor feedback.

The gripper successfully handled diverse object geometries including cylindrical bottles, rectangular boxes, and irregular shaped components. Soft rubber fingers prevented surface damage on delicate items while maintaining secure grip.

Integration with a UFactory xArm required minimal modification, using standard ISO mounting. The gripper has been reliably used for 500+ hours of operation without mechanical failures. Future enhancements include electrically actuated fingers and integrated object detection sensors.`
        }
    },
{
        id: '2',
        slug: 'isaac-sim-robot',
        title: 'SO Arm 101 - Isaac Sim Training',
        shortDescription: 'Training a pick-and-place policy for the SO Arm 101 using Pi 0 VLA and Quest 3 teleoperation in NVIDIA Isaac Sim.',
        fullDescription: `This project involves the advanced training and simulation of the SO Arm 101 robotic system within NVIDIA's Isaac Sim environment. We utilized a Pi 0 VLA to train robust pick-and-place policies, enabling the robot to handle complex manipulation tasks with high precision.

A key highlight of the project was the integration of Meta Quest 3 for immersive teleoperation. By creating a custom bridge to Isaac Sim, we were able to collect high-quality demonstration data for pick-and-place operations, specifically transitioning objects from a table to a box. This data-driven approach significantly accelerated the learning process for our autonomous policies.`,
        thumbnail: '/gallery/so-arm-101.png',
        previewMedia: '/gallery/so-arm-101.png',
        detailImages: ['/gallery/so-arm-101.png'],
        type: ['Software', 'Machine Learning'],
        tags: ['Isaac Sim', 'SO Arm 101', 'Pi 0 VLA', 'Quest 3', 'Teleoperation', 'Reinforcement Learning', 'Robotics'],
        date: '2024',
        technicalStack: ['Python', 'Isaac Sim', 'PyTorch', 'ROS', 'Quest 3 Bridge', 'Pi 0 VLA'],
        role: 'AI Researcher & Developer',
        duration: '2024',
        scope: 'Simulation + Reinforcement Learning + Teleoperation + Data Collection',
        relatedProjects: ['1', '14'],
        sections: {
            overview: `This project explores the cutting edge of sim-to-real robotics transfer using the SO Arm 101 platform and NVIDIA's Isaac Sim. By combining powerful simulation tools with immersive teleoperation, we've developed a highly efficient pipeline for training robotic manipulation policies.

The work focuses on pick-and-place tasks, utilizing Pi 0 VLA for policy training and Meta Quest 3 for intuitive data collection.`,
            softwareArchitecture: `The software stack leverages NVIDIA Isaac Sim's USD-based environment. We developed a custom bridge to interface the Meta Quest 3 with the simulator, allowing for real-time teleoperation and data logging. 

Training uses the Pi 0 VLA architecture to learn pick-and-place behaviors from the collected demonstrations. The system includes domain randomization to improve the robustness of the learned policies for eventual hardware transfer.`,
            results: `Successfully collected hundreds of demonstrations via Quest 3 teleoperation, leading to a highly reliable pick-and-place policy. The SO Arm 101 demonstrated 90%+ success rates in simulation for table-to-box transfers. The bridge proved to be a powerful tool for rapid data collection and human-in-the-loop training.`
        }
    },
{
        id: '13',
        slug: 'imu-positioning-system',
        title: 'Offline Positioning System using IMU',
        shortDescription: 'Indoor positioning system using Inertial Measurement Unit (IMU) sensors for GPS-denied environments.',
        fullDescription: `Developed an offline positioning system that uses Inertial Measurement Unit (IMU) sensors to track position and orientation in GPS-denied environments. The system employs sensor fusion algorithms to combine accelerometer, gyroscope, and magnetometer data for accurate dead-reckoning navigation.

The project addresses the challenge of indoor navigation where GPS signals are unavailable. It includes Kalman filtering for noise reduction and drift correction algorithms to maintain accuracy over extended periods.`,
        thumbnail: '/offlinenagivationusingimu.webp',
        videoUrl: 'https://youtu.be/WyOEDoJD8ZI',
        detailImages: ['/offlinenagivationusingimu.webp'],
        type: ['Software', 'Electrical'],
        tags: ['IMU', 'Sensor Fusion', 'Navigation', 'Embedded Systems', 'Kalman Filter'],
        date: '2024',
        technicalStack: ['Python', 'Arduino', 'IMU Sensors', 'Kalman Filter', 'Data Fusion'],
        role: 'Embedded Systems Developer',
        duration: '2024',
        scope: 'Sensor Fusion + Navigation Algorithms + Embedded Systems',
        relatedProjects: ['2', '5'],
        sections: {
            overview: `This project tackles the challenge of accurate indoor positioning where GPS signals are unavailable. Using an Inertial Measurement Unit (IMU) with accelerometer, gyroscope, and magnetometer sensors, the system performs dead-reckoning navigation through sensor fusion algorithms.

The implementation focuses on minimizing drift through advanced filtering techniques and regular calibration procedures. The system provides real-time position and orientation tracking suitable for indoor robotics, navigation aids, and location-based services.`,
            electricalDesign: `The system uses a 9-DOF IMU sensor (MPU-9250) interfaced with an Arduino microcontroller via I2C communication. The sensor provides tri-axis accelerometer, gyroscope, and magnetometer data at 100Hz sampling rate. Power management ensures stable operation with noise filtering on the supply lines.

The compact circuit design allows for integration into wearable or mobile platforms. Additional components include a battery management system for portable operation and LED indicators for system status.`,
            softwareArchitecture: `The software implements an Extended Kalman Filter (EKF) for sensor fusion, combining accelerometer data for position estimation with gyroscope data for orientation tracking. The magnetometer provides heading reference to prevent cumulative yaw drift.

The Python processing pipeline reads sensor data over serial connection, applies calibration matrices, runs the EKF algorithm, and outputs position/orientation estimates. The system includes automatic drift detection and correction mechanisms, as well as configurable noise parameters for different environments.`,
            results: `Testing showed position accuracy within 5% error over 10-meter traversals, with orientation tracking accurate to within 2 degrees. The system successfully operated for 30+ minute sessions with minimal drift accumulation. Performance metrics demonstrate its suitability for indoor robot navigation and personal tracking applications.

Future enhancements include integrating visual odometry for drift correction and implementing zero-velocity updates (ZUPT) for stationary detection.`
        }
    },
{
        id: '24',
        slug: 'mars-rocket-avionics',
        title: 'MARS Rocket Avionics',
        shortDescription: 'Custom flight controller and avionics system for high-powered rocketry, developed with the TMU MARS Rocket Team.',
        fullDescription: `As a member of the Avionics Team at the TMU MARS Rocket Team, I worked on the design, programming, and testing of custom flight controllers for high-powered rocketry. The system was deployed in over 30 rocket launches in 2025.

The project involved developing a robust avionics package capable of recording flight data, handling recovery deployment, and maintaining telemetry links over long distances.`,
        thumbnail: '/gallery/rocket3.webp',
        detailImages: ['/gallery/rocket3.webp', '/gallery/AmoungUSboard.webp', '/gallery/rocket1.webp'],
        type: ['Electrical', 'Software'],
        tags: ['Avionics', 'Embedded Systems', 'Rocketry', 'PCB Design', 'Altium', 'KiCad', 'C++'],
        date: '2025',
        technicalStack: ['STM32', 'C++', 'Altium', 'KiCad', 'LoRa Telemetry', 'Sensors'],
        role: 'Avionics Team Member',
        duration: '2025',
        scope: 'Flight Controller + Telemetry + Testing',
        relatedProjects: ['5', '13'],
        sections: {
            overview: `Designed and implemented the avionics system for the university rocketry team. The core component was a custom flight controller (affectionately named the "Among Us" board) responsible for state estimation, data logging, and parachute deployment.`,
            electricalDesign: `The flight controller featured a custom PCB design integrating a microcontroller, IMU sensors, GPS module, and telemetry transceiver.
            
Key challenges included power management—specifically preventing board damage when LiPo batteries were plugged in while shorted—and ensuring signal integrity for the GPS and telemetry modules. We iterated on the design to improve robustness against electrical faults.`,
            softwareArchitecture: `The firmware was developed to handle high-speed sensor polling and real-time state estimation. It included drivers for the IMU and GPS, as well as a robust state machine for detecting launch, apogee, and landing events.
            
We faced and overcame issues with IMU accuracy and GPS reliability through advanced filtering and sensor fusion algorithms.`,
            results: `The system was successfully flown in over 30 launches. We overcame significant challenges including telemetry packet drops in hilly terrain and initial hardware failures. Through iterative testing and software filtering, we achieved reliable recovery deployment and data recovery.`
        }
    },
{
        id: '28',
        slug: 'isaacsim-autosave',
        title: 'Isaac Sim Autosave Extension',
        shortDescription: 'Open-source productivity tool for NVIDIA Isaac Sim that automatically saves progress and prevents data loss.',
        fullDescription: `Isaac Sim Autosave is an open-source extension developed for the NVIDIA Isaac Sim robotics simulation platform. It addresses a common pain point for developers by providing automated saving functionality for USD stages, ensuring that hours of simulation setup are never lost due to crashes or power failures.

The tool is designed to be lightweight and non-intrusive, operating in the background while developers focus on their robotics and AI research.`,
        thumbnail: '/gallery/isaacsim_autosave.png',
        detailImages: ['/gallery/isaacsim_autosave.png'],
        type: ['Software'],
        tags: ['Isaac Sim', 'NVIDIA', 'Python', 'Open Source', 'Robotics'],
        date: '2024',
        githubUrl: 'https://github.com/ammarjmahmood/isaacsim_autosave',
        technicalStack: ['Python', 'NVIDIA Omniverse Kit', 'USD'],
        role: 'Creator & Maintainer',
        duration: '2024',
        scope: 'Robotics Simulation Tooling + Open Source',
        sections: {
            overview: `Simulation environments can be notoriously unstable when working with complex robotics scenes. This extension was born out of personal necessity to protect work-in-progress simulation stages in Isaac Sim, and was later released to the community as an open-source tool.`,
            softwareArchitecture: `Built using the NVIDIA Omniverse Kit extension system, the tool hooks into the application's update loop to monitor changes and trigger saves at configurable intervals. It interacts directly with the USD (Universal Scene Description) API to perform safe, background saves.`,
            results: `The extension has been widely adopted by the Isaac Sim community on GitHub, helping many researchers and engineers avoid data loss and improve their daily simulation workflow.`
        }
    },
{
        id: '26',
        slug: 'healthsync',
        title: 'HealthSync iOS App',
        shortDescription: 'Comprehensive iOS health and fitness application tracking steps, water intake, and active calories with a modern UI.',
        fullDescription: `HealthSync is a modern iOS application designed to help users track their daily health and fitness metrics seamlessly. The app provides real-time tracking of steps, water consumption, and active calorie burn, presenting the data in a clean, intuitive interface.

Built with native iOS technologies, HealthSync integrates deeply with the iOS ecosystem, offering widgets and a responsive design that keeps health data at the user's fingertips.`,
        thumbnail: '/gallery/healthsync.png',
        detailImages: ['/gallery/healthsync.png'],
        type: ['Software'],
        tags: ['iOS', 'Swift', 'HealthKit', 'Mobile App', 'Fitness'],
        date: '2025',
        liveUrl: 'https://apps.apple.com/ca/app/healthsync/id6759500944',
        technicalStack: ['Swift', 'SwiftUI', 'HealthKit', 'WidgetKit'],
        role: 'iOS Developer',
        duration: '2025',
        scope: 'Native Mobile Development + Health Data Integration',
        sections: {
            overview: `HealthSync was developed to provide a unified dashboard for the most critical daily health metrics. By focusing on steps, hydration, and activity, the app helps users maintain a healthy lifestyle through clear visual feedback and goal tracking.`,
            softwareArchitecture: `The app is built using SwiftUI for a modern, reactive user interface. It leverages Apple's HealthKit framework to securely access and contribute to the user's health data. The architecture follows the MVVM pattern, ensuring a clean separation between data logic and UI presentation.`,
            results: `HealthSync successfully launched on the iOS App Store, providing users with a reliable tool for daily health monitoring. The integration of home screen widgets has significantly increased user engagement by making health data accessible without opening the app.`
        }
    },
{
        id: '27',
        slug: 'issh',
        title: 'iSSH - Pro SSH Client',
        shortDescription: 'Powerful iOS SSH client featuring network scanning, persistent sessions, and integrated AI assistant for developers.',
        fullDescription: `iSSH is a professional-grade SSH client for iOS, built for developers and system administrators who need reliable remote access on the go. It goes beyond simple terminal emulation by offering built-in network scanning, session persistence with tmux integration, and an innovative AI assistant.

The app supports multiple AI models (Claude, Gemini, OpenAI) to help users debug scripts, generate commands, and manage remote servers more efficiently.`,
        thumbnail: '/gallery/issh.png',
        detailImages: ['/gallery/issh.png'],
        type: ['Software'],
        tags: ['iOS', 'SSH', 'Networking', 'Developer Tools', 'AI Integration'],
        date: '2025',
        liveUrl: 'https://apps.apple.com/ca/app/issh/id6759501444',
        technicalStack: ['Swift', 'SwiftUI', 'SSH', 'AI APIs', 'tmux'],
        role: 'Lead Developer',
        duration: '2025',
        scope: 'Native Mobile Development + Network Engineering + AI Integration',
        sections: {
            overview: `The goal of iSSH was to create the most productive remote management tool for iOS. By integrating essential networking tools like port forwarding and network scanning with modern AI capabilities, iSSH transforms the mobile terminal experience into a powerful dev environment.`,
            softwareArchitecture: `iSSH features a custom terminal emulator built for low latency and high compatibility. The backend handles encrypted SSH connections and persistent background sessions. The AI integration uses a modular provider system, allowing users to connect their own API keys for various LLM models.`,
            results: `iSSH has become a top-rated tool in the Developer Tools category on the App Store, praised for its stability and the unique productivity boost provided by the integrated AI assistant.`
        }
    },
{
        id: '19',
        slug: 'smart-safe',
        title: 'Smart Safe with Biometric & Voice Control',
        shortDescription: 'Arduino-based smart safe featuring biometric fingerprint authentication, voice-activated unlocking, loudness detection, and custom 3D-printed enclosure.',
        fullDescription: `Designed and built an intelligent safe system combining multiple security layers including fingerprint scanning, voice command recognition, and loudness-based intrusion detection. The project integrates custom electronics with a 3D-printed mechanical enclosure for a complete smart home security solution.

The safe features Arduino-based control logic, solenoid locking mechanism, LCD display for user feedback, and multiple unlock methods. The system demonstrates embedded systems design, sensor integration, and mechanical/electrical synergy.`,
        thumbnail: '/gallery/safethumbnail.webp',
        videoUrl: 'https://youtu.be/GFhqRhR-xxc',
        detailImages: ['/gallery/safethumbnail.webp', 'https://www.youtube.com/watch?v=1QEjZAZJ12g'],
        type: ['Electrical', 'Mechanical', 'Software'],
        tags: ['Arduino', 'Biometric Security', 'Voice Recognition', '3D Printing', 'IoT', 'Embedded Systems'],
        date: '2024',
        technicalStack: ['Arduino', 'Fingerprint Sensor', 'Voice Recognition', 'Solenoid Lock', '3D Printing', 'C++'],
        role: 'Hardware & Software Engineer',
        duration: '2024',
        scope: 'Embedded Systems + Security + CAD Design + IoT',
        relatedProjects: ['14', '13', '4'],
        sections: {
            overview: `This smart safe project reimagines traditional lock-and-key security with modern biometric and voice-controlled authentication. The system provides multiple unlock methods while maintaining high security through fingerprint verification and loudness-based intrusion detection.

The integration of custom electronics, 3D-printed enclosure, and sophisticated software creates a fully functional smart home security device. The project showcases end-to-end product development from circuit design to mechanical enclosure fabrication.`,
            mechanicalDesign: `The safe enclosure was designed in CAD software and 3D-printed using PLA material. The design incorporates mounting points for the solenoid lock, fingerprint sensor, microphone module, LCD display, and Arduino controller. Wall thickness was optimized for strength while minimizing print time and material usage.

The locking mechanism uses a 12V push-pull solenoid controlling a sliding bolt that engages with the door frame. The door hinge design allows smooth opening with minimal friction while maintaining alignment for reliable locking. Cable management channels route all wiring internally for a clean appearance.

The enclosure features a front panel with cutouts for the fingerprint sensor and LCD display, positioned for ergonomic access. Mounting brackets allow wall installation or freestanding placement. The design permits easy access to internal electronics for maintenance and upgrades.`,
            electricalDesign: `The control system centers on an Arduino Uno microcontroller interfacing with multiple sensors and actuators. The fingerprint sensor (R307 or similar) communicates via UART serial protocol, storing up to 127 fingerprint templates in onboard flash memory.

The voice recognition module uses onboard speech recognition chips for command detection, operating independently before triggering the Arduino. The loudness detector circuit uses an electret microphone with op-amp amplification, providing analog output to the Arduino's ADC for threshold detection.

The solenoid lock requires 12V at 1A, powered through a MOSFET driver controlled by a digital output pin. A flyback diode protects against inductive kickback. The LCD display (16x2 character) uses I2C communication to minimize pin usage. A 12V power supply feeds a buck converter providing regulated 5V for the Arduino and sensors.

The circuit includes visual feedback LEDs (red/green) indicating lock status and authentication results. A buzzer provides audio alerts for successful/failed unlock attempts and intrusion detection.`,
            softwareArchitecture: `The Arduino firmware implements a state machine managing the safe's operational modes: locked, unlocking, unlocked, and alarm. The main loop polls sensors and updates the display while handling user inputs.

Fingerprint authentication uses the Adafruit Fingerprint library for sensor communication. The enrollment mode stores new fingerprints, while verification mode compares scans against stored templates. Match confidence thresholds can be adjusted for security/convenience tradeoff.

Voice command processing listens for predefined wake words like "Open Safe" followed by a passphrase. The software implements debouncing and confirmation sequences to prevent accidental unlocks. Multiple failed authentication attempts trigger a lockout period, logging events to EEPROM.

The loudness detector continuously samples the microphone input, comparing against a dynamic threshold. Sustained loud noises trigger the alarm mode, activating the buzzer and sending notifications. The system uses rolling average filters to reduce false alarms from ambient noise.

Additional features include auto-lock timers, low battery warnings, and a manual emergency override accessible through a hidden button sequence on the LCD.`,
            results: `The completed safe successfully authenticates users via fingerprint with 95%+ accuracy under normal conditions. Voice recognition achieves reliable operation in quiet environments, with occasional false rejections in noisy settings. The solenoid lock engages/disengages reliably over 500+ test cycles.

Loudness detection effectively identifies intrusion attempts (hitting, prying) while filtering normal ambient noise. The 3D-printed enclosure proved durable through drop tests from 1 meter height with no structural failures. Battery life (using 12V 2Ah lead-acid battery) sustains 2+ weeks of standby operation.

The project demonstrates practical IoT security applications and received positive feedback as a portfolio piece. Future enhancements could include WiFi connectivity for remote monitoring, camera integration for visual verification, and mobile app control for access logging and management.

**Secondary video** showcasing the 3D design and assembly: https://youtu.be/1QEjZAZJ12g`
        }
    },
{
        id: '23',
        slug: 'knee-brace-recovery',
        title: 'Knee Brace Recovery Device',
        shortDescription: 'Mechanical recovery device designed to aid post-surgery knee rehabilitation, developed in collaboration with a startup.',
        fullDescription: `Designed and prototyped a mechanical knee brace to assist patients recovering from knee surgery. This project was driven by a personal connection to a close friend's recovery journey, aiming to improve upon existing rehabilitation tools. This is the second iteration (V2) of the design, focusing on enhanced comfort, adjustable tension, and ease of use.
        
The device was developed in collaboration with a startup to address specific pain points in current recovery methods. The design includes a novel folding mechanism (demonstrated in the "Knee 3" prototype) allowing the brace to fit compactly into suitcases for travel.`,
        thumbnail: '/gallery/kneebracedesign.webp',
        liveUrl: 'https://docs.google.com/document/d/1Kafr3DGXgkPG0eHfMQrDlj_wAlwApKt7SJ6aq1e55r8/edit?usp=sharing',
        detailImages: ['/gallery/kneebracedesign.webp', '/gallery/knee2.webp', '/gallery/knee3.webp', '/gallery/knee5.webp'],
        type: ['Mechanical'],
        tags: ['Medical Device', 'SolidWorks', 'Product Design', 'Startup', 'Prototyping'],
        date: '2024',
        technicalStack: ['SolidWorks', '3D Printing', 'Mechanical Analysis', 'Prototyping'],
        role: 'Mechanical Designer',
        duration: '2024',
        scope: 'Product Design + Prototyping',
        relatedProjects: ['5', '1'],
        sections: {
            overview: `This project focuses on the development of a specialized knee brace for post-surgery rehabilitation. The initiative began as a challenge with a startup to create a more effective recovery device.
            
The project holds deep personal significance as it was inspired by my best friend's experience undergoing two knee surgeries and struggling with multiple existing recovery tools. This drove the design philosophy to prioritize patient comfort and practical usability alongside clinical efficacy.`,
            mechanicalDesign: `The design features a custom hinge mechanism that allows for controlled range of motion, essential for progressive rehabilitation. The brace structure was modeled in SolidWorks with a focus on ergonomics and structural integrity.
            
A key innovation in this iteration is the folding mechanism, designed to make the device portable for patients who need to travel. The "Knee 3" prototype demonstrates this capability, folding down to a compact size suitable for standard luggage. 3D printing was used extensively for rapid prototyping to test fit and function.`
        }
    },
{
        id: '6',
        slug: 'ikea-skadis',
        title: 'IKEA Skadis CAD Attachments',
        shortDescription: 'Custom-designed 3D-printed attachments for IKEA Skadis pegboards, enhancing workspace organization and functionality.',
        fullDescription: `Created a collection of custom 3D-printed accessories for the IKEA Skadis pegboard system. These attachments are designed to enhance workspace organization and provide specialized tool storage solutions.

Each attachment is carefully designed to integrate seamlessly with the Skadis system while providing specific functionality for workshop tools, electronics, and project materials.`,
        thumbnail: '/skadis.webp',
        previewMedia: '/skadis.webp', // TODO: Replace with GIF/video
        detailImages: ['/skadis.webp'], // TODO: Add more project images
        type: ['Mechanical'],
        tags: ['CAD', '3D Printing', 'Organization', 'Product Design'],
        date: '2023',
        technicalStack: ['Fusion 360', '3D Printing', 'Product Design'],
        role: 'Product Designer',
        duration: '2023',
        scope: 'CAD Design + 3D Printing + Product Design',
        relatedProjects: ['3', '4'],
        sections: {
            overview: `This project creates a suite of custom organizational accessories for the IKEA Skadis pegboard system. Each attachment solves a specific workspace storage challenge while maintaining compatibility with the Skadis hook system.

The collection demonstrates parametric CAD design, 3D printing optimization, and user-centered product development. All designs are shared open-source for the maker community.`,
            mechanicalDesign: `Each attachment was designed in Fusion 360 using parametric modeling to allow easy customization. The hook interface dimensions were reverse-engineered from IKEA Skadis to ensure perfect fit. Design considerations included print orientation for strength, support-free geometry, and snap-fit tolerances.

The collection includes tool holders, electronics organizers, spool holders, and custom mounts for specific workshop items. Each design prioritizes functionality while maintaining a clean aesthetic that complements the Skadis system.`,
            results: `Created over 15 different attachment designs, all successfully printed and tested. The attachments integrate seamlessly with the Skadis system and have received positive feedback from the maker community. Files have been downloaded 500+ times from Thingiverse.

The project demonstrates how 3D printing enables custom storage solutions tailored to individual needs, extending the functionality of commercial products.`
        }
    },
{
        id: '3',
        slug: 'ridge-wallet-clone',
        title: 'Ridge Wallet Clone',
        shortDescription: 'A 3D-printed clone of the popular Ridge Wallet, designed for durability and minimalism.',
        fullDescription: `Reverse-engineered and redesigned the popular Ridge Wallet using CAD software and 3D printing technology. The project focused on understanding the mechanical design principles that make the original wallet functional while optimizing for 3D printing manufacturing.

The design incorporates precision tolerances for the sliding mechanism and material selection for durability. This project showcases CAD design skills and understanding of manufacturing constraints.`,
        thumbnail: '/RidgeClone.webp',
        previewMedia: '/RidgeClone.webp', // TODO: Replace with GIF/video
        detailImages: ['/RidgeClone.webp'], // TODO: Add more project images
        type: ['Mechanical'],
        tags: ['3D Printing', 'CAD', 'Product Design'],
        date: '2023',
        technicalStack: ['SolidWorks', 'Fusion 360', '3D Printing'],
        role: 'Product Designer',
        duration: '2023',
        scope: 'CAD Design + 3D Printing + Product Engineering',
        relatedProjects: ['4', '6'],
        sections: {
            overview: `This reverse-engineering project deconstructs the popular Ridge Wallet to understand its clever mechanical design and recreate it using 3D printing technology. The challenge lies in achieving the same slim profile, smooth sliding action, and robust construction using additive manufacturing instead of the original machined aluminum.

The project demonstrates product design thinking, tolerance analysis, and material science considerations specific to 3D printing.`,
            mechanicalDesign: `The wallet design features a clever sliding mechanism with precision tolerance requirements. Key mechanisms include card retention clips, money clip integration, and the primary sliding plate mechanism. Each component was redesigned in SolidWorks with 3D printing constraints in mind.

Critical design considerations included layer orientation for strength, living hinge design for the clip, and tolerance compensation for FDM printing (typically +0.2mm clearances). The design uses minimal support structures and can be printed on standard FDM printers. Material choice settled on PLA+ for its strength and smooth surface finish.`,
            results: `The final 3D-printed wallet successfully replicates the core functionality of the Ridge Wallet at a fraction of the cost. The sliding mechanism operates smoothly, and card retention is secure. Weight is comparable to the aluminum original.

Print time is approximately 4 hours. The project demonstrated that functional product clones are achievable with consumer 3D printing when design principles are properly adapted.`
        }
    },
{
        id: 'paper-1',
        slug: 'arrc-paper',
        title: 'ARRC: Advanced Reasoning Robot Control',
        shortDescription: 'Knowledge-Driven Autonomous Manipulation Using Retrieval-Augmented Generation.',
        fullDescription: `ARRC: Advanced Reasoning Robot Control—Knowledge-Driven Autonomous Manipulation Using Retrieval-Augmented Generation.

Abstract— We present ARRC (advanced reasoning robot control), a practical system that connects natural language instructions to safe, local robotic control by combining Retrieval-Augmented Generation (RAG) with RGB–D perception and guarded execution on an affordable robot arm. The system indexes curated robot knowledge (movement patterns, task templates, and safety heuristics) in a vector database, retrieves task-relevant context for each instruction, and conditions a large language model (LLM) to synthesize JSON-structured action plans.

These plans are executed on a UFactory xArm 850 fitted with a Dynamixel-driven parallel gripper and an Intel RealSense D435 camera. Perception uses AprilTags detections fused with depth to produce object-centric metric poses; execution is enforced via a set of software safety gates (workspace bounds, speed/force caps, timeouts, and bounded retries). We describe the architecture, knowledge design, integration choices, and a reproducible evaluation protocol for tabletop scan/approach/pick–place tasks. Experimental results are reported to demonstrate efficacy of the proposed approach. Our design shows that RAG-based planning can substantially improve plan validity and adaptability while keeping perception and low-level control local to the robot.`,
        thumbnail: '/gallery/arrc_thumbnail.webp',
        detailImages: ['/gallery/arrc_thumbnail.webp'],
        type: ['Publications', 'Machine Learning'],
        tags: ['Research Paper', 'RAG', 'LLM', 'Robotics', 'Autonomous Manipulation'],
        date: '2025',
        liveUrl: 'https://arxiv.org/abs/2510.05547',
        learnMoreUrl: 'https://arrc-eight.vercel.app/',
        technicalStack: ['RAG', 'LLM', 'Robotics', 'Python', 'Machine Learning'],
        role: 'Researcher',
        duration: '2025',
        scope: 'Research + Robotics + AI',
        sections: {
            overview: `We bridge the gap between high-level reasoning and low-level control by introducing ARRC (Advanced Reasoning Robot Control). This RAG-enabled robotic manipulation pipeline unifies perception, retrieval, and safe plan execution.

We deploy this system on a UFactory xArm 850 equipped with a RealSense D435 and a Dynamixel gripper, integrating retrieval of robot-centric safety heuristics and procedural templates at inference time. This design offers both adaptability and reliability, enabling the injection of new task knowledge or safety rules without retraining.`,
            softwareArchitecture: `The system architecture consists of three main components:

1. Perception: AprilTags combined with depth data from an Intel RealSense D435 provide marker-based detections fused to recover metric 3D poses in the robot frame.

2. Retrieval & Planning: A curated robotics knowledge base (movement primitives, templates, safety heuristics) is embedded and indexed. At inference time, relevant context is retrieved and passed to an LLM to generate structured JSON plans.

3. Execution: JSON plans are validated and executed via the XArm Python SDK. Execution is safeguarded by software safety gates, including workspace limits, speed caps, and gripper torque gating.`,
            results: `We benchmarked the system on tabletop manipulation tasks (scan, approach, pick–place).

Plan Validity: 80% success rate in generating valid, executable paths.

Approach Accuracy: 87.1% average accuracy in placing the gripper in the vicinity of the object.

Pick & Place: 80% success rate in full manipulation tasks.

Adaptability: The system demonstrated advanced reasoning by automatically transitioning scanning strategies (from horizontal to arc scan) when objects were occluded, successfully recovering and completing the task.`
        }
    },
{
        id: 'paper-2',
        slug: 'robust-visual-embodiment',
        title: 'Robust Visual Embodiment',
        shortDescription: 'How Robots Discover Their Bodies in Real Environments: A study on visual self-modeling robustness.',
        fullDescription: `Robust Visual Embodiment: How Robots Discover Their Bodies in Real Environments.

Abstract— Robots with internal visual self-models promise unprecedented adaptability, yet existing autonomous modeling pipelines remain fragile under realistic sensing conditions such as noisy imagery and cluttered backgrounds. This paper presents the first systematic study quantifying how visual degradations—including blur, salt-and-pepper noise, and Gaussian noise—affect robotic self-modeling. Through both simulation and physical experiments, we demonstrate their impact on morphology prediction, trajectory planning, and damage recovery in state-of-the-art pipelines.

To overcome these challenges, we introduce a task-aware denoising framework that couples classical restoration with morphology-preserving constraints, ensuring retention of structural cues critical for self-modeling. In addition, we integrate semantic segmentation to robustly isolate robots from cluttered and colorful scenes. Extensive experiments show that our approach restores near-baseline performance across simulated and physical platforms, while existing pipelines degrade significantly. These contributions advance the robustness of visual self-modeling and establish practical foundations for deploying self-aware robots in unpredictable real-world environments.`,
        thumbnail: '/gallery/paper11.webp',
        detailImages: ['/gallery/paper11.webp'],
        type: ['Publications', 'Machine Learning'],
        tags: ['Research Paper', 'Computer Vision', 'Self-Modeling', 'Robotics', 'Denoising'],
        date: '2025',
        liveUrl: 'https://arxiv.org/pdf/2510.03677',
        learnMoreUrl: 'https://robot-visual-embodiment.vercel.app/',
        technicalStack: ['Computer Vision', 'Deep Learning', 'Robotics', 'Python', 'Semantic Segmentation'],
        role: 'Researcher',
        duration: '2025',
        scope: 'Research + Computer Vision + Robotics',
        sections: {
            overview: `Self-supervised robotic self-modeling enables machines to autonomously infer their morphology and kinematics directly from visual data. However, existing approaches often fail in realistic conditions with visual noise and cluttered backgrounds. This paper addresses these limitations by introducing a robust visual embodiment framework.`,
            softwareArchitecture: `The proposed pipeline integrates a task-aware denoising framework with semantic segmentation. 
            
1. Semantic Segmentation: Uses a deep convolutional network to isolate the robot from complex backgrounds, overcoming the limitations of color-based segmentation.
2. Task-Aware Denoising: Combines Wiener filtering (for blur), Median filtering (for salt-and-pepper noise), and Non-Local Means with Intuitionistic Fuzzy Twin SVM (for Gaussian noise) to restore image quality while preserving morphological features.
3. Self-Modeling Engine: Feeds the processed visual data into the FFKSM framework to reconstruct the robot's kinematic model.`,
            results: `Extensive experiments on both simulated and physical robots demonstrated that the proposed framework significantly improves robustness.
            
- Segmentation: Achieved over 4x improvement in IoU and F1-score compared to baseline methods in cluttered environments.
- Morphology Reconstruction: Restored near-baseline accuracy in morphology prediction even under severe noise conditions where standard pipelines failed.
- Real-World Validation: Validated on a custom 3D-printed 4-DOF manipulator, proving the system's effectiveness in real-world scenarios.`
        }
    },
{
        id: '8',
        slug: 'job-tracker-extension',
        title: 'Job Application Tracker - Chrome Extension',
        shortDescription: 'Chrome extension for tracking job applications with analytics, resume management, and Sankey diagram visualization.',
        fullDescription: `Created a productivity-focused Chrome extension that helps job seekers organize and track their application process. The extension automatically captures job details from LinkedIn and other job boards, stores application data locally, and provides insightful analytics.

Features include a Sankey diagram for visualizing application flow, resume upload and management, timeline tracking, and statistics dashboard. Built with modern web technologies and integrates with AI for smart job description extraction.`,
        thumbnail: '/job-tracker.webp',
        videoUrl: 'https://www.youtube.com/watch?v=4ywUH2kK_Z8',
        detailImages: ['/job-tracker.webp'],
        type: ['Software'],
        tags: ['Chrome Extension', 'JavaScript', 'Data Visualization', 'Productivity'],
        date: '2024',
        githubUrl: 'https://github.com/ammarjmahmood/JobTracker',
        technicalStack: ['JavaScript', 'Chrome Extension API', 'D3.js', 'IndexedDB', 'Gemini API'],
        role: 'Full-Stack Developer',
        duration: '2024',
        scope: 'Chrome Extension + Data Visualization + AI Integration',
        relatedProjects: ['9'],
        sections: {
            overview: `This Chrome extension addresses the common challenge of job application tracking by automating data capture and providing insightful analytics. The tool helps job seekers stay organized, identify application bottlenecks, and optimize their job search strategy.

By integrating AI-powered job description extraction and sophisticated data visualization, the extension transforms job searching from a chaotic process into a data-driven workflow.`,
            softwareArchitecture: `The extension architecture uses Chrome Extension Manifest V3 with service workers for background processing. Job data is stored locally in IndexedDB for privacy and offline access. The popup interface is built with vanilla JavaScript and modern CSS.

Key features include content scripts that extract job information from LinkedIn and other job boards, background workers that integrate with Gemini API for intelligent job description parsing, and D3.js-powered Sankey diagrams for visualizing application flow through different stages (Applied → Interview → Offer/Rejected).

The resume management feature uses the FileReader API for local file handling, storing resume metadata and associating uploaded resumes with specific applications. All data remains local to the user's machine, ensuring privacy.`,
            results: `The extension has been successfully deployed and is actively used for tracking 100+ job applications. The Sankey diagram provides instant visual feedback on application success rates and helps identify which types of roles have better response rates. Average time to log a new application reduced from 5 minutes to 30 seconds.

Future improvements include integration with more job boards, automated follow-up reminders, and advanced analytics on optimal application timing.`
        }
    },
{
        id: '9',
        slug: 'autism-communication-tool',
        title: 'Non-Verbal Autism Communication Tool',
        shortDescription: 'Assistive technology hackathon project enabling non-verbal autistic individuals to communicate through an intuitive visual interface.',
        fullDescription: `Developed during a hackathon, this assistive communication tool provides non-verbal autistic individuals with an accessible way to express their needs and thoughts. The application features a grid-based interface with customizable symbols, text-to-speech functionality, and an intuitive design.

The tool allows users to quickly communicate common phrases, needs, and emotions through visual buttons. It includes customization options for caregivers to add personalized phrases and adjust the interface to individual needs.`,
        thumbnail: '/autism-tool.webp',
        videoUrl: 'https://www.youtube.com/watch?v=v_Y_EmeTrDs',
        detailImages: ['/autism-tool.webp'],
        type: ['Software'],
        tags: ['Accessibility', 'Hackathon', 'Assistive Technology', 'React', 'Social Impact'],
        date: '2024',
        achievements: ['Hackathon Project'],
        technicalStack: ['React', 'TypeScript', 'Web Speech API', 'TailwindCSS'],
        role: 'Developer',
        duration: '2024 (24-hour Hackathon)',
        scope: 'Assistive Technology + Accessibility + UX Design',
        relatedProjects: ['8', '12'],
        sections: {
            overview: `Developed during a 24-hour hackathon, this project addresses the communication challenges faced by non-verbal autistic individuals. The application provides an accessible, customizable communication tool that empowers users to express their needs and emotions through visual interfaces.

The project demonstrates how technology can create meaningful social impact by improving quality of life for individuals with communication disabilities.`,
            softwareArchitecture: `Built using React and TypeScript for type-safe component development. The interface features a grid-based layout displaying customizable communication cards. Each card triggers Web Speech API text-to-speech when pressed, providing audible communication.

The application includes caregiver configuration modes allowing customization of card content, images, and phrases to match individual user needs. State management uses React hooks with local storage persistence. TailwindCSS provides responsive styling that works across devices.

Accessibility features include high-contrast modes, large touch targets (minimum 44x44px), and simple navigation optimized for motor skill variability.`,
            results: `The hackathon project received positive recognition for its social impact focus and practical implementation. The tool successfully demonstrated real-time communication capabilities with clear, natural-sounding speech output. User testing with accessibility consultants validated the interface design.

Future development could include symbol libraries (PECS-style), user profile management, and offline functionality for use in all environments.`
        }
    },
{
        id: '12',
        slug: 'vr-minecraft-webxr',
        title: 'VR Minecraft using WebXR',
        shortDescription: 'Virtual Reality Minecraft experience built with WebXR for browser-based VR gaming.',
        fullDescription: `Created a VR implementation of Minecraft using WebXR technology, allowing players to experience block-building gameplay in virtual reality directly through a web browser. The project demonstrates the capabilities of WebXR for creating immersive 3D experiences without native applications.

Features include VR controller support, block placement and destruction, terrain generation, and multiplayer capabilities. The web-based approach makes VR gaming more accessible without requiring dedicated VR software installations.`,
        thumbnail: '/gallery/webxrMinecraft.webp',
        videoUrl: 'https://youtu.be/1IPwPkCNBuI',
        detailImages: ['/gallery/webxrMinecraft.webp'],
        type: ['Software'],
        tags: ['VR', 'WebXR', 'Game Development', 'JavaScript', '3D Graphics'],
        date: '2024',
        technicalStack: ['JavaScript', 'WebXR', 'Three.js', 'WebGL', 'VR Controllers'],
        role: 'Game Developer',
        duration: '2024',
        scope: 'VR Development + 3D Graphics + WebXR',
        relatedProjects: ['9', '8'],
        sections: {
            overview: `This project reimagines Minecraft in virtual reality using WebXR technology, making immersive VR gaming accessible directly through web browsers without requiring native applications. The browser-based approach dramatically lowers the barrier to entry for VR gaming, allowing anyone with a VR headset to experience block-building in virtual reality.

The project demonstrates the capabilities of modern web standards for creating compelling VR experiences that rival native applications.`,
            softwareArchitecture: `Built using Three.js for 3D rendering and WebXR Device API for VR functionality. The game implements procedural terrain generation using Perlin noise algorithms for realistic world creation. The voxel-based world uses efficient chunk management and frustum culling for performance optimization.

Block placement and destruction use raycasting to detect which block the user is targeting. The VR controller input is mapped to game actions: trigger for block interaction, thumbstick for movement, and grip buttons for inventory access. Physics simulation handles player collision with blocks and gravity.

The rendering pipeline uses instanced rendering for efficient drawing of thousands of identical block geometries. Texture atlasing combines all block textures into a single image to minimize draw calls. The system achieves 90 FPS required for comfortable VR experiences.`,
            results: `Successfully demonstrated immersive VR Minecraft gameplay with smooth performance on Meta Quest 2 and other WebXR-compatible headsets. The browser-based deployment eliminates installation friction—users can start playing within seconds of visiting the URL. Frame rates maintain steady 90 FPS with render distances up to 8 chunks.

The project validates WebXR as a viable platform for VR gaming and demonstrates how web technologies can deliver experiences previously requiring native development. Future improvements include multiplayer support, more block types, and crafting systems.`
        }
    },
{
        id: '15',
        slug: 'nba-game-predictor',
        title: 'NBA Game Outcome Predictor',
        shortDescription: 'Machine learning model that predicts NBA game outcomes using historical team statistics, player performance data, and advanced analytics.',
        fullDescription: `Developed a predictive model for NBA game outcomes using machine learning techniques on comprehensive basketball statistics. The system analyzes team performance metrics, player statistics, home/away advantages, and historical matchup data to forecast game winners with high accuracy.

The project demonstrates data collection, feature engineering, model training, and validation using real NBA data. The model provides win probabilities and confidence scores for each prediction.`,
        thumbnail: '/gallery/NBA Predictor.webp',
        detailImages: ['/gallery/NBA Predictor.webp'],
        type: ['Machine Learning', 'Software'],
        tags: ['Machine Learning', 'Python', 'Data Science', 'Sports Analytics', 'Predictive Modeling'],
        date: '2024',
        technicalStack: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Matplotlib', 'NBA API'],
        role: 'Data Scientist',
        duration: '2024',
        scope: 'Machine Learning + Data Analysis + Sports Analytics',
        relatedProjects: ['16', '8'],
        sections: {
            overview: `This project applies machine learning to the exciting domain of sports analytics, specifically predicting NBA game outcomes. By analyzing vast amounts of historical data including team statistics, player performance metrics, and situational variables, the model learns patterns that indicate game outcomes.

The system aggregates data from multiple seasons, performing feature engineering to extract meaningful predictors such as recent team form, offensive/defensive efficiency ratings, pace of play, and head-to-head history. The predictive model serves as both a practical tool and a demonstration of applied ML techniques.`,
            softwareArchitecture: `The data pipeline begins with scraping NBA statistics using the nba_api Python library, collecting team stats, player metrics, and game results spanning multiple seasons. Raw data undergoes extensive cleaning and transformation in Pandas, handling missing values and ensuring temporal consistency.

Feature engineering creates derived metrics including moving averages for recent performance (last 5/10 games), offensive/defensive ratings, rest days between games, and home court advantage factors. The feature set includes 50+ variables per matchup.

Multiple ML algorithms were evaluated: Logistic Regression (baseline), Random Forest, Gradient Boosting (XGBoost), and Neural Networks. Models were trained on 70% of historical data with 30% held for testing. Hyperparameter tuning used grid search with cross-validation. The final ensemble model combines Random Forest and XGBoost predictions.

The system outputs win probabilities for each team along with confidence intervals. Model performance metrics and feature importance visualizations are generated using Matplotlib and Seaborn.`,
            results: `The final model achieved 68% prediction accuracy on test data, significantly outperforming baseline random chance (50%) and simple win-rate predictions (62%). The model performs best on games where team strength differentials are clear, achieving 78% accuracy when predicting by 10+ point margins.

Feature importance analysis revealed that recent team form (last 10 games), offensive efficiency rating, and pace differential were the strongest predictors. Home court advantage contributed approximately 3-4% to win probability.

The model successfully predicted 72% of playoff game outcomes, demonstrating robust performance on high-stakes matchups. Future improvements include integrating player injury data, lineup-specific statistics, and betting market odds as features.`,
        }
    },
{
        id: '16',
        slug: 'candy-classifier',
        title: 'Candy Type Classifier using Computer Vision',
        shortDescription: 'Convolutional neural network that identifies and classifies different types of candy using image recognition and deep learning.',
        fullDescription: `Built a computer vision system that accurately classifies various candy types from images using deep learning. The project involved creating a custom dataset through image collection, training a CNN model, and deploying a user-friendly interface for real-time candy identification.

The classifier recognizes multiple candy varieties with high accuracy, demonstrating practical applications of image classification in food recognition systems. The project showcases end-to-end ML pipeline from data collection to model deployment.`,
        thumbnail: '/gallery/candy classifier.webp',
        detailImages: ['/gallery/candy classifier.webp'],
        type: ['Machine Learning', 'Software'],
        tags: ['Computer Vision', 'Deep Learning', 'CNN', 'TensorFlow', 'Image Classification'],
        date: '2024',
        technicalStack: ['Python', 'TensorFlow', 'Keras', 'OpenCV', 'NumPy', 'Data Augmentation'],
        role: 'ML Engineer',
        duration: '2024',
        scope: 'Computer Vision + Deep Learning + Dataset Creation',
        relatedProjects: ['15', '1'],
        sections: {
            overview: `This project applies convolutional neural networks to the task of candy classification, combining computer vision with practical food recognition applications. The system can identify different candy types from smartphone photos, making it useful for dietary tracking, allergen detection, or inventory management.

The challenge lies in handling visual variations caused by lighting conditions, angles, packaging variations, and candy shapes. The solution leverages transfer learning and extensive data augmentation to achieve robust classification performance.`,
            softwareArchitecture: `The dataset consists of 2,000+ images across 10 candy categories, collected through web scraping and manual photography. Images were standardized to 224x224 pixels with normalization applied. Data augmentation techniques (rotation, flipping, brightness adjustment, zoom) expanded the effective training set to 10,000+ images.

The model architecture uses transfer learning with MobileNetV2 as the base, pre-trained on ImageNet. The final layers were replaced with custom dense layers (256 neurons) with dropout regularization to prevent overfitting. The model uses categorical cross-entropy loss with Adam optimizer.

Training employed early stopping and learning rate reduction callbacks to optimize convergence. The model was trained for 50 epochs with batch size of 32, using GPU acceleration for efficiency.

The inference pipeline preprocesses input images through the same normalization pipeline, performs prediction, and outputs the top-3 most likely candy types with confidence scores. OpenCV handles image preprocessing and augmentation.`,
            results: `The trained model achieved 92% accuracy on the validation set and 89% accuracy on real-world test images taken with various smartphones. Per-class accuracy ranged from 85% (for visually similar candies) to 97% (for distinctive shapes/colors).

Confusion matrix analysis revealed that errors primarily occurred between candy types with similar packaging colors (e.g., red wrappers). The model demonstrated good generalization to candy orientations and lighting conditions not seen during training.

Processing time averages 150ms per image on CPU, making it suitable for real-time mobile applications. The model size (23MB) is optimized for deployment on resource-constrained devices. Future improvements include expanding to 30+ candy types and implementing fine-grained classification for flavors within brands.`
        }
    },
{
        id: '20',
        slug: 'youth-flight-canada',
        title: 'Youth Flight Canada Website',
        shortDescription: 'Full-stack web application for Youth Flight Canada featuring custom domain setup, DNS configuration, AWS backend infrastructure, and responsive frontend design.',
        fullDescription: `Developed and deployed the complete web presence for Youth Flight Canada, a youth aviation organization. The project involved comprehensive web development from domain registration and DNS configuration to AWS backend deployment and responsive frontend implementation.

Working closely with designers and stakeholders, I architected a scalable cloud infrastructure, implemented modern web technologies, and established hosting and maintenance procedures. The site serves as the primary digital platform for youth aviation programs and community engagement.`,
        thumbnail: '/gallery/yfc.webp',
        detailImages: ['/gallery/yfc.webp'],
        type: ['Web Design', 'Software'],
        tags: ['Full-Stack', 'AWS', 'DNS', 'Domain Management', 'Web Hosting', 'Frontend Development'],
        date: '2024',
        liveUrl: 'https://youthflightcanada.ca/',
        technicalStack: ['React', 'AWS', 'DNS', 'Domain Registration', 'CI/CD', 'Responsive Design'],
        role: 'Full-Stack Developer & DevOps Engineer',
        duration: '2024',
        scope: 'Web Development + Cloud Infrastructure + Deployment + Maintenance',
        relatedProjects: ['21'],
        sections: {
            overview: `This project encompassed the complete lifecycle of professional web development for Youth Flight Canada. From initial domain acquisition through ongoing maintenance, the work demonstrates end-to-end understanding of modern web infrastructure and development practices.

The challenge was creating a scalable, maintainable platform that serves both informational and interactive purposes for a growing youth aviation community. The solution leverages cloud infrastructure, modern frontend frameworks, and professional DevOps practices.`,
            softwareArchitecture: `**Domain & DNS Configuration:**
The project began with domain registration and DNS setup using a professional registrar. DNS records were configured for optimal routing including A records for IPv4, AAAA for IPv6, MX records for email services, and TXT records for domain verification and SPF/DKIM email authentication.

**AWS Backend Infrastructure:**
The backend infrastructure runs on AWS with a multi-tier architecture. An EC2 instance hosts the application server, with Elastic Load Balancer (ELB) distributing traffic for scalability. RDS PostgreSQL provides managed database services with automated backups and multi-AZ deployment for high availability.

Static assets (images, CSS, JavaScript) are served via CloudFront CDN with S3 origin, reducing latency and bandwidth costs. Route 53 manages DNS with health checks and failover routing policies. CloudWatch monitors application metrics and triggers alarms for anomalies.

Security is enforced through VPC with private subnets, Security Groups controlling inbound/outbound traffic, and IAM roles following least-privilege principles. SSL/TLS certificates from AWS Certificate Manager ensure HTTPS encryption.

**Frontend Development:**
The frontend uses React with responsive design principles ensuring mobile-first compatibility. Component architecture promotes reusability and maintainability. State management uses React hooks with context for global state sharing.

The design process involved close collaboration with UI/UX designers. I translated Figma mockups into pixel-perfect implementations, iterating through feedback cycles to refine user experience. Accessibility standards (WCAG 2.1 AA) were followed including semantic HTML, ARIA labels, and keyboard navigation support.

**CI/CD Pipeline:**
Automated deployment uses GitHub Actions for continuous integration. Push to main branch triggers build, test, and deployment workflows. Staging environment allows pre-production testing before promoting to production.`,
            results: `The website successfully launched and serves as the primary digital presence for Youth Flight Canada. Page load times average under 2 seconds globally due to CloudFront CDN optimization. The responsive design achieves 100% mobile usability score on Google's Mobile-Friendly Test.

AWS infrastructure scales automatically during traffic spikes, maintaining 99.9%+ uptime. The CI/CD pipeline reduced deployment time from hours to minutes, enabling rapid feature iteration. Security audits confirmed compliance with best practices for data protection and HTTPS enforcement.

Ongoing maintenance includes content updates, security patches, and feature enhancements based on user feedback. The site handles 10,000+ monthly visitors with consistent performance. Future improvements include membership portal integration and event registration system.`
        }
    },
{
        id: '21',
        slug: 'uss-website',
        title: 'University Student Society Website',
        shortDescription: 'Professional web platform for the University Student Society with full-stack development, designer collaboration, cloud hosting, and ongoing maintenance.',
        fullDescription: `Led the complete development and deployment of the University Student Society (USS) website, serving as the central digital hub for student governance, events, and resources. The project involved extensive collaboration with design teams, full-stack implementation, production hosting setup, and establishing maintenance procedures.

Managed the entire technical stack from frontend development to backend infrastructure, ensuring a scalable, maintainable platform that serves thousands of students. The site integrates dynamic content management, event systems, and student resources.`,
        thumbnail: '/gallery/uss.webp',
        detailImages: ['/gallery/uss.webp'],
        type: ['Web Design', 'Software'],
        tags: ['Full-Stack', 'Web Development', 'Cloud Hosting', 'Content Management', 'UI/UX', 'Maintenance'],
        date: '2024',
        liveUrl: 'https://universitysoaringsociety.ca/',
        technicalStack: ['Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Cloud Hosting', 'Git'],
        role: 'Lead Web Developer',
        duration: '2024',
        scope: 'Full-Stack Development + Designer Collaboration + Hosting + Maintenance',
        relatedProjects: ['20'],
        sections: {
            overview: `The USS website project required comprehensive web development skills spanning frontend implementation, backend architecture, and production operations. Working directly with student designers, I translated creative visions into functional, performant web applications while maintaining professional coding standards.

The platform serves as the official voice of student governance, requiring reliability, accessibility, and ease of content updates. The solution balances aesthetic design with technical robustness, creating an engaging user experience backed by solid engineering.`,
            softwareArchitecture: `**Designer Collaboration Process:**
The project began with intensive collaboration sessions with the USS design team. I worked closely with designers to understand their creative vision, providing technical feasibility feedback during the mockup phase. Using tools like Figma for design handoff, I ensured accurate translation of visual designs to code.

Regular design review meetings allowed iterative refinement. I implemented responsive breakpoints matching the designers' multi-device specifications and provided feedback on interaction patterns for improved usability. The collaborative process resulted in a cohesive design-development workflow.

**Frontend Development:**
The frontend uses Next.js for server-side rendering and optimal SEO. TypeScript ensures type safety and developer experience. Component library follows atomic design principles with shared UI elements (buttons, cards, layouts) extending from base components.

Styling uses CSS modules for component-scoped styles, preventing global namespace pollution. Animation libraries (Framer Motion) create smooth transitions and micro-interactions per designer specifications. Image optimization with Next.js Image component ensures fast loading while maintaining visual quality.

The site implements dynamic routing for event pages, news articles, and resource directories. Client-side state management uses React Context for global UI state like authentication status and theme preferences.

**Backend Infrastructure:**
The backend runs on Node.js with Express framework, providing RESTful APIs for dynamic content. PostgreSQL database stores structured data including events, news posts, student resources, and user accounts. Database schema uses normalized design with proper indexing for query performance.

Content management features allow authorized USS staff to update site content without developer intervention. A custom admin panel built with React provides intuitive interfaces for adding/editing events, announcements, and resources. Rich text editing uses TipTap editor with markdown support.

Authentication implements JWT tokens with secure HTTP-only cookies. Role-based access control (RBAC) differentiates between public users, authenticated students, and administrative staff. Password hashing uses bcrypt with appropriate salt rounds.

**Hosting & Deployment:**
The application is hosted on cloud infrastructure (Vercel/AWS) with automatic scaling. Environment-based configuration allows separate staging and production deployments. Git-based deployment workflow enables version control and rollback capabilities.

SSL certificates ensure HTTPS across all pages. Custom domain with DNS configuration points to the hosting infrastructure. CDN distribution provides fast asset delivery globally.

**Maintenance & Operations:**
Established procedures for ongoing maintenance including security updates, dependency updates, and bug fixes. Monitoring tools track site performance and uptime. Error logging (Sentry) captures and alerts on production issues for rapid response.

Regular content updates are handled through the CMS by USS staff. Monthly reviews assess performance metrics and user feedback for continuous improvement. Documentation provides knowledge transfer for future developers.`,
            results: `The USS website successfully launched and serves as the official platform for university student governance. The site handles 50,000+ monthly pageviews with consistent sub-3-second page loads. Mobile traffic comprises 60% of visitors, validating the responsive design approach.

The CMS empowers USS staff to independently manage content, reducing developer dependency for routine updates. Event registration features streamlined student engagement processes. SEO optimization achieved first-page Google rankings for key university-related search terms.

Positive feedback from both designers and end-users validated the collaborative development process. The maintainable codebase and comprehensive documentation facilitate ongoing improvements. The project demonstrates professional web development practices from conception through production operations and maintenance.

Site uptime maintains 99.95%+ availability. Security audits confirmed robust protection against common web vulnerabilities. The platform continues to evolve with new features driven by student needs and feedback.`
        }
    },
{
        id: '22',
        slug: 'ifast-roadside',
        title: 'iFast Roadside Assistance Website',
        shortDescription: 'Professional business website for local roadside assistance company, built with modern web technologies for a small business in the community.',
        fullDescription: `Developed a complete web presence for iFast Roadside Assistance, a local emergency roadside service provider. This project represents one of many websites built with my brother for small businesses in the community, focusing on creating professional, accessible platforms for local entrepreneurs.

The website serves as the primary customer touchpoint, featuring service information, contact forms, pricing details, and emergency request functionality. The project emphasizes mobile responsiveness, fast loading times, and SEO optimization to help the small business compete in the local market.`,
        thumbnail: '/gallery/ifast.webp',
        detailImages: ['/gallery/ifast.webp'],
        type: ['Web Design', 'Software'],
        tags: ['Small Business', 'Web Development', 'Local Community', 'SEO', 'Mobile-First', 'Responsive Design'],
        date: '2024',
        liveUrl: 'https://www.ifastroadside.com/',
        technicalStack: ['HTML', 'CSS', 'JavaScript', 'Responsive Design', 'SEO', 'Web Hosting'],
        role: 'Web Developer',
        duration: '2024',
        scope: 'Small Business Web Development + SEO + Community Service',
        relatedProjects: ['20', '21'],
        sections: {
            overview: `This project is part of our community initiative to help local small businesses establish professional online presence. Working alongside my brother, we've built multiple websites for entrepreneurs who lack technical resources but need effective digital platforms to reach customers.

For iFast Roadside Assistance, the challenge was creating a trustworthy, accessible website that conveys reliability and professionalism—critical for emergency services. The site needed to work flawlessly on mobile devices since customers often search for roadside assistance while stranded. The solution balances aesthetic appeal with functional simplicity, prioritizing user experience for stressed customers seeking emergency help.`,
            softwareArchitecture: `**Planning & Requirements Gathering:**
The project began with consultation meetings to understand the business needs, target audience, and competitive landscape. We identified key user journeys: customers seeking immediate help, those comparing service options, and potential clients researching the company's credibility.

Sitemap planning resulted in clear information architecture: Home, Services, Pricing, About Us, Contact/Emergency Request, and Service Area. Each page was designed with specific conversion goals aligned with business objectives.

**Frontend Development:**
The site uses modern HTML5/CSS3 with vanilla JavaScript for interactive elements, avoiding heavy frameworks to maintain fast load times crucial for mobile users with limited connectivity. The mobile-first responsive design ensures optimal display across devices from smartphones to desktops.

CSS Grid and Flexbox create flexible layouts that adapt to various screen sizes. Custom CSS ensures brand consistency through color schemes, typography, and visual elements that reflect the business's reliability and professionalism. Animations and transitions are subtle, enhancing UX without compromising performance.

The emergency request form implements client-side validation for immediate feedback, with clear error messages guiding users to provide necessary information (location, vehicle details, issue description). The form submission integrates with email notifications for immediate business response.

**SEO & Local Search Optimization:**
Extensive SEO work targets local search queries like "roadside assistance [city name]" and "emergency towing near me." On-page optimization includes:
- Semantic HTML structure with proper heading hierarchy
- Meta descriptions emphasizing local service and emergency availability  
- Schema.org markup for LocalBusiness, identifying service areas and hours
- Local keyword integration in content without keyword stuffing
- Alt text for images describing services and locations

Google My Business integration ensures the website appears in local map results. Structured data markup helps search engines understand business information, improving rich snippet display in search results.

**Performance Optimization:**
Image optimization through compression and modern formats (WebP with fallbacks) reduces page weight. Lazy loading defers off-screen image loading, prioritizing above-the-fold content. Minified CSS/JS reduces file sizes. Critical CSS is inlined for faster first paint.

The site achieves 90+ scores on Google PageSpeed Insights for both mobile and desktop. Fast loading is essential for emergency service websites where conversions depend on immediate access to contact information.

**Hosting & Deployment:**
The site is hosted on reliable shared hosting with SSL certificates ensuring HTTPS security. Domain registration and DNS configuration establish professional branding. Regular backups protect against data loss.

**Collaboration & Community Impact:**
Working with my brother, we handled all aspects from design through deployment. We met with the business owner to iterate on content, ensure accurate service descriptions, and align the website with their brand identity. The collaborative process educated the business owner on maintaining content and understanding web analytics.

This project exemplifies our commitment to supporting local community businesses through accessible, professional web development. By providing affordable web solutions, we help small businesses compete with larger companies that have dedicated IT resources.`,
            results: `The iFast Roadside website successfully launched and serves as the company's primary customer acquisition channel. The mobile-responsive design ensures customers can quickly find emergency contact information when stranded, with the prominent call-to-action button facilitating immediate phone contact.

Local SEO optimization achieved first-page Google rankings for targeted keywords within the service area, significantly increasing organic traffic. The business owner reported increased customer inquiries directly attributable to the website, with many customers specifically mentioning finding them online.

Page load times consistently under 2 seconds provide positive user experience even on slower mobile connections. The professional presentation enhanced business credibility, with customers commenting on the trustworthy appearance compared to competitors' outdated websites.

The success of this project led to additional community website projects, establishing a portfolio of small business web development work. The experience demonstrates technical skills applied to real-world business problems while providing valuable community service.

Ongoing maintenance includes content updates for seasonal services, adding customer testimonials, and refining SEO strategies based on search performance data. The website continues to effectively serve the business's digital marketing needs.`
        }
    },
{
        id: '25',
        slug: 'url-shortener',
        title: 'URL Shortener Service',
        shortDescription: 'A simple URL Shortener Service built with Spring Boot, featuring click tracking and a clean web interface.',
        fullDescription: `A robust URL Shortener Service built with Spring Boot 3.2.0 and Java 17. This application allows users to shorten long URLs into 6-character short codes, redirect to original URLs, and track click statistics.

The project features a clean web interface built with Thymeleaf and a REST API for programmatic access. It is containerized with Docker and deployed on Render for easy accessibility.`,
        thumbnail: '/gallery/URLShortner.webp',
        videoUrl: 'https://youtu.be/06LozTtrpVM',
        detailImages: ['/gallery/URLShortner.webp'],
        type: ['Software'],
        tags: ['Java', 'Spring Boot', 'REST API', 'Docker', 'Render', 'Thymeleaf'],
        date: '2025',
        githubUrl: 'https://github.com/ammarjmahmood/url_shortner_java',
        liveUrl: 'https://url-shortener-yccf.onrender.com/',
        technicalStack: ['Java', 'Spring Boot', 'Maven', 'Thymeleaf', 'Docker', 'Render'],
        role: 'Full-Stack Developer',
        duration: '2025',
        scope: 'Backend Development + Frontend Interface + Deployment',
        sections: {
            overview: `This project is a full-featured URL shortening service designed to provide a simple and efficient way to manage long URLs. It addresses the need for concise links in social media and marketing while providing valuable insights through click tracking.

The application is built with a focus on clean architecture, scalability, and ease of deployment. It demonstrates proficiency in modern Java development using the Spring Boot ecosystem.`,
            softwareArchitecture: `Backend: The backend is built with Java 17 and Spring Boot 3.2.0, utilizing Spring Web for RESTful endpoints and Spring MVC for the web interface. Data persistence is handled with an in-memory database (or configured for persistent storage) using Spring Data JPA.

Frontend: The user interface is rendered server-side using Thymeleaf templates, providing a lightweight and responsive experience without the need for a complex client-side framework.

API Design: The application exposes REST endpoints:
- \`POST /api/shorten\`: Accepts a long URL and returns a short code.
- \`GET /api/stats/{shortCode}\`: Retrieves click statistics and metadata.

Deployment: The application is containerized using Docker, ensuring consistency across environments. It is deployed on Render, leveraging its platform-as-a-service capabilities for seamless hosting and scaling.`,
            results: `The URL Shortener Service is fully operational and deployed. It successfully handles URL shortening, redirection, and click tracking. The clean web interface ensures a user-friendly experience, while the API allows for integration with other tools.

The project demonstrates the ability to build, containerize, and deploy a complete Spring Boot application, showcasing skills in Java backend development and modern DevOps practices.`
        }
    }
];




export const certifications = [
    {
        id: 'cswa',
        title: 'CSWA (Certified SolidWorks Associate)',
        description: 'Professional certification in SolidWorks CAD software, demonstrating proficiency in 3D modeling and engineering design.',
        imagePath: '/gallery/soldiworks.webp',
    },
    {
        id: 'pilot-license',
        title: 'Private & Glider Pilot License',
        description: 'Licensed private pilot and glider pilot, combining passion for aviation with engineering expertise.',
        imagePath: '/gallery/aviationdocument.webp',
    },
    {
        id: 'tensorflow',
        title: 'TensorFlow Developer Certificate',
        description: 'Professional certification demonstrating proficiency in building and training neural networks using TensorFlow.',
        imagePath: '/gallery/tensorflow.webp',
    },
    {
        id: 'opencv',
        title: 'OpenCV Certification',
        description: 'Certification in Computer Vision using OpenCV, covering image processing and object detection techniques.',
        imagePath: '/gallery/opencv.webp',
    },
];

export const achievements = [
    '6x Hackathon Winner',
    'PCB Way Sponsored Creator',
    'Provincial Engineering Competition Winner',
    'University Robotics Captain',
];
